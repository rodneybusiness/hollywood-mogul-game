/** @jest-environment node */
const {createGame} = require('./harness');

describe('Studio Edition integration', () => {
    let g, w, s, d;
    beforeEach(() => {
        g = createGame({seed: 108});
        w = g.window;
        w.scrollTo = () => {};
        s = g.state;
        d = w.document;
        s.interactiveCuts = true;
    });
    afterEach(async () => {
        await Promise.resolve();
        w.close();
        expect(g.errors).toEqual([]);
    });

    test('all eight departments render live data, including from a loaded game', () => {
        expect(w.SaveLoadSystem.saveGame(1,s).success).toBe(true);
        const views = {dashboard:'Your first picture',scripts:'Story department',talent:'casting office',
            archive:'picture library',finances:'The books',studio:'Production',timeline:'studio yearbook',achievements:'The trophy case'};
        expect(d.querySelectorAll('.nav-button')).toHaveLength(8);
        for (const [key,label] of Object.entries(views)) {
            w.DashboardUI.showSection(key);
            expect(d.querySelectorAll('.game-section.active')).toHaveLength(1);
            const panel = d.querySelector('.game-section.active');
            expect(panel.id).toBe(key+'-section');
            expect(panel.textContent).toContain(label);
            expect(panel.textContent).not.toMatch(/NaN|undefined|Invalid Date/);
        }
        w.SaveLoadSystem.applyLoadedState(w.SaveLoadSystem.loadGame(1).gameState);
        expect(d.querySelector('.game-section.active').id).toBe('dashboard-section');
        expect(d.querySelector('#front-office .greenlight-btn')).toBeTruthy();
    });

    function deliver() {
        s.currentDate = new w.Date(s.currentDate.getFullYear(),s.currentDate.getMonth()+1,1);
        s.gameYear = s.currentDate.getFullYear();
        s.availableScripts.push(...w.ScriptLibrary.generateMonthlyScripts(s));
    }

    test('three holds survive a quarter, ordinary offers leave and an unpinned old draft expires', () => {
        w.DashboardUI.showSection('scripts');
        const ids = s.availableScripts.map(x=>x.id);
        for (const id of ids) d.querySelector('[data-office="pin"][data-id="'+id+'"]').click();
        expect(s.availableScripts.filter(x=>x.pinned)).toHaveLength(3);
        deliver(); deliver(); deliver();
        expect(ids.filter(id=>w.ScriptLibrary.getScriptById(id))).toEqual(ids.slice(0,3));
        w.DashboardUI.showSection('scripts');
        d.querySelector('[data-office="pin"][data-id="'+ids[0]+'"]').click();
        deliver();
        expect(w.ScriptLibrary.getScriptById(ids[0])).toBeNull();
        expect(w.ScriptLibrary.getScriptById(ids[1]).pinned).toBe(true);
    });

    test('a sound stage buys actual capacity and increases overhead exactly once', () => {
        const lot = w.StudioLotSystem, before=s.monthlyBurn, cap=lot.getMaxConcurrentProductions(s), cash=s.cash;
        w.DashboardUI.showSection('studio');
        const item = lot.getAvailableFacilities(s).soundStages.find(x=>x.key==='BASIC');
        d.querySelector('[data-buy="soundStages"][data-key="BASIC"]').click();
        expect(s.cash).toBe(cash);
        d.querySelector('#o-purchase').click();
        expect(s.cash).toBe(cash-item.cost);
        expect(lot.getMaxConcurrentProductions(s)).toBe(cap+1);
        expect(s.monthlyBurn).toBe(before+item.maintenanceCost);
        expect(lot.purchaseSoundStage('BASIC',s).success).toBe(false);
        expect(s.cash).toBe(cash-item.cost);
    });

    test('a historic dispatch with only a modal title still reaches History without blocking play', () => {
        const e = w.HistoricalEvents.getEventById('march_bank_holiday');
        w.HistoricalEvents.triggerEvent(e,s);
        expect(s.historicalEvents.at(-1).title).toMatch(/Bank Holiday/);
        expect(d.querySelector('#modal-overlay:not(.hidden)')).toBeNull();
        w.DashboardUI.showSection('timeline');
        expect(d.querySelector('#timeline-visualization').textContent).toContain('Bank Holiday');
    });

    function earnLetter() {
        const original = w.ProductionSystem.greenlightScript(s.availableScripts[0].id, {}).film;
        original.phase = 'POST_PRODUCTION';
        const options = w.Screening.preview(original,s).options;
        w.Screening.choose(original.id,options.findIndex(c=>c.role==='Director'));
        for(let i=0;i<10 && s.activeFilms.length;i++) w.ProductionSystem.processWeeklyProduction(s);
        const script = s.availableScripts.find(x=>x.letter);
        expect(script.letter.directorId).toBe(original.director.talentId);
        expect(script.letter.previous).toBe(original.title);
        return script;
    }

    test('a director’s first refusal lasts six deliveries, cannot be reassigned, and survives a save', () => {
        const script = earnLetter();
        const cost = s.cash;
        expect(w.ProductionSystem.greenlightScript(script.id, {directorId:'another'}).success).toBe(false);
        expect(s.cash).toBe(cost);
        expect(w.SaveLoadSystem.saveGame(2,s).success).toBe(true);
        const copy = w.SaveLoadSystem.loadGame(2).gameState;
        expect(copy.availableScripts.find(x=>x.id===script.id).letter).toEqual(script.letter);
        for(let i=0;i<5;i++) deliver();
        expect(w.ScriptLibrary.getScriptById(script.id).letter).toBeTruthy();
        deliver();
        expect(w.ScriptLibrary.getScriptById(script.id)).toBeNull();
    });

    test.each(['Star','Director'])('the %s cut has consequences for later bookings', role => {
        const script=earnLetter(), directorId=script.letter.directorId;
        const film=w.ProductionSystem.greenlightScript(script.id,{}).film;
        expect(film.director.talentId).toBe(directorId);
        film.phase='POST_PRODUCTION';
        const originalWeeks=w.ProductionSystem.weeksRemaining(film,s);
        const before=s.reputation, preview=w.Screening.preview(film,s);
        expect(preview.scene).toBe(w.DirectorsLetters.story(film).reel.scene);
        expect(w.Screening.choose(film.id,preview.options.findIndex(c=>c.role===role)).success).toBe(true);
        expect(w.Screening.choose(film.id,0).success).toBe(false);
        expect(film.letter.kept).toBe(role==='Director');
        expect(w.ProductionSystem.weeksRemaining(film,s)).toBe(originalWeeks-(role==='Star'?2:0));
        expect(film.letter.reply.length).toBeGreaterThan(12);
        expect(s.reputation).toBe(before-(role==='Star'?7:0));
        for(let i=0;i<10 && s.activeFilms.length;i++) w.ProductionSystem.processWeeklyProduction(s);
        const available = ()=>w.TalentManagement.getAvailableTalentForHiring('director',script,s).some(p=>p.id===directorId);
        s.gameWeek+=51;
        expect(available()).toBe(role==='Director');
        s.gameWeek++;
        expect(available()).toBe(true);
    });

    test('the title shortcut starts a live career without consuming a slot or mutating the template', () => {
        const prior = JSON.stringify(w.PreviewSave);
        const existing = JSON.stringify(w.SaveLoadSystem.getAllSaves());
        w.MainMenu.show();
        d.getElementById('gate-preview').click();
        const live = w.HollywoodMogul.getGameState();
        const film = w.Screening.pending(live)[0];
        expect(film.title).toBe('Excuse the Mess');
        expect(live.completedFilms[0].director.talentId).toEqual(film.letter.directorId);
        expect(live.currentDate.getDate()).toBe(16);
        expect(d.querySelectorAll('.cut-option')).toHaveLength(2);
        d.querySelector('.cut-option').click();
        expect(film.screening.artist).toBe('Inez Stone');
        expect(film.letter.kept).toBe(true);
        expect(JSON.stringify(w.PreviewSave)).toEqual(prior);
        expect(JSON.stringify(w.SaveLoadSystem.getAllSaves())).toEqual(existing);
    });

    test('replay offers the same scenario and number as the original studio', () => {
        const begin = () => {
            w.HollywoodMogul.startNewGameWithScenario('classic_start', 19330923);
            const fresh = w.HollywoodMogul.getGameState();
            expect(fresh.runSeed).toBe(19330923);
            return fresh;
        };
        const a = begin();
        w.MainMenu.replay(a);
        expect(d.getElementById('replay-number').value).toBe('19330923');
        expect(d.getElementById('career').value).toBe('classic_start');
        w.MainMenu.hide();
        expect(begin().runSeed).toEqual(a.runSeed);
    });
});
