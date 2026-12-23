/**
 * @jest-environment node
 *
 * The four mornings the business changed, the January the prices went up, and
 * the last screen: what they say, that they are right, and that nobody playing
 * without a screen has to sit through them.
 */
const { createGame } = require('./harness');

const IDS = ['hays_code_enforced', 'pearl_harbor', 'wwii_ends', 'television_threat'];
const at = (game, year, month) => {
    game.state.currentDate = new game.window.Date(year, month - 1, 2);
    game.state.gameYear = year;
};

describe('the turning points', () => {
    const game = createGame({ seed: 5 }), w = game.window, s = game.state;

    test('each belongs to a dispatch, a painting in the vault and a record on the shelf', () => {
        expect(Object.keys(w.TurningPoints.POINTS)).toEqual(IDS);
        for (const id of IDS) {
            const point = w.TurningPoints.POINTS[id], event = w.HistoricalEvents.getEventById(id);
            expect(event).toBeTruthy();
            expect(point.when).toContain(String(event.year));
            expect(require('fs').existsSync(require('path').join(__dirname, '../../assets/art/scene-' + point.scene + '.js'))).toBe(true);
            expect(w.AudioSystem.RECORDS[point.record]).toBeTruthy();
            if (point.sound) expect(w.AudioSystem.SFX_SPECS[point.sound]).toBeTruthy();
        }
    });

    test('the bill lists everything that changed that month', () => {
        const bill = id => Object.fromEntries(w.TurningPoints.plan(id, s).bill.map(b => [b.what, b.much]));
        expect(bill('hays_code_enforced')).toMatchObject({ 'Every script needs the seal': '' });
        expect(bill('pearl_harbor')).toMatchObject({ 'Leading men will be drafted': '', 'Production costs': '−5%' });
        // V-J Day is a second dispatch in the same month; its box office belongs on this bill too.
        expect(bill('wwii_ends')).toMatchObject({ 'The leading men come home': '', 'Ticket sales': '+8%' });
        expect(bill('television_threat')).toMatchObject({ 'Ticket sales': '−15%' });
    });

    test('the desk is read by the censor who will actually read it', () => {
        at(game, 1934, 7);
        const says = scripts => { s.availableScripts = scripts; return w.TurningPoints.plan('hays_code_enforced', s).yours; };
        const clean = { title: 'Sunday at Home', genre: 'comedy', description: 'A family has lunch.', themes: [], censorRisk: 0 };
        expect(says([clean])).toMatch(/would trouble him/);
        const real = createGame({ seed: 5 });
        at(real, 1934, 7);
        const pool = real.state.availableScripts.filter(x => x.available !== false && !x.optioned);
        const read = pool.map(x => real.window.CensorshipSystem.evaluateScript(x, real.state));
        const line = real.window.TurningPoints.plan('hays_code_enforced', real.state).yours;
        if (read.some(r => !r.approved)) expect(line).toMatch(/will not pass as written/);
        else if (read.some(r => r.violations.length)) expect(line).toMatch(/would like a word/);
        else expect(line).toMatch(/would trouble him/);
    });

    test('only people who worked here and are of an age are sent for', () => {
        const actors = Object.values(w.TalentRoster.ACTORS), due = actors.filter(a => a.draftRisk), safe = actors.find(a => !a.draftRisk);
        const say = (...cast) => {
            s.completedFilms = cast.map((a, i) => ({ id: i, title: 'Picture ' + i, leadActors: [{ name: a.name }] }));
            return w.TurningPoints.plan('pearl_harbor', s).yours;
        };
        expect(say(safe)).toMatch(/asked for the trucks/);
        expect(say(due[0])).toBe(due[0].name + ' has signed the papers, and will not be working for you until it is over.');
        expect(say(due[0], due[1], safe)).toMatch(new RegExp('^' + due[0].name + ' and ' + due[1].name + ' have signed'));
        s.completedFilms = [];
    });

    test('a career played without a screen is not stopped by any of them', () => {
        const run = createGame({ seed: 6 });
        at(run, 1934, 6);
        for (let i = 0; i < 9; i++) run.tickWeek();
        expect(run.state.historicalEvents.map(e => e.id)).toContain('hays_code_enforced');
        expect(run.window.document.querySelector('.tp-slip')).toBeNull();
        expect(run.errors).toEqual([]);
    });

    test('at the desk the slip comes up, says the same thing, and goes back to work', () => {
        const run = createGame({ seed: 6 }), d = run.window.document;
        run.state.interactiveCuts = true;
        run.window.Stage.set = () => Promise.resolve(null);   // a machine that cannot hang the painting
        run.window.EventBus.emit('history:event', run.window.HistoricalEvents.getEventById('television_threat'));
        const slip = d.querySelector('#modal-overlay:not(.hidden) .tp-slip');
        expect(slip.textContent).toContain('Count the Blue Windows');
        expect(slip.textContent).toContain('−15%');
        slip.querySelector('button').click();
        expect(d.querySelector('#modal-overlay').classList.contains('hidden')).toBe(true);
    });

    test('the January an era turns, the wire says what went up', () => {
        for (const [year, detail] of [
            [1935, 'Ticket prices +10% · Overhead +10% · Prints and advertising +20%'],
            [1942, 'Ticket prices +18% · Overhead +9% · Prints and advertising +8%'],
            [1946, 'Ticket prices +15% · Overhead +17% · Prints and advertising +15%']
        ]) {
            s.currentEvents = [];
            w.EventBus.emit('era:changed', { year });
            expect(s.currentEvents.at(-1)).toMatchObject({ message: 'New Year, new prices', detail });
        }
    });
});

