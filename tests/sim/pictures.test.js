/**
 * What the pictures look like: every script has its painting, every player its
 * portrait and note, and every trailer calls only for footage that is in the vault.
 *
 * @jest-environment node
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { createGame } = require('./harness');

const ROOT = path.resolve(__dirname, '..', '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const art = file => new Set([...read('assets/art/' + file + '.js').matchAll(/^"([\w~]+)":"/gm)].map(m => m[1]));
// These run off the projector as pictures, so no text may smuggle markup into a sheet.
const HOSTILE = '<img src=x onerror=alert(1)>';

describe('the art on the walls', () => {
    let game, w, scripts;
    beforeAll(() => {
        game = createGame({ seed: 12 });
        w = game.window;
        scripts = Object.values(w.ScriptLibrary.getScriptDatabase()).flat().filter(s => !(s.year >= 1950));
    });

    test('every script in the library has a painted one-sheet and its inks', () => {
        const missing = scripts.filter(s => {
            const slug = w.OneSheet.slug(s.title);
            return !fs.existsSync(path.join(ROOT, `assets/images/posters/${slug}.webp`)) || !w.SHEET_INKS[slug];
        });
        expect(missing.map(s => s.title)).toEqual([]);
    });

    test('a one-sheet carries its title, star and director, and escapes all three', () => {
        const svg = w.OneSheet.sheet({ title: HOSTILE, genre: 'noir' }, { star: HOSTILE, director: HOSTILE, studio: HOSTILE });
        expect(svg).not.toContain('<img src=x');
        const plain = w.OneSheet.sheet({ title: 'City of Shadows', genre: 'noir' }, { star: 'Ruth Lake', director: 'Sid Roper' }).toUpperCase();
        ['SHADOWS', 'RUTH LAKE', 'SID ROPER'].forEach(word => expect(plain).toContain(word));
    });

    test('everyone who can be hired before 1950 has a portrait and a note', () => {
        const people = { 'faces-actors': Object.values(w.TalentRoster.ACTORS).flat(), 'faces-directors': Object.values(w.TalentRoster.DIRECTORS).flat() };
        for (const [pack, list] of Object.entries(people)) {
            const faces = art(pack), working = list.filter(p => (p.availableFrom || 0) < 1950);
            expect(working.length).toBeGreaterThan(20);
            expect(working.filter(p => !faces.has(p.id)).map(p => p.id)).toEqual([]);
            expect(working.filter(p => !p.style).map(p => p.id)).toEqual([]);
        }
        expect(art('faces-house').size).toBeGreaterThanOrEqual(12);
    });
});

describe('the trailer department', () => {
    let w, scripts;
    beforeAll(() => {
        w = createGame({ seed: 12 }).window;
        scripts = Object.values(w.ScriptLibrary.getScriptDatabase()).flat().filter(s => !(s.year >= 1950));
    });
    const film = (s, more) => ({
        title: s.title, sourceTitle: s.title, genre: s.genre,
        leadActors: [{ name: 'Ruth Lake', talentId: 'lot_actor_0' }], director: { name: 'Sid Roper' },
        screening: { response: 'I would have married him, but not for ninety minutes.' }, ...more
    });

    test('there is no projector without WebGL, and asking for one is quiet', () => {
        expect(w.Trailers.can()).toBe(false);
        expect(w.Trailers.run(film(scripts[0]))).toBe(false);
    });

    test('every script cuts together from footage and copy that exist', () => {
        const packs = {};
        for (const s of scripts) {
            const plan = w.Trailers.script(film(s));
            expect(plan.length).toBeGreaterThan(20);
            expect(plan.length).toBeLessThan(32);
            for (const b of plan.beats.filter(b => b.shot)) {
                const pack = w.FOOTAGE.pack(b.shot.key), stills = packs[pack] ||= art(pack);
                expect(stills.has(b.shot.key) && stills.has(b.shot.key + '~')).toBe(true);
            }
            const said = plan.beats.map(b => b.text).filter(Boolean);
            expect(said).toContain(s.title);
            expect(said).toContain('I would have married him, but not for ninety minutes.');
            expect(new Set(plan.beats.slice(2, 4).map(b => b.shot.key)).size).toBe(2);
        }
    });

    test('a picture always gets the same trailer, and a sequel gets its own', () => {
        const s = scripts[3], one = JSON.stringify(w.Trailers.script(film(s)));
        expect(JSON.stringify(w.Trailers.script(film(s)))).toBe(one);
        const sequel = w.Trailers.script(film(s, { title: s.title + ' Again', isSequel: true, sequelNumber: 2 }));
        expect(sequel.beats.map(b => b.text)).toContain('You asked for more');
    });

    test('an unscreened picture without a star still has something to run', () => {
        const plan = w.Trailers.script({ title: 'Untitled', genre: 'no such genre' });
        expect(plan.beats.map(b => b.kind)).toEqual(['leader', 'emblem', 'line', 'line', 'flash', 'flash', 'flash', 'title', 'end']);
    });
});
