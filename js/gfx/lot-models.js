/**
 * The studio lot, as a model builder would make it: every building, tree and
 * motor car is assembled here from a few primitive shapes. One unit is a metre.
 * +x is east, +z is south toward Hollywood Boulevard and the camera.
 */
window.LotModels = (() => {
    'use strict';
    const { random, cross, sub, norm } = window.GLKit;

    // Surface kinds the lot shader knows how to paint.
    const M = {
        WALL: 0,
        TILE: 1,
        METAL: 2,
        SASH: 3,
        LIT: 4,
        LEAF: 5,
        ROAD: 6,
        GLOW: 7,
        SIGN: 8,
        BRICK: 9,
        WATER: 10,
        GLOSS: 11,
        EARTH: 12,
        WOOD: 13,
        LIVE: 14,
        BULB: 15,
        DECO: 16,
        HILL: 17
    };

    const C = {
        stucco: 0xf3e6c6,
        cream: 0xfaf0d6,
        sand: 0xe6cf9f,
        blush: 0xe9b995,
        clay: 0xc65b38,
        tile: 0xb8492d,
        vermilion: 0xc8432b,
        gold: 0xe8b45c,
        teal: 0x2f6f68,
        deepteal: 0x173f3d,
        ink: 0x14241f,
        slate: 0x5e6f6c,
        roof: 0xa9b1a0,
        steel: 0x8c9a94,
        wood: 0x9a6a3f,
        timber: 0x5b3a22,
        bark: 0x7d5f40,
        frond: 0x3f6b3c,
        leaf: 0x4d7a3c,
        grove: 0x3d6a37,
        orange: 0xf08a24,
        lawn: 0x7f9a4b,
        dirt: 0xc79f68,
        dust: 0xd9b47c,
        apron: 0xcdbd99,
        asphalt: 0x4c5250,
        pave: 0xd8cbaa,
        brick: 0xa2543a,
        brown: 0x7c4a30,
        water: 0x2f8c88,
        glass: 0x6fa19a,
        white: 0xfffaf0,
        red: 0xe33a22,
        amber: 0xffc56b,
        warm: 0xffd58a,
        grey: 0x9d9a8c
    };

    class Mesh {
        constructor() {
            this.p = [];
            this.n = [];
            this.c = [];
            this.t = [];
            this.ix = [];
            this.count = 0;
            this.stack = [];
            this.f = { x: 0, y: 0, z: 0, c: 1, s: 0, k: 1 };
        }
        /** Work in a local frame: move, turn about the vertical, scale. */
        at(x, y, z, yaw, scale, build) {
            const f = this.f,
                c = Math.cos(yaw || 0),
                s = Math.sin(yaw || 0),
                k = scale || 1;
            this.stack.push(f);
            this.f = {
                x: f.x + f.k * (f.c * x + f.s * z),
                y: f.y + f.k * y,
                z: f.z + f.k * (-f.s * x + f.c * z),
                c: f.c * c - f.s * s,
                s: f.s * c + f.c * s,
                k: f.k * k
            };
            build(this);
            this.f = this.stack.pop();
            return this;
        }
        vert(p, n, col, mat, u, v) {
            const f = this.f;
            this.p.push(
                f.x + f.k * (f.c * p[0] + f.s * p[2]),
                f.y + f.k * p[1],
                f.z + f.k * (-f.s * p[0] + f.c * p[2])
            );
            this.n.push(f.c * n[0] + f.s * n[2], n[1], -f.s * n[0] + f.c * n[2]);
            this.c.push((col >> 16) & 255, (col >> 8) & 255, col & 255, mat);
            this.t.push(u, v);
            return this.count++;
        }
        /** Corners run counter-clockwise seen from outside. uv defaults to metres so textures keep one scale. */
        quad(a, b, c, d, col, mat = 0, uv = null, n = null) {
            const nn = n || norm(cross(sub(b, a), sub(d, a)));
            const w = Math.hypot(...sub(b, a)),
                h = Math.hypot(...sub(d, a));
            const t = uv || [0, 0, w, 0, w, h, 0, h];
            const i = this.vert(a, nn, col, mat, t[0], t[1]);
            this.vert(b, nn, col, mat, t[2], t[3]);
            this.vert(c, nn, col, mat, t[4], t[5]);
            this.vert(d, nn, col, mat, t[6], t[7]);
            this.ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
        }
        tri(a, b, c, col, mat = 0, n = null) {
            const nn = n || norm(cross(sub(b, a), sub(c, a)));
            const i = this.vert(a, nn, col, mat, a[0], a[1]);
            this.vert(b, nn, col, mat, b[0], b[1]);
            this.vert(c, nn, col, mat, c[0], c[1]);
            this.ix.push(i, i + 1, i + 2);
        }
        /** Centred on x,z and standing on y. `skip` leaves out faces: t,b,n,s,e,w. */
        box(x, y, z, w, h, d, col, mat = 0, skip = 'b', topCol = null, topMat = null) {
            const x0 = x - w / 2,
                x1 = x + w / 2,
                z0 = z - d / 2,
                z1 = z + d / 2,
                y1 = y + h;
            const has = f => !skip.includes(f);
            if (has('s')) this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], col, mat);
            if (has('n')) this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], col, mat);
            if (has('e')) this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], col, mat);
            if (has('w')) this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], col, mat);
            if (has('t'))
                this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], topCol ?? col, topMat ?? mat);
            if (has('b')) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], col, mat);
        }
        /** A panel laid just proud of a wall. face: s,n,e,w. uv in cells, seeded so no two walls light alike. */
        panel(face, x, y, z, w, h, col, mat, nu = 1, nv = 1, seed = 0) {
            const hw = w / 2,
                e = 0.07,
                s = seed * 37;
            const uv = [s, 0, s + nu, 0, s + nu, nv, s, nv];
            if (face === 's')
                this.quad(
                    [x - hw, y, z + e],
                    [x + hw, y, z + e],
                    [x + hw, y + h, z + e],
                    [x - hw, y + h, z + e],
                    col,
                    mat,
                    uv
                );
            if (face === 'n')
                this.quad(
                    [x + hw, y, z - e],
                    [x - hw, y, z - e],
                    [x - hw, y + h, z - e],
                    [x + hw, y + h, z - e],
                    col,
                    mat,
                    uv
                );
            if (face === 'e')
                this.quad(
                    [x + e, y, z + hw],
                    [x + e, y, z - hw],
                    [x + e, y + h, z - hw],
                    [x + e, y + h, z + hw],
                    col,
                    mat,
                    uv
                );
            if (face === 'w')
                this.quad(
                    [x - e, y, z - hw],
                    [x - e, y, z + hw],
                    [x - e, y + h, z + hw],
                    [x - e, y + h, z - hw],
                    col,
                    mat,
                    uv
                );
        }
        /** A lettered board. `r` is an atlas rectangle [u0,v0,u1,v1]. */
        sign(face, x, y, z, w, h, r, mat = M.LIT, col = C.ink) {
            const hw = w / 2,
                e = 0.12,
                uv = [r[0], r[3], r[2], r[3], r[2], r[1], r[0], r[1]];
            if (face === 's')
                this.quad(
                    [x - hw, y, z + e],
                    [x + hw, y, z + e],
                    [x + hw, y + h, z + e],
                    [x - hw, y + h, z + e],
                    col,
                    mat,
                    uv
                );
            if (face === 'n')
                this.quad(
                    [x + hw, y, z - e],
                    [x - hw, y, z - e],
                    [x - hw, y + h, z - e],
                    [x + hw, y + h, z - e],
                    col,
                    mat,
                    uv
                );
            if (face === 'e')
                this.quad(
                    [x + e, y, z + hw],
                    [x + e, y, z - hw],
                    [x + e, y + h, z - hw],
                    [x + e, y + h, z + hw],
                    col,
                    mat,
                    uv
                );
            if (face === 'w')
                this.quad(
                    [x - e, y, z - hw],
                    [x - e, y, z + hw],
                    [x - e, y + h, z + hw],
                    [x - e, y + h, z - hw],
                    col,
                    mat,
                    uv
                );
        }
        /** Pitched roof. Ridge runs along 'x' or 'z'; `over` is the eave overhang. */
        gable(x, y, z, w, h, d, col, axis = 'x', over = 0.8, mat = M.TILE, end = C.stucco) {
            const hw = w / 2 + over,
                hd = d / 2 + over,
                e = 0.25;
            if (axis === 'x') {
                const l = Math.hypot(hd, h);
                this.quad(
                    [x - hw, y, z + hd],
                    [x + hw, y, z + hd],
                    [x + hw, y + h, z],
                    [x - hw, y + h, z],
                    col,
                    mat,
                    [0, 0, w, 0, w, l, 0, l]
                );
                this.quad(
                    [x + hw, y, z - hd],
                    [x - hw, y, z - hd],
                    [x - hw, y + h, z],
                    [x + hw, y + h, z],
                    col,
                    mat,
                    [0, 0, w, 0, w, l, 0, l]
                );
                this.tri(
                    [x + w / 2, y - e, z + d / 2],
                    [x + w / 2, y - e, z - d / 2],
                    [x + w / 2, y + h - e, z],
                    end
                );
                this.tri(
                    [x - w / 2, y - e, z - d / 2],
                    [x - w / 2, y - e, z + d / 2],
                    [x - w / 2, y + h - e, z],
                    end
                );
            } else {
                const l = Math.hypot(hw, h);
                this.quad(
                    [x + hw, y, z + hd],
                    [x + hw, y, z - hd],
                    [x, y + h, z - hd],
                    [x, y + h, z + hd],
                    col,
                    mat,
                    [0, 0, d, 0, d, l, 0, l]
                );
                this.quad(
                    [x - hw, y, z - hd],
                    [x - hw, y, z + hd],
                    [x, y + h, z + hd],
                    [x, y + h, z - hd],
                    col,
                    mat,
                    [0, 0, d, 0, d, l, 0, l]
                );
                this.tri(
                    [x - w / 2, y - e, z + d / 2],
                    [x + w / 2, y - e, z + d / 2],
                    [x, y + h - e, z + d / 2],
                    end
                );
                this.tri(
                    [x + w / 2, y - e, z - d / 2],
                    [x - w / 2, y - e, z - d / 2],
                    [x, y + h - e, z - d / 2],
                    end
                );
            }
        }
        hip(x, y, z, w, h, d, col, over = 0.8, mat = M.TILE) {
            const hw = w / 2 + over,
                hd = d / 2 + over,
                r = Math.max(0, Math.abs(w - d) / 2),
                wide = w >= d;
            const a = wide ? [x - r, y + h, z] : [x, y + h, z + r],
                b = wide ? [x + r, y + h, z] : [x, y + h, z - r];
            const p = [
                [x - hw, y, z + hd],
                [x + hw, y, z + hd],
                [x + hw, y, z - hd],
                [x - hw, y, z - hd]
            ];
            if (wide) {
                this.quad(p[0], p[1], b, a, col, mat);
                this.quad(p[2], p[3], a, b, col, mat);
                this.quad(p[1], p[2], b, b, col, mat, null, norm([h, hw, 0]));
                this.quad(p[3], p[0], a, a, col, mat, null, norm([-h, hw, 0]));
            } else {
                this.quad(p[1], p[2], b, a, col, mat);
                this.quad(p[3], p[0], a, b, col, mat);
                this.quad(p[0], p[1], a, a, col, mat, null, norm([0, hd, h]));
                this.quad(p[2], p[3], b, b, col, mat, null, norm([0, hd, -h]));
            }
        }
        /** Bow-truss roof, the sound stage silhouette. Runs along z. */
        vault(x, y, z, w, rise, d, col, seg = 12, mat = M.METAL, axis = 'z') {
            const R = ((w * w) / 4 + rise * rise) / (2 * rise),
                half = Math.asin(Math.min(1, w / 2 / R)),
                cy = y + rise - R;
            for (let i = 0; i < seg; i++) {
                const a0 = -half + (2 * half * i) / seg,
                    a1 = -half + (2 * half * (i + 1)) / seg;
                const p = a => [Math.sin(a) * R, cy + Math.cos(a) * R],
                    [x0, y0] = p(a0),
                    [x1, y1] = p(a1);
                const u0 = (a0 + half) * R,
                    u1 = (a1 + half) * R,
                    h = d / 2;
                const n0 = [Math.sin(a0), Math.cos(a0), 0],
                    n1 = [Math.sin(a1), Math.cos(a1), 0];
                const put = (px, py, pz, n, u, v) =>
                    axis === 'z'
                        ? this.vert([x + px, py, z + pz], n, col, mat, u, v)
                        : this.vert([x + pz, py, z - px], [n[2], n[1], -n[0]], col, mat, u, v);
                const i0 = put(x0, y0, h, n0, 0, u0);
                put(x1, y1, h, n1, 0, u1);
                put(x1, y1, -h, n1, d, u1);
                put(x0, y0, -h, n0, d, u0);
                this.ix.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
            }
        }
        tube(x, y, z, r0, r1, h, seg, col, mat = 0, cap = true, uvw = null) {
            const slope = (r0 - r1) / h;
            for (let i = 0; i < seg; i++) {
                const a0 = (i / seg) * Math.PI * 2,
                    a1 = ((i + 1) / seg) * Math.PI * 2;
                const q = (a, r, yy) => [x + Math.sin(a) * r, yy, z + Math.cos(a) * r];
                const n0 = norm([Math.sin(a0), slope, Math.cos(a0)]),
                    n1 = norm([Math.sin(a1), slope, Math.cos(a1)]);
                const U = uvw || Math.PI * 2 * r0,
                    i0 = this.vert(q(a0, r0, y), n0, col, mat, (i / seg) * U, 0);
                this.vert(q(a1, r0, y), n1, col, mat, ((i + 1) / seg) * U, 0);
                this.vert(q(a1, r1, y + h), n1, col, mat, ((i + 1) / seg) * U, h);
                this.vert(q(a0, r1, y + h), n0, col, mat, (i / seg) * U, h);
                this.ix.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
                if (cap && r1 > 0.01)
                    this.tri(q(a0, r1, y + h), q(a1, r1, y + h), [x, y + h, z], col, mat, [0, 1, 0]);
            }
        }
        /** Low, faceted ball for tree crowns and domes. `cut` keeps the top part only. */
        ball(x, y, z, r, sy, col, mat = M.LEAF, seg = 8, rings = 5, cut = 0) {
            for (let j = 0; j < rings; j++) {
                const b0 = (cut + ((1 - cut) * j) / rings) * Math.PI - Math.PI / 2,
                    b1 = (cut + ((1 - cut) * (j + 1)) / rings) * Math.PI - Math.PI / 2;
                for (let i = 0; i < seg; i++) {
                    const a0 = ((i + (j % 2) * 0.5) / seg) * Math.PI * 2,
                        a1 = a0 + (Math.PI * 2) / seg;
                    const put = (a, b) => {
                        const n = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
                        return this.vert([x + n[0] * r, y + n[1] * r * sy, z + n[2] * r], n, col, mat, a * r, b * r);
                    };
                    const i0 = put(a0, b0);
                    put(a1, b0);
                    put(a1, b1);
                    put(a0, b1);
                    this.ix.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
                }
            }
        }
        /** Square timber between two points. */
        beam(a, b, t, col, mat = M.WOOD) {
            const d = norm(sub(b, a)),
                up = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
            const r = norm(cross(d, up)),
                u = cross(r, d),
                h = t / 2;
            const at = (p, i, j) => [
                p[0] + (r[0] * i + u[0] * j) * h,
                p[1] + (r[1] * i + u[1] * j) * h,
                p[2] + (r[2] * i + u[2] * j) * h
            ];
            const k = [
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1]
            ];
            for (let i = 0; i < 4; i++) {
                const [i0, j0] = k[i],
                    [i1, j1] = k[(i + 1) % 4];
                const nn = norm([
                    r[0] * (i0 + i1) + u[0] * (j0 + j1),
                    r[1] * (i0 + i1) + u[1] * (j0 + j1),
                    r[2] * (i0 + i1) + u[2] * (j0 + j1)
                ]);
                this.quad(at(a, i0, j0), at(a, i1, j1), at(b, i1, j1), at(b, i0, j0), col, mat, null, nn);
            }
        }
        /** A side profile pushed sideways: car bodies, false fronts, stepped parapets. Profile is counter-clockwise in x,y. */
        extrude(pts, z0, z1, col, mat = 0, edgeCol = null, edgeMat = null) {
            const n = pts.length,
                mid = pts.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]);
            for (let i = 0; i < n; i++) {
                const a = pts[i],
                    b = pts[(i + 1) % n];
                this.tri([a[0], a[1], z1], [b[0], b[1], z1], [mid[0], mid[1], z1], col, mat, [0, 0, 1]);
                this.tri([b[0], b[1], z0], [a[0], a[1], z0], [mid[0], mid[1], z0], col, mat, [0, 0, -1]);
                this.quad(
                    [a[0], a[1], z0],
                    [b[0], b[1], z0],
                    [b[0], b[1], z1],
                    [a[0], a[1], z1],
                    edgeCol ?? col,
                    edgeMat ?? mat,
                    null,
                    norm([b[1] - a[1], a[0] - b[0], 0])
                );
            }
        }
        lamp(x, y, z, s = 0.35, col = C.warm, mat = M.GLOW) {
            this.box(x, y, z, s, s, s, col, mat, '');
        }
        /** Start a named part. Each part can be shown, raised and lit on its own. */
        mark() {
            return this.ix.length;
        }
        pack() {
            const buf = new ArrayBuffer(this.count * 28),
                f = new Float32Array(buf),
                b = new Uint8Array(buf),
                s = new Int8Array(buf);
            for (let i = 0; i < this.count; i++) {
                f.set([this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]], i * 7);
                for (let k = 0; k < 3; k++) s[i * 28 + 12 + k] = Math.round(this.n[i * 3 + k] * 127);
                for (let k = 0; k < 4; k++) b[i * 28 + 16 + k] = this.c[i * 4 + k];
                f.set([this.t[i * 2], this.t[i * 2 + 1]], i * 7 + 5);
            }
            return { vertices: buf, indices: new Uint32Array(this.ix), count: this.count };
        }
    }

    /* ---------------- Planting and street furniture ---------------- */

    function palm(m, x, z, h, r, lean = 0) {
        const tx = x + (r() - 0.5) * h * 0.07 + lean,
            tz = z + (r() - 0.5) * h * 0.05,
            seg = 4;
        for (let i = 0; i < seg; i++) {
            const a = i / seg,
                b = (i + 1) / seg,
                e = t => t * t;
            m.beam(
                [x + (tx - x) * e(a), h * a, z + (tz - z) * e(a)],
                [x + (tx - x) * e(b), h * b, z + (tz - z) * e(b)],
                0.62 - 0.2 * a,
                C.bark,
                M.WOOD
            );
        }
        m.tube(tx, h - 2.6, tz, 0.5, 1.25, 2.4, 7, 0x9c7b4b, M.LEAF, false);
        const fronds = 15,
            spin = r() * 6;
        for (let i = 0; i < fronds; i++) {
            const ring = i % 3,
                a = spin + i * 2.399,
                len = (3.1 + r() * 0.9) * (ring === 2 ? 0.85 : 1),
                up = [0.95, 0.42, -0.15][ring];
            const dx = Math.sin(a),
                dz = Math.cos(a),
                sx = dz,
                sz = -dx,
                col = [0x4c7a42, 0x3f6b3c, 0x587a3a][ring];
            let px = tx,
                py = h,
                pz = tz,
                slope = up,
                w = 0.34;
            for (let s = 0; s < 3; s++) {
                const l = len / 3,
                    nx = px + dx * l * Math.cos(slope),
                    ny = py + l * Math.sin(slope),
                    nz = pz + dz * l * Math.cos(slope);
                const w2 = [0.62, 0.5, 0.04][s],
                    n = norm([dx * -0.3, 1, dz * -0.3]);
                // Two leaves folded along the rib catch light on one side only.
                m.quad(
                    [px - sx * w, py - w * 0.55, pz - sz * w],
                    [px, py, pz],
                    [nx, ny, nz],
                    [nx - sx * w2, ny - w2 * 0.55, nz - sz * w2],
                    col,
                    M.LEAF,
                    null,
                    norm([n[0] - sx * 0.5, n[1], n[2] - sz * 0.5])
                );
                m.quad(
                    [px, py, pz],
                    [px + sx * w, py - w * 0.55, pz + sz * w],
                    [nx + sx * w2, ny - w2 * 0.55, nz + sz * w2],
                    [nx, ny, nz],
                    col,
                    M.LEAF,
                    null,
                    norm([n[0] + sx * 0.5, n[1], n[2] + sz * 0.5])
                );
                px = nx;
                py = ny;
                pz = nz;
                slope -= 0.62;
                w = w2;
            }
        }
    }

    function tree(m, x, z, r, s = 1, col = C.leaf) {
        m.beam([x, 0, z], [x, 2.4 * s, z], 0.4 * s, C.bark);
        const n = 3;
        for (let i = 0; i < n; i++)
            m.ball(
                x + (r() - 0.5) * 1.9 * s,
                (3 + r() * 1.5) * s,
                z + (r() - 0.5) * 1.9 * s,
                (1.5 + r() * 0.7) * s,
                0.82,
                col,
                M.LEAF,
                7,
                4
            );
    }
    function orangeTree(m, x, z, r) {
        m.ball(x, 1.7, z, 1.55, 0.95, C.grove, M.LEAF, 7, 4);
        for (let i = 0; i < 7; i++) {
            const a = r() * 6.3,
                b = r() * 1.6 - 0.5;
            m.box(
                x + Math.sin(a) * Math.cos(b) * 1.6,
                1.6 + Math.sin(b) * 1.5,
                z + Math.cos(a) * Math.cos(b) * 1.6,
                0.3,
                0.3,
                0.3,
                C.orange,
                M.WALL,
                ''
            );
        }
    }
    const hedge = (m, x, z, w, d, h = 1) => m.box(x, 0, z, w, h, d, C.grove, M.LEAF);
    function lampPost(m, x, z, lights, arms = 1) {
        m.tube(x, 0, z, 0.3, 0.16, 0.9, 6, C.deepteal);
        m.tube(x, 0.9, z, 0.12, 0.08, 5, 5, C.deepteal, 0, false);
        for (let i = 0; i < arms; i++) {
            const ox = arms > 1 ? (i ? 0.75 : -0.75) : 0;
            if (arms > 1) m.beam([x, 5.5, z], [x + ox, 5.7, z], 0.1, C.deepteal);
            m.ball(x + ox, 6.2, z, 0.42, 1.15, C.warm, M.GLOW, 6, 4);
        }
        lights.push({ x, z, r: 11, c: [1, 0.72, 0.36], i: 0.9 });
    }

    /* ---------------- Vehicles and people (drawn as movable objects) ---------------- */

    function wheels(m, xs, half, r = 0.4) {
        for (const x of xs)
            for (const s of [-1, 1]) {
                m.at(x, r, s * half, 0, 1, q => {
                    const seg = 8;
                    for (let i = 0; i < seg; i++) {
                        const a = (i / seg) * 6.2832,
                            b = ((i + 1) / seg) * 6.2832,
                            p = (t, k) => [Math.cos(t) * r * k, Math.sin(t) * r * k, s * 0.13];
                        q.tri(s > 0 ? p(a, 1) : p(b, 1), s > 0 ? p(b, 1) : p(a, 1), [0, 0, s * 0.13], 0x1b1d1c, 0, [
                            0,
                            0,
                            s
                        ]);
                        q.tri(
                            s > 0 ? p(a, 0.55) : p(b, 0.55),
                            s > 0 ? p(b, 0.55) : p(a, 0.55),
                            [0, 0, s * 0.15],
                            0xe8dcc0,
                            0,
                            [0, 0, s]
                        );
                    }
                });
            }
    }
    function sedan(m, col) {
        m.extrude(
            [
                [-2.35, 0.5],
                [2.25, 0.5],
                [2.3, 0.95],
                [2.05, 1.12],
                [0.85, 1.2],
                [0.5, 1.72],
                [-0.95, 1.78],
                [-1.75, 1.35],
                [-2.4, 1]
            ],
            -0.68,
            0.68,
            col,
            M.GLOSS
        );
        for (const s of [-1, 1]) {
            m.extrude(
                [
                    [0.7, 0.42],
                    [2.35, 0.42],
                    [2.3, 0.8],
                    [1.9, 1.02],
                    [1.35, 1.02],
                    [0.95, 0.75]
                ],
                s * 0.92 - 0.2,
                s * 0.92 + 0.2,
                col,
                M.GLOSS
            );
            m.extrude(
                [
                    [-2.3, 0.42],
                    [-0.7, 0.42],
                    [-0.95, 0.8],
                    [-1.4, 1.05],
                    [-1.9, 1.02],
                    [-2.35, 0.75]
                ],
                s * 0.92 - 0.2,
                s * 0.92 + 0.2,
                col,
                M.GLOSS
            );
            m.box(0, 0.38, s * 0.95, 1.5, 0.08, 0.35, 0x1b1d1c);
            m.quad(
                ...(s > 0
                    ? [
                          [-1.4, 1.25, 0.7],
                          [0.55, 1.25, 0.7],
                          [0.36, 1.6, 0.7],
                          [-1.1, 1.64, 0.7]
                      ]
                    : [
                          [0.55, 1.25, -0.7],
                          [-1.4, 1.25, -0.7],
                          [-1.1, 1.64, -0.7],
                          [0.36, 1.6, -0.7]
                      ]),
                0x24332f,
                M.GLOSS
            );
            m.box(2.2, 0.82, s * 0.62, 0.22, 0.26, 0.26, C.warm, M.GLOW, '');
            m.box(-2.42, 0.7, s * 0.7, 0.08, 0.14, 0.14, C.red, M.GLOW, '');
        }
        m.quad([0.88, 1.22, 0.55], [0.88, 1.22, -0.55], [0.56, 1.66, -0.55], [0.56, 1.66, 0.55], 0x24332f, M.GLOSS);
        m.box(2.36, 0.5, 0, 0.06, 0.5, 0.8, 0xd8cfa8, M.GLOSS);
        wheels(m, [1.5, -1.5], 0.98);
    }
    function truck(m, col, load) {
        m.box(1.9, 0.55, 0, 1.7, 0.75, 1.3, col, M.GLOSS);
        m.box(0.95, 0.55, 0, 1, 1.7, 1.6, col, M.GLOSS);
        m.box(-1.6, 0.75, 0, 4.1, 0.25, 2.1, C.timber, M.WOOD);
        if (load === 'van') {
            m.box(-1.6, 1, 0, 4.1, 2.1, 2.1, C.cream, M.WALL);
        } else {
            for (const s of [-1, 1]) m.box(-1.6, 1, s * 0.98, 4.1, 0.7, 0.1, C.wood, M.WOOD);
            m.box(-1.2, 1, 0, 2.2, 1.4, 1.2, C.sand, M.WALL);
            m.box(-3, 1, 0.2, 0.8, 2.1, 0.8, C.vermilion, M.WALL);
        }
        for (const s of [-1, 1]) m.box(2.78, 0.85, s * 0.45, 0.15, 0.24, 0.24, C.warm, M.GLOW, '');
        wheels(m, [1.9, -2.4], 1.02, 0.45);
    }
    /** Pacific Electric ran the Red Cars down Hollywood Boulevard until 1954. */
    function redCar(m) {
        m.box(0, 0.6, 0, 13.6, 1.25, 2.6, 0xb2321f, M.GLOSS);
        m.box(0, 1.85, 0, 13.4, 1.05, 2.5, 0x2a2a25, M.GLOSS);
        for (const s of [-1, 1])
            for (let i = 0; i < 10; i++)
                m.quad(
                    ...(s > 0
                        ? [
                              [-6.2 + i * 1.28, 1.95, 1.27],
                              [-5.2 + i * 1.28, 1.95, 1.27],
                              [-5.2 + i * 1.28, 2.75, 1.27],
                              [-6.2 + i * 1.28, 2.75, 1.27]
                          ]
                        : [
                              [-5.2 + i * 1.28, 1.95, -1.27],
                              [-6.2 + i * 1.28, 1.95, -1.27],
                              [-6.2 + i * 1.28, 2.75, -1.27],
                              [-5.2 + i * 1.28, 2.75, -1.27]
                          ]),
                    C.warm,
                    M.GLOW
                );
        m.vault(0, 2.9, 0, 2.8, 0.55, 13.8, 0xd9b46a, 6, M.METAL, 'x');
        m.beam([-1.5, 3.4, 0], [-4.6, 5.9, 0], 0.09, C.ink);
        m.box(6.85, 1, 0, 0.12, 0.5, 0.5, C.warm, M.GLOW, '');
        wheels(m, [4.6, 3, -3, -4.6], 1.1, 0.45);
    }
    function person(m) {
        // White cloth takes the walker's own colour in the shader.
        m.box(-0.12, 0, 0, 0.18, 0.8, 0.22, C.ink);
        m.box(0.14, 0, 0, 0.18, 0.8, 0.22, C.ink);
        m.tube(0, 0.72, 0, 0.3, 0.23, 0.82, 6, C.white, M.WALL);
        m.ball(0, 1.72, 0, 0.17, 1.1, 0xd9a47c, M.WALL, 6, 4);
        m.tube(0, 1.82, 0, 0.3, 0.28, 0.05, 7, 0x3a3027);
        m.tube(0, 1.86, 0, 0.19, 0.16, 0.16, 6, 0x3a3027);
    }

    return { M, C, Mesh, palm, tree, orangeTree, hedge, lampPost, sedan, truck, redCar, person };
})();
