/** @jest-environment node */
const {createGame} = require('./harness');

function fixture(options = {}) {
    const game = createGame({seed: 27, ...options});
    const w = game.window;
    return {game, w, s:game.state, prod:w.ProductionSystem, talent:w.TalentManagement, script:game.availableScripts()[0]};
}

describe('The production order', () => {
    test('drafts do not consume money, talent or scripts, and approved terms are charged exactly once', () => {
        const {w, s, prod, script} = fixture();
        const snapshot = JSON.stringify(s);
        const options = {actorId:'vincent_ashcroft', directorId:'ezra_yardley', approach:'atelier'};
        const q = prod.quotePackage(script.id, options);
        expect(q.success).toBe(true);
        expect(q.cost).toBe(q.negativeCost + q.director.totalCost + q.actor.totalCost);
        expect(q.director.totalCost).toBeGreaterThan(0);
        expect(q.actor.totalCost).toBeGreaterThan(0);
        expect(JSON.stringify(s)).toBe(snapshot);
        const cash = s.cash;
        s.cash = q.cost - 1;
        expect(prod.greenlightScript(script.id, options).success).toBe(false);
        s.cash = cash;
        expect(JSON.stringify(s)).toBe(snapshot);
        const film = prod.greenlightScript(script.id, options).film;
        expect(s.cash).toBe(cash - q.cost);
        expect(s.totalExpenses).toBe(q.cost);
        expect(film.actualBudget).toBe(q.cost);
        expect(film.currentQuality).toBe(q.quality);
        expect(prod.weeksRemaining(film, s)).toBe(q.weeks);
        expect(film.cast[0].name).toEqual(w.TalentRoster.getActorById('vincent_ashcroft').name);
        prod.processWeeklyProduction(s);
        expect(film.director.talentId).toBe('ezra_yardley');
        expect(film.leadActors).toHaveLength(1);
        expect(prod.greenlightScript(script.id, options).success).toBe(false);
        const next = s.availableScripts.find(p => p.available);
        expect(prod.greenlightScript(next.id, options).success).toBe(false);
        expect(s.activeFilms).toHaveLength(1);
        expect(s.cash).toBe(cash - q.cost);
    });

    test('rewriting under the Code preserves quality at a price, without rerolling objections', () => {
        const {s, w, prod, script} = fixture();
        s.gameYear = 1936;
        s.currentDate = new w.Date(1936, 4, 1);
        Object.assign(script, { genre:'crime', description:'adultery murder revenge lust crime pays', themes:[] });
        const quick = prod.quotePackage(script.id);
        const careful = prod.quotePackage(script.id, {rewrite:true});
        expect(quick.code.issues.length).toBeGreaterThan(0);
        expect(quick.code.issues).toEqual(careful.code.issues);
        expect(careful.quality).toBeGreaterThan(quick.quality);
        expect(careful.cost).toBeGreaterThan(quick.cost);
        expect(careful.weeks).toBe(quick.weeks + 1);
        const cash = s.cash;
        const f = prod.greenlightScript(script.id, {rewrite:true}).film;
        expect(s.cash).toBe(cash - careful.cost);
        for (let i = 0; i < careful.weeks; i++) prod.processWeeklyProduction(s);
        expect(f.phase).toBe('COMPLETED');
        expect(f.actualBudget).toBe(careful.cost);
    });

    test('shooting plans change both cost and time. Concurrent wraps do not skip a production', () => {
        const {game, s, prod, script} = fixture();
        const quick = prod.quotePackage(script.id, {approach:'lean'});
        const full = prod.quotePackage(script.id, {approach:'atelier'});
        expect(quick.quality).toBeLessThan(full.quality);
        expect(quick.cost).toBeLessThan(full.cost);
        expect(quick.weeks).toBeLessThan(full.weeks);
        const a = prod.greenlightScript(script.id, {approach:'lean'}).film;
        // Identical shooting schedules exercise the simultaneous-wrap case.
        const second = game.availableScripts()[0];
        second.shootingDays = script.shootingDays;
        const b = prod.greenlightScript(second.id, {approach:'lean'}).film;
        expect(b.leadActors[0].id).not.toBe(a.leadActors[0].id);
        const cash = s.cash;
        prod.chargeExtra(a, 20000, 'Pickup', s);
        for (let i = 0; i < quick.weeks; i++) prod.processWeeklyProduction(s);
        expect(s.completedFilms).toHaveLength(2);
        expect(s.cash).toBe(cash - 20000);
        expect(a.actualBudget).toBe(quick.cost + 20000);
        expect(a.spentToDate).toBe(a.actualBudget);
    });

    test('contract payroll, booking waiver, credit and expiration share a single clock', () => {
        const {w,s,prod,talent,script} = fixture();
        const id = 'vincent_ashcroft';
        const before = prod.quotePackage(script.id, {actorId:id});
        const cash = s.cash, burn = s.monthlyBurn;
        const {contract} = talent.signContract(id,'actor',1,s);
        expect(cash - s.cash).toBe(contract.signingBonus);
        expect(s.monthlyBurn).toBe(burn + 4 * contract.weeklyRate);
        const after = prod.quotePackage(script.id, {actorId:id});
        expect(after.cost).toBe(before.cost - before.actor.totalCost);
        expect(after.actor.isContractPlayer).toBe(true);
        const film = prod.greenlightScript(script.id, {actorId:id}).film;
        expect(talent.releaseFromContract(id,s).success).toBe(false);
        for(let i=0; i<film.plannedWeeks; i++) prod.processWeeklyProduction(s);
        expect(contract.filmsCompleted).toBe(1);
        const cashAfter = s.cash;
        for(let i=0; i<12; i++) talent.processMonthlyContracts(s);
        expect(s.contractPlayers).toHaveLength(0);
        expect(s.monthlyBurn).toBe(burn);
        expect(s.cash).toBe(cashAfter);
        expect(w.TalentRoster.getActorById(id).id).toBe(id);
    });

    test('the call sheet respects the draft, exclusivity, and per-run debuts', () => {
        const {s, talent, prod, script} = fixture();
        s.gameYear = 1943;
        s.warActive = true;
        const id = 'vincent_ashcroft';
        expect(talent.signContract(id,'actor',1,s).success).toBe(false);
        expect(prod.quotePackage(script.id, {actorId:id}).success).toBe(false);
        expect(talent.available('actor',s).some(t => t.id === id)).toBe(false);
        s.warActive = false;
        expect(talent.available('actor',s).some(t => t.id === id)).toBe(true);
    });

    test('choosing a delay from an incident costs exactly one production week, including after reload', () => {
        const {s, w, prod, script} = fixture();
        const f = prod.greenlightScript(script.id, {}).film;
        s.interactiveCuts = true;
        w.HollywoodMogul.random = () => 0;
        while (f.phase !== 'PRINCIPAL_PHOTOGRAPHY') prod.processWeeklyProduction(s);
        prod.processWeeklyProduction(s);
        expect(f.pendingIncident).toBeTruthy();
        expect(w.SaveLoadSystem.quickSave(s).success).toBe(true);
        const load = w.SaveLoadSystem.quickLoad();
        w.SaveLoadSystem.applyLoadedState(load.gameState);
        const restored = w.HollywoodMogul.getGameState();
        const copy = restored.activeFilms[0];
        expect(copy.pendingIncident.title).toEqual(f.pendingIncident.title);
        const left = prod.weeksRemaining(copy,restored);
        expect(prod.resolveEvent(copy.id,1)).toBe(true);
        expect(prod.resolveEvent(copy.id,1)).toBe(false);
        expect(prod.weeksRemaining(copy,restored)).toBe(left+1);
        prod.processWeeklyProduction(restored);
        expect(prod.weeksRemaining(copy,restored)).toBe(left);
    });

    test('genre incidents adjust theatrical draw, cost and craft exactly once after a save', () => {
        const {s,w,script,prod} = fixture();
        script.genre = 'musical';
        const f = prod.greenlightScript(script.id, {}).film;
        s.interactiveCuts = true;
        const rolls = [0, .9, 0]; // Trigger, prefer genre scene, select first.
        w.HollywoodMogul.random = () => rolls.shift() || 0;
        f.phase = 'PRINCIPAL_PHOTOGRAPHY';
        f.weeksInCurrentPhase = 0;
        prod.processWeeklyProduction(s);
        expect(f.pendingIncident.title).toBe('The eighth bar');
        expect(s.recentIncidents).toEqual(['The eighth bar']);
        expect(w.SaveLoadSystem.quickSave(s).success).toBe(true);
        w.SaveLoadSystem.applyLoadedState(w.SaveLoadSystem.quickLoad().gameState);
        const restored = w.HollywoodMogul.getGameState();
        const film = restored.activeFilms[0];
        expect(restored.recentIncidents).toEqual(['The eighth bar']);
        const cost = film.actualBudget, quality = film.currentQuality, cash = restored.cash;
        film.boxOfficeMultiplier = 1.15;
        expect(prod.resolveEvent(film.id, 1)).toBe(true);
        expect(prod.resolveEvent(film.id, 1)).toBe(false);
        expect(film.boxOfficeMultiplier).toBeCloseTo(1.15 * .95);
        expect(film.currentQuality).toBe(Math.min(quality + 3, 100));
        expect(film.actualBudget).toBe(cost);
        expect(restored.cash).toBe(cash);
    });

    test('incidents skip the last twelve offers even on a run of the same genre', () => {
        const {s,w,script,prod} = fixture();
        script.genre = 'western';
        const film = prod.greenlightScript(script.id, {}).film;
        s.interactiveCuts = true;
        w.HollywoodMogul.random = () => 0;
        const seen = [];
        // Replay the start of photography to test the deck independently of stage capacity.
        for (let i = 0; i < 30; i++) {
            film.phase = 'PRINCIPAL_PHOTOGRAPHY';
            film.weeksInCurrentPhase = 0;
            film.delayWeeks = 0;
            prod.processWeeklyProduction(s);
            const event = film.pendingIncident;
            expect(seen.slice(-12)).not.toContain(event.title);
            seen.push(event.title);
            expect(s.recentIncidents).toEqual(seen.slice(-12));
            expect(event.choices.some(c => !c.cost)).toBe(true);
            expect(prod.resolveEvent(film.id, 2)).toBe(true);
        }
        expect(new Set(seen).size).toBeGreaterThan(12);
    });

    test('cancel is pure, a deliberate click commits the selected people only once', () => {
        const {s,w,script} = fixture();
        const dom = w.document;
        const before = JSON.stringify(s);
        w.Packaging.open(script.id);
        dom.querySelector('button[data-key=actorId][data-id=vincent_ashcroft]')?.click();
        dom.querySelector('#package-sheet button[data-cancel]').click();
        expect(JSON.stringify(s)).toBe(before);
        w.Packaging.open(script.id);
        const select = dom.querySelector('#pkg-actor');
        select.value = 'vincent_ashcroft';
        select.dispatchEvent(new w.Event('change',{bubbles:true}));
        dom.querySelector('#package-sheet button[data-approve]').click();
        expect(s.activeFilms).toHaveLength(1);
        expect(s.activeFilms[0].leadActors[0].id).toBe('vincent_ashcroft');
        expect(dom.querySelector('#package-sheet')).toBeNull();
    });
});
