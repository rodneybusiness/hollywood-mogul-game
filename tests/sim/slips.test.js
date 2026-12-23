/**
 * @jest-environment node
 *
 * The slips that land on your desk: things that go wrong on a picture, things
 * that go wrong with the studio, and scenes from the set. What is printed under
 * a choice has to be what the choice does, once, to the picture it is about.
 */
const fs = require('fs'), path = require('path');
const { createGame } = require('./harness');

const PRESS = path.join(__dirname, '../../assets/images/press');
const photographed = key => fs.existsSync(path.join(PRESS, key + '.webp'));

/** A studio with one picture on the floor and the lights on. */
function onTheFloor(options = {}) {
    const game = createGame({ seed: 21, ...options }), w = game.window, s = game.state;
    const script = s.availableScripts.find(x => x.available !== false);
    const film = w.ProductionSystem.greenlightScript(script.id, {}).film;
    s.interactiveCuts = true;
    s.cash = 900000;
    film.phase = 'PRINCIPAL_PHOTOGRAPHY';
    const card = () => w.document.querySelector('#modal-overlay:not(.hidden) .slip');
    const event = id => w.EventSystem.triggerEvent(w.EventSystem.getEventById(id), film, s);
    const crisis = (id, more = {}) => {
        s.pendingCrisis = { id, filmId: film.id, subject: film.leadActors[0].name, ...more };
        (s.crises ||= []).push({ id, resolved: false, year: s.gameYear, month: 1, title: 'x', week: s.gameWeek });
        w.CrisisSystem.resume(s);
    };
    return { game, w, s, film, card, event, crisis, say: i => card().querySelector(`[data-say="${i}"]`) };
}
const words = node => node.textContent.replace(/\s+/g, ' ').trim();