describe('the last screen', () => {
    const film = (id, title, gross, extra = {}) => ({ id, title, genre: 'drama', distribution: { strategy: 'wide' }, totalGross: gross, ...extra });
    const game = createGame({ seed: 8 }), w = game.window, s = game.state, d = w.document;
    w.BoxOfficeSystem.getSettlement = f => ({ gross: f.totalGross });
    const end = (ending, over) => {
        Object.assign(s, { gameYear: 1950, currentDate: new w.Date(1950, 0, 3), longTermEffects: [], legacy: { score: 2100, tier: 'A Major Studio' }, equityLoss: 0 }, over);
        w.LastScreen.show(s, ending);
        return d.getElementById('final-stats');
    };

    test('it remembers the biggest pictures, one to a painting, and opens them', () => {
        s.completedFilms = [film(1, 'Small Change', 1e4), film(2, 'City of Shadows', 9e5), film(3, 'Scarface Nation', 7e5), film(4, 'City of Shadows', 8e5)];
        const hung = [...end('survived').querySelectorAll('.ls-sheets [data-retrospective]')].map(b => b.dataset.retrospective);
        expect(hung.slice(0, 2)).toEqual(['2', '3']);
        expect(hung).not.toContain('4');
        expect(d.getElementById('final-stats').textContent).toContain('City of Shadows, $900,000');
    });

    test('what is said depends on what was done', () => {
        s.stats.yearsSurvived = 17.01;
        const says = (ending, over) => end(ending, over).querySelector('.epilogue-reel').textContent;
        expect(says('survived', { longTermEffects: ['blacklisted'] })).toMatch(/you gave it yours/);
        expect(says('survived', { longTermEffects: ['cooperative_witness'] })).toMatch(/cross the street/);
        expect(says('survived', { legacy: { score: 400, tier: 'A Working Studio' } })).toMatch(/through the Code, the war, the strikes and the Decree/);
        s.stats.yearsSurvived = 3;
        expect(says('survived', { legacy: { score: 400, tier: 'A Working Studio' } })).toMatch(/through the strikes, the hearings and the Decree/);
        s.stats.yearsSurvived = 4.8;
        s.stats.filmsProduced = 1;
        expect(says('bankruptcy', { gameYear: 1937, legacy: null })).toMatch(/lit for four years, and one picture went out/);
        expect(says('bankruptcy', { gameYear: 1935, legacy: null })).toMatch(/two paragraphs/);
        s.completedFilms[1].oscarWins = 2;
        expect(says('survived')).toMatch(/“City of Shadows” won two statuettes/);
    });

    test('nothing on it is missing or half finished, even for a studio that made nothing', () => {
        s.completedFilms = [];
        s.stats = { ...s.stats, yearsSurvived: .4, filmsProduced: 0, boxOfficeTotal: 0, oscarsWon: 0 };
        for (const ending of ['survived', 'bankruptcy']) {
            end(ending, { gameYear: 1938, legacy: null });
            const text = d.getElementById('game-over-screen').textContent;
            expect(text).not.toMatch(/undefined|NaN|null/);
            expect(text).toMatch(/Under a year/);
        }
        w.LastScreen.hide();
        expect(d.getElementById('game-over-screen').classList.contains('hidden')).toBe(true);
    });
});

test('the name of the era changes on the day the business did', () => {
    const { window } = createGame({ seed: 5 });
    const era = date => window.TimeSystem.getPeriodOn(new window.Date(date + 'T12:00:00')).key;
    expect(era('1934-06-30')).toBe('PRE_CODE');
    expect(era('1934-07-01')).toBe('GOLDEN_AGE');
    expect(era('1941-12-06')).toBe('GOLDEN_AGE');
    expect(era('1941-12-07')).toBe('WAR_YEARS');
    expect(era('1945-08-13')).toBe('WAR_YEARS');
    expect(era('1945-08-14')).toBe('POST_WAR');
    expect(era('1949-12-31')).toBe('POST_WAR');
});
