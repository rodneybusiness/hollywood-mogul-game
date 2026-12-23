/** @jest-environment node */
const { createGame } = require('./harness');

// Drive the browser's interruptible clock and persisted random streams in
// addition to the uninterrupted long-run balance simulations.
describe('career continuity', () => {
    let game, win, studio, saves;
    // FileReader and the modal queue both use the host event loop.
    beforeAll(() => { jest.useRealTimers(); });
    afterAll(() => { jest.useFakeTimers(); });

    function start(scenario = 'classic_start', interactive = true) {
        game = createGame({ scenario, seed: 19 });
        win = game.window;
        studio = win.HollywoodMogul;
        saves = win.SaveLoadSystem;
        win.scrollTo = () => {};
        game.state.interactiveCuts = interactive;
        return game.state;
    }

    afterEach(async () => {
        await Promise.resolve();
        win.close();
        expect(game.errors).toEqual([]);
    });

    test('a month stops at a decision and queued choices cannot be skipped', async () => {
        const state = start();
        const shown = [];
        const panel = win.document.getElementById('modal-content');
        win.EventBus.once('week:processed', () => {
            const first = win.document.createElement('button');
            first.textContent = 'First decision';
            studio.showModal(first, { required: true, onShow: () => shown.push(1) });
            studio.showModal('<button>Second decision</button>', { required: true, onShow: () => shown.push(2) });
        });
        expect(studio.advanceTime('month')).toMatchObject({ elapsed: 1, reason: 'decision' });
        studio.dismissModal();
        studio.advanceTime('week');
        expect(state.gameWeek).toBe(2);
        expect(panel.textContent).toBe('First decision');
        expect(shown).toEqual([1]);
        studio.closeModal();
        await Promise.resolve();
        expect(shown).toEqual([1, 2]);
        expect(panel.textContent).toBe('Second decision');
        studio.closeModal();
        game.tickWeek();
        expect(state.gameWeek).toBe(3);
    });

    test('a skip stops at opening and then at final settlement', () => {
        start();
        for (const [report, reason] of [[{ week: 1 }, 'opening'], [{ week: 4, complete: true }, 'settlement']]) {
            win.EventBus.once('week:processed', () => {
                win.EventBus.emit('film:boxOffice', { film: { id: '1', title: 'Late Show' }, ...report });
            });
            expect(studio.advanceTime('decision')).toMatchObject({ elapsed: 1, reason });
        }
    });

    test('receivership gives a full week to act, even on monthly advance', () => {
        const state = start('classic_start', false);
        state.cash = -1000;
        expect(studio.advanceTime('month')).toMatchObject({ elapsed: 1, reason: 'receivership' });
        expect(state.gameEnded).toBe(false);
        state.cash = 100000;
        game.tickWeek();
        expect(state.receivership).toBeFalsy();
    });

    test('resuming a crisis preserves the choice and all emergency loan payments', () => {
        const state = start();
        state.cash = 5000;
        game.tickWeek();
        expect(state.pendingCrisis.id).toBe('near_bankruptcy');
        expect(saves.saveGame(2, state).success).toBe(true);
        studio.startNewGameWithScenario('classic_start');
        const live = game.state;
        expect(live.pendingCrisis).toBeFalsy();
        expect(saves.applyLoadedState(saves.loadGame(2).gameState)).toBe(live);
        expect(win.document.querySelector('#modal-overlay:not(.hidden) .career-slip')).toBeTruthy();
        win.CrisisSystem.handleCrisisChoice('near_bankruptcy', 0);
        win.CrisisSystem.handleCrisisChoice('near_bankruptcy', 0);
        expect(live.pendingCrisis).toBeFalsy();
        expect(live.cash).toBe(55000);
        expect(live.finances.loans).toHaveLength(1);
        for (let i = 0; i < 12; i++) win.FinancialSystem.processMonthlyFinances(live);
        expect(live.finances.loans).toHaveLength(0);
        expect(live.cash).toBe(-15000);
    });

    test('continue accepts an autosave and restores distinct random sequences', () => {
        const state = start();
        studio.random('contracts');
        expect(saves.autoSave(state)).toBeTruthy();
        expect(saves.getLatestSave().slot).toBe('auto');
        const expected = [studio.random('contracts'), studio.random('receipts')];
        saves.applyLoadedState(saves.loadLatest().gameState);
        studio.random('unrelated');
        expect([studio.random('contracts'), studio.random('receipts')]).toEqual(expected);
    });

    test('Continue skips malformed payloads and never rolls a newer format back', () => {
        const state = start();
        saves.saveGame(1, state);
        saves.autoSave(state);
        saves.autoSave(state);
        const key = 'hollywood-mogul-autosave';
        const broken = JSON.parse(win.localStorage.getItem(key));
        broken.state.finances.loans = 'bad';
        win.localStorage.setItem(key, JSON.stringify(broken));
        expect(saves.getLatestSave().slot).toBe(1);
        broken.version = '100.0';
        win.localStorage.setItem(key, JSON.stringify(broken));
        expect(saves.loadAutoSave().success).toBe(false);
        expect(JSON.parse(win.localStorage.getItem(key)).version).toBe('100.0');
    });

    test('Ironman quick load and backup recovery stay on the dedicated studio', () => {
        const state = start();
        saves.saveGame(1, state, 'Numbered');
        state.studioName = 'Lone Star';
        saves.enableIronmanMode();
        expect(saves.quickSave(state).success).toBe(true);
        expect(saves.quickLoad().gameState.studioName).toBe('Lone Star');
        saves.quickSave(state);
        win.localStorage.setItem('hollywood-mogul-ironman', '{}');
        saves.disableIronmanMode();
        expect(saves.loadIronmanSave().recovered).toBe(true);
        expect(saves.isIronmanMode()).toBe(true);
        expect(saves.loadGame(1).gameState.studioName).not.toBe('Lone Star');
        expect(saves.isIronmanMode()).toBe(false);
    });

    test('rival archives retain names and keep all ballot and opening-week details', () => {
        const state = start();
        const rival = Object.values(state.rivalStudios)[0];
        const old = { title: 'Westward', quality: 64, releaseDate: new win.Date(1933, 10, 1) };
        const nominee = { title: 'Great Lakes', quality: 86, releaseDate: new win.Date(1934, 5, 6) };
        const queued = { title: 'Tinseltown', quality: 51 };
        rival.completedFilms = [old, nominee, queued];
        state.gameYear = 1935;
        saves.saveGame(1, state);
        expect(rival.completedFilms[0].quality).toBe(64);
        const loaded = saves.loadGame(1).gameState;
        expect(Object.values(loaded.rivalStudios)[0].completedFilms).toEqual([
            { title: 'Westward' }, nominee, queued
        ]);
    });

    test('a damaged slot is restored from backup without replacing neighboring saves', () => {
        const state = start();
        saves.saveGame(1, state, 'Original');
        saves.saveGame(1, state, 'New');
        saves.saveGame(2, state, 'Other studio');
        const stored = saves.getAllSaves();
        stored.slot_1.state.activeFilms = null;
        win.localStorage.setItem('hollywood-mogul-saves', JSON.stringify(stored));
        expect(saves.loadGame(1)).toMatchObject({ success: true, recovered: true });
        expect(saves.getAllSaves()).toMatchObject({ slot_1: { name: 'Original' }, slot_2: { name: 'Other studio' } });
        expect(saves.loadGame(1).success).toBe(true);
    });

    test('import validates nested state before overwriting a slot', async () => {
        const state = start();
        const { saveData } = saves.saveGame(3, state, 'Source');
        saves.saveGame(4, state, 'Target');
        const importFile = () => saves.importSave(new win.File([
            JSON.stringify({ game: 'Hollywood Mogul', saveData })
        ], 'studio.json'), 4);
        saveData.state.events = 'broken';
        expect((await importFile()).success).toBe(false);
        expect(saves.getAllSaves().slot_4.name).toBe('Target');
        saveData.state.events = [];
        expect((await importFile()).success).toBe(true);
        expect(saves.loadGame(4).saveInfo.name).toBe('Source');
    });

    test('the estate collects its first installment at 26 elapsed weeks', () => {
        const state = start('the_inheritance', false);
        for (let i = 0; i < 25; i++) game.tickWeek();
        expect(state.debt).toBe(500000);
        game.tickWeek();
        expect(state.debt).toBe(450000);
        expect(state.stats.yearsSurvived).toBeCloseTo(0.5, 2);
        game.tickWeek();
        expect(state.debt).toBe(450000);
    });

    test('late starts require both the genre quota and peace before victory', () => {
        const state = start('war_effort');
        expect(state.gameYear).toBe(1942);
        state.reputation = 60;
        state.stats.filmsProduced = 10;
        state.completedFilms = [{ genre: 'war' }, { genre: 'war' }];
        const won = () => win.ScenarioSystem.checkVictoryConditions(state);
        expect(won()).toBe(false);
        state.gameYear = 1946;
        expect(won()).toBe(false);
        state.completedFilms.push({ genre: 'war' });
        expect(won()).toBe(true);
    });
});