describe('the stories', () => {
    const { w, s, film } = onTheFloor();

    test('all fifty have a photograph, a phase to happen in and something to say', () => {
        expect(w.STUDIO_EVENTS).toHaveLength(50);
        expect(new Set(w.STUDIO_EVENTS.map(e => e.id)).size).toBe(50);
        for (const e of w.STUDIO_EVENTS) {
            expect([e.id, photographed(e.photo)]).toEqual([e.id, true]);
            expect(e.when.split(' ').every(x => ['prep', 'shoot', 'post', 'lab'].includes(x))).toBe(true);
            expect(e.odds).toBeGreaterThan(0);
            expect(e.choices.length).toBeGreaterThanOrEqual(2);
            for (const [say, effects, came] of e.choices) {
                expect(say.length).toBeLessThan(60);
                expect(Array.isArray(came)).toBe(!!effects.gamble);
                expect([].concat(came).every(line => line.length > 5)).toBe(true);
            }
        }
    });

    test('no blank is left unfilled, whoever the star is', () => {
        const star = film.leadActors[0];
        for (const gender of ['male', 'female', undefined]) {
            film.leadActors = [{ ...star, gender }];
            for (const e of w.STUDIO_EVENTS) {
                for (const line of [e.title, e.text, ...e.choices.flatMap(([say, , came]) => [say, ...[].concat(came)])]) {
                    const said = w.EventSystem.fill(line, film, s, { actor: { name: 'Vera King' } });
                    expect(said).not.toMatch(/[{}]|undefined|null|NaN/);
                }
            }
        }
        film.leadActors = [star];
    });

    test('every story can still happen to somebody', () => {
        expect(film.budget).toBeGreaterThan(0);
        const seen = new Set(), was = { ...film };
        // a big picture with a name in it; the small ones get fewer kinds of trouble
        Object.assign(film, { budget: 250000, hasFemaleLead: true, leadActors: [{ ...film.leadActors[0], starPower: 80 }] });
        const genres = ['gangster', 'drama', 'musical', 'comedy', 'western', 'horror', 'romance', 'mystery', 'adventure', 'biography', 'noir', 'war', 'thriller', 'sci_fi', 'crime', 'action'];
        for (const [year, month] of [[1933, 2], [1935, 5], [1943, 4], [1948, 8]]) {
            s.gameYear = year;
            s.currentDate = new w.Date(year, month, 1);
            s.censorshipActive = year > 1933;
            s.warActive = year === 1943;
            s.huacActive = year === 1948;
            for (const phase of ['PRE_PRODUCTION', 'PRINCIPAL_PHOTOGRAPHY', 'POST_PRODUCTION', 'DISTRIBUTION_PREP']) for (const genre of genres) for (const isColor of [true, false]) {
                Object.assign(film, { phase, genre, isColor, hasRomanticPlot: true, hasLocation: true });
                w.EventSystem.getEligibleEvents(s, film).forEach(e => seen.add(e.id));
            }
        }
        Object.assign(film, was);
        expect(w.STUDIO_EVENTS.map(e => e.id).filter(id => !seen.has(id))).toEqual([]);
    });

    test('the studio’s own troubles and every scene from the set are photographed too', () => {
        for (const c of Object.values(w.CrisisSystem.CRISIS_SCENARIOS)) {
            for (const story of [c, ...(c.again || [])]) expect([story.title, photographed(story.photo)]).toEqual([story.title, true]);
            for (const choice of c.choices) expect(choice.say && choice.after && choice.id).toBeTruthy();
        }
        const deck = [...fs.readFileSync(path.join(__dirname, '../../js/systems/production.js'), 'utf8').matchAll(/scene\('([a-z-]+)'( \+ hers)?, '([^']+)'/g)];
        expect(deck.length).toBe(25);
        for (const [, key, hers, title] of deck) {
            expect([title, photographed(key)]).toEqual([title, true]);
            if (hers) expect([title, photographed(key + '-hers')]).toEqual([title, true]);
        }
    });
});

describe('a story on your desk', () => {
    test('says what it will cost, does exactly that, once, and tells you how it went', () => {
        const { w, s, film, card, event, say, game } = onTheFloor();
        const story = w.STUDIO_EVENTS.find(e => e.when.includes('shoot') && !e.needs && e.choices.some(([, x]) => x.cost > 0 && x.quality > 0 && x.weeks > 0 && !x.gamble && !x.recast));
        const index = story.choices.findIndex(([, x]) => x.cost > 0 && x.quality > 0 && x.weeks > 0 && !x.gamble && !x.recast);
        const [, effects] = story.choices[index];
        event(story.id);
        expect(s.pendingIncident).toEqual({ eventId: story.id, filmId: film.id });
        expect(words(say(index))).toContain('$' + effects.cost.toLocaleString('en-US'));
        expect(words(say(index))).toContain('+' + effects.quality + ' quality');
        const before = { cash: s.cash, quality: film.currentQuality, delay: film.delayWeeks || 0 };
        const first = say(index);
        first.click();
        first.click();
        expect(s.cash).toBe(before.cash - effects.cost);
        expect(film.currentQuality).toBe(Math.min(100, before.quality + effects.quality));
        expect(film.delayWeeks).toBe(before.delay + effects.weeks);
        expect(s.pendingIncident).toBeUndefined();
        expect(film.eventChoice).toMatchObject({ id: story.id });
        expect(card().className).toContain('slip-after');
        expect(words(card())).toContain(film.eventChoice.outcome.replace(/\s+/g, ' '));
        card().querySelector('button').click();
        expect(card()).toBeNull();
        expect(game.errors).toEqual([]);
    });

    test('a new star goes on the poster, and a new director behind the camera', () => {
        const { w, film, event, say, card } = onTheFloor();
        const star = film.leadActors[0].name, chief = film.director.name;
        event('director_star_feud');
        const both = w.STUDIO_EVENTS.find(e => e.id === 'director_star_feud').choices.findIndex(([, x]) => x.recast === 'both');
        const promised = words(say(both));
        say(both).click();
        expect(film.leadActors[0].name).not.toBe(star);
        expect(film.director.name).not.toBe(chief);
        expect(promised).toContain(film.leadActors[0].name + ' takes the part');
        expect(promised).toContain(film.director.name + ' directs');
        expect(film.cast[0]).toBe(film.leadActors[0]);
        expect(film.directorSkill).toBe(film.director.ability);
        expect(words(card())).not.toMatch(/undefined|\{/);
    });

    test('a gamble says which way it went, and it went that way', () => {
        for (const luck of [0, .99]) {
            const { w, film, event, say, card } = onTheFloor();
            const story = w.STUDIO_EVENTS.find(e => e.when.includes('shoot') && e.choices.some(([, x]) => x.gamble));
            const index = story.choices.findIndex(([, x]) => x.gamble);
            film.currentQuality = 50;
            event(story.id);
            expect(words(say(index))).toContain('A gamble: 15 quality either way');
            w.HollywoodMogul.random = () => luck;
            say(index).click();
            const gain = (story.choices[index][1].quality || 0) + (luck > .5 ? 15 : -15);
            expect(film.currentQuality).toBe(50 + gain);
            expect(words(card())).toContain((gain > 0 ? '+' : '−') + Math.abs(gain) + ' quality');
            expect(words(card())).toContain(story.choices[index][2][luck > .5 ? 0 : 1].split(' {')[0].slice(0, 12));
        }
    });

    test('ending a picture ends it', () => {
        const { w, s, film, event, say } = onTheFloor();
        const story = w.STUDIO_EVENTS.find(e => e.choices.some(([, x]) => x.shelve));
        event(story.id);
        const index = story.choices.findIndex(([, x]) => x.shelve);
        expect(words(say(index))).toContain('Ends the picture');
        say(index).click();
        expect(s.activeFilms).not.toContain(film);
        expect(s.cancelledFilms).toContain(film);
    });

    test('you can’t say what you can’t pay for, but there is always something you can say', () => {
        const { w, s, card, event } = onTheFloor();
        s.cash = 100;
        for (const story of w.STUDIO_EVENTS) {
            event(story.id);
            const open = [...card().querySelectorAll('[data-say]')].filter(b => !b.disabled);
            expect([story.id, open.length > 0]).toEqual([story.id, true]);
            const least = Math.min(...story.choices.map(([, x]) => Math.max(0, x.cost || 0)));
            for (const b of open) expect(Math.max(0, story.choices[b.dataset.say][1].cost || 0)).toBeLessThanOrEqual(Math.max(least, 100));
            w.HollywoodMogul.closeModal();
        }
    });
});

describe('trouble with the studio itself', () => {
    test('what you said and what came of it go in the yearbook', () => {
        const { w, s, film, crisis, say } = onTheFloor();
        const star = film.leadActors[0].name, reputation = s.reputation;
        crisis('star_scandal');
        expect(words(say(0))).toBe('Stand by ' + star + '.' + star + ' works harder for you from now on−8 reputation−15% draw on ' + film.title);
        say(0).click();
        expect(s.reputation).toBe(Math.max(0, reputation - 8));
        expect(s.pendingCrisis).toBeUndefined();
        expect(s.crises[0]).toMatchObject({ resolved: true, choice: 'support_star', say: 'Stand by ' + star + '.', outcome: star + ' sent flowers. Kansas sent the prints back.' });
        w.HollywoodMogul.closeModal();
        w.HollywoodMogul.switchSection('timeline');
        expect(words(w.document.getElementById('timeline-section'))).toContain('Kansas sent the prints back.');
        // the next one to happen is a different story
        crisis('star_scandal');
        expect(words(w.document.querySelector('#modal-overlay:not(.hidden) .slip h2'))).toBe('The studio car');
    });

    test('testifying reaches every picture that hasn’t opened', () => {
        const { s, film, crisis, say } = onTheFloor();
        const opened = { id: 'old', distribution: {}, boxOfficeMultiplier: 1 }, shelf = { id: 'can', phase: 'COMPLETED', boxOfficeMultiplier: 1 };
        s.completedFilms = [opened, shelf];
        film.boxOfficeMultiplier = 1;
        crisis('huac_investigation', { subject: '' });
        expect(words(say(2))).toContain('−20% draw on every picture you haven’t opened');
        say(2).click();
        expect([film.boxOfficeMultiplier, shelf.boxOfficeMultiplier, opened.boxOfficeMultiplier]).toEqual([.8, .8, 1]);
        expect(s.longTermEffects).toEqual(['blacklisted']);
    });

    test('an empty bank account offers only what an empty bank account can afford', () => {
        const { s, crisis, card } = onTheFloor();
        s.cash = 4000;
        crisis('star_scandal');
        expect([...card().querySelectorAll('[data-say]')].map(b => b.disabled)).toEqual([false, false, true]);
    });
});

describe('a scene from the set', () => {
    test('arrives with its photograph and leaves when you have answered it', () => {
        const { w, s, film, card, say } = onTheFloor();
        film.pendingIncident = undefined;
        film.phase = 'PRE_PRODUCTION';
        w.HollywoodMogul.random = () => 0;
        while (!film.pendingIncident) w.ProductionSystem.processWeeklyProduction(s);
        const { photo, title, choices } = film.pendingIncident;
        expect(photographed(photo)).toBe(true);
        expect(card().querySelector('img').getAttribute('src')).toBe('assets/images/press/' + photo + '.webp');
        expect(words(card().querySelector('h2'))).toBe(title);
        const free = choices.findIndex(c => !c.cost);
        say(free).click();
        expect(film.pendingIncident).toBeUndefined();
        expect(card()).toBeNull();
    });
});
