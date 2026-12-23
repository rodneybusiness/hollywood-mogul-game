/**
 * @jest-environment node
 *
 * Pinnacle News reads the calendar, the books and the rival lots. These hold it
 * to four stories a month, to footage that exists, to lines that fit on the
 * screen, and to leaving the game exactly as it found it.
 */

const fs = require('fs');
const path = require('path');
const { createGame } = require('./harness');

const ART = path.join(__dirname, '../../assets/art');
const has = {};
/** Every still the reel can ask for, straight from the packs it ships with. */
function shelf(pack) {
    return has[pack] ||= new Set([...fs.readFileSync(path.join(ART, pack + '.js'), 'utf8').matchAll(/["']?([\w/~-]+)["']?:\s*["']/g)].map(m => m[1].replace(/^.*\//, '')));
}
const ROOMS = ['banquet', 'cutting-room', 'office-night'];
/** The picture and its depth plate, which the camera needs to move through it. */
const filmed = (key, w) => {
    const pack = ROOMS.includes(key) ? 'scene-' + key : /\d$/.test(key) && key !== 'hearing2' ? w.FOOTAGE.pack(key) : 'newsreel';
    return shelf(pack).has(key) && shelf(pack).has(key + '~');
};

const on = (game, year, month) => Object.create(game.state, { gameYear: { value: year }, currentDate: { value: new Date(year, month, 12) } });
const words = reel => reel.stories.flatMap(x => [x.place, x.title, x.text]).join(' ');

/** A studio with a few pictures behind it, some in work and rivals up and running. */
function working(seed = 11, weeks = 70) {
    const game = createGame({ seed, scenario: 'classic_start' });
    for (let week = 0; week < weeks; week++) {
        game.state.cash = Math.max(game.state.cash, 900000);
        const script = game.availableScripts()[0];
        if (script && game.state.activeFilms.length < 2) game.greenlight(script);
        game.pendingReleases().forEach((film, i) => game.release(film, i % 3 === 2 ? 'sell' : 'wide'));
        game.tickWeek();
    }
    return game;
}

describe('Pinnacle News', () => {
    const game = working(), w = game.window, { Newsreel, PinnacleNews } = w;

    test('there are four stories every month from 1933 to 1949, with footage for each', () => {
        for (let year = 1933; year < 1950; year++) for (let month = 0; month < 12; month++) {
            const reel = Newsreel.issue(on(game, year, month)), where = reel.label;
            expect([where, reel.stories.length]).toEqual([where, 4]);
            expect(words(reel)).not.toMatch(/undefined|NaN|null|\[object|%/);
            for (const x of reel.stories) {
                expect([where, x.shot, filmed(x.shot, w)]).toEqual([where, x.shot, true]);
                expect(x.text.length).toBeLessThanOrEqual(130);
                if (x.first && x.first !== 'lot' && x.first !== 'front') expect(filmed(x.first, w)).toBe(true);
            }
        }
    });

    test('the footage check knows a missing still when it sees one', () => {
        expect(shelf('newsreel').size).toBe(48);
        expect([filmed('aerial', w), filmed('drama0', w), filmed('balloon', w), filmed('drama9', w)]).toEqual([true, true, false, false]);
    });

    test('a month with bad news in it carries no jokes', () => {
        const light = new Set([...PinnacleNews.DRAWER.map(x => x[3]), ...Object.values(PinnacleNews.LAST).map(x => x[4])]);
        const grave = w.HistoricalEvents.HISTORICAL_EVENTS.filter(e => e.grave);
        expect(grave.length).toBeGreaterThan(10);
        for (const e of grave) {
            const reel = Newsreel.issue(on(game, e.year, e.month - 1));
            expect([e.id, reel.grave, reel.slogan]).toEqual([e.id, true, '']);
            expect(reel.stories.filter(x => light.has(x.text)).map(x => x.title)).toEqual([]);
            expect(reel.stories[1].text).toBe(w.HistoricalEvents.getEventById(reel.stories[0].id).then.text);
        }
    });

    test('everything written ahead fits on the screen', () => {
        const cards = [...PinnacleNews.DRAWER.map(x => [x[2], x[3]]), ...Object.values(PinnacleNews.LAST).map(x => [x[3], x[4]])];
        expect(cards.filter(([title, text]) => title.length > 34 || text.length > 104)).toEqual([]);
        expect(Object.keys(PinnacleNews.LAST).map(Number)).toEqual(Array.from({ length: 17 }, (_, i) => 1933 + i));
        expect(new Set(cards.map(c => c[1])).size).toBe(cards.length);
    });

    test('running it changes nothing and spends no luck', () => {
        const before = JSON.stringify(game.state), luck = w.Math.random;
        w.Math.random = () => { throw new Error('the newsreel rolled the dice'); };
        try {
            const first = Newsreel.issue(game.state);
            expect(JSON.stringify(Newsreel.issue(game.state))).toBe(JSON.stringify(first));
            Newsreel.year(game.state, 1933);
            Newsreel.career(game.state);
            Newsreel.card(game.state);
        } finally { w.Math.random = luck; }
        expect(JSON.stringify(game.state)).toBe(before);
    });

    test('the studio is in every issue, once, and a picture is news in one of them', () => {
        const fresh = createGame({ seed: 5, scenario: 'classic_start' }), seen = {};
        for (let week = 0, last = ''; week < 100; week++) {
            const s = fresh.state;
            s.cash = Math.max(s.cash, 900000);
            const script = fresh.availableScripts()[0];
            if (script && s.activeFilms.length < 2) fresh.greenlight(script);
            fresh.pendingReleases().forEach(film => fresh.release(film, 'wide'));
            fresh.tickWeek();
            const reel = fresh.window.Newsreel.issue(s);
            expect(reel.stories.filter(x => x.own)).toHaveLength(1);
            const shots = reel.stories.filter(x => x.title).map(x => x.shot);
            expect(new Set(shots).size).toBeGreaterThanOrEqual(shots.length - 1);
            const front = reel.stories.find(x => x.first === 'front');
            if (front) (seen[front.film.title] ||= new Set()).add(reel.key);
            last = reel.key;
        }
        expect(Object.keys(seen).length).toBeGreaterThan(4);
        expect(Object.entries(seen).filter(([, issues]) => issues.size > 1).map(([title]) => title)).toEqual([]);
    });

    test('the year and the career play for a studio that never opened a picture', () => {
        const empty = createGame({ seed: 2, scenario: 'classic_start' });
        for (const reel of [empty.window.Newsreel.year(empty.state, 1933), empty.window.Newsreel.career(empty.state),
            ...Array.from({ length: 17 }, (_, i) => Newsreel.year(game.state, 1933 + i)), Newsreel.career(game.state)]) {
            expect([reel.label, reel.stories.length]).toEqual([reel.label, 4]);
            expect(words(reel)).not.toMatch(/undefined|NaN|null|\[object/);
            reel.stories.forEach(x => expect([x.shot, filmed(x.shot, w)]).toEqual([x.shot, true]));
        }
    });

    test('the desk shows the frame but offers no projector where there is none', () => {
        expect(Newsreel.can()).toBe(false);
        const card = Newsreel.card(game.state);
        expect(card).toContain('Pinnacle News');
        expect(card).not.toContain('<button');
        expect(game.errors).toEqual([]);
    });
});

test('no two studios release the same picture within eight years', () => {
    const game = createGame({ seed: 9, scenario: 'classic_start' }), titles = Object.values(game.window.RIVAL_TITLES).flat();
    expect(new Set(titles).size).toBe(titles.length);
    while (!game.state.gameEnded) { game.state.cash = 9e8; game.tickWeek(); }
    const opened = Object.values(game.state.rivalStudios).flatMap(r => r.completedFilms)
        .map(f => [f.title, new Date(f.releaseDate).getTime()]).sort((a, b) => a[1] - b[1]);
    expect(opened.length).toBeGreaterThan(300);
    const last = {}, soon = [];
    for (const [title, at] of opened) {
        if (at - last[title] < 8 * 365 * 86400000) soon.push(title);
        last[title] = at;
    }
    expect(soon).toEqual([]);
});
