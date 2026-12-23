/**
 * The sound department: the faders reach whatever is playing, the radio follows
 * the calendar, and every sound the game asks for is on the shelf.
 *
 * @jest-environment node
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { createGame } = require('./harness');

const ROOT = path.resolve(__dirname, '..', '..'), SHELF = path.join(ROOT, 'assets/audio');
/** Lets that much time go by, for the game and for the turntable. */
const pass = secs => jest.advanceTimersByTimeAsync(secs * 1000);

/** A studio with just enough of a mixing desk to see what is plugged into what. */
function studio(seed) {
    const w = createGame({ seed }).window, played = [], desks = [], asked = [];
    const param = v => ({ value: v, setTargetAtTime(to) { this.value = to; }, setValueAtTime(to) { this.value = to; }, linearRampToValueAtTime(to) { this.value = to; }, cancelScheduledValues() {} });
    const node = more => ({ connect(to) { this.to = to; return to; }, disconnect() {}, ...more });
    w.AudioContext = class {
        constructor() { this.born = Date.now(); this.state = 'suspended'; this.destination = {}; desks.push(this); }
        get currentTime() { return (Date.now() - this.born) / 1000; }
        resume() { this.state = 'running'; return Promise.resolve(); }
        suspend() { this.state = 'suspended'; return Promise.resolve(); }
        createGain() { return node({ gain: param(1) }); }
        createDynamicsCompressor() { return node({ threshold: param(0), ratio: param(0), attack: param(0), release: param(0) }); }
        createBufferSource() {
            const source = node({ start(at, from) { this.from = from; }, stop() { this.stopped = true; } });
            played.push(source);
            return source;
        }
    };
    w.OfflineAudioContext = class { constructor(n, l, rate) { this.rate = rate; } decodeAudioData() { return Promise.resolve({ sampleRate: this.rate, getChannelData: () => [0, 0, .5] }); } };
    w.ArtBank.need = () => Promise.resolve(true);
    w.ArtBank.data = key => { asked.push(key.slice(6)); return key === 'audio/crowd' ? [w.btoa(key), 7.8] : w.btoa(key); };
    w.setTimeout = setTimeout;
    w.clearTimeout = clearTimeout;
    w.AudioIntegration.init();
    w.AudioSystem.stopMusic(0);
    return {
        w, A: w.AudioSystem, played, desks, asked,
        last: () => played[played.length - 1],
        click: () => w.dispatchEvent(new w.Event('pointerdown')),
        /** How loud a source is by the time it reaches the loudspeaker. */
        level(source) { let v = 1; for (let n = source.to; n && n.gain; n = n.to) v *= n.gain.value; return v; }
    };
}

