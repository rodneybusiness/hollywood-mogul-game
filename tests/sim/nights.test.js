/**
 * Opening night and the Academy. Both are staged from what has already happened:
 * they may read the books and may not touch them, or roll for anything.
 *
 * @jest-environment node
 */
'use strict';

const { createGame } = require('./harness');

const REVIEWS = ['rave', 'positive', 'mixed', 'negative', 'savage'];
const GENRES = ['comedy', 'drama', 'romance', 'musical', 'western', 'horror', 'mystery', 'war', 'adventure', 'gangster', 'noir', 'biography'];
const words = value => JSON.stringify(value, (key, v) => key === 'who' || key === 'winner' ? undefined : v);
const loose = /undefined|NaN|null|\{[A-Z]\}|\[object/;

describe('opening night', () => {
    let game, w, s;
    const film = (genre, more) => ({
        id: 'pic-' + genre, title: 'The ' + genre, genre, finalQuality: 70, actualBudget: 90000, releaseDate: s.currentDate,
        leadActors: [{ name: 'Ruth Lake', talentId: 'lot_actor_0' }], director: { name: 'Inez Stone', talentId: 'lot_director_1' },
        screening: { choice: 'Run', title: 'The altar', response: 'Fine.' }, ...more
    });
    const open = (f, review) => {
        f.distribution = { strategy: 'limited', marketingCost: 7000, boxOfficeResults: { weeks: [], criticalReception: { type: review } }, currentWeek: 0 };
        return w.Premiere.plan(f, s);
    };
    beforeAll(() => {
        game = createGame({ seed: 5 });
        w = game.window;
        s = game.state;
    });

    test('every notice in every genre and year fills in all its blanks', () => {
        for (const year of [1933, 1938, 1943, 1949]) {
            s.currentDate = new Date(year, 4, 12);
            s.gameYear = year;
            for (const genre of GENRES) for (const review of REVIEWS) {
                const night = open(film(genre), review);
                expect(words(night)).not.toMatch(loose);
                expect(night.review).toBe(review);
                expect(night.guests.length).toBe(3);
                expect(night.paper.headline.length).toBeGreaterThan(8);
            }
        }
    });

    test('a picture with nobody in it still opens', () => {
        const night = open(film('drama', { leadActors: [], director: null, screening: null }), 'mixed');
        expect(words(night)).not.toMatch(loose);
        expect(w.Premiere.billing('Nobody Home', '')).toHaveLength(1);
    });

    test('the same picture always gets the same night, and pays nothing for it', () => {
        const f = film('noir'), before = JSON.stringify([s.cash, s.reputation, s.currentDate]);
        const first = open(f, 'rave');
        const roll = w.Math.random;
        w.Math.random = () => { throw new Error('the premiere drew a number'); };
        try { expect(open(f, 'rave')).toEqual(first); } finally { w.Math.random = roll; }
        expect(JSON.stringify([s.cash, s.reputation, s.currentDate])).toBe(before);
    });

    test('the searchlights go out for the coast dim-out and come back after it', () => {
        const dark = date => { s.currentDate = new Date(date + 'T12:00'); return open(film('war'), 'mixed').dark; };
        expect(['1942-08-19', '1942-08-20', '1943-10-31', '1943-11-01'].map(dark)).toEqual([false, true, true, false]);
    });

    test('nobody rolls out a carpet for a rights sale, or for a simulation', () => {
        const f = film('drama');
        open(f, 'mixed');
        expect(w.Premiere.attend(f)).toBe(false);
        s.interactiveCuts = true;
        f.distribution.strategy = 'states_rights';
        expect(w.Premiere.attend(f)).toBe(false);
        s.interactiveCuts = false;
    });
});

describe('the Academy', () => {
    const ceremony = (year, more = {}) => {
        const { window: w, state: s } = createGame({ seed: 9 });
        s.currentDate = new Date(year, 2, 8);
        s.gameYear = year;
        const lead = w.TalentRoster.getActorById('vivian_barrington');
        s.completedFilms = [{
            id: 'studio-one', title: 'The Runaway Heiress', genre: 'comedy', phase: 'completed', scriptQuality: 96, finalQuality: 100, directorSkill: 98, castChemistry: 98,
            originalBudget: 90000, actualBudget: 99000, leadActors: [{ name: lead.name, talentId: lead.id, gender: 'female', starPower: 98 }], director: { name: 'Inez Stone' },
            releaseDate: new Date(year - 1, 9, 1), distribution: { strategy: 'limited', currentWeek: 8, marketingCost: 7000, releaseDate: { year: year - 1, month: 10 }, boxOfficeResults: { weeks: [] } }, ...more
        }];
        return { w, s, c: w.AwardsSystem.triggerOscarCeremony(s, true) };
    };

    test('a rival’s acting and directing nominees are people, and none of them work for you', () => {
        const { w, c } = ceremony(1938);
        for (const id of ['best_actor', 'best_actress', 'best_director']) {
            const rivals = c.nominations[id].filter(n => n.isRival), names = rivals.map(n => n.person);
            expect(names.every(Boolean)).toBe(true);
            expect(new Set(names).size).toBe(names.length);
            expect(names).not.toContain('Vivian Barrington');
            expect(c.nominations[id].find(n => n.id === c.winners[id].id).person).toBe(c.winners[id].person);
        }
        const gender = name => Object.values(w.TalentRoster.ACTORS).find(a => a.name === name).gender;
        expect(c.nominations.best_actress.every(n => gender(n.person) === 'female')).toBe(true);
        expect(c.nominations.best_actor.every(n => gender(n.person) === 'male')).toBe(true);
        expect(c.nominations.best_picture.every(n => n.person === undefined)).toBe(true);
    });

    test('names come off a list until 1941, out of envelopes after it, and over dinner until 1944', () => {
        const night = year => { const { w, s, c } = ceremony(year); return w.AcademyNight.plan(c, s); };
        expect([1938, 1940, 1941, 1946].map(y => night(y).sealed)).toEqual([false, false, true, true]);
        expect([1938, 1943, 1944, 1949].map(y => night(y).hall)).toEqual(['banquet', 'banquet', 'palace-interior', 'palace-interior']);
    });

    test('the evening covers every category you are up for, saves the best for last, and reads clean', () => {
        for (let year = 1934; year < 1950; year++) {
            const { w, s, c } = ceremony(year), night = w.AcademyNight.plan(c, s);
            expect(words(night)).not.toMatch(loose);
            expect(night.beats.length).toBe(Object.values(c.nominations).filter(list => list.some(n => !n.isRival)).length);
            const lines = night.beats.map(b => b.line);
            expect(new Set(lines).size).toBe(lines.length);
            if (c.nominations.best_picture.some(n => !n.isRival)) expect(night.beats.at(-1).id).toBe('best_picture');
        }
    });

    test('a studio with nothing on the ballot still gets a chair', () => {
        const { w, s, c } = ceremony(1939, { scriptQuality: 5, finalQuality: 5, directorSkill: 5, castChemistry: 5, leadActors: [{ name: 'Nobody Much', gender: 'female', starPower: 5 }] });
        const night = w.AcademyNight.plan(c, s);
        expect(night.beats).toHaveLength(0);
        expect(night.empty).toBeTruthy();
    });
});
