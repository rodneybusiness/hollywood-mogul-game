/** @jest-environment node */
const { createGame } = require('./harness');

function picture(year = 1933) {
    return {
        id: 'lark', title: 'The <Lark>', genre: 'drama', phase: 'in_theaters',
        finalQuality: 100, scriptQuality: 100, originalBudget: 50000,
        director: {name: 'H. Fair'}, directorSkill: 100, castChemistry: 100,
        leadActors: [{name: 'Jo Knight', gender: 'female', starPower: 100}],
        distribution: {
            strategy: 'limited', currentWeek: 1, marketingCost: 10000,
            releaseDate: {year, month: 11},
            boxOfficeResults: {weeks: [
                {week: 1, grossRevenue: 20000, studioRevenue: 12000},
                {week: 2, grossRevenue: 200000, studioRevenue: 120000}
            ]}
        }
    };
}

test('only theatrical releases enter the ballot, with legacy dates counted in the opening year', () => {
    const { window: w, state } = createGame();
    const open = picture();
    const sale = { id: 'sold', distribution: {strategy: 'states_rights', totalRevenue: 80000},
        yearReleased: 1933, originalBudget: 50000, phase: 'completed' };
    const unreleased = { id: 'shelf', phase: 'COMPLETED', startDate: new w.Date(1933, 0, 1) };
    state.completedFilms.push(sale, unreleased, open);
    expect(w.AwardsSystem.getEligibleFilms(state, 1933)).toEqual([open]);
    expect(w.AwardsSystem.getEligibleFilms(state, 1934)).toEqual([]);
    const season = w.TimelineUI.summarize(state).get(1933);
    expect(season.films).toHaveLength(2);
    expect(season).toMatchObject({gross: 20000, receipts: 92000, pending: 1, net: 30000});
});

test.each([[1, 'orson_welles', -48000], [2, 'first_profit', 72000]])(
    'financial milestones wait for a closed engagement (%i paid weeks)', (weeks, earned, net) => {
        const { window: w, state } = createGame();
        const film = picture();
        state.completedFilms.push(film);
        const awards = () => w.AchievementSystem.checkAchievements(state).map(a => a.id);
        const open = awards();
        expect(open).toContain('masterpiece');
        expect(open).not.toContain('orson_welles');
        expect(open).not.toContain('first_profit');
        film.distribution.currentWeek = weeks;
        film.phase = 'completed';
        expect(awards()).toContain(earned);
        expect(w.TimelineUI.summarize(state).get(1933)).toMatchObject({net, pending: 0});
    }
);

test('yearbook compares closed pictures and restores historical headlines missing in older saves', () => {
    const { window: w, state } = createGame();
    state.historicalEvents = [{id: 'march_bank_holiday', year: 1933, month: 3}];
    const loss = picture();
    loss.phase = 'completed';
    const hit = picture(1934);
    hit.id = 'hit';
    hit.phase = 'completed';
    hit.distribution.currentWeek = 2;
    state.completedFilms.push(loss, hit);
    state.currentDate = new w.Date(1934, 11, 3);
    state.gameYear = 1934;
    w.TimelineUI.renderTimeline();
    const page = w.document.getElementById('timeline-visualization');
    expect(page.textContent).toContain('+$120,000 vs. 1933');
    expect(page.querySelectorAll('.yr-ribbon button')).toHaveLength(17);
    page.querySelector('[data-season="1933"]').click();
    expect(page.querySelector('.yr-history summary').textContent).toContain('Bank Holiday');
    expect(page.querySelector('.yr-history p').textContent).toContain('bank');
    page.querySelector('[data-season="1944"]').click();
    expect(page.querySelector('.yr-history details')).toBeTruthy();
    expect(page.querySelector('.yr-totals')).toBeNull();
});

test('the screening desk books one qualifying title, charges once and survives reloading', () => {
    const { window: w, state } = createGame();
    const film = picture();
    state.completedFilms.push(film);
    const before = state.cash;
    expect(w.AwardsSystem.campaign('shelf')).toBe(false);
    w.Honors.render();
    w.document.querySelector('[data-screen]').click();
    expect(state.cash).toBe(before - 5000);
    expect(state.finances.transactions.at(-1).amount).toBe(-5000);
    expect(state.awardCampaigns[1933].filmId).toBe(film.id);
    expect(w.SaveLoadSystem.saveGame(1, state).success).toBe(true);
    w.SaveLoadSystem.applyLoadedState(w.SaveLoadSystem.loadGame(1).gameState);
    expect(w.AwardsSystem.campaign(film.id)).toBe(false);
    expect(state.cash).toBe(before - 5000);
    w.Honors.render();
    expect(w.document.querySelector('[data-screen]')).toBeNull();
    expect(w.document.querySelector('.honor-campaign').textContent).toContain(film.title);
});

test('the campaign receipt reports exactly which races flipped on otherwise identical ballots', () => {
    function season(screen) {
        const { window: w, state } = createGame();
        const film = picture();
        film.finalQuality = film.scriptQuality = film.castChemistry = film.directorSkill = 81;
        film.leadActors[0].starPower = 81;
        state.completedFilms.push(film);
        state.runSeed = 2;
        if (screen) w.AwardsSystem.campaign(film.id);
        state.currentDate = new w.Date(1934, 2, 2);
        state.gameYear = 1934;
        const ballot = w.AwardsSystem.triggerOscarCeremony(state, true);
        w.Honors.showCeremony(ballot, true);
        return { ballot, copy: w.document.querySelector('.honor-swing').textContent };
    }
    const standard = season(false);
    const screened = season(true);
    expect(standard.ballot.closestMiss.withinReach).toBe(true);
    expect(standard.copy).toContain('A private screening');
    expect(screened.ballot.playerNominations).toBe(standard.ballot.playerNominations + 1);
    const lostPlace = standard.ballot.nominations.best_director.at(-1).title;
    expect(screened.ballot.screeningChanges).toEqual([{category: 'Best Director', displaced: lostPlace}]);
    expect(screened.copy).toContain(lostPlace);
    expect(screened.ballot.winners.best_picture).toEqual(standard.ballot.winners.best_picture);
});

