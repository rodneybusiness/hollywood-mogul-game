/**
 * @jest-environment node
 *
 * The naming rule in docs/FICTIONALIZATION-MAP.md, held against the shipped data:
 * real people and real pictures stay in the news, never on the payroll or the slate.
 * What the news says about them is in docs/NEWS-SOURCES.md, word for word.
 */
const { readFileSync, existsSync } = require('fs');
const { join } = require('path');
const { createGame } = require('./harness');

const root = join(__dirname, '../..');
const text = path => readFileSync(join(root, path), 'utf8');
const tables = text('docs/FICTIONALIZATION-MAP.md').split('## Title renames')
    .map(part => [...part.matchAll(/^\| *([^|]+?) *\| *([^|]+?) *\|/gm)].slice(2));
const [people, titles] = tables.map(rows => rows.map(m => m[1]));
const key = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const { window: w } = createGame();

test('nobody on the roster is filed under a real name', () => {
    const real = new Set(people.map(key));
    expect(real.has('clark_gable')).toBe(true);
    for (const table of [w.TalentRoster.ACTORS, w.TalentRoster.DIRECTORS]) {
        for (const [id, person] of Object.entries(table)) {
            expect(person.id).toBe(id);
            expect([id, key(person.name)].filter(x => real.has(x))).toEqual([]);
        }
    }
});

test('everybody on the roster is in the map, and the map is the only place that says who they were drawn from', () => {
    const personas = new Set(tables[0].map(m => m[2]));
    const hired = [w.TalentRoster.ACTORS, w.TalentRoster.DIRECTORS].flatMap(Object.values).map(p => p.name);
    expect(hired.filter(name => !personas.has(name))).toEqual([]);
    expect(text('js/data/talent-roster.js').split('\n').filter(line => /^\s+\w+: .*\/\//.test(line))).toEqual([]);
});

test('no script a player can buy borrows a real title, a real person, King Kong or Zorro', () => {
    const real = new Set(titles.map(key));
    expect(real.has('king_kong')).toBe(true);
    const names = [...people, 'King Kong', 'Zorro'].map(key);
    const scripts = [];
    (function walk(x) {
        if (x?.title && x.description) scripts.push(x);
        else if (x && typeof x === 'object') Object.values(x).forEach(walk);
    })(w.ScriptLibrary.getScriptDatabase());
    const offered = scripts.filter(s => s.year < 1950);
    expect(offered.length).toBeGreaterThan(130);
    for (const s of offered) {
        const words = '_' + key(s.title + ' ' + s.description) + '_';
        expect(real.has(key(s.title)) ? s.title : '').toBe('');
        expect(names.filter(n => words.includes('_' + n + '_'))).toEqual([]);
    }
});

test('every painted one-sheet is where its ink says it is, and small enough for a billboard as well', () => {
    const inked = Object.keys(w.SHEET_INKS);
    expect(inked.filter(x => !existsSync(join(root, 'assets/images/posters', x + '.webp')))).toEqual([]);
    const boards = text('assets/art/boards.js').match(/^"[^"]+"(?=:")/gm).map(x => JSON.parse(x));
    expect(boards.sort()).toEqual(inked.sort());
});

test('every dated line in the news is in the source list as it is printed', () => {
    const listed = text('docs/NEWS-SOURCES.md');
    const printed = w.HistoricalEvents.HISTORICAL_EVENTS.flatMap(e => [`\`${e.id}\``, e.title, e.text, e.then?.text])
        .concat(Object.values(w.PinnacleNews.LAST).flatMap(([, , , title, line]) => [title, line])).filter(Boolean);
    expect(printed.length).toBeGreaterThan(380);
    expect(printed.filter(line => !listed.includes(line))).toEqual([]);
});
