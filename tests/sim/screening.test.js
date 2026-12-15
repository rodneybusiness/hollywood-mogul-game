/** @jest-environment node */
const { createGame } = require('./harness');

function ready(seed = 33) {
    const game = createGame({ seed });
    const w = game.window, state = game.state;
    const script = game.availableScripts().find(s => s.title === 'Stagecoach to Destiny') ||
        { ...w.ScriptLibrary.getScriptDatabase().goldenAge[0], id: 'stagecoach', available: true };
    if (!state.availableScripts.includes(script)) state.availableScripts.push(script);
    const film = w.ProductionSystem.greenlightScript(script.id, {}).film;
    state.interactiveCuts = true;
    film.phase = 'POST_PRODUCTION';
    film.weeksInCurrentPhase = 0;
    return { game, w, state, film, cut: w.Screening };
}

describe('The cutting room', () => {
    test('every campaign script has its own scene and every cut its own audience card', () => {
        const { w, state, cut } = ready();
        const db = w.ScriptLibrary.getScriptDatabase();
        const films = ['preCode', 'bMovies', 'goldenAge', 'warYears', 'postWar'].flatMap(k => db[k]);
        const titles = new Set(), scenes = new Set(), replies = new Set();
        for (const film of films) {
            const preview = cut.preview(film, state);
            const retitled = cut.preview({ ...film, title: 'New title', sourceTitle: film.title }, state);
            expect(retitled.scene).toEqual(preview.scene);
            expect(titles.has(preview.title)).toBe(false);
            expect(scenes.has(preview.scene)).toBe(false);
            titles.add(preview.title);
            scenes.add(preview.scene);
            const takes = preview.options;
            expect(takes.filter(option => !option.cost)).toHaveLength(2);
            for (const take of takes) {
                const [line, response] = take.take;
                expect(line.length).toBeGreaterThan(4);
                expect(response.length).toBeGreaterThan(4);
                expect(replies.has(response)).toBe(false);
                replies.add(response);
                // Each cut buys something the other alternatives do not.
                const dominated = takes.some(alt => alt !== take && alt.cost <= take.cost &&
                    alt.quality >= take.quality && alt.audience >= take.audience);
                expect(dominated).toBe(false);
            }
        }
        expect(scenes.size).toBeGreaterThanOrEqual(148);
        expect(replies.size).toBeGreaterThanOrEqual(337);
    });

    test('an interactive production waits for a decision, without billing or advancing another week', () => {
        const { w, state, film, cut, game } = ready();
        const cash = state.cash, week = state.gameWeek;
        expect(cut.pending(state)).toEqual([film]);
        w.ProductionSystem.processWeeklyProduction(state);
        expect(film.weeksInCurrentPhase).toBe(0);
        w.HollywoodMogul.advanceTime('month');
        expect(state.gameWeek).toBe(week);
        expect(state.cash).toBe(cash);
        const panel = w.document.querySelector('#modal-content');
        expect(panel.querySelectorAll('.cut-option')).toHaveLength(3);
        const decision = panel.querySelector('.cut-choice').textContent;
        panel.querySelector('.cut-option').click();
        expect(film.screening.choice).toBe(decision);
        expect(panel.querySelector('blockquote').textContent).toContain(film.screening.response);
        panel.querySelector('.cut-next').click();
        expect(cut.pending(state)).toHaveLength(0);
        expect(game.errors).toEqual([]);
    });

    test('retakes cost cash once, never on inspection, and the negative carries through to the studio ledger', () => {
        const { w, state, film, cut, game } = ready();
        const cash = state.cash, actual = film.actualBudget, expenses = state.totalExpenses;
        const before = JSON.stringify(state);
        const deal = cut.preview(film, state);
        expect(cut.preview(film, state)).toEqual(deal);
        expect(JSON.stringify(state)).toBe(before);
        const price = deal.options[2].cost;
        state.cash = price - 1;
        expect(cut.choose(film.id, 2).success).toBe(false);
        expect(film.screening).toBeUndefined();
        state.cash = cash;
        expect(cut.choose(film.id, 2).success).toBe(true);
        expect(cut.choose(film.id, 2).success).toBe(false);
        expect(state.cash).toBe(cash - price);
        expect(state.totalExpenses).toBe(expenses + price);
        expect(film.actualBudget).toBe(actual + price);
        expect(w.SaveLoadSystem.quickSave(state).success).toBe(true);
        const load = w.SaveLoadSystem.quickLoad();
        expect(load.gameState.activeFilms[0].screening).toEqual(film.screening);
        expect(game.errors).toEqual([]);
    });

    test('two simultaneous decisions resolve in order without skipping or duplicating a cut', async () => {
        const { state, w, cut, film } = ready();
        const other = { ...film, id: 'film_2', title: 'Angel Face', sourceTitle: 'Angel Face' };
        state.activeFilms.push(other);
        expect(cut.open(film.id)).toBe(true);
        expect(cut.open(film.id)).toBe(false);
        const panel = w.document.querySelector('#modal-content');
        const pick = () => panel.querySelector('.cut-option').click();
        const next = () => panel.querySelector('.cut-next').click();
        pick();
        expect(cut.pending().map(f => f.id)).toEqual([other.id]);
        next();
        expect(panel.querySelector('h2').textContent).toEqual('Going up');
        pick();
        next();
        await Promise.resolve();
        expect(cut.pending()).toHaveLength(0);
        expect(panel.parentElement.classList.contains('hidden')).toBe(true);
    });

    test('the final edit changes final quality and theatrical interest independently', () => {
        const { w, state, film, cut, game } = ready();
        film.currentQuality = 67;
        film.phase = 'DISTRIBUTION_PREP';
        film.weeksInCurrentPhase = film.schedule.DISTRIBUTION_PREP - 1;
        const pick = cut.preview(film, state).options.findIndex(c => c.audience > 0 && c.cost === 0);
        expect(cut.choose(film.id, pick).success).toBe(true);
        w.ProductionSystem.processWeeklyProduction(state);
        expect(film.phase).toEqual('COMPLETED');
        expect(film.finalQuality).toEqual(67 + film.screening.quality);
        const earned = w.BoxOfficeSystem.calculateBaseBoxOffice(film, 'wide');
        const base = w.BoxOfficeSystem.calculateBaseBoxOffice({ ...film, screening: null }, 'wide');
        expect(Math.abs(earned - base * (1 + film.screening.audience / 100))).toBeLessThan(2);
        expect(game.errors).toEqual([]);
    });

    test('back a collaborator to earn trust, without stacking repeated wins', () => {
        const { state, film, cut } = ready();
        const next = { ...film, id: 'film_next', title: 'Scarlet Nights', sourceTitle: 'Scarlet Nights' };
        const before = cut.preview(next, state);
        const accepted = cut.choose(film.id, 0).screening;
        const after = cut.preview(next, state);
        const which = after.options.findIndex(c => c.artist.talentId === accepted.artistId);
        expect(after.options[which].trust).toContain(film.title);
        expect(before.options[which].trust).toBeFalsy();
        const quality = after.options[which].quality - before.options[which].quality;
        const audience = after.options[which].audience - before.options[which].audience;
        expect([[2,0], [0,4]]).toContainEqual([quality, audience]);
        state.completedFilms.push({ screening: accepted });
        expect(cut.preview(next, state).options[which]).toEqual(after.options[which]);
    });

    test('unattended games advance as before and repeat projects get fresh scenes', () => {
        const { film, state, w, cut } = ready();
        state.interactiveCuts = false;
        expect(cut.pending(state)).toEqual([]);
        state.interactiveCuts = true;
        const seen = new Set();
        for (let i = 0; i < 9; ++i) {
            const card = cut.preview(film, state);
            expect(seen.has(card.title)).toBe(false);
            seen.add(card.title);
            state.completedFilms.push({ screening: { title: card.title, week: i } });
        }
        cut.open(film.id);
        expect(cut.choose(film.id, 0).success).toBe(true);
        expect(w.document.getElementById('modal-overlay').classList.contains('hidden')).toBe(true);
    });
});
