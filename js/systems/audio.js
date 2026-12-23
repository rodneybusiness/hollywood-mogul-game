/**
 * The sound department. A band on record, a cupboard of effects, and one set of
 * faders that all of it goes through, so the controls work on whatever is playing.
 *
 * Records arrive as scripts when they are wanted, like the pictures (js/gfx/art-bank.js),
 * and are made by scripts/sound. The office radio plays its way through an era; a
 * scene or a trailer can take the floor, and the radio picks up where it left off.
 * Before the first click, or without Web Audio, everything here keeps quiet.
 */
window.AudioSystem = (() => {
    'use strict';
    const PREFS = 'hollywoodMogul_audioPrefs';
    const state = { muted: false, masterVolume: .7, musicVolume: .5, sfxVolume: .8, currentTrack: null, nowPlaying: null };

    /* ---------------- What there is to play ---------------- */
    const RECORDS = {
        menu: 'Above the Title', premiere: 'Above the Title', banquet: 'Rubber Chicken', success: 'Fade Out', crisis: 'Strike the Set', tension: 'Line Two',
        pre_code_1: 'Option Day', pre_code_2: 'Rent Party', code_era_1: 'Commissary Stomp', code_era_2: 'Fade In',
        war_era_1: 'Write, Stage Nine', war_era_2: 'Swing Shift', post_war_1: 'Morals Clause', post_war_2: 'Net Profits'
    };
    // `once` is for a last scene. Everything else comes round again after a rest.
    const MUSIC_STYLES = {
        menu: { records: ['menu'] }, tension: { records: ['tension'] },
        pre_code: { records: ['pre_code_1', 'pre_code_2'] }, code_era: { records: ['code_era_1', 'code_era_2'] },
        war_era: { records: ['war_era_1', 'war_era_2'] }, post_war: { records: ['post_war_1', 'post_war_2'] },
        success: { records: ['success'], once: true, volume: 1.5 }, crisis: { records: ['crisis'], once: true, volume: 1.4 }
    };
    const ERAS = ['pre_code', 'code_era', 'war_era', 'post_war'];
    const ERA_TRACKS = { PRE_CODE: 'pre_code', GOLDEN_AGE: 'code_era', WAR_YEARS: 'war_era' };
    const SFX_SPECS = Object.fromEntries(Object.entries({
        desk: 'button_click navigation calendar_flip clock_tick typewriter phone_ring cash_register coins money_positive money_negative greenlight film_release newspaper camera_roll marquee alert_info alert_warning alert_critical achievement fanfare',
        house: 'crowd applause ovation claps cough projector splice flashbulb clack drumroll envelope',
        weather: 'rain crickets'
    }).flatMap(([pack, names]) => names.split(' ').map(name => [name, { pack }])));

    const getTrackForYear = year => ERA_TRACKS[window.GameConstants.getEraKeyForYear(year)] || 'post_war';
    /** An era's own two records, then an old favourite, and round again. */
    function pick(track, turn) {
        const own = MUSIC_STYLES[track].records, round = Math.floor(turn / 3);
        const old = ERAS.slice(0, Math.max(0, ERAS.indexOf(track))).flatMap(era => MUSIC_STYLES[era].records).reverse();
        if (!old.length) return own[turn % own.length];
        return turn % 3 < 2 ? own[(turn + round) % 2] : old[round % old.length];
    }

    /* ---------------- The desk ---------------- */
    let ctx = null, desk = null;
    const running = () => !!ctx && !state.muted;

    function faders() {
        if (!ctx) return;
        const set = (node, v) => node.gain.setTargetAtTime(v, ctx.currentTime, .025);
        set(desk.master, state.muted ? 0 : state.masterVolume);
        set(desk.music, state.musicVolume);
        set(desk.sfx, state.sfxVolume);
    }
    /** Browsers want a click before they allow a sound, so this runs on every one until it takes. */
    function wake() {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (state.muted || !Context) return;
        if (!ctx) {
            ctx = new Context();
            const [master, music, sfx] = [0, 0, 0].map(() => ctx.createGain()), limit = ctx.createDynamicsCompressor();
            limit.threshold.value = -5;
            limit.ratio.value = 14;
            limit.attack.value = .003;
            limit.release.value = .16;
            music.connect(master);
            sfx.connect(master);
            master.connect(limit).connect(ctx.destination);
            master.gain.value = 0;
            desk = { master, music, sfx, limit };
            faders();
            radio(1.2);
            outdoors();
        }
        if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
    }

    /* ---------------- Records ---------------- */
    const cans = new Map(), recent = [];
    function decode(side, rate) {
        const Lab = window.OfflineAudioContext || window.webkitOfflineAudioContext, bytes = Uint8Array.from(atob(side), c => c.charCodeAt(0)).buffer;
        let lab;
        try { lab = new Lab(1, 1, rate); } catch (_) { lab = ctx; }
        return lab.decodeAudioData(bytes);
    }
    /** A decoded side, or null. MP3 always starts a little late, and `lead` is how late. */
    function load(pack, name = pack) {
        if (!cans.has(name)) cans.set(name, (async () => {
            if (!await window.ArtBank.need('audio/' + pack)) return null;
            const [side, long] = [].concat(window.ArtBank.data('audio/' + name) || []);
            const sound = side && await decode(side, pack === name ? 22050 : 32000);
            return sound && { sound, long, lead: Math.max(0, sound.getChannelData(0).findIndex(v => Math.abs(v) > .0004)) / sound.sampleRate };
        })().catch(() => null).then(can => { if (!can) cans.delete(name); return can; }));
        if (pack === name) {  // a decoded tune is nine megabytes, so only the last few stay out of their sleeves
            recent.splice(0, recent.length, ...recent.filter(n => n !== name), name);
            if (recent.length > 4) cans.delete(recent.shift());
        }
        return cans.get(name);
    }
    /** Put a side on. What comes back can be turned down, stopped, and asked where it has got to. */
    function spin(can, bus, { from = 0, fade = .01, volume = 1, onend } = {}) {
        const source = ctx.createBufferSource(), gain = ctx.createGain(), began = ctx.currentTime;
        let over = false;
        const ramp = (to, secs) => {
            const t = ctx.currentTime;
            gain.gain.cancelScheduledValues(t);
            gain.gain.setValueAtTime(gain.gain.value, t);
            gain.gain.linearRampToValueAtTime(to, t + secs);
        };
        source.buffer = can.sound;
        if (can.long) Object.assign(source, { loop: true, loopStart: can.lead, loopEnd: can.lead + can.long });
        gain.gain.value = 0;
        ramp(volume, fade);
        source.connect(gain).connect(bus);
        source.start(began, can.lead + from);
        source.onended = () => { gain.disconnect(); if (!over) { over = true; onend?.(); } };
        return {
            get at() { return ctx.currentTime - began + from; },
            get over() { return over; },
            level: (to, secs = .4) => over || ramp(to * volume, secs),
            stop(secs = .4) {
                if (over) return;
                over = true;
                ramp(0, secs);
                source.stop(ctx.currentTime + secs + .02);
            }
        };
    }

    /* ---------------- The office radio ---------------- */
    let deck = null, turn = 0, rest = null, floor = null, held = null;

    /** Whatever is wanted goes on. A record that was interrupted carries on from there. */
    async function radio(fade = .05) {
        clearTimeout(rest);
        const track = state.currentTrack;
        if (!ctx || !track || floor || deck) return;
        const back = held?.track === track ? held : null, name = back ? back.name : pick(track, turn++), style = MUSIC_STYLES[track];
        held = null;
        const can = await load(name);
        if (!can || track !== state.currentTrack || floor || deck) return;
        const mine = deck = Object.assign(spin(can, desk.music, {
            from: back ? Math.max(0, back.at - .5) : 0, fade, volume: style.volume,
            onend() {
                if (deck !== mine) return;
                deck = null;
                label(null);
                // The longer you sit in one era, the longer the band takes between numbers.
                if (!style.once) rest = setTimeout(radio, 1000 * Math.min(75, 9 + turn * 11));
            }
        }), { name, track });
        label(name);
    }
    /** Take the record off, and put the next thing on once it has gone quiet. */
    function change(fade) {
        clearTimeout(rest);
        const wait = deck ? fade * 850 : 0;
        deck?.stop(fade);
        deck = null;
        label(null);
        if (!floor) rest = setTimeout(radio, wait);
    }
    function playMusic(track, fade = 2000) {
        if (!MUSIC_STYLES[track] || state.currentTrack === track) return;
        state.currentTrack = track;
        turn = 0;
        held = null;
        change(fade / 1000);
    }
    function stopMusic(fade = 1000) {
        state.currentTrack = null;
        change(fade / 1000);
    }
    function nextRecord() {
        if (floor) return;
        held = null;
        change(.5);
    }
    const playMenuMusic = () => playMusic('menu', 1500);
    /** The bank outranks the calendar, and takes some convincing before it goes away. */
    function updateMusicForGameState(s) {
        if (!s?.gameStarted || s.gameEnded) return;
        const weeks = window.HollywoodMogul.calculateRunwayWeeks(), on = state.currentTrack === 'tension';
        const broke = weeks < (on ? 12 : 8) && s.cash < (on ? 150000 : 100000);
        playMusic(broke ? 'tension' : getTrackForYear(s.gameYear), broke ? 1000 : 2600);
    }

    /* ---------------- Somebody else has the floor ---------------- */
    /** The radio stops for as long as this one holds the room. */
    function claim(stop) {
        floor?.stop(.3);
        if (deck) held = { name: deck.name, track: deck.track, at: deck.at };
        const mine = floor = {
            stop(secs) {
                stop(secs);
                if (floor !== mine) return;
                floor = null;
                clearTimeout(rest);
                rest = setTimeout(() => radio(1.6), 900);
            }
        };
        change(.5);
        return mine;
    }
    /** A record of its own for a premiere or a dinner. `round` plays it again after a breath. */
    function scene(name, { volume = 1, fade = .4, round = false } = {}) {
        let disc = null, level = 1, over = false;
        const mine = claim((secs = 1.2) => { over = true; disc?.stop(secs); });
        const play = async () => {
            const can = running() && !over && await load(name);
            if (!can || over || !running()) return;
            disc = spin(can, desk.music, { volume, fade, onend: () => round && setTimeout(play, 2600) });
            if (level !== 1) disc.level(level, .05);
        };
        play();
        mine.duck = (to, secs) => { level = to; disc?.level(to, secs); };
        return mine;
    }
    /**
     * Music under a picture. `bed` is the record and `beat` is how long one of its beats lasts;
     * each cue says which beat should be sounding, and the bed jumps there if it isn't.
     * Resolves once the record is ready, so the picture and the band start together.
     */
    async function score({ bed, beat }) {
        let disc = null, over = false;
        const mine = claim((secs = .7) => { over = true; disc?.stop(secs); });
        const can = running() ? await Promise.race([load(bed), new Promise(done => setTimeout(done, 2500))]) : null;
        mine.cue = ({ on }) => {
            if (over || !can || on === undefined || !running()) return;
            const from = on * beat;
            if (disc && !disc.over && Math.abs(disc.at - from) < .09) return;
            disc?.stop(.03);
            disc = spin(can, desk.music, { from, fade: .012, volume: 1.5 });
        };
        return mine;
    }

    /* ---------------- Effects ---------------- */
    const QUIET = { stop() {}, level() {} };
    /** Plays it. The ones that go round for ever (a crowd, a projector) want stopping. */
    function playSFX(name, volume = 1) {
        const spec = SFX_SPECS[name];
        if (!spec || !running()) return QUIET;
        let disc = null, over = false;
        load(spec.pack, name).then(can => { if (can && !over && running()) disc = spin(can, desk.sfx, { volume, fade: can.long ? .5 : .001 }); });
        return {
            stop(secs = .5) { over = true; disc?.stop(secs); },
            level: (to, secs) => disc?.level(to, secs)
        };
    }
    let sky = null, falling = null;
    /** What comes through the window: 'rain', 'crickets' or nothing. */
    function weather(kind = null) {
        if (kind === sky) return;
        sky = kind;
        outdoors();
    }
    function outdoors() {
        falling?.stop(2);
        falling = sky ? playSFX(sky, .8) : null;
    }

    /* ---------------- The controls ---------------- */
    const by = id => document.getElementById(id);
    const SLIDERS = { master: 'masterVolume', music: 'musicVolume', sfx: 'sfxVolume' };
    function label(name) {
        state.nowPlaying = name;
        const line = by('audio-record');
        if (line) line.textContent = name ? RECORDS[name] : 'Between records';
    }
    function show() {
        const button = by('audio-mute-toggle');
        if (button) {
            button.classList.toggle('muted', state.muted);
            button.title = state.muted ? 'Sound on' : 'Sound off';
            button.setAttribute('aria-pressed', String(state.muted));
        }
        for (const [key, field] of Object.entries(SLIDERS)) {
            const slider = by(`audio-${key}-volume`), value = by(`${key}-volume-display`), percent = Math.round(state[field] * 100);
            if (slider) slider.value = percent;
            if (value) value.textContent = percent + '%';
        }
    }
    function keep() {
        show();
        faders();
        const { muted, masterVolume, musicVolume, sfxVolume } = state;
        try { localStorage.setItem(PREFS, JSON.stringify({ muted, masterVolume, musicVolume, sfxVolume })); } catch (_) { /* a private window forgets */ }
    }
    const setter = field => v => { state[field] = Math.max(0, Math.min(1, Number(v) || 0)); keep(); };
    const setMasterVolume = setter('masterVolume'), setMusicVolume = setter('musicVolume'), setSFXVolume = setter('sfxVolume');
    let nap = null;
    /** Muting stops the turntable as well as the sound; the needle stays where it is. */
    function toggleMute() {
        state.muted = !state.muted;
        keep();
        clearTimeout(nap);
        if (!state.muted) wake();
        else if (ctx) nap = setTimeout(() => ctx.suspend(), 200);
    }

    let ready = false;
    function init() {
        if (ready) return;
        ready = true;
        try {
            const saved = JSON.parse(localStorage.getItem(PREFS)) || {};
            state.muted = saved.muted === true;
            for (const field of Object.values(SLIDERS)) if (saved[field] >= 0 && saved[field] <= 1) state[field] = saved[field];
        } catch (_) { /* start from the factory settings */ }
        by('audio-mute-toggle')?.addEventListener('click', toggleMute);
        by('audio-next')?.addEventListener('click', nextRecord);
        for (const [key, set] of Object.entries({ master: setMasterVolume, music: setMusicVolume, sfx: setSFXVolume }))
            by(`audio-${key}-volume`)?.addEventListener('input', e => set(e.target.value / 100));
        for (const gesture of ['pointerdown', 'pointerup', 'click', 'keydown']) window.addEventListener(gesture, wake, { capture: true, passive: true });
        document.addEventListener('visibilitychange', () => {
            if (!ctx) return;
            if (document.hidden) ctx.suspend();
            else wake();
        });
        show();
        label(null);
    }

    return {
        init, playMusic, stopMusic, nextRecord, updateMusicForGameState, playMenuMusic, scene, score, playSFX, weather,
        getTrackForYear, pick, RECORDS, MUSIC_STYLES, SFX_SPECS, setMasterVolume, setMusicVolume, setSFXVolume, toggleMute,
        getState: () => state, isMuted: () => state.muted,
        /** The gain nodes, for anyone who wants to put a meter on them. */
        get desk() { return desk && { ...desk, ctx }; }
    };
})();