describe('the faders', () => {
    test('nothing sounds, and no desk is built, until somebody clicks', async () => {
        const { A, click, played, desks, asked } = studio(61);
        A.playMenuMusic();
        A.playSFX('applause');
        await pass(1);
        expect([desks.length, played.length]).toEqual([0, 0]);
        click();
        await pass(1);
        expect(desks.map(d => d.state)).toEqual(['running']);
        expect(asked).toEqual(['menu']);
        click();
        await pass(1);
        expect([desks.length, played.length]).toEqual([1, 1]);
    });

    test('volume and mute reach the record that is already playing', async () => {
        const { A, click, last, level, desks } = studio(62);
        A.playMenuMusic();
        click();
        await pass(1);
        const record = last();
        A.setMasterVolume(1);
        A.setMusicVolume(1);
        expect(level(record)).toBeCloseTo(1);
        A.setMusicVolume(.5);
        expect(level(record)).toBeCloseTo(.5);
        A.setMasterVolume(.5);
        A.setSFXVolume(0);
        expect(level(record)).toBeCloseTo(.25);
        A.toggleMute();
        expect(level(record)).toBe(0);
        await pass(1);
        expect(desks[0].state).toBe('suspended');
        A.toggleMute();
        expect([level(record), desks[0].state, record.stopped]).toEqual([.25, 'running', undefined]);
    });

    test('a studio that opens muted starts its music when the sound comes on', async () => {
        const { A, click, played, desks } = studio(63);
        A.toggleMute();
        A.playMenuMusic();
        click();
        await pass(1);
        expect([desks.length, played.length]).toEqual([0, 0]);
        A.toggleMute();
        await pass(1);
        expect(played.length).toBe(1);
    });

    test('effects have a fader of their own, and a crowd goes home when it is told', async () => {
        const { A, click, last, level } = studio(64);
        click();
        A.setMasterVolume(1);
        A.setSFXVolume(.5);
        A.playSFX('greenlight', .5);
        await pass(1);
        expect(level(last())).toBeCloseTo(.25);
        const crowd = A.playSFX('crowd');
        await pass(1);
        const loop = last();
        expect([loop.loop, +(loop.loopEnd - loop.loopStart).toFixed(3)]).toEqual([true, 7.8]);
        crowd.stop();
        expect(loop.stopped).toBe(true);
        expect(() => A.playSFX('no such thing').stop()).not.toThrow();
    });

    test('the settings survive a visit and ignore nonsense', () => {
        const { w, A } = studio(65);
        A.setMusicVolume(.3);
        A.setMasterVolume(7);
        A.setSFXVolume('loud');
        A.toggleMute();
        expect(JSON.parse(w.localStorage.getItem('hollywoodMogul_audioPrefs'))).toEqual({ muted: true, masterVolume: 1, musicVolume: .3, sfxVolume: 0 });
        expect(w.document.getElementById('music-volume-display').textContent).toBe('30%');
    });
});

describe('the radio', () => {
    test('each era plays its own two records, with an older one every third time', () => {
        const { A } = studio(66), run = (era, n) => Array.from({ length: n }, (_, i) => A.pick(era, i));
        expect(run('pre_code', 4)).toEqual(['pre_code_1', 'pre_code_2', 'pre_code_1', 'pre_code_2']);
        const late = run('post_war', 18);
        expect(new Set(late).size).toBe(8);
        expect(late.filter(name => name.startsWith('post_war')).length).toBe(12);
        late.slice(1).forEach((name, i) => expect(name).not.toBe(late[i]));
    });

    test('a record that ends is followed by a rest and then the next one', async () => {
        const { A, click, last, played } = studio(67), playing = () => A.getState().nowPlaying;
        A.playMusic('code_era', 0);
        click();
        await pass(1);
        expect(playing()).toBe('code_era_1');
        last().onended();
        expect(playing()).toBe(null);
        await pass(12);
        expect(played.length).toBe(1);
        await pass(30);
        expect([played.length, playing()]).toEqual([2, 'code_era_2']);
        A.nextRecord();
        await pass(2);
        expect(playing()).toMatch(/^pre_code/);
        A.playMusic('success', 0);
        await pass(1);
        last().onended();
        await pass(200);
        expect(played.length).toBe(4);
    });

    test('the bank takes over the radio and gives it back once there is money again', () => {
        const { w, A } = studio(68), on = () => A.getState().currentTrack;
        let weeks = 40;
        w.HollywoodMogul.calculateRunwayWeeks = () => weeks;
        const s = { gameStarted: true, gameYear: 1937, cash: 300000 }, look = (w, cash) => { weeks = w; A.updateMusicForGameState({ ...s, cash }); return on(); };
        expect(look(40, 300000)).toBe('code_era');
        expect(look(5, 60000)).toBe('tension');
        expect(look(9, 110000)).toBe('tension');
        expect(look(14, 110000)).toBe('code_era');
        A.updateMusicForGameState({ ...s, gameEnded: true, gameYear: 1949 });
        expect(on()).toBe('code_era');
    });

    test('a premiere takes the floor and the interrupted record carries on after it', async () => {
        const { A, click, last, asked } = studio(69);
        A.playMusic('war_era', 0);
        click();
        await pass(1);
        const radio = last();
        await pass(30);
        const night = A.scene('premiere');
        await pass(5);
        expect([radio.stopped, asked.slice(-1)[0], A.getState().nowPlaying]).toEqual([true, 'premiere', null]);
        A.nextRecord();
        await pass(5);
        expect(asked.slice(-1)[0]).toBe('premiere');
        night.stop();
        await pass(3);
        expect(A.getState().nowPlaying).toBe('war_era_1');
        expect(last().from).toBeGreaterThan(29);
        expect(last().from).toBeLessThan(32);
    });

    test('a trailer moves its bed only when the cutting has left the beat', async () => {
        const { A, click, played } = studio(70);
        click();
        await pass(1);
        const score = await A.score({ bed: 'trailer_colors', beat: .5 });
        score.cue({ on: undefined });
        expect(played.length).toBe(0);
        score.cue({ on: 0 });
        await pass(2.03);
        score.cue({ on: 4 });
        expect(played.length).toBe(1);
        await pass(2);
        score.cue({ on: 24 });
        expect([played.length, played[0].stopped]).toEqual([2, true]);
        expect(played[1].from).toBeCloseTo(12, 2);
        score.stop();
        expect(played[1].stopped).toBe(true);
    });
});

