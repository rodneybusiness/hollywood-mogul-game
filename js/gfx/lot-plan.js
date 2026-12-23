/**
 * The ground plan. Where every building on the lot stands, what it looks like,
 * and which department answers when you knock. The purchasable parts carry the
 * ids StudioLotSystem already uses, so owning one is what makes it appear.
 */
window.LotPlan = (() => {
    'use strict';
    const { random, clamp, smooth } = window.GLKit;
    const { M, C, Mesh, palm, tree, orangeTree, hedge, lampPost } = window.LotModels;

    // Lettering lives in one 2048px sheet. [x, y, w, h] in pixels.
    const SHEET = 2048;
    const PX = {
        gate: [0, 0, 2048, 230],
        tower: [0, 230, 640, 256],
        marquee: [640, 230, 1024, 256],
        blade: [1664, 230, 128, 768],
        billA: [0, 486, 1024, 256],
        billB: [0, 742, 1024, 256],
        wardrobe: [0, 998, 512, 96],
        music: [512, 998, 512, 96],
        color: [1024, 998, 512, 96],
        screen: [1536, 998, 512, 96],
        casting: [0, 1094, 512, 96],
        story: [512, 1094, 512, 96],
        saloon: [1024, 1094, 512, 96],
        hotel: [1536, 1094, 512, 96],
        bank: [0, 1190, 512, 96],
        sheriff: [512, 1190, 512, 96],
        cafe: [1024, 1190, 512, 96],
        deli: [1536, 1190, 512, 96]
    };
    for (let i = 0; i < 8; i++) {
        PX['num' + (i + 1)] = [1024 + i * 80, 486, 80, 112];
        PX['board' + (i + 1)] = [1024 + (i % 2) * 320, 598 + (i >> 1) * 96, 320, 96];
    }
    const HILL_SIGN = 'HOLLYWOODLAND';
    for (let i = 0; i < 13; i++) PX['hill' + i] = [i * 157, 1290, 157, 190];
    const R = {};
    for (const k in PX) {
        const [x, y, w, h] = PX[k],
            e = 0.5;
        R[k] = [(x + e) / SHEET, (y + e) / SHEET, (x + w - e) / SHEET, (y + h - e) / SHEET];
    }

    /** What a given year has built behind the lot. Returns [first, count] into the index buffer. */
    function grown(marks, id, year) {
        const all = marks[id].length - 1,
            homes = Math.round(70 + clamp((year - 1933) / 16) * 230),
            at = n => marks[id][n];
        if (id === 'houses') return [at(0), at(homes) - at(0)];
        if (id === 'groves') return [at(homes), at(all) - at(homes)];
        return [at(0), at(year < 1947 ? 0 : Math.round(homes * Math.min(1, (year - 1946) * 0.2))) - at(0)];
    }

    /** Height of the Hollywood Hills behind the lot. */
    function hill(x, z) {
        const t = smooth(-118, -292, z),
            back = 1 - smooth(-300, -420, z) * 0.5;
        const ridge =
            47 +
            27 * Math.exp(-Math.pow((x - 6) / 118, 2)) +
            11 * Math.sin(x * 0.017 + 1.3) +
            6 * Math.sin(x * 0.043) +
            3 * Math.sin(x * 0.11 + 2);
        const fold =
            5 * Math.sin(x * 0.06 + z * 0.035) +
            3.4 * Math.sin(x * 0.13 - z * 0.06) +
            1.6 * Math.sin(x * 0.3 + z * 0.2);
        return t * (ridge * back + fold * t) - 0.3;
    }

    /** A stage: battered walls, bow-truss roof, stepped parapet, numbers you can read from the boulevard. */
    function stage(m, o) {
        const { x, z, w, d, h, rise, col } = o,
            front = z + d / 2;
        m.box(x, 0, z, w, h, d, col, M.WALL, 'bt');
        m.box(x, 0, z, w + 0.5, 1.1, d + 0.5, C.slate, M.WALL, 'b');
        m.vault(x, h - 0.2, z, w + 0.6, rise, d - 0.4, C.roof, 14);
        for (const side of [-1, 1])
            for (let i = 0; i <= Math.round(d / 5.5); i++)
                m.box(
                    x + side * (w / 2 + 0.15),
                    0,
                    z - d / 2 + (i * d) / Math.round(d / 5.5),
                    0.7,
                    h + 0.3,
                    0.7,
                    col,
                    M.WALL
                );
        // Parapets hide the roof ends.
        const top = [
            [-w / 2 - 0.4, h - 1],
            [w / 2 + 0.4, h - 1],
            [w / 2 + 0.4, h + rise * 0.35],
            [w * 0.36, h + rise * 0.35],
            [w * 0.36, h + rise * 0.72],
            [w * 0.22, h + rise * 0.72],
            [w * 0.22, h + rise + 1],
            [-w * 0.22, h + rise + 1],
            [-w * 0.22, h + rise * 0.72],
            [-w * 0.36, h + rise * 0.72],
            [-w * 0.36, h + rise * 0.35],
            [-w / 2 - 0.4, h + rise * 0.35]
        ];
        for (const zz of [front - 0.5, z - d / 2 - 0.1]) m.at(x, 0, zz, 0, 1, q => parapet(q, top, col, w, h, rise));
        // Ventilators on the ridge.
        for (let i = 0; i < Math.floor(d / 9); i++) {
            const zz = z - d / 2 + 5 + i * 9;
            m.box(x, h + rise - 0.6, zz, 2.6, 1.7, 3, C.steel, M.METAL);
            m.box(x, h + rise + 1.1, zz, 3.2, 0.35, 3.6, C.slate, M.METAL);
        }
        // Lean-to offices down the east side.
        const lx = x + w / 2 + 1.6;
        m.box(lx, 0, z + 1, 3, 3.4, d * 0.56, C.stucco, M.WALL, 'bw');
        m.box(lx, 3.4, z + 1, 3.4, 0.35, d * 0.56 + 0.5, C.clay, M.TILE);
        m.panel('e', lx + 1.5, 1, z + 1, d * 0.5, 1.6, C.stucco, M.SASH, Math.round(d / 5), 1, o.seed);
        // Fire stair.
        const sx = x - w / 2 - 0.9;
        m.beam([sx, 0.2, z + d * 0.3], [sx, h * 0.62, z - d * 0.12], 0.9, C.steel, M.METAL);
        m.box(sx, h * 0.62, z - d * 0.16, 1.8, 0.2, 3, C.steel, M.METAL);
        m.panel('w', x - w / 2 - 0.1, h * 0.64, z - d * 0.16, 1.4, 2.4, C.timber, M.WOOD);
    }
    function parapet(q, pts, col, w, h, rise) {
        // Three stacked blocks read as one stepped gable and triangulate cleanly.
        q.box(0, h - 1, 0, w + 0.8, rise * 0.35 + 1, 1, col);
        q.box(0, h + rise * 0.35, 0, w * 0.72, rise * 0.37, 1, col);
        q.box(0, h + rise * 0.72, 0, w * 0.44, rise * 0.28 + 1, 1, col);
        q.box(0, h + rise * 0.35 - 0.25, 0, w + 1.3, 0.35, 1.5, C.clay);
        q.box(0, h + rise + 1, 0, w * 0.44 + 0.6, 0.35, 1.5, C.clay);
        q.box(0, h + rise * 0.72 - 0.1, 0, w * 0.72 + 0.5, 0.3, 1.4, C.clay);
    }
    /** One shooting bay: frame, the light inside, warning lamp and the board that names the picture. */
    function bay(m, x, front, n, dw, dh, lights) {
        m.box(x, 0, front + 0.1, dw + 1.6, dh + 0.8, 0.5, C.deepteal, M.WALL, 'bn');
        m.quad(
            [x - dw / 2, 0.1, front + 0.42],
            [x + dw / 2, 0.1, front + 0.42],
            [x + dw / 2, dh, front + 0.42],
            [x - dw / 2, dh, front + 0.42],
            0xffd9a0,
            M.LIVE,
            [0, 0, 1, 0, 1, 1, 0, 1]
        );
        m.box(x + dw / 2 + 2, dh - 1.2, front + 0.5, 0.35, 0.5, 0.9, C.ink);
        m.ball(x + dw / 2 + 2, dh - 1.6, front + 1, 0.52, 1, 0xff2a14, M.LIVE, 7, 5);
        m.sign('s', x + dw / 2 + 3.3, 1.9, front + 0.1, 4.2, 1.26, R['board' + n], M.SIGN, C.cream);
        lights.push({ x, z: front + 5, r: 15, c: [1, 0.7, 0.36], i: 1.5, bay: n });
        lights.push({ x: x + dw / 2 + 2, z: front + 2, r: 7, c: [1, 0.1, 0.04], i: 1.2, bay: n });
    }
    const door = (m, x, front, dw, dh) => {
        m.box(x, 0, front + 0.62, dw + 0.5, dh + 0.3, 0.28, C.teal, M.WOOD, 'b');
        for (const s of [-1, 1])
            m.beam([x - (dw / 2) * s, 0.3, front + 0.82], [x + (dw / 2) * s, dh, front + 0.82], 0.28, C.deepteal);
    };

    function build(seed = 7) {
        const m = new Mesh(),
            r = random(seed),
            parts = [],
            lights = [],
            stops = {};
        const part = (id, label, opts, make) => {
            const start = m.ix.length,
                v = m.count;
            make();
            const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
            for (let i = v; i < m.count; i++)
                for (let k = 0; k < 3; k++) {
                    b[k] = Math.min(b[k], m.p[i * 3 + k]);
                    b[k + 3] = Math.max(b[k + 3], m.p[i * 3 + k]);
                }
            parts.push(Object.assign({ id, label, start, count: m.ix.length - start, box: b }, opts));
        };
        const fixed = { fixed: true };

        /* ---- Ground ---- */
        part('ground', '', { fixed: true, flat: true }, () => {
            const flat = (x0, x1, z0, z1, y, col, mat) =>
                m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col, mat, [
                    x0,
                    z1,
                    x1,
                    z1,
                    x1,
                    z0,
                    x0,
                    z0
                ]);
            flat(-640, 640, -130, 260, -0.12, 0xb9a566, M.EARTH);
            flat(-68, 74, -90, 31, 0, C.apron, M.ROAD);
            flat(-68, -44, 17, 30, 0.03, C.lawn, M.EARTH);
            flat(-46, -8, 24.5, 30.5, 0.04, C.lawn, M.EARTH);
            flat(42, 68, 13, 30.5, 0.04, C.lawn, M.EARTH);
            flat(-29, -25, 24, 31, 0.07, C.pave, M.WALL);
            flat(-640, 640, 35, 54, 0.02, C.asphalt, M.ROAD);
            for (const z of [31, 54]) m.box(0, 0, z + 2, 1280, 0.16, 4, C.pave, M.WALL, 'b');
            flat(5.5, 20.5, 29, 35.4, 0.2, C.asphalt, M.ROAD);
            for (let x = -300; x < 300; x += 7) flat(x, x + 3.2, 44.4, 44.7, 0.05, C.cream, M.WALL);
            for (const z of [41.2, 42.7, 46.2, 47.7]) flat(-640, 640, z, z + 0.14, 0.05, 0xc9c2ae, M.METAL);
            for (const x of [6.4, 19.2]) flat(x, x + 0.4, 36, 53, 0.055, 0xcfc6ac, M.WALL);
            flat(74, 112, 0, 31, 0.02, 0xb9ac8f, M.ROAD);
            for (const x of [-15, 17, 45]) flat(x - 0.15, x + 0.15, -36, 6, 0.03, C.cream, M.WALL);
        });

        /* ---- The hills, the sign, the observatory ---- */
        part('hills', '', { fixed: true, far: true }, () => {
            const nx = 84,
                nz = 22,
                x0 = -560,
                dx = 1120 / nx,
                z0 = -118,
                dz = -260 / nz;
            const at = (i, j) => {
                const x = x0 + i * dx,
                    z = z0 + j * dz;
                return [x, hill(x, z), z];
            };
            const slope = (x, z) => {
                const e = 3,
                    a = hill(x - e, z) - hill(x + e, z),
                    b = hill(x, z - e) - hill(x, z + e),
                    l = Math.hypot(a, 2 * e, b);
                return [a / l, (2 * e) / l, b / l];
            };
            const id = [];
            for (let j = 0; j <= nz; j++)
                for (let i = 0; i <= nx; i++) {
                    const p = at(i, j);
                    id.push(m.vert(p, slope(p[0], p[2]), 0x8a8a4c, M.HILL, p[0], p[2]));
                }
            for (let j = 0; j < nz; j++)
                for (let i = 0; i < nx; i++) {
                    const a = id[j * (nx + 1) + i],
                        b = a + 1,
                        c = a + nx + 1,
                        d = c + 1;
                    m.ix.push(a, b, d, a, d, c);
                }
            for (let i = 0; i < 260; i++) {
                const x = (r() - 0.5) * 820,
                    z = -140 - r() * 130,
                    y = hill(x, z),
                    q = 0.8 + r() * 1.5;
                m.ball(x, y + q * 0.3, z, q, 0.75, 0x4a5a35, M.LEAF, 6, 3);
            }
        });
        part('sign', '', { fixed: true, far: true }, () => {
            for (let i = 0; i < 13; i++) {
                const x = -62 + i * 11.4,
                    z = -221 + Math.sin(i * 0.9) * 1.6,
                    foot = u => Math.max(hill(u - 5, z), hill(u, z), hill(u + 5, z), hill(u, z + 3)),
                    y = Math.max(foot(x) + 0.6, (foot(x - 11.4) + foot(x + 11.4)) / 2 + 0.6);
                m.sign('s', x, y, z, 10.6, 13.4, R['hill' + i], M.LIT, 0x000000);
                m.beam([x - 3, y - 4, z - 1.5], [x - 3, y + 9, z - 0.6], 0.4, C.timber);
                m.beam([x + 3, y - 4, z - 1.5], [x + 3, y + 9, z - 0.6], 0.4, C.timber);
            }
        });
        part('observatory', '', { fixed: true, far: true }, () => {
            const x = 168,
                z = -236,
                y = hill(x, z) - 3;
            m.box(x, y, z, 44, 9, 11, C.cream, M.WALL);
            m.panel('s', x, y + 4, z + 5.5, 42, 3, C.cream, M.SASH, 14, 1, 3);
            m.box(x, y + 5, z + 1, 14, 9, 13, C.white, M.WALL);
            m.ball(x, y + 14, z + 1, 6.4, 1, 0x7fa08a, M.METAL, 14, 6, 0.5);
            for (const s of [-1, 1]) {
                m.tube(x + s * 19, y, z, 4.6, 4.6, 11, 12, C.cream);
                m.ball(x + s * 19, y + 11, z, 4.6, 1, 0x7fa08a, M.METAL, 12, 5, 0.5);
            }
        });
        // Bean fields and orange groves in 1933; stucco from here to the hills by 1949.
        // Houses sit in the order they were built, so a year is just a count.
        const lots = [],
            q = random(41),
            marks = {};
        for (let i = 0; i < 300; i++) {
            const x = (q() - 0.5) * 700,
                z = -100 - q() * 95;
            lots.push({
                x,
                z,
                w: 6 + q() * 5,
                h: 3 + q() * 2.6,
                y: Math.max(0, hill(x, z)),
                yaw: (Math.round(q() * 2) * Math.PI) / 2,
                col: [C.stucco, C.cream, C.blush, C.sand, C.pave][i % 5]
            });
        }
        const counted = (id, list, make) =>
            part(id, '', { fixed: true, far: true }, () => {
                marks[id] = [m.ix.length];
                list.forEach((l, i) => {
                    make(l, i);
                    marks[id].push(m.ix.length);
                });
            });
        counted('houses', lots, (l, i) =>
            m.at(l.x, l.y, l.z, l.yaw, 1, g => {
                g.box(0, -2, 0, l.w, l.h + 2, 6.5, l.col);
                g.hip(0, l.h, 0, l.w, 2, 6.5, i % 3 ? C.clay : C.slate, 0.5);
                g.panel('s', 0, 1.1, 3.25, l.w * 0.8, 1.5, l.col, M.SASH, 3, 1, i);
                g.panel('e', l.w / 2, 1.1, 0, 5, 1.5, l.col, M.SASH, 2, 1, i + 5);
            })
        );
        counted('groves', lots, (l, i) => {
            if (i % 2) m.ball(l.x, l.y + 1.4, l.z, 2, 0.9, C.grove, M.LEAF, 6, 3);
        });
        counted('aerials', lots, l =>
            m.at(l.x, l.y, l.z, l.yaw, 1, g => {
                const h = l.h;
                g.beam([1, h + 1, 0], [1, h + 4.4, 0], 0.12, C.ink);
                g.beam([-0.3, h + 4.2, 0], [2.3, h + 4.2, 0], 0.1, C.ink);
                g.beam([0, h + 3.7, 0], [2, h + 3.7, 0], 0.1, C.ink);
            })
        );
        part('skyline', '', { fixed: true, far: true }, () => {
            for (let i = 0; i < 40; i++) palm(m, (q() - 0.5) * 560, -98 - q() * 40, 12 + q() * 9, q);
            // Oil derricks, the other local industry.
            for (const [x, z] of [
                [196, -112],
                [214, -124],
                [232, -108],
                [-206, -116]
            ])
                for (const [a, b] of [
                    [-1, -1],
                    [1, -1],
                    [1, 1],
                    [-1, 1]
                ]) {
                    m.beam([x + a * 3.4, 0, z + b * 3.4], [x + a * 0.7, 25, z + b * 0.7], 0.4, C.timber);
                    m.beam([x + a * 2.6, 7, z + b * 2.6], [x - b * 2.1, 12, z + a * 2.1], 0.25, C.timber);
                }
        });

        /* ---- The street front ---- */
        part('street', '', fixed, () => {
            for (let x = -196; x <= 212; x += 17) {
                if (Math.abs(x - 13) > 9 && !(x > 74 && x < 114)) palm(m, x + r() * 2, 33, 15 + r() * 7, r);
                if (x + 8 < -22 || (x + 8 > 62 && x + 8 < 78) || x + 8 > 110)
                    palm(m, x + 8 + r() * 2, 56.4, 13 + r() * 8, r);
            }
            for (let x = -190; x <= 210; x += 24) {
                if (Math.abs(x - 13) > 9) lampPost(m, x + 4, 34.4, lights, 2);
                lampPost(m, x + 16, 54.8, lights, 2);
            }
            const wall = (x0, x1) => {
                const w = x1 - x0,
                    x = (x0 + x1) / 2;
                m.box(x, 0, 30, w, 3.6, 0.7, C.stucco);
                m.gable(x, 3.6, 30, w, 0.55, 0.6, C.clay, 'x', 0.3);
            };
            wall(-68, -46);
            wall(-8, 2);
            wall(38, 43);
            wall(67, 74);
            m.box(-68, 0, -20, 0.7, 3.6, 100, C.stucco);
            m.box(74, 0, -30, 0.7, 3.6, 120, C.stucco);
            // Twenty-four-sheet hoardings over the wall.
            for (const [x, k] of [
                [-57.5, 'billA'],
                [150, 'billB']
            ]) {
                m.box(x, 4.2, 29.6, 19, 5.5, 0.5, C.deepteal);
                m.sign('s', x, 4.6, 29.95, 18, 4.5, R[k], M.SIGN, C.cream);
                for (const s of [-1, 1]) m.beam([x + s * 7, 0, 29.4], [x + s * 7, 9.4, 29.4], 0.5, C.timber);
                for (let i = -2; i <= 2; i++) {
                    m.beam([x + i * 3.8, 9.7, 29.7], [x + i * 3.8, 10.3, 31.4], 0.12, C.ink);
                    m.lamp(x + i * 3.8, 10.1, 31.4, 0.4, C.warm);
                }
                lights.push({ x, z: 32, r: 12, c: [1, 0.85, 0.6], i: 0.7 });
            }
            tree(m, -62, 23, r, 1.4);
            tree(m, -52, 20, r, 1.2);
            tree(m, 70, 8, r, 1.2);
            tree(m, 40, 24, r, 1);
            // A shuttered row next door on either side keeps the boulevard a street.
            for (let i = 0; i < 9; i++)
                for (const s of [-1, 1]) {
                    const x = s > 0 ? 122 + i * 13 : -78 - i * 13;
                    if (s > 0 && i > 1 && i < 4) continue;
                    const h = 5 + r() * 5,
                        col = [C.blush, C.cream, C.sand, C.stucco][(i + (s > 0)) % 4];
                    m.box(x, 0, 23, 12.4, h, 14, col);
                    m.box(x, h, 23, 12.9, 0.6, 14.5, C.clay);
                    m.panel('s', x, 0.4, 30, 11, 2.8, col, M.DECO, 4, 1, i * 3 + s);
                    if (h > 7) m.panel('s', x, 4.4, 30, 11, h - 5.4, col, M.SASH, 4, 1, i * 7 + s);
                    m.box(x, 3.4, 30.8, 11.8, 0.22, 1.9, [C.vermilion, C.teal, C.gold][i % 3], M.WOOD, '');
                }
        });
        part('gate', 'The front gate', { dept: 'timeline', hint: 'History and the trades', fixed: true }, () => {
            for (const x of [4, 22]) {
                m.box(x, 0, 30, 5, 1.4, 5, C.slate);
                m.box(x, 1.4, 30, 4.3, 10.6, 4.3, C.cream);
                for (const s of [-1, 0, 1]) m.box(x + s * 1.25, 2.4, 32.15, 0.55, 8.8, 0.3, C.gold, M.GLOSS);
                m.box(x, 12, 30, 4.9, 0.6, 4.9, C.clay);
                m.box(x, 12.6, 30, 3.3, 1.7, 3.3, C.cream);
                m.box(x, 14.3, 30, 2.1, 1.3, 2.1, C.cream);
                m.box(x, 15.6, 30, 2.6, 0.35, 2.6, C.clay);
                m.ball(x, 16.7, 30, 0.9, 1.1, C.warm, M.GLOW, 8, 6);
                lights.push({ x, z: 33.5, r: 14, c: [1, 0.74, 0.4], i: 1.1 });
            }
            const span = 14,
                n = 18,
                arch = t => [13 - span / 2 + span * t, 6.6 + 3.7 * Math.sin(Math.PI * t)];
            for (let i = 0; i < n; i++) {
                const a = arch(i / n),
                    b = arch((i + 1) / n);
                for (const [z0, z1] of [[29.1, 30.9]]) {
                    m.quad(
                        [a[0], a[1], z1],
                        [b[0], b[1], z1],
                        [b[0], 10.6, z1],
                        [a[0], 10.6, z1],
                        C.cream,
                        0,
                        null,
                        [0, 0, 1]
                    );
                    m.quad(
                        [b[0], b[1], z0],
                        [a[0], a[1], z0],
                        [a[0], 10.6, z0],
                        [b[0], 10.6, z0],
                        C.cream,
                        0,
                        null,
                        [0, 0, -1]
                    );
                    m.quad(
                        [a[0], a[1], z0],
                        [b[0], b[1], z0],
                        [b[0], b[1], z1],
                        [a[0], a[1], z1],
                        C.gold,
                        0,
                        null,
                        [0, -1, 0]
                    );
                }
                m.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.35, 31.1, 0.32, 0.32, 0.32, C.warm, M.BULB, '');
                m.t.splice(-48, 48, ...Array(24).fill([i, 0]).flat());
            }
            m.box(13, 10.6, 30, 14, 0.5, 2.4, C.clay);
            m.box(13, 11.3, 32.75, 27.4, 3.7, 0.7, C.deepteal);
            m.sign('s', 13, 11.65, 33.1, 26.6, 2.99, R.gate, M.LIT, C.deepteal);
            for (const s of [-1, 1]) m.box(13 + s * 13.9, 11, 32.75, 0.6, 4.3, 1.1, C.gold, M.GLOSS);
            for (let i = 0; i <= 46; i++)
                for (const y of [11.32, 14.78]) {
                    m.box(-0.1 + i * 0.57, y, 33.2, 0.22, 0.22, 0.22, C.warm, M.BULB, '');
                    m.t.splice(-48, 48, ...Array(24).fill([i, 0]).flat());
                }
            lights.push({ x: 13, z: 34, r: 17, c: [1, 0.7, 0.36], i: 1 });
            m.tube(13, 0, 28.6, 1.2, 1.2, 2.9, 8, C.stucco);
            m.tube(13, 1.3, 28.6, 1.25, 1.25, 1, 8, C.warm, M.GLOW, false);
            m.tube(13, 2.9, 28.6, 1.8, 0.1, 1.3, 8, C.clay, M.TILE);
            for (const s of [-1, 1])
                for (let i = 0; i < 7; i++)
                    m.beam(
                        [13 + s * 6.6, 0.2, 29 - i * 0.85],
                        [13 + s * 6.6, 4.6, 29 - i * 0.85],
                        0.16,
                        C.ink,
                        M.METAL
                    );
        });
        part('admin', 'Front office', { dept: 'finances', hint: 'The books and the bank', fixed: true }, () => {
            const x = -27,
                z = 17;
            m.box(x, 0, z, 36, 8.6, 13, C.stucco);
            m.hip(x, 8.6, z, 36, 3.6, 13, C.tile, 1);
            m.panel('s', x, 4.9, z + 6.5, 34, 2.5, C.stucco, M.SASH, 13, 1, 11);
            m.panel('e', x + 18, 4.9, z, 11, 2.5, C.stucco, M.SASH, 4, 1, 12);
            m.panel('w', x - 18, 1, z, 11, 6, C.stucco, M.SASH, 4, 2, 13);
            m.panel('s', x, 0.9, z + 6.5, 34, 2.7, C.stucco, M.DECO, 11, 1, 14);
            // Loggia.
            for (let i = 0; i <= 11; i++)
                if (i < 5 || i > 6) m.tube(x - 17 + i * 3.09, 0, z + 9, 0.32, 0.26, 3.7, 7, C.cream);
            for (const s of [-1, 1]) {
                m.box(x + s * 11.3, 3.7, z + 9, 13.4, 0.5, 0.9, C.cream);
                m.quad(
                    ...(s,
                    [
                        [x + s * 11.3 - 7, 4.1, z + 9.9],
                        [x + s * 11.3 + 7, 4.1, z + 9.9],
                        [x + s * 11.3 + 7, 5, z + 6.5],
                        [x + s * 11.3 - 7, 5, z + 6.5]
                    ]),
                    C.tile,
                    M.TILE
                );
            }
            // Bell tower.
            m.box(x, 0, z + 5, 9, 15.5, 9, C.cream);
            m.box(x, 15.5, z + 5, 9.8, 0.6, 9.8, C.clay);
            m.panel('s', x, 9.6, z + 9.5, 5, 4.4, C.cream, M.SASH, 3, 1, 15);
            m.panel('e', x + 4.5, 9.6, z + 5, 5, 4.4, C.cream, M.SASH, 3, 1, 16);
            for (const [a, b] of [
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1]
            ])
                m.box(x + a * 2.5, 16.1, z + 5 + b * 2.5, 0.9, 3.4, 0.9, C.cream);
            m.box(x, 16.4, z + 5, 1.6, 1.8, 1.6, C.gold, M.GLOSS);
            m.hip(x, 19.5, z + 5, 6, 2.8, 6, C.tile, 0.7);
            m.beam([x, 22, z + 5], [x, 28.4, z + 5], 0.16, C.cream);
            m.tri([x, 28.2, z + 5], [x, 26.4, z + 5], [x + 4.2, 27.3, z + 5.3], C.vermilion, 0, [0, 0, 1]);
            m.box(x, 0, z + 10.2, 4.6, 0.5, 2.6, C.pave);
            m.quad(
                [x - 1.5, 0.5, z + 9.6],
                [x + 1.5, 0.5, z + 9.6],
                [x + 1.5, 4.4, z + 9.6],
                [x - 1.5, 4.4, z + 9.6],
                C.amber,
                M.GLOW,
                [0, 0, 1, 0, 1, 1, 0, 1]
            );
            lights.push({ x, z: 29, r: 13, c: [1, 0.74, 0.42], i: 1.1 });
            for (const s of [-1, 1]) {
                hedge(m, x + s * 11, 29.3, 14, 1.1, 0.9);
                palm(m, x + s * 5.6, 29, 10 + r(), r);
            }
        });
        part(
            'casting',
            'Casting',
            { dept: 'talent', hint: 'Actors, directors and the morning queue', fixed: true },
            () => {
                m.box(31, 0, 25, 13, 4.6, 9, C.blush);
                m.box(31, 4.6, 25, 13.7, 0.5, 9.7, C.teal);
                m.box(31, 5.1, 26, 9, 1.4, 5, C.cream);
                m.panel('s', 31, 0.5, 29.5, 12, 3.1, C.blush, M.DECO, 5, 1, 21);
                m.box(31, 3.7, 30.4, 13, 0.25, 2.2, C.teal, M.WOOD, '');
                m.box(31, 5.2, 29.2, 9.4, 1.9, 0.3, C.deepteal);
                m.sign('s', 31, 5.3, 29.35, 9, 1.69, R.casting, M.LIT, C.deepteal);
                lights.push({ x: 31, z: 32, r: 11, c: [1, 0.5, 0.36], i: 1 });
            }
        );
        part('writers', 'Story department', { dept: 'scripts', hint: 'Scripts on offer', fixed: true }, () => {
            for (const [x, z, yaw, s] of [
                [48, 25, 0, 1],
                [61.5, 25.4, 0, 1],
                [55, 16.6, 0, 1.06]
            ])
                m.at(x, 0, z, yaw, s, g => {
                    g.box(0, 0, 0, 8.4, 3.3, 6.4, C.cream);
                    g.gable(0, 3.3, 0, 8.4, 2.5, 6.4, C.tile, 'x', 0.8, M.TILE, C.cream);
                    g.panel('s', -1.4, 1, 3.2, 4.6, 1.5, C.cream, M.SASH, 3, 1, x);
                    g.panel('s', 2.8, 0.1, 3.2, 1.2, 2.4, C.vermilion, M.WOOD);
                    g.box(-3, 3, -1.2, 1, 4.1, 1, C.brick, M.BRICK);
                    g.panel('e', 4.2, 1, 0, 4, 1.4, C.cream, M.SASH, 2, 1, x + 3);
                });
            m.sign('s', 55, 2, 29.7, 7, 1.31, R.story, M.LIT, C.deepteal);
            m.box(55, 1.9, 29.6, 7.4, 1.6, 0.2, C.deepteal);
            for (const s of [-1, 1]) m.box(55 + s * 3.2, 0, 29.6, 0.25, 2, 0.25, C.timber);
            tree(m, 54.6, 23, r, 0.8);
            tree(m, 66, 19, r, 1.1);
            tree(m, 44.5, 17, r, 1);
            hedge(m, 49, 29.4, 8, 0.9, 0.7);
            hedge(m, 62.4, 29.4, 6, 0.9, 0.7);
            lights.push(
                { x: 48, z: 30, r: 8, c: [1, 0.75, 0.4], i: 0.7 },
                { x: 60, z: 30, r: 8, c: [1, 0.75, 0.4], i: 0.7 }
            );
        });

        /* ---- Sound stages. Two come with the lease. ---- */
        const stagePart = (id, label, base, opts, doors) => {
            part(id, label, Object.assign({ dept: 'archive', stage: true }, base), () => {
                stage(m, opts);
                doors.forEach(([n, x]) =>
                    m.sign(
                        's',
                        x + opts.num[0],
                        opts.num[1],
                        opts.z + opts.d / 2 + 0.1,
                        4.4,
                        6.16,
                        R['num' + n],
                        M.SIGN,
                        opts.col
                    )
                );
            });
            const front = opts.z + opts.d / 2;
            doors.forEach(([n, x]) => {
                part('bay' + n, '', { of: id, bay: n }, () => bay(m, x, front, n, opts.dw, opts.dh, lights));
                part('door' + n, '', { of: id, slides: n, travel: -opts.dw * 0.82 }, () =>
                    door(m, x, front, opts.dw, opts.dh)
                );
                stops['bay' + n] = { x, z: front, w: opts.dw };
            });
        };
        const A = { h: 11.5, rise: 4.4, d: 33, dw: 7, dh: 7.4, num: [-7.6, 4.2] };
        stagePart('stage1', 'Stage 1', fixed, { ...A, x: -28, z: -12, w: 25, col: C.cream, seed: 31 }, [[1, -27]]);
        stagePart('stage2', 'Stage 2', fixed, { ...A, x: 2.5, z: -12, w: 25, col: C.stucco, seed: 32 }, [[2, 3.5]]);
        stagePart(
            'basic_stage',
            'Stage 3',
            {},
            { ...A, x: 33, z: -13, w: 23, h: 10.8, rise: 4, d: 31, col: C.blush, seed: 33 },
            [[3, 34]]
        );
        stagePart(
            'professional_stage',
            'Stages 4 and 5',
            {},
            {
                x: -26,
                z: -62,
                w: 48,
                d: 42,
                h: 17.5,
                rise: 6.5,
                dw: 8,
                dh: 9,
                num: [-7.6, 6.8],
                col: C.sand,
                seed: 34
            },
            [
                [4, -36],
                [5, -13]
            ]
        );
        stagePart(
            'grand_stage',
            'Stages 6, 7 and 8',
            {},
            { x: 38, z: -64, w: 66, d: 46, h: 23, rise: 8.5, dw: 9, dh: 11, num: [-8, 9.6], col: C.cream, seed: 35 },
            [
                [6, 17],
                [7, 39],
                [8, 61]
            ]
        );

        part('tower', 'Water tower', { dept: 'studio', hint: 'Build on the lot', fixed: true }, () => {
            const x = 17,
                z = -35.5,
                top = 21;
            const legs = [
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1]
            ];
            legs.forEach(([a, b], i) => {
                const [c, d] = legs[(i + 1) % 4],
                    w = y => 4.4 - (1.5 * y) / top;
                m.beam(
                    [x + a * w(0), 0, z + b * w(0)],
                    [x + a * w(top), top, z + b * w(top)],
                    0.55,
                    C.steel,
                    M.METAL
                );
                for (let k = 0; k < 3; k++) {
                    const y0 = k * 7,
                        y1 = y0 + 7;
                    m.beam(
                        [x + a * w(y0), y0, z + b * w(y0)],
                        [x + c * w(y1), y1, z + d * w(y1)],
                        0.2,
                        C.steel,
                        M.METAL
                    );
                    m.beam(
                        [x + c * w(y0), y0, z + d * w(y0)],
                        [x + a * w(y1), y1, z + b * w(y1)],
                        0.2,
                        C.steel,
                        M.METAL
                    );
                    m.beam(
                        [x + a * w(y1), y1, z + b * w(y1)],
                        [x + c * w(y1), y1, z + d * w(y1)],
                        0.28,
                        C.steel,
                        M.METAL
                    );
                }
            });
            m.tube(x, top, z, 6.1, 6.1, 0.4, 18, C.steel, M.METAL);
            m.tube(x, top - 1.6, z, 2.6, 5.2, 1.7, 16, C.cream, 0, false);
            m.tube(x, top + 0.3, z, 5.2, 5.2, 7.2, 24, C.cream);
            m.tube(x, top + 7.4, z, 5.7, 0.3, 3.4, 20, C.clay, M.METAL);
            m.ball(x, top + 11, z, 0.55, 1, C.red, M.GLOW, 6, 4);
            const seg = 14,
                half = 1.12,
                [u0, v0, u1, v1] = R.tower;
            for (let i = 0; i < seg; i++) {
                const a = -half + (2 * half * i) / seg,
                    b = -half + (2 * half * (i + 1)) / seg,
                    q = 5.28,
                    U = t => u0 + (u1 - u0) * t,
                    y0 = top + 1,
                    y1 = top + 7;
                m.quad(
                    [x + Math.sin(a) * q, y0, z + Math.cos(a) * q],
                    [x + Math.sin(b) * q, y0, z + Math.cos(b) * q],
                    [x + Math.sin(b) * q, y1, z + Math.cos(b) * q],
                    [x + Math.sin(a) * q, y1, z + Math.cos(a) * q],
                    C.cream,
                    M.SIGN,
                    [U(i / seg), v1, U((i + 1) / seg), v1, U((i + 1) / seg), v0, U(i / seg), v0],
                    [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)]
                );
            }
            m.beam([x + 5.4, 0, z + 2], [x + 5.4, top + 7, z + 2], 0.22, C.steel, M.METAL);
        });

        /* ---- The Palace, across the side street. Somebody's picture is always playing. ---- */
        part('palace', 'The Palace', { dept: 'archive', hint: 'What is playing tonight', fixed: true }, () => {
            const x = 93,
                z = 17,
                f = z + 9;
            m.box(x, 0, z - 1, 30, 12, 20, C.sand);
            m.box(x, 12, z - 1, 30.8, 0.7, 20.8, C.clay);
            for (const s of [-1, 1]) {
                m.tube(x + s * 12, 0, f - 1.4, 4.2, 4.2, 11, 16, C.cream, M.DECO, true, 6);
                m.tube(x + s * 12, 11, f - 1.4, 4.6, 4.6, 0.7, 16, C.gold);
            }
            const fins = [
                [0, 23, 1.9],
                [1.7, 20.4, 1.5],
                [3.2, 17.8, 1.4],
                [4.6, 15.4, 1.3],
                [5.9, 13.6, 1.2]
            ];
            fins.forEach(([o, h, w], i) => {
                for (const s of i ? [-1, 1] : [1]) {
                    m.box(x + s * o, 5, f - 0.2 - i * 0.18, w, h - 5, 3.2, i % 2 ? C.gold : C.cream, M.GLOSS);
                    m.quad(
                        [x + s * o - w * 0.16, 8.4, f + 1.5 - i * 0.18],
                        [x + s * o + w * 0.16, 8.4, f + 1.5 - i * 0.18],
                        [x + s * o + w * 0.16, h - 0.5, f + 1.5 - i * 0.18],
                        [x + s * o - w * 0.16, h - 0.5, f + 1.5 - i * 0.18],
                        C.amber,
                        M.GLOW
                    );
                }
            });
            const star = [];
            for (let i = 0; i < 10; i++) {
                const a = Math.PI / 2 + (i * Math.PI) / 5,
                    q = i % 2 ? 0.95 : 2.3;
                star.push([Math.cos(a) * q, Math.sin(a) * q]);
            }
            m.at(x, 25.3, f - 0.3, 0, 1, g => g.extrude(star, -0.3, 0.3, 0xffcf7a, M.GLOW));
            // Marquee: a bowed canopy with the title running round it.
            const cr = 15,
                half = 0.62,
                seg = 16,
                cz = f + 4.6 - cr,
                [u0, v0, u1, v1] = R.marquee,
                y0 = 4.6,
                y1 = 8.6;
            for (let i = 0; i < seg; i++) {
                const a = -half + (2 * half * i) / seg,
                    b = -half + (2 * half * (i + 1)) / seg,
                    p = (t, y) => [x + Math.sin(t) * cr, y, cz + Math.cos(t) * cr],
                    n = [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)],
                    U = t => u0 + (u1 - u0) * t;
                m.quad(
                    p(a, y0),
                    p(b, y0),
                    p(b, y1),
                    p(a, y1),
                    C.cream,
                    M.LIT,
                    [U(i / seg), v1, U((i + 1) / seg), v1, U((i + 1) / seg), v0, U(i / seg), v0],
                    n
                );
                m.quad(
                    p(a, y1),
                    p(b, y1),
                    [x + Math.sin(b) * 6, y1, f - 1],
                    [x + Math.sin(a) * 6, y1, f - 1],
                    C.gold,
                    0,
                    null,
                    [0, 1, 0]
                );
                m.quad(
                    [x + Math.sin(a) * 6, y0, f - 1],
                    [x + Math.sin(b) * 6, y0, f - 1],
                    p(b, y0),
                    p(a, y0),
                    C.amber,
                    M.GLOW,
                    [0, 0, 0, 0, 0, 0, 0, 0],
                    [0, -1, 0]
                );
                for (const y of [y0 - 0.25, y1 + 0.1])
                    for (const t of [0.25, 0.75]) {
                        const q = p(a + (b - a) * t, y);
                        m.box(q[0], y, q[2] + 0.1, 0.28, 0.28, 0.28, C.warm, M.BULB, '');
                        m.t.splice(
                            -48,
                            48,
                            ...Array(24)
                                .fill([i * 2 + (t > 0.5 ? 1 : 0), 0])
                                .flat()
                        );
                    }
            }
            m.quad(
                [x - 8, 0.2, f + 0.1],
                [x + 8, 0.2, f + 0.1],
                [x + 8, 4.4, f + 0.1],
                [x - 8, 4.4, f + 0.1],
                C.amber,
                M.GLOW,
                [0, 0, 6, 0, 6, 1, 0, 1]
            );
            m.box(x + 13.6, 9, f + 1.8, 0.5, 12, 2, C.deepteal);
            m.sign('w', x + 13.3, 9, f + 1.8, 2, 12, R.blade, M.LIT, C.deepteal);
            m.sign('e', x + 13.9, 9, f + 1.8, 2, 12, R.blade, M.LIT, C.deepteal);
            m.quad(
                [x - 1.8, 0.19, 35],
                [x + 1.8, 0.19, 35],
                [x + 1.8, 0.19, f + 0.2],
                [x - 1.8, 0.19, f + 0.2],
                0xb3261a,
                M.WALL,
                null,
                [0, 1, 0]
            );
            for (const s of [-1, 1])
                for (let i = 0; i < 3; i++) m.box(x + s * 2.3, 0, f + 1.5 + i * 2.6, 0.2, 1.1, 0.2, C.gold, M.GLOSS);
            lights.push(
                { x, z: f + 6, r: 19, c: [1, 0.7, 0.32], i: 1.05 },
                { x: x - 10, z: f + 4, r: 11, c: [1, 0.66, 0.3], i: 0.5 },
                { x: x + 10, z: f + 4, r: 11, c: [1, 0.66, 0.3], i: 0.5 }
            );
        });

        /* ---- Departments you build ---- */
        part('costume_department', 'Costume department', { dept: 'studio' }, () => {
            const x = -56,
                z = 9;
            m.box(x, 0, z, 17, 8.4, 12, C.blush);
            m.box(x, 8.4, z, 17.8, 0.6, 12.8, C.teal);
            m.panel('s', x, 0.5, z + 6, 15.6, 3.2, C.blush, M.DECO, 5, 1, 51);
            m.panel('s', x, 4.8, z + 6, 15.6, 2.5, C.blush, M.SASH, 6, 1, 52);
            m.panel('e', x + 8.5, 4.8, z, 10, 2.5, C.blush, M.SASH, 4, 1, 53);
            m.box(x, 3.9, z + 6.9, 16.6, 0.22, 1.8, C.vermilion, M.WOOD, '');
            m.box(x, 9.2, z + 5.7, 10.6, 2.2, 0.3, C.deepteal);
            m.sign('s', x, 9.35, z + 5.85, 10, 1.88, R.wardrobe, M.LIT, C.deepteal);
            m.tube(x - 1, 9, z - 1.4, 3.6, 3.6, 0.3, 18, C.ink, M.GLOSS);
            m.tube(x - 1, 9.3, z - 1.4, 2.1, 2.3, 4, 18, C.ink, M.GLOSS);
            m.tube(x - 1, 9.5, z - 1.4, 2.2, 2.2, 0.7, 18, C.vermilion, M.GLOW, false);
            for (let k = 0; k < 2; k++) {
                m.beam([x - 6 + k * 7, 1.7, z + 9], [x - 1 + k * 7, 1.7, z + 9], 0.1, C.ink);
                for (let i = 0; i < 8; i++)
                    m.box(
                        x - 5.7 + k * 7 + i * 0.6,
                        0.4,
                        z + 9,
                        0.4,
                        1.3,
                        0.8,
                        [C.vermilion, C.gold, C.teal, C.blush, C.cream, 0x6b4a7a, C.orange][(i * 3 + k) % 7]
                    );
            }
            lights.push({ x, z: 18, r: 11, c: [1, 0.62, 0.42], i: 0.9 });
        });
        part('recording_studio', 'Recording studio', { dept: 'studio' }, () => {
            const x = -57,
                z = -18;
            m.box(x, 0, z - 3, 17, 9.4, 16, C.cream);
            m.panel('e', x + 8.5, 1, z - 3, 14, 3, C.cream, M.SASH, 5, 1, 57);
            m.box(x, 0, z - 3, 17.4, 1.2, 16.4, C.slate);
            m.box(x, 9.4, z - 3, 17.8, 0.7, 16.8, C.teal);
            m.box(x, 10.1, z - 4, 11, 1.8, 10, C.cream);
            // A shell for the orchestra, borrowed from the Bowl.
            for (let k = 0; k < 6; k++) {
                const rr = 7 - k * 0.75,
                    zz = z + 9.4 - k * 1.15,
                    n = 14;
                for (let i = 0; i < n; i++) {
                    const a = (i / n) * Math.PI,
                        b = ((i + 1) / n) * Math.PI,
                        p = (t, q, s) => [x + Math.cos(t) * q, Math.sin(t) * q * 1.05, s];
                    m.quad(
                        p(a, rr - 0.75, zz),
                        p(a, rr, zz),
                        p(b, rr, zz),
                        p(b, rr - 0.75, zz),
                        k % 2 ? C.gold : C.cream,
                        0,
                        null,
                        [0, 0, 1]
                    );
                    m.quad(p(a, rr, zz), p(a, rr, zz - 1.2), p(b, rr, zz - 1.2), p(b, rr, zz), C.cream, 0, null, [
                        Math.cos((a + b) / 2),
                        Math.sin((a + b) / 2),
                        0
                    ]);
                    m.quad(
                        p(b, rr - 0.75, zz),
                        p(b, rr - 0.75, zz - 1.2),
                        p(a, rr - 0.75, zz - 1.2),
                        p(a, rr - 0.75, zz),
                        0xffe2ae,
                        M.GLOW,
                        null,
                        [0, -1, 0.3]
                    );
                }
            }
            m.box(x, 0, z + 6.6, 13, 0.7, 7, C.wood, M.WOOD);
            for (let i = 0; i < 9; i++)
                m.box(x - 4.4 + i * 1.1, 0.7, z + 7.6 + (i % 2) * 1.4, 0.5, 1, 0.5, i % 3 ? C.ink : C.gold);
            m.box(x, 10.4, z + 4.6, 12, 2.4, 0.3, C.deepteal);
            m.sign('s', x, 10.6, z + 4.75, 11, 2.06, R.music, M.LIT, C.deepteal);
            lights.push({ x, z: z + 12, r: 13, c: [1, 0.72, 0.36], i: 1.2 });
        });
        part('screening_room', 'Screening room', { dept: 'studio' }, () => {
            const x = 57,
                z = 5;
            m.box(x, 0, z, 17, 6.4, 10, C.sand);
            m.box(x, 6.4, z, 17.8, 0.6, 10.8, C.clay);
            m.tube(x + 8.5, 0, z + 2, 3, 3, 6.4, 14, C.sand, M.DECO, true, 5);
            m.panel('s', x - 2, 0.4, z + 5, 11, 3.1, C.sand, M.DECO, 4, 1, 61);
            m.box(x - 5, 5, z + 4.6, 3.4, 8.6, 1.4, C.cream);
            m.at(x - 5, 10.4, z + 5.5, 0, 1, g => {
                const ring = (q, n) =>
                    Array.from({ length: n }, (_, i) => [
                        Math.cos((i / n) * 6.2832) * q,
                        Math.sin((i / n) * 6.2832) * q
                    ]);
                g.extrude(ring(2.5, 20), -0.2, 0.25, C.gold, M.GLOSS);
                for (let i = 0; i < 5; i++) {
                    const a = (i / 5) * 6.2832 + 0.3;
                    g.at(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0, 0, 1, q =>
                        q.extrude(ring(0.6, 10), 0.2, 0.34, C.warm, M.GLOW)
                    );
                }
                g.extrude(ring(0.35, 8), 0.2, 0.5, C.ink, M.GLOSS);
            });
            m.box(x + 1.6, 6.8, z + 4.5, 9.6, 2, 0.3, C.deepteal);
            m.sign('s', x + 1.6, 6.95, z + 4.65, 9, 1.69, R.screen, M.LIT, C.deepteal);
            m.box(x, 3.8, z + 5.9, 16, 0.22, 1.8, C.teal, M.WOOD, '');
            lights.push({ x, z: 13, r: 10, c: [1, 0.72, 0.4], i: 0.9 });
        });
        part('technicolor_lab', 'Technicolor lab', { dept: 'studio' }, () => {
            const x = 59,
                z = -20;
            m.box(x, 0, z, 21, 9, 20, C.white);
            m.box(x, 9, z, 21.8, 0.7, 20.8, C.teal);
            m.tube(x - 10.5, 0, z + 8, 3.4, 3.4, 9, 16, C.white, M.DECO, true, 6);
            m.panel('s', x + 3, 1, z + 10, 12, 2.4, C.white, M.SASH, 6, 1, 71);
            m.panel('s', x + 3, 5.4, z + 10, 12, 2.4, C.white, M.SASH, 6, 1, 72);
            m.panel('e', x + 10.5, 1, z, 18, 6.8, C.white, M.SASH, 7, 2, 73);
            // The three printing dyes.
            [0x1f9fb0, 0xc83a7c, 0xe9b62c].forEach((c, i) => {
                m.box(x - 6.6 + i * 1.9, 0, z + 10.5, 1.5, 14.5 - i * 1.3, 1.6, c, M.GLOSS);
                m.box(x - 6.6 + i * 1.9, 14.5 - i * 1.3, z + 10.5, 1.9, 0.4, 2, C.cream);
            });
            m.box(x + 4, 9.8, z + 9.6, 12.4, 2.6, 0.3, C.deepteal);
            m.sign('s', x + 4, 10, z + 9.75, 11.8, 2.21, R.color, M.LIT, C.deepteal);
            m.tube(x + 6, 9, z - 5, 1.7, 1.3, 13, 12, C.brick, M.BRICK);
            m.tube(x + 6, 20.4, z - 5, 1.6, 1.6, 0.9, 12, C.cream);
            lights.push(
                { x: x - 5, z: z + 14, r: 12, c: [0.5, 0.8, 0.95], i: 0.8 },
                { x: x + 4, z: z + 14, r: 12, c: [1, 0.6, 0.5], i: 0.9 }
            );
        });

        /* ---- Backlots ---- */
        part('western_town', 'Western town', { dept: 'studio', backlot: true }, () => {
            const gz = -48;
            m.quad([-120, 0.02, -26], [-71, 0.02, -26], [-71, 0.02, -82], [-120, 0.02, -82], C.dust, M.EARTH);
            const fronts = [
                [-112, 8, 6.4, C.wood, null],
                [-103, 8.6, 9.4, C.blush, 'hotel'],
                [-93.4, 9.4, 8.6, C.vermilion, 'saloon'],
                [-84, 8, 7.4, C.sand, 'bank'],
                [-75.6, 7, 6.6, C.brown, 'sheriff']
            ];
            fronts.forEach(([x, w, h, col, key], i) => {
                m.box(x, 0, gz - 4.4, w, h * 0.66, 8, col, M.WOOD);
                m.gable(x, h * 0.66, gz - 4.6, w, 1.8, 7.6, C.slate, 'z', 0.3, M.WOOD, col);
                m.box(x, 0, gz, w, h, 0.5, col, M.WOOD);
                m.box(x, h, gz + 0.1, w + 0.7, 0.5, 1, C.timber, M.WOOD);
                m.box(x, h + 0.5, gz, w * 0.46, 1.3, 0.5, col, M.WOOD);
                m.panel('s', x, 0.3, gz + 0.25, w - 1.4, 2.5, col, M.SASH, 3, 1, 81 + i);
                if (h > 7) m.panel('s', x, h * 0.52, gz + 0.25, w - 2, 1.7, col, M.SASH, 3, 1, 91 + i);
                m.quad(
                    [x - w / 2, 3.1, gz + 3.2],
                    [x + w / 2, 3.1, gz + 3.2],
                    [x + w / 2, 3.8, gz + 0.3],
                    [x - w / 2, 3.8, gz + 0.3],
                    C.timber,
                    M.WOOD
                );
                for (const s of [-1, 0, 1])
                    m.box(x + s * (w / 2 - 0.4), 0, gz + 3, 0.22, 3.1, 0.22, C.timber, M.WOOD);
                m.box(x, 0, gz + 1.7, w, 0.3, 3, C.wood, M.WOOD);
                if (key) {
                    m.box(x, h - 1.75, gz + 0.35, w * 0.8, 1.3, 0.15, C.cream, M.WOOD);
                    m.sign('s', x, h - 1.7, gz + 0.4, w * 0.76, 1.2, R[key], M.SIGN, C.cream);
                }
                m.beam([x, h - 0.5, gz - 0.4], [x, 0, gz - 12], 0.3, C.timber);
            });
            // Church at the end of the street, windmill, corral.
            m.at(-111, 0, -66, 0.3, 1, g => {
                g.box(0, 0, 0, 8, 5.6, 12, C.white, M.WOOD);
                g.gable(0, 5.6, 0, 8, 3.6, 12, C.slate, 'z', 0.4, M.WOOD, C.white);
                g.box(0, 0, 6.6, 3.4, 11, 3.4, C.white, M.WOOD);
                g.hip(0, 11, 6.6, 3.4, 5.6, 3.4, C.slate, 0.4, M.WOOD);
                g.panel('s', 0, 6.6, 8.3, 1.4, 2, C.white, M.SASH, 1, 1, 99);
            });
            for (const [a, b] of [
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1]
            ])
                m.beam([-80 + a * 1.6, 0, -68 + b * 1.6], [-80 + a * 0.3, 13, -68 + b * 0.3], 0.25, C.timber);
            m.at(-80, 13.4, -67, 0, 1, g => {
                for (let i = 0; i < 12; i++) {
                    const a = (i / 12) * 6.2832;
                    g.quad(
                        [0, 0, 0.2],
                        [Math.cos(a) * 2.7, Math.sin(a) * 2.7, 0.3],
                        [Math.cos(a + 0.3) * 2.7, Math.sin(a + 0.3) * 2.7, 0],
                        [0, 0, 0],
                        C.steel,
                        M.METAL,
                        null,
                        [0, 0, 1]
                    );
                }
            });
            for (let i = 0; i < 9; i++) {
                m.box(-119 + i * 2.6, 0, -33, 0.25, 1.5, 0.25, C.wood, M.WOOD);
                if (i < 8)
                    for (const y of [0.6, 1.2])
                        m.beam([-119 + i * 2.6, y, -33], [-116.4 + i * 2.6, y, -33], 0.15, C.wood);
            }
            m.box(-88, 0, -40, 2.4, 0.8, 1, C.wood, M.WOOD);
            lights.push(
                { x: -94, z: -42, r: 14, c: [1, 0.66, 0.3], i: 0.9 },
                { x: -80, z: -42, r: 12, c: [1, 0.66, 0.3], i: 0.7 }
            );
        });
        part('european_village', 'European village', { dept: 'studio', backlot: true }, () => {
            m.quad([-120, 0.02, 26], [-71, 0.02, 26], [-71, 0.02, -22], [-120, 0.02, -22], 0xb7ab8d, M.ROAD);
            const house = (x, z, w, d, h, yaw, col, roof, s) =>
                m.at(x, 0, z, yaw, 1, g => {
                    g.box(0, 0, 0, w, h, d, col);
                    g.box(0, h * 0.48, 0, w + 0.5, 0.3, d + 0.5, C.timber, M.WOOD);
                    g.gable(0, h, 0, w, h * 0.8, d, roof, 'z', 0.6, M.TILE, col);
                    for (const s2 of [-1, 0, 1])
                        g.box(s2 * (w / 2 - 0.15), 0, d / 2 + 0.06, 0.3, h, 0.16, C.timber, M.WOOD);
                    g.beam([-w / 2, h * 0.5, d / 2 + 0.14], [0, h, d / 2 + 0.14], 0.24, C.timber);
                    g.beam([w / 2, h * 0.5, d / 2 + 0.14], [0, h, d / 2 + 0.14], 0.24, C.timber);
                    g.beam([-w / 2, h, d / 2 + 0.14], [w / 2, h, d / 2 + 0.14], 0.26, C.timber);
                    g.panel('s', 0, 0.5, d / 2 + 0.05, w * 0.8, h * 0.34, col, M.SASH, 3, 1, s);
                    g.panel('s', 0, h * 0.56, d / 2 + 0.05, w * 0.8, h * 0.3, col, M.SASH, 3, 1, s + 1);
                    g.box(w * 0.28, h * 1.2, -d * 0.2, 0.9, h * 0.6, 0.9, C.brick, M.BRICK);
                });
            [
                [-114, -8, 7, 8, 5.6, 0.2, C.cream, C.clay],
                [-105.5, -11, 7, 8, 6.6, 0, C.blush, C.slate],
                [-97.5, -10, 6.4, 8, 5.4, -0.08, C.stucco, C.clay],
                [-80, -10, 7.4, 8, 6.2, -0.2, C.sand, C.clay],
                [-115, 7, 7, 7.4, 5, 1.2, C.stucco, C.slate],
                [-77.5, 4, 7, 7.4, 5.4, -1.1, C.cream, C.clay],
                [-103, 17.4, 7.4, 7, 5, 0.1, C.blush, C.clay],
                [-85, 17, 6.8, 7, 5.6, -0.15, C.cream, C.slate]
            ].forEach((a, i) => house(...a, 101 + i * 3));
            m.box(-89, 0, -13, 5.6, 13, 5.6, 0xcabfa3, M.BRICK);
            m.box(-89, 13, -13, 6.3, 0.5, 6.3, C.timber);
            m.hip(-89, 13.5, -13, 5.6, 10.5, 5.6, C.slate, 0.4);
            m.at(-89, 10.4, -10.1, 0, 1, g =>
                g.extrude(
                    Array.from({ length: 16 }, (_, i) => [
                        Math.cos((i / 16) * 6.2832) * 1.5,
                        Math.sin((i / 16) * 6.2832) * 1.5
                    ]),
                    0,
                    0.2,
                    C.warm,
                    M.GLOW
                )
            );
            m.beam([-89, 10.4, -9.8], [-89, 11.5, -9.8], 0.15, C.ink);
            m.beam([-89, 10.4, -9.8], [-88.2, 10.1, -9.8], 0.15, C.ink);
            m.tube(-94, 0, 5, 2.4, 2.4, 0.8, 14, 0xcabfa3);
            m.tube(-94, 0.7, 5, 2, 2, 0.14, 14, C.water, M.WATER);
            m.tube(-94, 0.8, 5, 0.4, 0.3, 1.7, 8, 0xcabfa3);
            m.sign('s', -103, 3, 21.4, 4.4, 0.82, R.cafe, M.SIGN, C.cream);
            for (const x of [-100, -88]) lampPost(m, x, 9, lights);
            lights.push({ x: -94, z: 2, r: 13, c: [1, 0.7, 0.36], i: 0.8 });
        });
        part('nyc_streets', 'New York street', { dept: 'studio', backlot: true }, () => {
            m.quad([76, 0.02, -42], [128, 0.02, -42], [128, 0.02, -88], [76, 0.02, -88], C.asphalt, M.ROAD);
            m.box(101, 0, -74.4, 50, 0.2, 4, C.pave);
            const front = (x, z, w, h, col, yaw, s, mat) =>
                m.at(x, 0, z, yaw, 1, g => {
                    g.box(0, 0, -1.2, w, h, 2.4, col, mat);
                    g.box(0, h, -0.8, w + 0.6, 0.8, 3.4, C.timber);
                    g.box(0, h - 0.6, 0.2, w + 0.2, 0.4, 0.7, C.cream);
                    const fl = Math.floor((h - 4) / 3.1);
                    g.panel('s', 0, 4.1, 0, w - 0.6, fl * 3.1, col, M.SASH, Math.round(w / 1.9), fl, s);
                    g.panel('s', 0, 0.5, 0, w - 0.8, 2.9, col, M.DECO, 3, 1, s + 2);
                    g.box(-w * 0.22, 0, 1.4, 2, 1, 2.6, C.pave);
                    g.box(0, 3.6, 0.7, w * 0.9, 0.2, 1.6, s % 2 ? C.vermilion : C.teal, M.WOOD, '');
                    if (s % 2)
                        for (let f = 1; f < fl; f++) {
                            const y = 4 + f * 3.1;
                            g.box(w * 0.2, y, 0.7, 2.8, 0.12, 1.3, C.ink, M.METAL);
                            g.beam([w * 0.2 - 1.2, y, 0.7], [w * 0.2 + 1.2, y + 3.1, 0.7], 0.14, C.ink);
                            g.box(w * 0.2, y + 0.8, 1.3, 2.8, 0.08, 0.08, C.ink);
                        }
                    for (const q of [-1, 1])
                        g.beam([q * w * 0.34, h * 0.8, -2.4], [q * w * 0.34, 0, -9], 0.3, C.timber);
                    if (s % 3 === 0) {
                        g.tube(-1, h + 2, -1, 1.4, 1.4, 2.4, 9, C.wood, M.WOOD);
                        g.tube(-1, h + 4.4, -1, 1.7, 0.1, 1.2, 9, C.slate);
                        for (const q of [-1, 1]) g.box(-1 + q, h, -1, 0.2, 2, 0.2, C.timber);
                    }
                });
            [
                [79.5, 6.4, 17, C.brick],
                [86, 6.6, 21, C.brown],
                [92.8, 7, 15.5, C.sand],
                [100, 7.4, 24, C.brick],
                [107.4, 7.2, 18.5, C.blush],
                [114.4, 6.6, 22, C.brown]
            ].forEach(([x, w, h, col], i) =>
                front(x, -76.6, w, h, col, 0, 131 + i, col === C.sand || col === C.blush ? M.WALL : M.BRICK)
            );
            [
                [-69, 7, 19, C.brick],
                [-61.6, 7.4, 14.5, C.sand],
                [-54, 7.4, 17.5, C.brown]
            ].forEach(([z, w, h, col], i) =>
                front(122, z, w, h, col, -Math.PI / 2, 141 + i, col === C.sand ? M.WALL : M.BRICK)
            );
            m.sign('s', 93, 3.9, -76.3, 5.6, 1.05, R.deli, M.LIT, C.deepteal);
            for (const x of [84, 97, 110]) lampPost(m, x, -71, lights);
            lights.push({ x: 96, z: -70, r: 16, c: [1, 0.72, 0.4], i: 0.8 });
            m.box(88, 0, -72, 2, 2.2, 1.4, C.teal, M.WOOD);
            m.box(88, 2.2, -71.6, 2.6, 0.2, 2.2, C.vermilion, M.WOOD);
        });
        part('jungle_set', 'Jungle', { dept: 'studio', backlot: true }, () => {
            m.quad([77, 0.02, -3], [126, 0.02, -3], [126, 0.02, -38], [77, 0.02, -38], 0x8f9650, M.EARTH);
            // The painted backing: a sunset that never sets.
            const cols = [0xf6c36a, 0xef8f4e, 0xd8604a, 0x8d4a5e, 0x3f4f6a],
                n = 16;
            for (let i = 0; i < n; i++) {
                const a = -1.05 + (2.1 * i) / n,
                    b = -1.05 + (2.1 * (i + 1)) / n,
                    p = (t, y) => [101 + Math.sin(t) * 27, y, -12 - Math.cos(t) * 26];
                for (let k = 0; k < 5; k++)
                    m.quad(
                        p(a, 1 + k * 2.7),
                        p(b, 1 + k * 2.7),
                        p(b, 3.7 + k * 2.7),
                        p(a, 3.7 + k * 2.7),
                        cols[k],
                        M.WALL,
                        null,
                        [-Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)]
                    );
                m.beam(
                    p(a, 14.4),
                    [p(a, 0)[0] * 1.0 + Math.sin(a) * 6, 0, p(a, 0)[2] - Math.cos(a) * 6],
                    0.3,
                    C.timber
                );
            }
            const pool = Array.from({ length: 18 }, (_, i) => {
                const a = (i / 18) * 6.2832,
                    q = 1 + 0.16 * Math.sin(a * 3);
                return [98 + Math.cos(a) * 10 * q, -14 - Math.sin(a) * 6.4 * q];
            });
            for (let i = 0; i < 18; i++) {
                const a = pool[i],
                    b = pool[(i + 1) % 18];
                m.tri([a[0], 0.1, a[1]], [b[0], 0.1, b[1]], [98, 0.1, -14], C.water, M.WATER, [0, 1, 0]);
            }
            m.at(110, 0, -27, -0.35, 1, g => {
                g.box(0, 0, 0, 8, 2, 6, 0x9b9a7c, M.BRICK);
                g.box(0, 2, 0, 5.4, 7, 4.6, 0xa9a789, M.BRICK);
                g.box(0, 9, 0, 6.6, 1.4, 5.4, 0x9b9a7c, M.BRICK);
                g.box(0, 10.4, 0, 4, 1.6, 3.6, 0xa9a789, M.BRICK);
                for (const s of [-1, 1]) g.box(s * 1.2, 5.8, 2.3, 1.1, 0.9, 0.3, C.red, M.GLOW);
                g.box(0, 4.4, 2.5, 1, 1.5, 0.8, 0x8a896c, M.BRICK);
                g.box(0, 3, 2.4, 3, 0.6, 0.3, C.ink);
            });
            for (let i = 0; i < 17; i++) {
                const a = (i / 17) * 6.2832 + r() * 0.3,
                    q = 1.3 + r() * 0.55,
                    x = 98 + Math.cos(a) * 12 * q,
                    z = -15 - Math.sin(a) * 8.4 * q;
                if (z < -37 || x > 126 || x < 78) continue;
                if (i % 3) palm(m, x, z, 6 + r() * 6, r, (r() - 0.5) * 3);
                else {
                    m.ball(x, 1, z, 1.8 + r(), 0.8, 0x4f8a3e, M.LEAF, 7, 4);
                    m.ball(x + 1.6, 0.8, z + 0.8, 1.2, 0.9, 0x3c7a45, M.LEAF, 6, 4);
                }
            }
            for (const [x, z] of [
                [84, -8.6],
                [88.6, -7]
            ]) {
                m.tube(x, 0, z, 1.7, 1.7, 1.8, 9, C.wood, M.WOOD);
                m.tube(x, 1.7, z, 2.6, 0.1, 2.5, 9, 0xc9a35c, M.LEAF);
            }
            lights.push({ x: 98, z: -10, r: 14, c: [1, 0.6, 0.28], i: 0.7 });
        });

        /* ---- What stands on each plot until you buy it ---- */
        const plot = (id, label, x0, x1, z0, z1, kind) =>
            part('plot:' + id, label, { plot: id, dept: 'studio' }, () => {
                const w = x1 - x0,
                    d = z1 - z0,
                    cx = (x0 + x1) / 2;
                m.quad(
                    [x0, 0.05, z1],
                    [x1, 0.05, z1],
                    [x1, 0.05, z0],
                    [x0, 0.05, z0],
                    kind === 'grove' ? 0xa98f56 : C.dirt,
                    M.EARTH
                );
                if (kind === 'grove') {
                    for (let x = x0 + 2.6; x < x1 - 1; x += 5.2)
                        for (let z = z0 + 2.6; z < z1 - 1; z += 5) orangeTree(m, x + r() * 0.5, z + r() * 0.5, r);
                } else {
                    for (const [x, z] of [
                        [x0 + 1, z0 + 1],
                        [x1 - 1, z0 + 1],
                        [x1 - 1, z1 - 1],
                        [x0 + 1, z1 - 1]
                    ]) {
                        m.box(x, 0, z, 0.2, 1.4, 0.2, C.cream);
                        m.box(x, 1.1, z, 0.5, 0.3, 0.1, C.vermilion);
                    }
                    m.box(cx - w * 0.2, 0, (z0 + z1) / 2, 6, 1.1, 2, C.wood, M.WOOD);
                    m.box(cx - w * 0.2, 1.1, (z0 + z1) / 2, 5, 0.8, 1.6, C.sand, M.WOOD);
                    m.at(cx + w * 0.22, 0, (z0 + z1) / 2 + 2, 0.4, 1, g => {
                        g.box(0, 0, 0, 4, 1.3, 1.6, 0xc9b48a);
                        g.box(1, 0, -3, 2, 0.8, 2, C.brick, M.BRICK);
                    });
                }
            });
        plot('basic_stage', 'Stage 3 site', 22, 44, -28, 2, 'dirt');
        plot('professional_stage', 'North site', -50, -2, -83, -41, 'grove');
        plot('grand_stage', 'Great stage site', 5, 71, -87, -41, 'grove');
        plot('costume_department', 'Vacant plot', -65, -47, 3, 15, 'dirt');
        plot('recording_studio', 'Vacant plot', -66, -48, -30, -6, 'dirt');
        plot('screening_room', 'Vacant plot', 48, 67, -1, 11, 'dirt');
        plot('technicolor_lab', 'Vacant plot', 48, 71, -31, -9, 'dirt');
        plot('western_town', 'West forty', -120, -71, -82, -26, 'grove');
        plot('european_village', 'Orange grove', -120, -71, -22, 26, 'grove');
        plot('nyc_streets', 'East forty', 77, 127, -88, -42, 'grove');
        plot('jungle_set', 'East grove', 77, 126, -38, -4, 'grove');

        return { mesh: m.pack(), parts, lights, stops, marks };
    }

    return { build, grown, PX, R, SHEET, HILL_SIGN, hill };
})();
