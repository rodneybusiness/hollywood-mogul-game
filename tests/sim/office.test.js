/**
 * The desk in the front office: the production board, the rest of the town on
 * the same calendar, and the paper. It may read the books and never write them.
 *
 * @jest-environment node
 */
'use strict';

const { createGame } = require('./harness');

const HOSTILE = '<img src=x onerror=alert(1)>';

describe('the production board', () => {
    let game, w, s, day;
    const draw = more => {
        const box = w.document.createElement('div');
        box.innerHTML = w.FrontOffice.board(s, { cuts: [], ready: [], free: 1, ...more });
        return box;
    };
    const inWork = (title, phase, more) => ({
        id: 'f-' + title, title, genre: 'noir', phase, weeksInCurrentPhase: 1, totalWeeks: 6, delayWeeks: 0,
        schedule: { DEVELOPMENT: 2, PRE_PRODUCTION: 3, PRINCIPAL_PHOTOGRAPHY: 4, POST_PRODUCTION: 6, DISTRIBUTION_PREP: 2 },
        originalBudget: 75000, director: { name: 'Sid Roper' }, leadActors: [{ name: 'Ruth Lake' }], ...more
    });
    beforeEach(() => {
        game = createGame({ seed: 31 });
        w = game.window;
        s = game.state;
        s.currentDate = new w.Date(1934, 5, 3);
        day = weeks => new w.Date(1934, 5, 3 + 7 * weeks);
    });

    test('the ready date agrees with the production office', () => {
        const film = inWork('Midnight Rain', 'PRINCIPAL_PHOTOGRAPHY');
        s.activeFilms.push(film);
        expect(w.FrontOffice.timetable(film).ready).toBe(3 + 6 + 2);
        const row = draw().querySelector('.bd-row');
        expect(row.textContent).toContain('ready about Aug 19');
        expect([...row.querySelectorAll('.bd-strip')].map(x => x.textContent)).toEqual(['Script', 'Sets', 'Shooting', 'Cutting', 'Prints']);
    });

    test('a delay moves everything after it', () => {
        const film = inWork('Midnight Rain', 'PRINCIPAL_PHOTOGRAPHY', { delayWeeks: 2 }), { parts, ready } = w.FrontOffice.timetable(film);
        expect(ready).toBe(13);
        parts.slice(1).forEach((p, i) => expect(p.from).toBe(parts[i].to));
    });

    test('a picture in theaters shows what has been paid, and keeps the rest to itself', () => {
        const film = inWork('Ten to Two', 'COMPLETED', { originalBudget: 75000, scriptQuality: 78 });
        s.completedFilms.push(film);
        w.BoxOfficeSystem.releaseFilm(film.id, 'limited');
        w.BoxOfficeSystem.processWeeklyBoxOffice();
        const run = film.distribution.boxOfficeResults, row = draw().querySelector('.bd-row.playing');
        const dollars = n => '$' + Math.round(n).toLocaleString('en-US');
        expect(row.textContent).toContain(dollars(run.weeks[0].grossRevenue));
        expect(row.querySelectorAll('.bd-take')).toHaveLength(1);
        run.weeks.slice(1).forEach(week => expect(row.innerHTML).not.toContain(dollars(week.grossRevenue)));
        expect(row.innerHTML).not.toContain(dollars(run.totalGross));
    });

    test('rivals share the calendar, and a picture in your genre is marked', () => {
        s.activeFilms.push(inWork('Midnight Rain', 'POST_PRODUCTION'));
        const rival = Object.values(s.rivalStudios)[0];
        rival.activeProductions = [
            { title: 'Shadow Street', genre: 'Noir', productionLength: 14, weeksInProduction: 4 },
            { title: 'Hoofbeats', genre: 'western', productionLength: 14, weeksInProduction: 4 }
        ];
        rival.upcomingReleases = [{ title: 'Second Violin', genre: 'musical', completionDate: day(-1), scheduledRelease: day(2) }];
        const town = draw(), find = title => [...town.querySelectorAll('.bd-rival')].find(x => x.textContent.startsWith(title));
        expect(find('Shadow Street').classList.contains('clash')).toBe(true);
        expect(find('Hoofbeats').classList.contains('clash')).toBe(false);
        expect(find('Second Violin').textContent).toContain('opens Jun 17');
        expect(town.querySelector('.bd-key').textContent).toContain('16%');
        // Nothing in the same lane may overlap.
        const lanes = {};
        for (const strip of [find('Shadow Street'), find('Hoofbeats'), find('Second Violin')]) {
            const [, lane, left, width] = strip.getAttribute('style').match(/--lane:(\d+);left:([\d.]+)%;width:([\d.]+)%/);
            (lanes[lane] ||= []).push([+left, +left + +width]);
        }
        Object.values(lanes).forEach(row => row.sort((a, b) => a[0] - b[0]).slice(1).forEach((x, i) => expect(x[0]).toBeGreaterThanOrEqual(row[i][1])));
    });

    test('the warning about clashes is the rule the box office applies', () => {
        const mine = inWork('Midnight Rain', 'COMPLETED'), rival = Object.values(s.rivalStudios)[0];
        const alone = w.BoxOfficeSystem.getBookingCalendar(mine)[0].overlap;
        rival.completedFilms.push({ title: 'Shadow Street', genre: 'noir', releaseDate: s.currentDate, boxOfficeGross: 90000 });
        expect(w.BoxOfficeSystem.getBookingCalendar(mine)[0].overlap - alone).toBeCloseTo(.16);
    });

    test('the standings count this year’s openings and nothing still to come', () => {
        Object.values(s.rivalStudios).forEach(r => { r.completedFilms = []; });
        const rival = Object.values(s.rivalStudios)[0];
        rival.completedFilms = [
            { title: 'Then', releaseDate: new w.Date(1933, 10, 5), boxOfficeGross: 700000 },
            { title: 'Now', releaseDate: day(-3), boxOfficeGross: 410000 },
            { title: 'Next', releaseDate: day(3), boxOfficeGross: 900000 }
        ];
        const table = w.FrontOffice.standings(s);
        expect(table).toHaveLength(5);
        expect(table[0]).toMatchObject({ name: rival.nickname, gross: 410000, out: 1 });
        expect(table.find(x => x.mine)).toMatchObject({ gross: 0, out: 0 });
    });

    test('decisions come first, each with its own button', () => {
        const cut = inWork('Midnight Rain', 'POST_PRODUCTION'), ready = inWork('Ten to Two', 'COMPLETED');
        s.activeFilms.push(cut, inWork('Long Shift', 'PRE_PRODUCTION'));
        s.completedFilms.push(ready);
        const rows = [...draw({ cuts: [cut], ready: [ready], free: 0 }).querySelectorAll('.bd-row:not(.town)')];
        expect(rows.map(r => r.querySelector('h4').textContent)).toEqual(['Midnight Rain', 'Ten to Two', 'Long Shift']);
        expect(rows[0].querySelector('[data-office="cut"]').dataset.id).toBe(cut.id);
        expect(rows[1].querySelector('[data-office="release"]').dataset.id).toBe(ready.id);
    });

    test('names cannot smuggle markup onto the desk', () => {
        s.studioName = HOSTILE;
        s.activeFilms.push(inWork(HOSTILE, 'PRE_PRODUCTION'));
        const rival = Object.values(s.rivalStudios)[0];
        rival.nickname = HOSTILE;
        rival.color = 'red" onload="alert(1)';
        rival.activeProductions = [{ title: HOSTILE, genre: HOSTILE, productionLength: 14, weeksInProduction: 4 }];
        const box = draw();
        box.innerHTML += w.FrontOffice.paper(s);
        expect(box.querySelector('img[src="x"], [onload], [onerror]')).toBeNull();
        expect(box.textContent).toContain(HOSTILE);
    });

    test('looking at the desk changes nothing on it', () => {
        s.activeFilms.push(inWork('Midnight Rain', 'POST_PRODUCTION'));
        const before = JSON.stringify(s);
        const first = draw().innerHTML + w.FrontOffice.paper(s);
        expect(draw().innerHTML + w.FrontOffice.paper(s)).toBe(first);
        expect(JSON.stringify(s)).toBe(before);
        expect(first).not.toMatch(/NaN|undefined|Invalid Date/);
        expect(game.errors || []).toEqual([]);
    });
});

test('a full career never leaves the board with a broken date or an unnamed company', () => {
    const game = createGame({ seed: 9 }), w = game.window, s = game.state;
    for (let week = 0; week < 160 && !s.gameEnded; week++) {
        w.HollywoodMogul.advanceTime('week');
        if (week % 8) continue;
        const html = w.FrontOffice.board(s, { cuts: [], ready: [], free: 2 }) + w.FrontOffice.paper(s);
        expect(html).not.toMatch(/NaN|undefined|Invalid Date|null/);
    }
});