test('each March ballot scores once and replays without changing the studio', () => {
    const { window: w, state } = createGame();
    const film = picture();
    state.completedFilms.push(film);
    state.currentDate = new w.Date(1934, 2, 2);
    state.gameYear = 1934;
    const academy = w.AwardsSystem;
    expect(academy.shouldTriggerOscars(state)).toBe(true);
    const ballot = academy.triggerOscarCeremony(state);
    expect(academy.shouldTriggerOscars(state)).toBe(false);
    expect(Object.keys(ballot.winners)).toHaveLength(6);
    const lead = ballot.nominations.best_actress.find(n => n.id === film.id);
    expect(lead.person).toBe('Jo Knight');
    expect(lead.distribution).toBeUndefined();
    expect(ballot.nominations.best_actor.some(n => n.id === film.id)).toBe(false);
    expect(ballot.nominations.best_director.find(n => n.id === film.id).person).toBe('H. Fair');
    const results = { ...state.stats, reputation: state.reputation };
    const get = selector => w.document.querySelector(selector);
    expect(get('.honor-program').textContent).toContain(film.title);
    expect(get('.honor-program lark')).toBeNull();
    get('[data-honor="next"]').click();
    get('[data-honor="skip"]').click();
    expect(get('.honor-program').textContent).toContain('Cavalcade');
    get('[data-honor="next"]').click();
    w.Honors.render();
    get('[data-category="genre"]').click();
    expect(w.document.querySelectorAll('#achievements-grid article')).toHaveLength(3);
    get('[data-ballot="1934"]').click();
    expect(get('.honor-program').textContent).toContain('Cavalcade');
    expect(academy.triggerOscarCeremony(state)).toBe(ballot);
    expect(state.oscarCeremonies).toHaveLength(1);
    expect({ ...state.stats, reputation: state.reputation }).toEqual(results);
    expect(state.stats.oscarNominations).toBe(film.oscarNominations);
    expect(state.stats.oscarsWon).toBe(film.oscarWins);
});

test('greenlight credit belongs to its studio and follows the saved game', () => {
    const game = createGame();
    const w = game.window;
    const badges = () => w.AchievementSystem.getUnlockedAchievements().map(a => a.id);
    expect(game.greenlight(game.availableScripts()[0])).toBeTruthy();
    expect(badges()).toContain('first_film');
    expect(w.SaveLoadSystem.saveGame(1, game.state).success).toBe(true);
    w.HollywoodMogul.startNewGameWithScenario('classic_start');
    expect(badges()).toEqual([]);
    w.SaveLoadSystem.applyLoadedState(w.SaveLoadSystem.loadGame(1).gameState);
    expect(badges()).toContain('first_film');
    w.AchievementSystem.checkAchievements(game.state);
    expect(game.state.achievementsUnlocked.filter(r => r.id === 'first_film')).toHaveLength(1);
});

test('the 1949 slate receives its final ballot before the epilogue', () => {
    const game = createGame();
    const state = game.state;
    const film = picture(1949);
    film.phase = 'completed';
    state.completedFilms.push(film);
    state.currentDate = new game.window.Date(1949, 11, 30);
    state.gameYear = 1949;
    game.tickWeek();
    expect(game.errors).toEqual([]);
    expect(state.endingType).toBe('survived');
    expect(state.oscarCeremonies).toHaveLength(1);
    expect(state.oscarCeremonies[0]).toMatchObject({year: 1950, honoringYear: 1949, eligible: 1});
    expect(film.oscarNominations).toBeGreaterThan(0);
    expect(state.legacy.score).toBeGreaterThanOrEqual(film.oscarWins * 250);
});

test('the final retrospective follows collaborators, approved cuts, and the last ballot without advancing time', () => {
    const { window: w, state } = createGame();
    const get = selector => w.document.querySelector(selector);
    const first = picture(1933), last = picture(1949);
    first.id = 'debut';
    first.title = 'An Early Try';
    first.screening = { artistId: 'jo', artist: 'Jo Knight', choice: 'Walk out.', week: 20 };
    last.screening = { artistId: 'jo', artist: 'Jo Knight', choice: 'Lock the door.', week: 886 };
    state.completedFilms.push(first, last);
    state.currentDate = new w.Date(1950, 0, 1);
    state.gameYear = 1950;
    w.AwardsSystem.closeFinalSeason(state);
    state.gameEnded = true;
    const stats = JSON.stringify(state.stats);
    get('[data-retrospective]').click();
    expect(get('.hon-retro').textContent).toContain('H. Fair and Jo Knight made 2 pictures');
    get('.retro-title [data-reel="1"]').click();
    expect(get('.retro-copy').textContent).toContain('Lock the door.');
    expect(get('.retro-print lark')).toBeNull();
    get('.retro-copy [data-reel]').click();
    expect(get('.retro-print').textContent).toContain(first.title);
    get('.hon-retro [data-panel="ballot"]').click();
    expect(get('.hon-retro .honor-program').textContent).toContain('1950');
    get('[data-retro-close]').click();
    expect(get('.hon-retro')).toBeNull();
    expect(JSON.stringify(state.stats)).toBe(stats);
});
