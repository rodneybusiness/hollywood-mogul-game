/**
 * The living lot. Draws what LotPlan lays out, lights it for the hour, and
 * keeps it in step with the career: stages rise when you buy them, doors roll
 * open and the red lamp burns while a picture shoots, the hills fill with
 * houses as the years go by. It only ever reads game state.
 */
window.LotView = (() => {
    'use strict';
    const K = window.GLKit,
        S = window.LotShaders;
    const { mat, clamp, lerp, smooth, norm, random, hash } = K;
    const { C, Mesh, sedan, truck, redCar, person } = window.LotModels;
    const { PX, SHEET, HILL_SIGN, grown } = window.LotPlan;
    const DAY = 86400000,
        SHADOW = 2048,
        LIGHTS = 256,
        LIGHT_BOX = [-140, -104, 1 / 280, 1 / 170];

    /* ---------------- Light through the day ---------------- */
    const rgb = h =>
        [(h >> 16) & 255, (h >> 8) & 255, h & 255].map(v => {
            v /= 255;
            return v * (v * (v * 0.305306 + 0.682171) + 0.012523);
        });
    const KEYS = [
        // hour, zenith, middle, horizon, sun, sun strength, sky fill, bounce, haze, lamps, stars
        [0, 0x04161b, 0x0b2e34, 0x2a5a55, 0x86b6c4, 0.3, 0x163c44, 0x15190f, 0x123840, 1, 1],
        [5.4, 0x0b2a35, 0x2a5c62, 0xc9734a, 0x86b6c4, 0.28, 0x22505a, 0x2a251d, 0x35575a, 1, 0.5],
        [6.4, 0x1f6170, 0x8fb09a, 0xffb870, 0xffa85c, 1.05, 0x4f7c80, 0x6a5038, 0xc99c78, 0.5, 0],
        [8.2, 0x1c7f8c, 0x72b8ae, 0xfbe0a4, 0xffd492, 1.25, 0x5a9098, 0x7d6543, 0xbccfae, 0, 0],
        [12, 0x127483, 0x55aaa8, 0xf2e6be, 0xffecc4, 1.35, 0x5d959c, 0x87704a, 0xb9d2b8, 0, 0],
        [15.5, 0x187684, 0x6cb4a6, 0xf9dfa4, 0xffdfa6, 1.3, 0x5f949c, 0x7d6748, 0xb4c8ac, 0, 0],
        [17.4, 0x1a6470, 0x9db296, 0xffb566, 0xffac5c, 1.32, 0x4f8890, 0x6c5442, 0xa9a596, 0.25, 0],
        [18.5, 0x124450, 0x6e8c80, 0xff8a40, 0xff7a38, 1.05, 0x35646c, 0x54402f, 0x8f7f78, 0.9, 0.05],
        [19.3, 0x0a2c38, 0x2f6670, 0xe87842, 0xc48a78, 0.5, 0x25525c, 0x2f2c22, 0x4a6a72, 1, 0.35],
        [20.6, 0x061f28, 0x14454c, 0x5b5f4e, 0x86b6c4, 0.33, 0x184048, 0x191b13, 0x1c4a52, 1, 0.85],
        [24, 0x04161b, 0x0b2e34, 0x2a5a55, 0x86b6c4, 0.3, 0x163c44, 0x15190f, 0x123840, 1, 1]
    ];
    // Where the clock comes to rest, week by week. Offices are best seen at the edges of the day.
    const HOURS = [17.25, 19.05, 8.3, 20.9, 16.2, 18.35, 10.2, 22.1];

    function sky(hour, rain) {
        const h = ((hour % 24) + 24) % 24;
        let i = 0;
        while (KEYS[i + 1][0] < h) i++;
        const a = KEYS[i],
            b = KEYS[i + 1],
            t = clamp((h - a[0]) / (b[0] - a[0])),
            mix = k => {
                const p = rgb(a[k]),
                    q = rgb(b[k]);
                return p.map((v, j) => lerp(v, q[j], t));
            },
            num = k => lerp(a[k], b[k], t);
        const grey = (c, w) => {
            const y = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
            return [lerp(c[0], y * 0.82, w), lerp(c[1], y * 0.98, w), lerp(c[2], y, w)];
        };
        const day = h > 5.9 && h < 19,
            p = clamp((h - 6) / 12.6) * Math.PI,
            w = rain * 0.75;
        const dir = day
                ? norm([Math.cos(p) * 0.95, Math.max(0.16, Math.sin(p) * 0.86), 0.62])
                : norm([-0.55, 0.62, 0.56]),
            power = num(5) * (1 - rain * 0.72);
        const horizon = mix(3),
            sun = mix(4);
        return {
            top: grey(mix(1), w),
            mid: grey(mix(2), w),
            hor: grey(horizon, w),
            sun: grey(sun, w).map(v => v * power),
            dir,
            up: grey(mix(6), w * 0.6).map(v => v * (1.05 + rain * 0.25)),
            ground: grey(mix(7), w),
            fog: grey(mix(8), w),
            fogSun: grey(
                horizon.map((v, k) => lerp(v, sun[k], 0.4)),
                w
            ),
            lamp: Math.max(num(9), rain * 0.55),
            stars: num(10) * (1 - rain)
        };
    }

    /* ---------------- Reading the career ---------------- */
    const dateOf = s => {
        const d = new Date(s?.currentDate || Date.UTC(1933, 0, 2));
        return isNaN(d) ? new Date(Date.UTC(1933, 0, 2)) : d;
    };
    const MAKING = ['DEVELOPMENT', 'PRE_PRODUCTION', 'PRINCIPAL_PHOTOGRAPHY', 'POST_PRODUCTION'];
    const FINISHED = ['COMPLETED', 'DISTRIBUTION_PREP', 'POST_PRODUCTION'];
    const BOARD = {
        DEVELOPMENT: 'Script',
        PRE_PRODUCTION: 'Building sets',
        PRINCIPAL_PHOTOGRAPHY: 'Shooting',
        POST_PRODUCTION: 'Cutting'
    };
    // The stage behind the gate fills first: it is the one you can see from the boulevard.
    const BAYS = [
        [2, null],
        [1, null],
        [3, 'basic_stage'],
        [4, 'professional_stage'],
        [5, 'professional_stage'],
        [6, 'grand_stage'],
        [7, 'grand_stage'],
        [8, 'grand_stage']
    ];

    function read(state, bays) {
        const lot = state?.studioLot || {},
            ids = l => (l || []).map(b => (typeof b === 'string' ? b : b.id || b.key));
        const owned = new Set([...ids(lot.soundStages), ...ids(lot.backlots), ...ids(lot.specialFacilities)]);
        const date = dateOf(state),
            year = date.getUTCFullYear(),
            month = date.getUTCMonth(),
            t = date.getTime(),
            week = state?.gameWeek || 0;
        const making = (state?.activeFilms || []).filter(f => MAKING.includes(f.phase)),
            open = BAYS.filter(([, need]) => !need || owned.has(need)).map(b => b[0]);
        // A picture keeps its stage until it leaves the lot.
        for (const [id, bay] of bays) if (!making.some(f => f.id === id) || !open.includes(bay)) bays.delete(id);
        for (const f of making)
            if (!bays.has(f.id)) {
                const free = open.find(b => ![...bays.values()].includes(b));
                if (free) bays.set(f.id, free);
            }
        const boards = {};
        for (const f of making) {
            const b = bays.get(f.id);
            if (b)
                boards[b] = {
                    title: f.title,
                    note: BOARD[f.phase],
                    live: f.phase === 'PRINCIPAL_PHOTOGRAPHY',
                    id: f.id
                };
        }
        const showing = (state?.activeFilms || [])
            .concat(state?.completedFilms || [])
            .filter(f => f.phase === 'in_theaters')
            .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
        const rivals = Object.values(state?.rivalStudios || {})
            .flatMap(r =>
                (r.completedFilms || []).map(f => ({
                    title: f.title,
                    by: r.shortName || r.name,
                    at: new Date(f.releaseDate).getTime() || 0
                }))
            )
            .sort((a, b) => b.at - a.at);
        const mine = showing[0],
            fresh = mine && t - new Date(mine.releaseDate) < 22 * DAY,
            next = (state?.completedFilms || [])
                .concat(state?.activeFilms || [])
                .find(f => FINISHED.includes(f.phase));
        return {
            owned,
            date,
            year,
            month,
            t,
            week,
            boards,
            studio: state?.studioName || 'Your Studio',
            mine,
            fresh,
            bill: mine || next,
            rivals,
            night: t >= Date.UTC(1942, 7, 20) && t < Date.UTC(1943, 10, 1) ? 'dimout' : '',
            war: t >= Date.UTC(1941, 11, 8) && t < Date.UTC(1945, 8, 2),
            rain: [10, 11, 0, 1, 2].includes(month) && hash('rain' + year + week) % 100 < 24 ? 1 : 0,
            green: [0.9, 1, 1, 0.8, 0.45, 0.2, 0.08, 0, 0, 0.05, 0.25, 0.6][month],
            ended: !!state?.gameEnded
        };
    }

    /* ---------------- Lettering ---------------- */
    const FACE = {
        deco: 'Limelight',
        poster: 'League Gothic',
        serif: 'Playfair Display',
        west: 'Rye',
        type: 'Special Elite'
    };
    const faces = () =>
        document.fonts
            ? Promise.all(
                  Object.values(FACE)
                      .map(f => document.fonts.load('40px "' + f + '"', 'AZaz09').catch(() => []))
                      .concat(window.OneSheet.ready())
              )
            : Promise.resolve();

    function letter(canvas, v, painting) {
        const c = canvas.getContext('2d');
        if (!c) return;
        c.clearRect(0, 0, SHEET, SHEET);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const text = (key, words, face, color, o = {}) => {
            const [x, y, w, h] = PX[key],
                pad = o.pad ?? 0.06,
                W = w * (1 - pad * 2),
                box = o.h || 0.72;
            let size = h * box;
            const cx = x + w * (o.cx ?? 0.5),
                cy = y + h * (o.y || 0.53);
            c.font = (o.weight || '') + ' ' + size + 'px "' + face + '"';
            if ('letterSpacing' in c) c.letterSpacing = (o.track || 0) * size + 'px';
            const wide = c.measureText(words).width;
            let sx = 1;
            if (wide > W) {
                sx = Math.max(o.squeeze || 0.72, W / wide);
                if (wide * sx > W) {
                    size *= W / (wide * sx);
                    c.font = (o.weight || '') + ' ' + size + 'px "' + face + '"';
                    if ('letterSpacing' in c) c.letterSpacing = (o.track || 0) * size + 'px';
                }
            }
            c.save();
            c.translate(cx, cy);
            c.scale(sx, 1);
            c.fillStyle = color;
            c.fillText(words, 0, 0, W / sx);
            c.restore();
        };
        const fill = (key, color) => {
            const [x, y, w, h] = PX[key];
            c.fillStyle = color;
            c.fillRect(x, y, w, h);
        };
        const rule = (key, y0, t, color, inset = 0.06) => {
            const [x, y, w, h] = PX[key];
            c.fillStyle = color;
            c.fillRect(x + w * inset, y + h * y0, w * (1 - 2 * inset), Math.max(1, h * t));
        };
        const up = s => String(s).toUpperCase();
        text('gate', up(v.studio), FACE.deco, '#ffd58a', { h: 0.74, track: 0.03 });
        const words =
            v.studio
                .replace(
                    /\b(studios?|pictures?|films?|productions?|company|co\.?|inc\.?|corporation|corp\.?)\b/gi,
                    ''
                )
                .trim() || v.studio;
        text('tower', up(words), FACE.deco, '#a8371f', { h: 0.5, y: 0.4, squeeze: 0.62 });
        text('tower', 'PICTURES', FACE.poster, '#14403b', { h: 0.2, y: 0.8, track: 0.28 });
        rule('tower', 0.62, 0.025, '#a8371f', 0.14);
        const show = v.mine
            ? {
                  title: v.mine.title,
                  top: v.fresh ? 'World premiere' : 'Now showing',
                  star: v.mine.leadActors?.[0]?.name
              }
            : v.rivals[0]
              ? { title: v.rivals[0].title, top: 'Now showing', star: v.rivals[0].by }
              : { title: 'Coming Soon', top: 'The Palace', star: 'All seats 25 cents' };
        text('marquee', up(show.top), FACE.poster, '#a8371f', { h: 0.19, y: 0.16, track: 0.16 });
        text('marquee', up(show.title), FACE.poster, '#10231f', { h: 0.46, y: 0.5, track: 0.02 });
        text('marquee', up(show.star || ''), FACE.poster, '#a8371f', { h: 0.19, y: 0.85, track: 0.1 });
        {
            const [x, y, w, h] = PX.blade;
            [...'PALACE'].forEach((ch, i) => {
                c.font = '112px "' + FACE.deco + '"';
                if ('letterSpacing' in c) c.letterSpacing = '0px';
                c.fillStyle = '#ffd58a';
                c.fillText(ch, x + w / 2, y + h * (0.115 + i * 0.155));
            });
        }
        const bills = v.war
            ? ['Buy War Bonds', 'Every payday, 10 per cent', '#a8371f', '#fff3d8']
            : v.year >= 1947
              ? ['Television', 'See the fights at home', '#14403b', '#ffd58a']
              : v.year >= 1939
                ? ['Valencia Gold', 'From the grove to the glass', '#d9691f', '#fff3d8']
                : v.t >= Date.UTC(1933, 11, 5) && v.year < 1935
                  ? ['Repeal!', 'Ask for it by name', '#14403b', '#ffd58a']
                  : v.t >= Date.UTC(1933, 3, 7) && v.year < 1934
                    ? ['Beer Is Back', 'Legal since April. Cold since Tuesday', '#14403b', '#ffd58a']
                    : ['Canyon Homesites', 'Lots from $900. No smoke, no snow', '#a8371f', '#fff3d8'];
        const rival = v.rivals.find(r => r.title !== show.title) || v.rivals[0];
        const board = (key, b, script) => {
            fill(key, b[2]);
            rule(key, 0.045, 0.02, b[3], 0.015);
            rule(key, 0.935, 0.02, b[3], 0.015);
            text(key, script ? b[0] : up(b[0]), script ? FACE.serif : FACE.deco, b[3], {
                h: 0.5,
                y: 0.43,
                weight: script ? 900 : '',
                squeeze: 0.6
            });
            text(key, b[1], FACE.serif, b[3], { h: 0.135, y: 0.79, weight: 700 });
        };
        /** A twenty-four sheet: the painting, the title in the poster's own lettering, and when to come. */
        const poster = (key, f, line) => {
            const [x, y, w, h] = PX[key],
                S = window.OneSheet,
                ink = S.scheme(f),
                style = S.letters(f),
                art = painting ? h * 1.3 : 0,
                room = w - art,
                cx = x + art + room / 2;
            fill(key, ink.band);
            if (painting) {
                const tall = painting.width / 1.3;
                c.drawImage(painting, 0, (painting.height - tall) * 0.35, painting.width, tall, x, y, art, h);
                c.fillStyle = ink.accent;
                c.fillRect(x + art, y, 8, h);
            }
            for (const r of S.setTitle(f.title, style, room * 0.88, h * 0.58, 2)) {
                c.save();
                c.textBaseline = 'alphabetic';
                if ('letterSpacing' in c) c.letterSpacing = '0px';
                c.font = (style.weight || 400) + ' ' + r.size + 'px "' + style.face + '"';
                const wide = r.width / c.measureText(r.text).width;
                for (const [off, color] of [
                    [5, ink.shade],
                    [0, ink.title]
                ]) {
                    c.setTransform(wide, 0, 0, r.tall, cx + off, y + h * 0.1 + r.y + off);
                    c.fillStyle = color;
                    c.fillText(r.text, 0, 0);
                }
                c.restore();
            }
            text(key, up(line), FACE.poster, ink.ink, {
                h: 0.17,
                y: 0.86,
                cx: (art + room / 2) / w,
                pad: 0.5 - (room * 0.44) / w,
                track: 0.12
            });
        };
        if (v.bill) poster('billA', v.bill, v.mine ? 'Now at the Palace' : 'Coming soon to the Palace');
        else board('billA', bills);
        board('billB', rival ? [rival.title, 'From ' + rival.by, '#14403b', '#f6efda'] : bills, true);
        const sign = (key, words, color = '#ffd58a', face = FACE.deco) =>
            text(key, words, face, color, { h: 0.7, y: 0.55 });
        sign('wardrobe', 'WARDROBE');
        sign('music', 'RECORDING');
        sign('color', 'TECHNICOLOR');
        sign('screen', 'SCREENING ROOM');
        sign('casting', 'CASTING', '#ff9d7a');
        sign('story', 'STORY DEPT.');
        for (const [k, w] of [
            ['saloon', 'SALOON'],
            ['hotel', 'HOTEL'],
            ['bank', 'BANK'],
            ['sheriff', 'SHERIFF']
        ])
            sign(k, w, '#5b2a1a', FACE.west);
        sign('cafe', 'Café', '#8a2f1c', FACE.serif);
        sign('deli', 'DELICATESSEN', '#ff9d7a', FACE.poster);
        for (let i = 1; i <= 8; i++) {
            text('num' + i, String(i), FACE.deco, '#a8371f', { h: 0.95, pad: 0 });
            fill('board' + i, '#f3e6c6');
            const b = v.boards[i];
            if (b) {
                text('board' + i, up(b.title), FACE.poster, '#a8371f', { h: 0.5, y: 0.38, squeeze: 0.5 });
                text('board' + i, up(b.note), FACE.poster, '#132821', { h: 0.27, y: 0.8, track: 0.1 });
            } else text('board' + i, 'NO CALL', FACE.poster, '#7d8a7c', { h: 0.42, track: 0.1 });
        }
        // The sign keeps its own troubles: the H went over in 1944 and LAND came down in 1949.
        for (let i = 0; i < 13; i++) {
            const gone = (i === 0 && v.year >= 1944 && v.year < 1949) || (i >= 9 && v.year >= 1949);
            if (!gone)
                text('hill' + i, HILL_SIGN[i], FACE.poster, '#fffaf0', { h: 1.12, y: 0.56, pad: 0, squeeze: 0.5 });
        }
    }

    /* ---------------- Things that move ---------------- */
    const looped = pts => {
        const seg = [];
        let total = 0;
        pts.forEach((p, i) => {
            const q = pts[(i + 1) % pts.length],
                l = Math.hypot(q[0] - p[0], q[1] - p[1]);
            seg.push({ p, q, l, at: total });
            total += l;
        });
        return d => {
            d = ((d % total) + total) % total;
            const s = seg.find(k => d <= k.at + k.l) || seg[0],
                t = (d - s.at) / s.l;
            return [
                lerp(s.p[0], s.q[0], t),
                lerp(s.p[1], s.q[1], t),
                Math.atan2(-(s.q[1] - s.p[1]), s.q[0] - s.p[0])
            ];
        };
    };
    const corner = (path, d) => {
        const a = path(d - 1.6),
            b = path(d + 1.6);
        return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0])];
    };

    function cast() {
        const m = new Mesh(),
            models = {},
            add = (id, make) => {
                const start = m.ix.length;
                make();
                models[id] = { start, count: m.ix.length - start };
            };
        const paints = [0x1f3f3c, 0x7c2a1f, 0xd9c79a, 0x27313a, 0x5a6b4a, 0x8a5a34, 0x3a2a26];
        paints.forEach((c, i) => add('car' + i, () => sedan(m, c)));
        add('van', () => truck(m, C.teal, 'van'));
        add('props', () => truck(m, C.vermilion, 'props'));
        add('redcar', () => redCar(m));
        add('person', () => person(m));
        const r = random(5),
            movers = [];
        for (let i = 0; i < 15; i++) {
            const west = i % 2,
                z = west ? 38.4 + (i % 4 > 1 ? 1.2 : 0) : 50.2 + (i % 4 > 1 ? 1.4 : 0),
                at = r() * 520,
                v = 7 + r() * 4;
            movers.push({
                model: 'car' + (i % 7),
                pose: t => [west ? 260 - ((at + t * v) % 520) : ((at + t * v) % 520) - 260, z, west ? Math.PI : 0]
            });
        }
        for (const [z, way, at] of [
            [41.9, -1, 60],
            [46.9, 1, 330]
        ])
            movers.push({
                model: 'redcar',
                pose: t => {
                    const d = (at + t * 9) % 700;
                    return [way > 0 ? d - 350 : 350 - d, z, way > 0 ? 0 : Math.PI];
                }
            });
        const inner = looped([
                [17.2, 8.6],
                [17.2, -31],
                [-15, -31],
                [-15, 8.6]
            ]),
            outer = looped([
                [45.6, 9.6],
                [45.6, -34],
                [-42.4, -34],
                [-42.4, 9.6]
            ]);
        movers.push(
            { model: 'props', pose: t => corner(inner, t * 4.2) },
            { model: 'van', pose: t => corner(outer, 80 + t * 4.8) },
            { model: 'car2', pose: t => corner(outer, 190 + t * 6) }
        );
        for (const [x, z, yaw, k] of [
            [-40, 13.2, 1.57, 3],
            [-36, 13.2, 1.57, 1],
            [44.6, 12, 1.57, 4],
            [84, 34, 0, 0],
            [101, 34, 0, 3],
            [-60, 29, 0, 5]
        ])
            movers.push({ model: 'car' + k, still: true, pose: () => [x, z, yaw] });
        return { mesh: m.pack(), models, movers };
    }

    function crowd() {
        const r = random(11),
            cloth = [0xf6efda, 0xae3927, 0x2f6f68, 0x27313a, 0xeabc70, 0x6b4a3a, 0x8b9a86, 0x5b2f3f, 0xd98a5a],
            out = [];
        const walk = (x0, z0, x1, z1, n) => {
            for (let i = 0; i < n; i++) {
                const o = r() * 200,
                    v = 1 + r() * 0.6,
                    dx = x1 - x0,
                    dz = z1 - z0,
                    l = Math.hypot(dx, dz),
                    side = (r() - 0.5) * 1.6;
                out.push({
                    k: r(),
                    c: rgb255(cloth[Math.floor(r() * cloth.length)]),
                    at: t => {
                        let d = (o + t * v) % (2 * l),
                            back = d > l;
                        if (back) d = 2 * l - d;
                        const q = d / l;
                        return [
                            x0 + dx * q + (dz / l) * side,
                            z0 + dz * q - (dx / l) * side,
                            Math.atan2(dx, dz) + (back ? Math.PI : 0)
                        ];
                    }
                });
            }
        };
        const stand = (pts, group) =>
            pts.forEach(([x, z, yaw]) =>
                out.push({ k: -1, group, c: rgb255(cloth[Math.floor(r() * cloth.length)]), at: () => [x, z, yaw] })
            );
        walk(-190, 33.1, 210, 33.1, 34);
        walk(-190, 56.2, 210, 56.2, 26);
        walk(-40, 9.6, 46, 9.6, 14);
        walk(-15.4, 6, -15.4, -34, 5);
        walk(17, 26, 17, -30, 8);
        walk(45, 8, 45, -30, 4);
        walk(-27, 33, -27, 27, 3);
        walk(8, 34, 8, 12, 5);
        walk(-40, -36, 40, -36, 8);
        stand(
            Array.from({ length: 11 }, (_, i) => [25.6 + i * 1.05, 31.6 + (i % 2) * 0.3, -1.4 + r() * 0.5]),
            'casting'
        );
        stand(
            [
                [13.9, 28, 0.6],
                [6.5, 31.4, 0.3]
            ],
            'gate'
        );
        stand(
            Array.from({ length: 26 }, (_, i) => [
                77 + i * 1.25 + (i > 12 ? 3.2 : 0),
                32.4 + (i % 3) * 0.45,
                (i < 13 ? 1.4 : -1.4) + r() * 0.4
            ]),
            'premiere'
        );
        for (const [bay] of BAYS) {
            const s = view.plan.stops['bay' + bay];
            stand(
                [
                    [-3.4, 3, 2.4],
                    [-2.2, 4.4, 2.9],
                    [2.6, 3.4, -2.5],
                    [3.9, 5, -2.2],
                    [0.6, 5.6, 3.1]
                ].map(([x, z, a]) => [s.x + x, s.z + z, a]),
                'bay' + bay
            );
        }
        return out;
    }
    const rgb255 = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

    /* ---------------- Cameras ---------------- */
    // `span` is the least width of view, in degrees, that still tells the story. Narrow screens step back to keep it.
    // `sign` keeps the letters on the hill clear of the header.
    const SHOTS = {
        office: {
            eye: [30, 38, 166],
            at: [7, 25.5, -34],
            fov: 32.5,
            span: 61,
            shift: [0.25, -0.13],
            sign: true,
            tall: { eye: [40, 24, 150], at: [8, 30, -34], fov: 20, span: 30, shift: [0.09, -0.1] }
        },
        lot: {
            eye: [24, 92, 158],
            at: [3, 8, -30],
            fov: 35,
            span: 62,
            shift: [0, 0.04],
            tall: { eye: [16, 92, 140], at: [2, 8, -26], fov: 30, span: 42, shift: [0, 0.22] }
        },
        // The title page, and then the gate itself while its name is being typed.
        title: {
            eye: [34, 30, 158],
            at: [4, 33, -34],
            fov: 33,
            span: 52,
            shift: [-0.27, -0.1],
            tall: { eye: [30, 20, 150], at: [6, 32, -34], fov: 20, span: 30, shift: [0, -0.52] }
        },
        gate: {
            eye: [-20, 4.6, 84],
            at: [15, 23.5, 0],
            fov: 39,
            span: 54,
            shift: [0.04, -0.03],
            tall: { eye: [20, 5, 112], at: [9, 20, 0], fov: 20, span: 29, shift: [0, -0.7] }
        },
        // What the studio's pictures open on.
        emblem: { eye: [9, 2.6, 68], at: [13, 27, 0], fov: 38, span: 48 },
        premiere: { eye: [80, 5.4, 74], at: [92, 12.6, 20], fov: 34, span: 42 },
        // The newsreel's, from an airplane and then from the kerb.
        flyover: { eye: [-74, 96, 150], at: [12, 0, -14], fov: 34, span: 46 },
        street: { eye: [-34, 5.2, 104], at: [12, 15, 4], fov: 36, span: 47 },
        // Letterboxed views for the department pages. The header hangs over the top third.
        writers: { eye: [67, 5.4, 78], at: [54, 8.1, 20], fov: 14.5, span: 40 },
        casting: { eye: [47, 4.6, 74], at: [34, 7.2, 28], fov: 14.5, span: 36 },
        palace: { eye: [78, 5.2, 118], at: [90, 15.5, 30], fov: 17, span: 34 },
        admin: { eye: [-6, 9.5, 104], at: [-24, 14.5, 26], fov: 16.5, span: 36 },
        hills: { eye: [16, 40, 128], at: [6, 64, -221], fov: 14.5, span: 34 },
        night: { eye: [30, 34, 176], at: [30, 27, -10], fov: 17.5, span: 44 }
    };

    let view = null;

    function create(host, options = {}) {
        const canvas = document.createElement('canvas');
        canvas.className = 'lot-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        const gl = K.context(canvas);
        if (!gl) return null;
        view = { plan: window.LotPlan.build() };
        const v = view,
            soft = K.isSoftware(gl),
            calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
        const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'),
            SCALE = hdr ? 1 : 0.22;
        const ATTR = ['aPos', 'aNor', 'aCol', 'aUv', 'aInst', 'aTint'],
            prog = (a, b, at) => K.program(gl, a, b, at);
        const P = {
            scene: prog(S.sceneVS, S.sceneFS, ATTR),
            shadow: prog(S.shadowVS, S.shadowFS, ATTR),
            sky: prog(S.skyVS, S.skyFS),
            beam: prog(S.beamVS, S.beamFS),
            bright: prog(S.quadVS, S.brightFS),
            blur: prog(S.quadVS, S.blurFS),
            print: prog(S.quadVS, S.printFS)
        };

        /* Geometry */
        const upload = mesh => {
            const vao = gl.createVertexArray();
            gl.bindVertexArray(vao);
            const vb = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vb);
            gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
            const ib = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
            [
                [0, 3, gl.FLOAT, false, 0],
                [1, 3, gl.BYTE, true, 12],
                [2, 4, gl.UNSIGNED_BYTE, true, 16],
                [3, 2, gl.FLOAT, false, 20]
            ].forEach(([i, n, t, nz, off]) => {
                gl.enableVertexAttribArray(i);
                gl.vertexAttribPointer(i, n, t, nz, 28, off);
            });
            return vao;
        };
        const lotVAO = upload(v.plan.mesh),
            actors = cast(),
            actorVAO = upload(actors.mesh),
            folk = crowd(),
            folkData = new Float32Array(folk.length * 8),
            folkBuf = gl.createBuffer(),
            parts = v.plan.parts.map(p => Object.assign(p, { lift: 0, hover: 0, on: true, live: 0, open: 0 })),
            byId = Object.fromEntries(parts.map(p => [p.id, p]));
        gl.bindVertexArray(actorVAO);
        gl.bindBuffer(gl.ARRAY_BUFFER, folkBuf);
        gl.bufferData(gl.ARRAY_BUFFER, folkData.byteLength, gl.DYNAMIC_DRAW);
        [4, 5].forEach((i, k) => {
            gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, k * 16);
            gl.vertexAttribDivisor(i, 1);
        });
        gl.bindVertexArray(null);
        const blank = gl.createVertexArray();

        /* Lettering, lamps, shadow */
        const sheet = document.createElement('canvas');
        sheet.width = sheet.height = SHEET;
        let atlas = null,
            lampTex = null;
        const depthTex = () =>
            K.texture(gl, {
                width: SHADOW,
                height: SHADOW,
                internal: gl.DEPTH_COMPONENT24,
                format: gl.DEPTH_COMPONENT,
                type: gl.UNSIGNED_INT,
                filter: gl.LINEAR,
                compare: true
            });
        const shadowA = depthTex(),
            shadowB = depthTex(),
            shadowFA = K.framebuffer(gl, null, shadowA),
            shadowFB = K.framebuffer(gl, null, shadowB);
        function relight() {
            const acc = new Float32Array(LIGHTS * LIGHTS * 3),
                [ox, oz, kx, kz] = LIGHT_BOX;
            for (const l of v.plan.lights) {
                let on = l.i;
                if (l.bay) on *= byId['bay' + l.bay].on ? byId['bay' + l.bay].live : 0;
                const own = l.of && byId[l.of];
                if (own && !own.on) on = 0;
                if (on <= 0.01) continue;
                if (now.night === 'dimout') on *= 0.3;
                const cx = (l.x - ox) * kx * LIGHTS,
                    cz = (l.z - oz) * kz * LIGHTS,
                    rx = l.r * kx * LIGHTS * 1.5,
                    rz = l.r * kz * LIGHTS * 1.5;
                for (let j = Math.max(0, Math.floor(cz - rz)); j < Math.min(LIGHTS, cz + rz); j++)
                    for (let i = Math.max(0, Math.floor(cx - rx)); i < Math.min(LIGHTS, cx + rx); i++) {
                        const q = Math.hypot((i + 0.5 - cx) / rx, (j + 0.5 - cz) / rz);
                        if (q >= 1) continue;
                        const f = (on * Math.pow(1 - q * q, 2)) / (1 + q * q * 7),
                            k = (j * LIGHTS + i) * 3;
                        for (let c = 0; c < 3; c++) acc[k + c] += l.c[c] * f;
                    }
            }
            const px = new Uint8Array(LIGHTS * LIGHTS * 4);
            for (let i = 0; i < LIGHTS * LIGHTS; i++) {
                for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.min(255, Math.sqrt(acc[i * 3 + c] / 4.6) * 255);
                px[i * 4 + 3] = 255;
            }
            if (lampTex) gl.deleteTexture(lampTex);
            lampTex = K.texture(gl, {
                width: LIGHTS,
                height: LIGHTS,
                internal: gl.RGBA8,
                format: gl.RGBA,
                type: gl.UNSIGNED_BYTE,
                data: px
            });
        }
        // A lamp belongs to whichever purchasable building it stands beside.
        for (const l of v.plan.lights)
            if (!l.bay) {
                const own = parts.find(
                    p =>
                        !p.fixed &&
                        !p.plot &&
                        !p.of &&
                        l.x > p.box[0] - 7 &&
                        l.x < p.box[3] + 7 &&
                        l.z > p.box[2] - 7 &&
                        l.z < p.box[5] + 9
                );
                if (own) l.of = own.id;
            }

        let now = read(null, new Map());
        const bays = new Map();
        let stamp = '',
            billed = '',
            painting = null;
        function reletter() {
            letter(sheet, now, painting);
            if (atlas) gl.deleteTexture(atlas);
            atlas = K.imageTexture(gl, sheet, { mips: true, flip: false });
            const an = gl.getExtension('EXT_texture_filter_anisotropic');
            if (an)
                gl.texParameterf(
                    gl.TEXTURE_2D,
                    an.TEXTURE_MAX_ANISOTROPY_EXT,
                    Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
                );
        }

        /* Targets */
        let W = 0,
            H = 0,
            T = null,
            level = soft ? 1 : 3;
        const FMT = hdr
            ? { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT }
            : { internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE };
        let plate = null;
        function size() {
            const box = plate || host.getBoundingClientRect(),
                dpr = plate ? 1 : Math.min(window.devicePixelRatio || 1, [1, 1, 1.5, 2][level]),
                w = Math.max(2, Math.round(box.width * dpr)),
                h = Math.max(2, Math.round(box.height * dpr));
            if (T && w === W && h === H && T.level === level) return;
            if (T) {
                T.tex.forEach(t => gl.deleteTexture(t));
                T.fb.forEach(f => gl.deleteFramebuffer(f));
                T.rb.forEach(r => gl.deleteRenderbuffer(r));
            }
            W = canvas.width = w;
            H = canvas.height = h;
            const tex = [],
                fb = [],
                rb = [],
                target = (w, h) => {
                    const t = K.texture(gl, Object.assign({ width: w, height: h }, FMT)),
                        f = K.framebuffer(gl, t);
                    tex.push(t);
                    fb.push(f);
                    return { t, f, w, h };
                };
            const store = (samples, fmt, w, h) => {
                const r = gl.createRenderbuffer();
                gl.bindRenderbuffer(gl.RENDERBUFFER, r);
                if (samples) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, fmt, w, h);
                else gl.renderbufferStorage(gl.RENDERBUFFER, fmt, w, h);
                rb.push(r);
                return r;
            };
            const main = target(W, H),
                samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)),
                ms = gl.createFramebuffer();
            gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
            gl.framebufferRenderbuffer(
                gl.FRAMEBUFFER,
                gl.COLOR_ATTACHMENT0,
                gl.RENDERBUFFER,
                store(samples, FMT.internal, W, H)
            );
            gl.framebufferRenderbuffer(
                gl.FRAMEBUFFER,
                gl.DEPTH_ATTACHMENT,
                gl.RENDERBUFFER,
                store(samples, gl.DEPTH_COMPONENT24, W, H)
            );
            fb.push(ms);
            const rw = Math.ceil(W / 2),
                rh = Math.ceil(H / 2),
                mirror = target(rw, rh);
            gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.f);
            gl.framebufferRenderbuffer(
                gl.FRAMEBUFFER,
                gl.DEPTH_ATTACHMENT,
                gl.RENDERBUFFER,
                store(0, gl.DEPTH_COMPONENT24, rw, rh)
            );
            const q = k => [Math.max(1, Math.ceil(W / k)), Math.max(1, Math.ceil(H / k))];
            T = {
                level,
                main,
                ms,
                mirror,
                a: target(...q(4)),
                a2: target(...q(4)),
                b: target(...q(16)),
                b2: target(...q(16)),
                tex,
                fb,
                rb
            };
        }

        /* Camera and clock */
        const pose = s => ({
            eye: s.eye.slice(),
            at: s.at.slice(),
            fov: s.fov,
            span: s.span || 40,
            shift: (s.shift || [0, 0]).slice()
        });
        let cam = pose(SHOTS.office),
            from = null,
            goal = cam,
            flight = 1,
            flightTime = 1.6,
            shot = 'office',
            hour = HOURS[0],
            run = null,
            clock = 40,
            pointer = [0, 0],
            aim = [0, 0],
            last = 0,
            hot = null,
            dirty = true,
            shadowDirty = true,
            live = false,
            seen = true,
            cost = [],
            vp = null,
            eyeNow = [0, 0, 0],
            frames = 0,
            fade = 0,
            paused = false,
            night = null;
        const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
            still = () => soft || calm;
        function fly(to, secs = 1.6) {
            goal = pose(to);
            if (still() || !seen) {
                cam = pose(to);
                flight = 1;
            } else {
                from = pose(cam);
                flight = 0;
                flightTime = secs;
            }
            dirty = true;
        }
        const angle = (c, aspect) =>
                Math.max((c.fov * Math.PI) / 180, 2 * Math.atan(Math.tan((c.span * Math.PI) / 360) / aspect)),
            lens = (c, eye, aspect) =>
                mat.multiply(
                    mat.perspective(angle(c, aspect), aspect, 4, 1400, c.shift[0], c.shift[1]),
                    mat.lookAt(eye, c.at, [0, 1, 0])
                );
        // On an upright phone the headline sits below the picture, so nothing leans aside for it and the lens is longer.
        const frame = id => {
            const high = host.clientHeight,
                tall = host.clientWidth < 740 && high > host.clientWidth * 0.6,
                s = pose(Object.assign({}, SHOTS[id], tall && Object.assign({ shift: [0, 0] }, SHOTS[id].tall)));
            if (!SHOTS[id].sign || !high) return s;
            const [x0, , z0, x1, y1] = byId.sign.box,
                top = mat.project(lens(s, s.eye, host.clientWidth / high), (x0 + x1) / 2, y1, z0)[1],
                lid = 1 - 2 * ((options.headroom?.() || 0) / high + 0.025);
            s.shift[1] += Math.max(0, top - lid);
            return s;
        };
        function shoot(id, secs) {
            if (!SHOTS[id]) return;
            shot = id;
            fly(frame(id), secs);
        }
        function focus(id, secs) {
            const p = byId[id] || byId['plot:' + id];
            if (!p) return;
            const [x0, , z0, x1, y1, z1] = p.box,
                cx = (x0 + x1) / 2;
            if (p.stage) {
                const back = z1 > 0 ? 24 : 40;
                shot = id;
                return fly(
                    {
                        eye: [cx + back * 0.3, y1 * 0.3 + 3, z1 + back],
                        at: [cx - 1, y1 * 0.4, z1 - 8],
                        fov: 46,
                        span: 44
                    },
                    secs
                );
            }
            const r = Math.max(x1 - x0, y1 * 2.1, (z1 - z0) * 0.7),
                d = r * 1.75 + 14;
            shot = id;
            fly(
                {
                    eye: [cx + d * 0.3, y1 * 0.55 + d * 0.3, z1 + d],
                    at: [cx, y1 * 0.36, (z0 + z1 * 2) / 3],
                    fov: 34,
                    span: 40
                },
                secs
            );
        }

        const visible = p => {
            if (p.plot) return !now.owned.has(p.plot);
            if (p.id === 'observatory') return now.year >= 1935;
            if (p.of) return byId[p.of].on;
            return p.fixed || now.owned.has(p.id);
        };
        const span = p => (v.plan.marks[p.id] ? grown(v.plan.marks, p.id, now.year) : [p.start, p.count]);

        function sync(state, first) {
            const was = now;
            now = read(state, bays);
            const key = JSON.stringify([
                now.studio,
                now.year,
                now.boards,
                now.mine?.id,
                now.bill?.id,
                now.fresh,
                now.rivals[0]?.title,
                now.rivals[1]?.title,
                now.war,
                [...now.owned]
            ]);
            hang();
            for (const p of parts) {
                const on = visible(p);
                if (on && !p.on && !first && !p.plot && !p.of) {
                    p.lift = still() ? 0 : 1;
                    shadowDirty = true;
                }
                p.on = on;
            }
            for (const [n] of BAYS) {
                const b = now.boards[n],
                    bay = byId['bay' + n],
                    door = byId['door' + n];
                bay.goal = door.goal = b?.live ? 1 : 0;
                if (first || still()) {
                    bay.live = door.open = bay.goal;
                }
            }
            if (key !== stamp) {
                stamp = key;
                reletter();
                relight();
                shadowDirty = true;
            }
            if (first || (was.week !== now.week && !run)) hour = rest();
            dirty = true;
            shadowDirty = true;
            wake();
        }
        /** Send to the vault for the painting on the billboard. */
        function hang() {
            const key = now.bill ? window.OneSheet.painting(now.bill) : '';
            if (key === billed) return;
            billed = key;
            painting = null;
            stamp = '';
            if (key)
                window.ArtBank.need('boards')
                    .then(() => window.ArtBank.image(key))
                    .then(print => {
                        if (billed !== key || !print) return;
                        painting = print;
                        reletter();
                        dirty = true;
                        wake();
                    });
        }
        const rest = () => night ?? HOURS[now.week % HOURS.length];
        /** Let the days go by. The clock always lands on this week's hour. */
        function lapse(period) {
            const to = rest();
            if (still()) {
                hour = to;
                dirty = shadowDirty = true;
                return;
            }
            const days = period === 'month' ? 2 : 1;
            let end = to;
            while (end < hour + 24 * days - 8) end += 24;
            run = { from: hour, to: end, t: 0, secs: period === 'month' ? 3 : 2.1 };
            wake();
        }

        /** Hold the clock at an hour for a scene that needs it, or hand it back to the calendar. */
        function hold(h) {
            if (night === h) return;
            night = h;
            const to = rest();
            if (still() || !frames) {
                hour = to;
                dirty = shadowDirty = true;
                wake();
                return;
            }
            let end = to;
            while (end < hour) end += 24;
            run = { from: hour, to: end, t: 0, secs: 1.5 };
            wake();
        }
        /** Repaint the gate and the tower for a name that is still being typed. */
        function rename(name) {
            now.studio = name;
            stamp = '';
            reletter();
            dirty = true;
            wake();
        }

        /* Drawing */
        function lightMatrix(dir) {
            const c = [2, 6, -14],
                e = [c[0] + dir[0] * 200, c[1] + dir[1] * 200, c[2] + dir[2] * 200],
                look = mat.lookAt(e, c, [0, 1, 0]);
            let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
            for (const x of [-126, 130])
                for (const y of [0, 36])
                    for (const z of [-92, 62]) {
                        const q = [0, 1, 2].map(r => look[r] * x + look[4 + r] * y + look[8 + r] * z + look[12 + r]);
                        q.forEach((n, i) => {
                            b[i] = Math.min(b[i], n);
                            b[i + 3] = Math.max(b[i + 3], n);
                        });
                    }
            return mat.multiply(mat.ortho(b[0], b[3], b[1], b[4], -b[5] - 4, -b[2] + 4), look);
        }
        function drawParts(prog, pick) {
            gl.bindVertexArray(lotVAO);
            let base = null;
            for (const p of parts) {
                if (!p.on || (pick && !pick(p))) continue;
                const [start, count] = span(p);
                if (!count) continue;
                const y = p.lift ? -p.lift * (p.box[4] + 2) : 0,
                    own = p.of && byId[p.of].lift ? -byId[p.of].lift * (byId[p.of].box[4] + 2) : 0,
                    x = p.slides ? p.open * p.travel : 0,
                    set = [x, y + own, 0, 0, p.bay ? p.live : 0, p.hover, p.flat || p.far ? 1 : 0].join();
                if (set !== base) {
                    base = set;
                    gl.uniform4f(prog.u.uMove, x, y + own, 0, 0);
                    if (prog === P.scene) {
                        gl.uniform1f(prog.u.uLive, p.bay ? p.live : 0);
                        gl.uniform1f(prog.u.uHover, p.hover);
                        gl.uniform1f(prog.u.uFlat, p.far ? 1 : 0);
                    }
                }
                gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, start * 4);
            }
        }
        function drawActors(prog, shadows) {
            gl.bindVertexArray(actorVAO);
            if (prog === P.scene) {
                gl.uniform1f(prog.u.uLive, 0);
                gl.uniform1f(prog.u.uHover, 0);
                gl.uniform1f(prog.u.uFlat, 0);
            }
            gl.uniform1f(prog.u.uCrowd, 0);
            gl.disableVertexAttribArray(4);
            gl.disableVertexAttribArray(5);
            for (const a of actors.movers) {
                const [x, z, yaw] = a.pose(clock),
                    g = actors.models[a.model];
                if (shadows && Math.abs(x) > 128) continue;
                gl.uniform4f(prog.u.uMove, x, 0.06, z, yaw);
                gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_INT, g.start * 4);
            }
            let n = 0;
            for (const f of folk) {
                if (f.group === 'premiere' && !now.fresh) continue;
                if (f.group?.startsWith('bay') && !(byId[f.group].on && byId[f.group].live > 0.5)) continue;
                const [x, z, yaw] = f.at(clock),
                    o = n * 8;
                folkData[o] = x;
                folkData[o + 1] = z;
                folkData[o + 2] = yaw;
                folkData[o + 3] = 1.08;
                folkData[o + 4] = f.c[0] / 255;
                folkData[o + 5] = f.c[1] / 255;
                folkData[o + 6] = f.c[2] / 255;
                folkData[o + 7] = f.k;
                n++;
            }
            gl.bindBuffer(gl.ARRAY_BUFFER, folkBuf);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, folkData.subarray(0, n * 8));
            gl.enableVertexAttribArray(4);
            gl.enableVertexAttribArray(5);
            gl.uniform1f(prog.u.uCrowd, 1);
            const g = actors.models.person;
            gl.drawElementsInstanced(gl.TRIANGLES, g.count, gl.UNSIGNED_INT, g.start * 4, n);
            gl.uniform1f(prog.u.uCrowd, 0);
        }
        function bind(unit, tex, loc) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.uniform1i(loc, unit);
        }
        function shadows(L) {
            gl.enable(gl.DEPTH_TEST);
            gl.enable(gl.POLYGON_OFFSET_FILL);
            gl.polygonOffset(1.4, 2);
            gl.viewport(0, 0, SHADOW, SHADOW);
            P.shadow.use();
            gl.uniformMatrix4fv(P.shadow.u.uVP, false, L);
            gl.uniform1f(P.shadow.u.uCrowd, 0);
            if (shadowDirty) {
                gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFA);
                gl.clear(gl.DEPTH_BUFFER_BIT);
                drawParts(P.shadow, p => !p.flat && !p.far);
                shadowDirty = false;
            }
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, shadowFA);
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, shadowFB);
            gl.blitFramebuffer(0, 0, SHADOW, SHADOW, 0, 0, SHADOW, SHADOW, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
            gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFB);
            drawActors(P.shadow, true);
            gl.disable(gl.POLYGON_OFFSET_FILL);
        }
        function scenery(VP, eye, day, L, mirror, w, h) {
            gl.disable(gl.DEPTH_TEST);
            gl.depthMask(false);
            P.sky.use();
            let u = P.sky.u;
            gl.uniformMatrix4fv(u.uInv, false, mat.invert(VP));
            [
                ['uTop', day.top],
                ['uMid', day.mid],
                ['uHor', day.hor],
                ['uSunCol', day.sun],
                ['uSunDir', day.dir],
                ['uFogSun', day.fogSun]
            ].forEach(([k, c]) => gl.uniform3fv(u[k], c));
            gl.uniform1f(u.uStars, day.stars);
            gl.uniform1f(u.uTime, clock);
            gl.uniform1f(u.uCloud, now.rain ? 1.5 : 0.35 + (hash('cloud' + now.week) % 60) / 100);
            gl.uniform1f(u.uScale, SCALE);
            gl.uniform1f(u.uMirror, 0);
            gl.bindVertexArray(blank);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.depthMask(true);
            gl.enable(gl.DEPTH_TEST);
            P.scene.use();
            u = P.scene.u;
            gl.uniformMatrix4fv(u.uVP, false, VP);
            gl.uniformMatrix4fv(u.uShadowVP, false, L);
            [
                ['uEye', eye],
                ['uSunDir', day.dir],
                ['uSunCol', day.sun],
                ['uSkyUp', day.up],
                ['uGround', day.ground],
                ['uFog', day.fog],
                ['uFogSun', day.fogSun],
                ['uHor', day.hor]
            ].forEach(([k, c]) => gl.uniform3fv(u[k], c));
            const dim = now.night === 'dimout';
            gl.uniform1f(u.uLamp, day.lamp * (dim ? 0.5 : 1));
            gl.uniform1f(u.uBulbs, dim ? 0.06 : 1);
            gl.uniform1f(u.uTime, clock);
            gl.uniform1f(u.uWind, 1);
            gl.uniform1f(u.uWet, now.rain ? 0.95 : day.lamp * 0.55);
            gl.uniform1f(u.uClip, mirror ? 1 : 0);
            gl.uniform1f(u.uGreen, now.green);
            gl.uniform1f(u.uHasReflect, !mirror && reflects(day) ? 1 : 0);
            gl.uniform1f(u.uScale, SCALE);
            gl.uniform1f(u.uHills, 0.35 + clamp((now.year - 1933) / 16) * 1.3);
            gl.uniform1f(u.uSignLit, signLight(day));
            gl.uniform2f(u.uRes, w, h);
            gl.uniform4fv(u.uLightBox, LIGHT_BOX);
            gl.uniform1f(u.uCrowd, 0);
            bind(0, shadowB, u.uShadow);
            bind(1, atlas, u.uAtlas);
            bind(2, lampTex, u.uLights);
            bind(3, mirror ? lampTex : T.mirror.t, u.uReflect);
            drawParts(P.scene, mirror ? p => !p.flat && p.id !== 'groves' && p.id !== 'houses' : null);
            drawActors(P.scene);
            if (day.lamp > 0.5 && !dim) beams(VP, eye, day);
        }
        // Holly, wood, land, then all of it, until the money for bulbs ran out in 1939.
        const signLight = day =>
            now.year < 1939 && !still()
                ? day.lamp * (0.35 + 0.65 * (Math.floor(clock / 1.6) % 4 === 3 ? 1 : 0.55))
                : now.year < 1939
                  ? day.lamp
                  : 0;
        const reflects = day =>
            (T.level >= 2 && (now.rain || day.lamp > 0.3)) || (soft && (now.rain || day.lamp > 0.3));
        function beams(VP, eye, day) {
            P.beam.use();
            const u = P.beam.u;
            gl.uniformMatrix4fv(u.uVP, false, VP);
            gl.uniform3fv(u.uEye, eye);
            gl.uniform1f(u.uTime, clock);
            gl.uniform1f(u.uScale, SCALE);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE);
            gl.depthMask(false);
            gl.colorMask(true, true, true, false);
            gl.bindVertexArray(blank);
            const k = smooth(0.5, 1, day.lamp) * (now.fresh ? 1.15 : 0.62),
                list = now.fresh
                    ? [
                          [84, 0, 33, 0.1],
                          [104, 0, 33, 2.1],
                          [70, 0, 30, 4],
                          [93, 0, 31, 5.3]
                      ]
                    : [
                          [104, 0, 33, 2.1],
                          [-150, 0, -90, 1],
                          [175, 0, -90, 3.4]
                      ];
            for (const [x, y, z, o] of list) {
                const a = Math.sin(clock * 0.16 + o) * 0.62,
                    b = Math.cos(clock * 0.11 + o * 1.7) * 0.3 - 0.32,
                    len = 210;
                gl.uniform3f(u.uFrom, x, y + 1.6, z);
                gl.uniform3f(
                    u.uTo,
                    x + Math.sin(a) * len,
                    y + Math.cos(a) * Math.cos(b) * len,
                    z + Math.sin(b) * len
                );
                gl.uniform2f(u.uWide, 0.8, 13);
                gl.uniform3f(u.uTint, 0.62 * k, 0.56 * k, 0.4 * k);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            }
            gl.colorMask(true, true, true, true);
            gl.depthMask(true);
            gl.disable(gl.BLEND);
        }
        function pass(p, target, w, h, set) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, target);
            gl.viewport(0, 0, w, h);
            p.use();
            set(p.u);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        function draw() {
            size();
            if (!atlas) {
                reletter();
                relight();
            }
            const day = sky(hour, now.rain),
                aspect = W / H,
                drift = still() ? 0 : 1;
            const eye = [
                cam.eye[0] + (Math.sin(clock * 0.07) * 1.9 + aim[0] * 3.2) * drift,
                cam.eye[1] + (Math.sin(clock * 0.053 + 1) * 0.7 - aim[1] * 1.6) * drift,
                cam.eye[2]
            ];
            eyeNow = eye;
            vp = lens(cam, eye, aspect);
            const L = lightMatrix(day.dir);
            shadows(L);
            if (reflects(day)) {
                const flip = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
                gl.bindFramebuffer(gl.FRAMEBUFFER, T.mirror.f);
                gl.viewport(0, 0, T.mirror.w, T.mirror.h);
                gl.clear(gl.DEPTH_BUFFER_BIT);
                scenery(mat.multiply(vp, flip), [eye[0], -eye[1], eye[2]], day, L, true, T.mirror.w, T.mirror.h);
            }
            gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
            gl.viewport(0, 0, W, H);
            gl.clear(gl.DEPTH_BUFFER_BIT);
            scenery(vp, eye, day, L, false, W, H);
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms);
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.main.f);
            gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
            gl.disable(gl.DEPTH_TEST);
            gl.bindVertexArray(blank);
            const { main, a, a2, b, b2 } = T,
                blur = (src, dst, x, y) =>
                    pass(P.blur, dst.f, dst.w, dst.h, u => {
                        bind(0, src.t, u.uTex);
                        gl.uniform2f(u.uDir, x / dst.w, y / dst.h);
                    });
            pass(P.bright, a.f, a.w, a.h, u => {
                bind(0, main.t, u.uTex);
                gl.uniform2f(u.uPx, 1 / W, 1 / H);
                gl.uniform1f(u.uScale, SCALE);
            });
            blur(a, a2, 1, 0);
            blur(a2, a, 0, 1);
            blur(a, b, 1.6, 0);
            blur(b, b2, 0, 1.6);
            blur(b2, b, 2.4, 0);
            blur(b, b2, 0, 2.4);
            pass(P.print, null, W, H, u => {
                bind(0, main.t, u.uTex);
                bind(1, a.t, u.uGlowA);
                bind(2, b2.t, u.uGlowB);
                gl.uniform2f(u.uPx, 1 / W, 1 / H);
                gl.uniform1f(u.uTime, clock);
                gl.uniform1f(u.uRain, now.rain);
                gl.uniform1f(u.uAO, hdr ? 0.9 : 0);
                gl.uniform1f(u.uBrush, options.brush ?? (T.level >= 2 || soft ? Math.max(0.8, H / 900) : 0));
                gl.uniform1f(u.uScale, SCALE);
                gl.uniform1f(u.uFade, fade);
                gl.uniform1f(u.uZoom, ((H / 700) * 0.54) / angle(cam, aspect));
            });
            dirty = false;
            options.onFrame?.(api);
        }

        /** One still of the lot, on a canvas of its own. The view on the page is left as it was. */
        function photograph(id, width, height, at) {
            if (gl.isContextLost()) return null;
            const kept = [cam, hour, fade, aim],
                still = document.createElement('canvas');
            still.width = width;
            still.height = height;
            plate = { width, height };
            cam = pose(typeof id === 'string' ? SHOTS[id] : id);
            hour = at ?? hour;
            fade = 1;
            aim = [0, 0];
            shadowDirty = true;
            draw();
            still.getContext('2d').drawImage(canvas, 0, 0, width, height);
            plate = null;
            [cam, hour, fade, aim] = kept;
            shadowDirty = dirty = true;
            draw();
            return still;
        }

        /* The loop. Runs only while the lot is on screen, and lowers its sights on a slow machine. */
        function tick(ms) {
            live = false;
            if (!seen || paused || document.hidden || gl.isContextLost()) return;
            const dt = Math.min(0.1, (ms - last) / 1000 || 0.016),
                busy =
                    flight < 1 ||
                    run ||
                    parts.some(p => p.lift > 0 || (p.goal ?? p.live) !== p.live || (p.slides && p.open !== p.goal)) ||
                    fade < 1;
            if (!still() && !busy && ms - last < 30) {
                wake();
                return;
            }
            last = ms;
            if (still()) {
                fade = 1;
                if (dirty) draw();
                return;
            }
            fade = Math.min(1, fade + dt * 1.6);
            clock += dt * (run ? 9 : 1);
            aim = aim.map((a, i) => lerp(a, pointer[i], 1 - Math.exp(-dt * 2.4)));
            if (flight < 1) {
                flight = Math.min(1, flight + dt / flightTime);
                const t = ease(flight),
                    mix = (a, b) => a.map((n, i) => lerp(n, b[i], t));
                cam = {
                    eye: mix(from.eye, goal.eye),
                    at: mix(from.at, goal.at),
                    fov: lerp(from.fov, goal.fov, t),
                    span: lerp(from.span, goal.span, t),
                    shift: mix(from.shift, goal.shift)
                };
            }
            if (run) {
                run.t = Math.min(1, run.t + dt / run.secs);
                hour = lerp(run.from, run.to, ease(run.t)) % 24;
                shadowDirty = true;
                if (run.t >= 1) run = null;
            }
            for (const p of parts) {
                if (p.lift > 0) {
                    p.lift = Math.max(0, p.lift - dt * (0.25 + p.lift * 1.1));
                    shadowDirty = true;
                }
                p.hover = lerp(p.hover, hot === p ? 1 : 0, 1 - Math.exp(-dt * 9));
                if (p.bay && p.goal !== undefined && p.live !== p.goal) {
                    p.live =
                        Math.abs(p.goal - p.live) < 0.02 ? p.goal : lerp(p.live, p.goal, 1 - Math.exp(-dt * 2.6));
                    if (p.live === p.goal) relight();
                }
                if (p.slides && p.open !== p.goal) {
                    p.open =
                        Math.abs(p.goal - p.open) < 0.004 ? p.goal : lerp(p.open, p.goal, 1 - Math.exp(-dt * 1.9));
                    shadowDirty = true;
                }
            }
            const t0 = performance.now();
            draw();
            frames++;
            if (frames > 20) {
                cost.push(Math.max(performance.now() - t0, busy ? 0 : ms - (tick.prev || ms)));
                tick.prev = ms;
                if (cost.length >= 40) {
                    const mid = cost.sort((a, b) => a - b)[20];
                    if (mid > 58 && level > 1) {
                        level--;
                        T.level = -1;
                    }
                    cost = [];
                }
            }
            wake();
        }
        function wake() {
            if (!live && seen && !paused) {
                live = true;
                requestAnimationFrame(tick);
            }
        }

        /* Pointing at things */
        function pick(cx, cy) {
            if (!vp) return null;
            const r = canvas.getBoundingClientRect(),
                x = ((cx - r.left) / r.width) * 2 - 1,
                y = 1 - ((cy - r.top) / r.height) * 2,
                inv = mat.invert(vp),
                a = mat.project(inv, x, y, -1),
                b = mat.project(inv, x, y, 1),
                o = a,
                d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
            let best = null,
                near = Infinity;
            for (const p of parts) {
                if (!p.on || !(p.dept || p.of || p.id === 'ground')) continue;
                let t0 = 0,
                    t1 = 1,
                    bx = p.box;
                const lo = [bx[0], Math.max(-0.2, bx[1]), bx[2]],
                    hi = [bx[3], Math.max(bx[4], p.flat ? 0.05 : 1), bx[5]];
                for (let i = 0; i < 3 && t0 <= t1; i++) {
                    const q = 1 / d[i],
                        u = (lo[i] - o[i]) * q,
                        w = (hi[i] - o[i]) * q;
                    t0 = Math.max(t0, Math.min(u, w));
                    t1 = Math.min(t1, Math.max(u, w));
                }
                if (t0 <= t1 && t0 < near && !p.flat) {
                    near = t0;
                    best = p;
                }
            }
            return best && best.of
                ? Object.assign(byId[best.of], { bayHit: best.bay || best.slides })
                : best && best.dept
                  ? best
                  : null;
        }
        const where = p => {
            const b = p.box,
                q = mat.project(vp, (b[0] + b[3]) / 2, b[4] + 1, b[2] * 0.3 + b[5] * 0.7);
            return [(q[0] * 0.5 + 0.5) * host.clientWidth, (0.5 - q[1] * 0.5) * host.clientHeight, q[2] > 0];
        };
        function over(e) {
            const r = canvas.getBoundingClientRect();
            pointer = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1];
            if (e.pointerType === 'touch') return;
            const p = pick(e.clientX, e.clientY);
            if (p !== hot) {
                hot = p;
                canvas.style.cursor = p ? 'pointer' : '';
                options.onHover?.(p);
                if (still()) {
                    for (const q of parts) q.hover = q === hot ? 1 : 0;
                    dirty = true;
                }
            }
            wake();
        }
        function out() {
            pointer = [0, 0];
            if (hot) {
                hot = null;
                options.onHover?.(null);
                if (still()) {
                    for (const q of parts) q.hover = 0;
                    dirty = true;
                }
            }
            wake();
        }
        canvas.addEventListener('pointermove', over);
        canvas.addEventListener('pointerleave', out);
        canvas.addEventListener('click', e => {
            const p = pick(e.clientX, e.clientY);
            if (p) options.onPick?.(p, now);
        });
        canvas.addEventListener('webglcontextlost', e => {
            e.preventDefault();
            options.onLost?.();
        });
        document.addEventListener('visibilitychange', () => {
            last = performance.now();
            wake();
        });
        const grow = window.ResizeObserver
            ? new ResizeObserver(() => {
                  if (SHOTS[shot]) {
                      goal = frame(shot);
                      if (flight >= 1) cam = pose(goal);
                  }
                  dirty = true;
                  if (frames && !gl.isContextLost()) draw();
                  wake();
              })
            : null;
        grow?.observe(host);
        const eyes = window.IntersectionObserver
            ? new IntersectionObserver(e => {
                  seen = e[e.length - 1].isIntersecting;
                  last = performance.now();
                  wake();
              })
            : null;
        eyes?.observe(host);
        host.prepend(canvas);
        faces().then(() => {
            stamp = '';
            reletter();
            dirty = true;
            wake();
        });

        const api = {
            canvas,
            sync,
            lapse,
            hold,
            rename,
            shoot,
            focus,
            where,
            parts,
            part: id => byId[id] || byId['plot:' + id],
            get now() {
                return now;
            },
            get shot() {
                return shot;
            },
            get soft() {
                return soft;
            },
            get still() {
                return still();
            },
            get busy() {
                return flight < 1 || !!run;
            },
            set paused(p) {
                paused = p;
                last = performance.now();
                wake();
            },
            set hour(h) {
                hour = h;
                dirty = shadowDirty = true;
                wake();
            },
            set clock(t) {
                clock = t;
                dirty = true;
                wake();
            },
            set rain(r) {
                now.rain = r;
                dirty = true;
                wake();
            },
            cam: c => {
                cam = pose(c);
                goal = cam;
                flight = 1;
                dirty = true;
                wake();
            },
            redraw() {
                dirty = true;
                wake();
            },
            draw: () => {
                fade = 1;
                draw();
            },
            photograph,
            hot: () => hot
        };
        return api;
    }

    return { create, HOURS, SHOTS, sky };
})();