describe('the shelf', () => {
    /** Runs a pack the way the page would and returns what it files. */
    const open = pack => {
        let filed;
        new Function('ArtBank', fs.readFileSync(path.join(SHELF, pack + '.js'), 'utf8'))({ add: (name, table) => { filed = [name, table]; } });
        return filed;
    };
    const isDisc = side => { const b = Buffer.from([].concat(side)[0], 'base64'); return b.length > 400 && b[0] === 0xff && (b[1] & 0xe0) === 0xe0; };
    let w, A;
    beforeAll(() => { w = createGame({ seed: 71 }).window; A = w.AudioSystem; });

    test('every record, bed and effect is there and is an MP3', () => {
        const genres = Object.keys(w.FOOTAGE.LINES), beds = [...new Set(genres.map(genre => w.Trailers.script({ id: 1, title: 'X', genre }).bed))];
        expect(beds.length).toBe(6);
        const tunes = [...Object.keys(A.RECORDS), ...beds, 'newsreel', 'newsreel_grave'];
        for (const name of tunes) {
            const [pack, table] = open(name);
            expect({ name, pack, ok: isDisc(table['audio/' + name]) }).toEqual({ name, pack: 'audio/' + name, ok: true });
        }
        const cupboards = Object.fromEntries(['desk', 'house', 'weather'].map(pack => [pack, open(pack)[1]]));
        expect(Object.keys(A.SFX_SPECS).filter(name => !isDisc(cupboards[A.SFX_SPECS[name].pack]['audio/' + name]))).toEqual([]);
    });

    test('nothing in the game asks for a sound that is not on the shelf', () => {
        const asked = new Set();
        const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(f => {
            if (f.isDirectory()) return walk(path.join(dir, f.name));
            const code = fs.readFileSync(path.join(dir, f.name), 'utf8');
            for (const [, name] of code.matchAll(/(?:playSFX\??\.?\(|\bsound\(|\bplay\()'([a-z_]+)'/g)) asked.add(name);
        });
        walk(path.join(ROOT, 'js'));
        expect(asked.size).toBeGreaterThan(15);
        expect([...asked].filter(name => !A.SFX_SPECS[name])).toEqual([]);
    });

    test('every trailer is cut to the band', () => {
        const beat = 60 / 84;
        for (const genre of Object.keys(w.FOOTAGE.LINES)) for (const response of [undefined, 'Short.', 'x'.repeat(60), 'x'.repeat(140)]) {
            const plan = w.Trailers.script({ id: genre, title: 'The ' + genre, genre, screening: response && { response }, leadActors: [{ name: 'A. Player', talentId: 'none' }] });
            for (const b of plan.beats) expect(Math.abs(b.at / beat - Math.round(b.at / beat))).toBeLessThan(1e-6);
            const flashes = plan.beats.filter(b => b.kind === 'flash').map(b => b.on), title = plan.beats.find(b => b.kind === 'title');
            expect(flashes[flashes.length - 1] + 1).toBe(title.on);
            expect(plan.beats.filter(b => b.on === undefined).map(b => b.kind)).toEqual(['leader']);
        }
    });
});
