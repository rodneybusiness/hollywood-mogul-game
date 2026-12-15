/** @jest-environment node */
const { createGame } = require('./harness');

function studio() {
    const game = createGame({ seed: 55 });
    const w = game.window;
    const state = game.state;
    const film = {
        id: 'studio-one', title: 'Number Nine', genre: 'comedy', phase: 'COMPLETED',
        scriptQuality: 76, finalQuality: 82, originalBudget: 90000, actualBudget: 99000,
        negativeCost: 75000, screening: { audience: 5 }, cast: [{ name: 'Mara', starPower: 62 }]
    };
    state.completedFilms.push(film);
    return { game, w, state, film, box: w.BoxOfficeSystem };
}

test('quotes are pure, rights bids settle exactly once and refusals never spend RNG or cash', () => {
    const { w, state, film, box } = studio();
    state.interactiveCuts = true;
    const first = box.getDistributionStrategies(film);
    const before = state.cash = 1200;
    const draws = JSON.stringify(state.randomDraws);
    const second = box.getDistributionStrategies(film);
    expect(first.states_rights.guaranteedPayment).toBe(second.states_rights.guaranteedPayment);
    expect(box.releaseFilm(film.id, 'wide').success).toBe(false);
    expect(box.releaseFilm(film.id, 'other').success).toBe(false);
    expect(JSON.stringify(state.randomDraws)).toBe(draws);
    expect(state.cash).toBe(before);
    const bid = first.states_rights.guaranteedPayment;
    expect(box.releaseFilm(film.id, 'states_rights').payment).toBe(bid);
    expect(box.releaseFilm(film.id, 'states_rights').success).toBe(false);
    expect(box.releaseFilm(film.id, 'limited').success).toBe(false);
    expect(state.cash).toBe(before + bid);
    expect(w.ReleaseDesk.report(film)).toMatchObject({ gross: 0, receipts: bid, net: bid - 99000, complete: true });
});

test('the booking date, cut, actual competition, marketing climate and circuit contract have consequences', () => {
    const { state, film, box } = studio();
    const quotes = () => box.getDistributionStrategies(film);
    const initial = quotes();
    state.rivalStudios.mgm.completedFilms.push({ genre: film.genre, title: 'Other', releaseDate: state.currentDate });
    const pressure = quotes();
    expect(pressure.wide.projectedGross).toBeLessThan(initial.wide.projectedGross);
    expect(pressure.wide.plan.factors.competition).toBeCloseTo(.84);
    expect(pressure.limited.plan.factors.competition).toBeCloseTo(.92);
    film.screening.audience = -5;
    expect(quotes().wide.projectedGross).toBeLessThan(pressure.wide.projectedGross);
    state.eventMods = { distributionCost: 1.5 };
    state.finances.loans.push({ remainingBalance: 10, specialTerms: {distributionLock: true, revenueShare: .6} });
    const q = quotes();
    expect(q.wide.marketingCost).toBe(45000);
    expect(q.states_rights.canAfford).toBe(false);
    expect(box.releaseFilm(film.id, 'states_rights').success).toBe(false);
    const before = state.cash;
    expect(box.releaseFilm(film.id, 'wide').success).toBe(true);
    expect(state.cash).toBe(before - 45000);
    const run = film.distribution.boxOfficeResults;
    expect(run.marketingCost).toBe(45000);
    for (const week of run.weeks) expect(week.studioRevenue).toBe(Math.floor(week.grossRevenue * .4));
});

test('expansion survives reload and future rentals are invisible until posted', () => {
    const { w, state, film, box } = studio();
    state.gameYear = 1948;
    state.currentDate = new w.Date(1948, 4, 1);
    const before = state.cash;
    const report = () => w.ReleaseDesk.report(state.completedFilms[0]);
    box.releaseFilm(film.id, 'limited');
    expect(report()).toMatchObject({gross:0, receipts:0, week:0, canExpand:false});
    box.processWeeklyBoxOffice();
    const opening = report();
    expect(opening.opening).toBe(opening.gross);
    expect(opening.canExpand).toBe(true);
    expect(box.expandRun(film.id).success).toBe(true);
    expect(box.expandRun(film.id).success).toBe(false);
    expect(report().receipts).toBe(opening.receipts);
    expect(w.SaveLoadSystem.saveGame(1, state).success).toBe(true);
    w.SaveLoadSystem.applyLoadedState(w.SaveLoadSystem.loadGame(1).gameState);
    for (let i = 0; i < 4; i++) box.processWeeklyBoxOffice();
    const end = report();
    expect(end.complete).toBe(true);
    expect(end.ancillary).toBeGreaterThan(0);
    expect(end.gross).toBe(state.stats.boxOfficeTotal);
    expect(state.cash - before).toBe(end.net + end.cost);
    expect(state.totalRevenue).toBe(end.ancillary + end.receipts);
    expect(state.totalExpenses).toBe(end.marketing);
    for (const w of end.paid) expect(w.grossRevenue).toBe(w.studioRevenue + w.theaterCut);
    expect(box.applyAncillaryRevenue(state.completedFilms[0], state)).toBeNull();
});

test('other booking in the settlement matches the same week replayed with identical draws', () => {
    const a = studio(), b = studio();
    for (const [env, key] of [[a,'limited'],[b,'wide']]) {
        env.state.interactiveCuts = true;
        env.box.releaseFilm(env.film.id, key);
        for (let i = 0; i < 4; i++) env.box.processWeeklyBoxOffice();
    }
    expect(a.film.distribution.comparison.net).toBe(b.film.distribution.netProfit);
    expect(b.film.distribution.comparison.net).toBe(a.film.distribution.netProfit);
});

test('saved rival openings post to their canonical film and shares add to 100', () => {
    const { w, state } = studio();
    const studioState = state.rivalStudios.mgm;
    const film = { id:'rival', title:'Encore', genre:'drama', budget:50000, quality:70, scheduledRelease:state.currentDate };
    studioState.completedFilms.push(film);
    studioState.upcomingReleases.push({ ...film });
    w.RivalStudios.processWeeklyRivalUpdates(state);
    expect(film.releaseDate).toEqual(state.currentDate);
    expect(film.boxOfficeGross).toBeGreaterThan(0);
    expect(Object.values(state.competitionData.marketShare).reduce((a, b) => a + b, 0)).toBe(100);
});

test('December forecasts stop before the final January tick and never promise an unpayable rental', () => {
    const { state, w, film, box } = studio();
    state.gameYear = 1949;
    for (const [day, payments] of [[3,4],[4,3],[24,1],[25,0],[31,0]]) {
        state.currentDate = new w.Date(1949,11,day);
        const q = box.getDistributionStrategies(film);
        expect(q.limited.playable).toBe(payments);
        expect(q.wide.playable).toBe(payments);
        if (!payments) {
            expect(q.wide.projectedGross).toBe(0);
            expect(q.limited.projectedProfit).toBe(-film.actualBudget - q.limited.marketingCost);
            expect(q.states_rights.guaranteedPayment).toBeGreaterThan(0);
        }
    }
});
