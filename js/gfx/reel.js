/**
 * The projector. Reads a cutting order and puts it on a screen at 24 frames a
 * second. Each still is moved through by its depth map, weather and light go in
 * front of it and behind it, titles are laid over, and the result is printed to
 * black-and-white or three-strip stock. js/ui/trailers.js writes the orders.
 *
 *   shots:  { at, still | plate & depth, move, fx, dim, enter: [kind, seconds],
 *             secs, heart, sign: { art, box, from, each, letters } }
 *   supers: { at, to, art, enter, leave, spot, size, drift }
 *   cues:   { at, name }
 *   pops:   { at, x, y }        flashbulbs
 *
 * A `live` projector skips the print. It fills whatever shape the canvas is and
 * looks like the night itself, for premieres, banquets and changes of era. Its
 * orders have no length: js/ui/stage.js calls the shots as they are wanted.
 */
window.Reel = (() => {
    'use strict';
    const K = window.GLKit;
    const FPS = 24, W = 1040, H = 759;
    const CUTS = { cut: 0, dissolve: 1, wipe: 2, iris: 3, clock: 4, blinds: 5, star: 6, flash: 7, whip: 8, curtain: 9 };
    const FX = ['rain', 'fog', 'snow', 'dust', 'ember', 'flicker', 'bolt', 'beam', 'spark', 'water'];

    const QUAD = `out vec2 uv; void main(){ uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;
    const TOOLS = `
        float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
        float lum(vec3 c){ return dot(c, vec3(.3, .55, .15)); }`;

    const SHOT = A => `${TOOLS}
        in vec2 uv; out vec4 o;
        uniform sampler2D uStill, uDepth, uSign;
        uniform vec2 uPan, uAim, uFit, uHeart;
        uniform vec4 uSignBox;
        uniform float uZoom, uDolly, uRoll, uTime, uDim, uSeed, uHung;
        uniform float ${FX.map(n => 'u_' + n).join(', ')};
        const float ASPECT = ${A};

        // The part of the painting this frame can see.
        vec2 on(vec2 q){ return uHeart + (q - .5) * uFit; }
        // March from the lens into the picture until it meets the painted surface.
        vec2 at(vec2 p, float h){ return uAim + (p - uAim) / (1. + uDolly * (h - .5)) + uPan * (h - .5); }
        vec2 look(vec2 p, out float d){
            float h = 1., was = 1.; const float dh = 1. / 20.; vec2 q = p;
            for (int i = 0; i < 21; i++) { q = at(p, h); d = texture(uDepth, on(q)).r; if (d >= h) break; was = d; h -= dh; }
            float over = d - h, under = h + dh - was;
            q = at(p, h + dh * clamp(over / (over + under + 1e-4), 0., 1.));
            d = texture(uDepth, on(q)).r;
            return q;
        }
        float drops(vec2 p, float n, float speed, float seed){
            p.x += p.y * .13; vec2 g = p * vec2(n, n * .07);
            float lane = hash(vec2(floor(g.x), seed));
            g.y += uTime * speed * (.8 + .4 * lane) + lane * 9.;
            vec2 f = fract(g);
            return step(.5, hash(floor(g) + seed)) * smoothstep(.16, .0, abs(f.x - .5)) * smoothstep(0., .5, f.y) * smoothstep(1., .8, f.y);
        }
        float flakes(vec2 p, float n, float fall, float size, float seed){
            p.x += sin(p.y * 5. + uTime * .7 + seed) * .02; vec2 g = vec2(p.x * ASPECT, p.y) * n + vec2(uTime * .12, uTime * fall);
            vec2 c = floor(g), j = vec2(hash(c + seed), hash(c + seed + 9.)) - .5;
            return smoothstep(size, size * .25, length(fract(g) - .5 - j * .7)) * step(.45, hash(c + seed + 4.));
        }
        void main(){
            vec2 p = uv - .5; p.x *= ASPECT;
            float s = sin(uRoll), k = cos(uRoll); p = mat2(k, -s, s, k) * p; p.x /= ASPECT;
            p = p / uZoom + uAim;
            float d; vec2 q = look(p, d);
            if (u_water > 0.) { float w = smoothstep(u_water, u_water - .16, q.y);
                q += w * vec2(sin(q.y * 170. - uTime * 3.1) + sin(q.y * 61. + uTime * 1.7), 0.) * .0011; }
            vec3 c = pow(texture(uStill, on(q)).rgb, vec3(2.2));
            vec3 air = pow(textureLod(uStill, on(q), 6.).rgb, vec3(2.2));
            // Letters on a marquee. Red says when each goes up, blue picks the red ones.
            if (uHung > 0.) { vec2 v = (on(q) - uSignBox.xy) / uSignBox.zw; vec4 g = texture(uSign, clamp(v, 0., 1.));
                c = mix(c, mix(vec3(.004, .003, .004), vec3(.36, .012, .008), step(.5, g.b / max(g.a, .01))), g.a * step(g.r / max(g.a, .01), uHung)); }
            float l = lum(c);
            c *= 1. + u_flicker * (noise(vec2(uTime * 7., uSeed)) - .55) * smoothstep(.08, .7, l + lum(air));
            if (u_bolt > 0.) { float t = uTime * .9 + uSeed, on = step(.42, hash(vec2(floor(t), uSeed))), f = fract(t);
                float z = on * exp(-f * 6.) * (.55 + .45 * step(.45, fract(f * 9.))); c += z * u_bolt * (c * 2.6 + .1 * (1. - d)); }
            if (u_beam > 0.) for (int i = 0; i < 4; i++) { float n = float(i); vec2 v = (uv - vec2(.12 + .25 * n, -.1)) * vec2(ASPECT, 1.);
                float a = atan(v.x, v.y) - sin(uTime * (.33 + .09 * n) + n * 2.3) * .55;
                c += u_beam * smoothstep(.55, .06, d) * smoothstep(.042, .0, abs(a)) * exp(-length(v) * 1.25) * vec3(.75, .82, .9); }
            if (u_fog > 0.) { float f = smoothstep(.22, .8, fbm(q * vec2(2.3, 3.7) + vec2(-uTime * .075, uTime * .02) + uSeed));
                c = mix(c, air * 1.25 + .035, u_fog * f * mix(1., .12, smoothstep(.15, .85, d))); }
            if (u_rain > 0.) { float r = drops(uv, 85., 3.2, 1.) * step(d, .35) * .35 + drops(uv, 46., 2.6, 5.) * step(d, .7) * .55 + drops(uv, 22., 2.1, 11.);
                c += r * u_rain * (air * .9 + .035); }
            if (u_snow > 0.) { float r = flakes(uv, 34., .55, .16, 1.) * step(d, .4) * .6 + flakes(uv, 19., .5, .17, 6.) * step(d, .75) * .8 + flakes(uv, 9., .46, .15, 3.);
                c = mix(c, vec3(.85, .88, .92), r * u_snow); }
            if (u_dust > 0.) c += (flakes(uv, 24., .05, .06, 2.) + flakes(uv, 13., -.04, .05, 8.)) * u_dust * (air * 1.6 + .02);
            if (u_ember > 0.) { float r = flakes(uv + vec2(0., -uTime * .16), 21., .1, .07, 7.) + flakes(uv + vec2(0., -uTime * .24), 12., .1, .05, 3.);
                c += r * u_ember * smoothstep(.95, .1, uv.y) * vec3(1., .5, .16); }
            if (u_spark > 0.) { vec2 g = q * vec2(24., 18.), id = floor(g); float r = hash(id + uSeed);
                vec2 m = (id + .25 + .5 * vec2(hash(id + 3.), hash(id + 7.))) / vec2(24., 18.), v = abs(q - m) * vec2(ASPECT, 1.);
                float hot = smoothstep(.3, .75, lum(texture(uStill, on(m)).rgb)), tw = pow(max(0., sin(uTime * (1.6 + r * 2.4) + r * 40.)), 22.);
                c += u_spark * hot * tw * (exp(-v.x * 95.) * exp(-v.y * 720.) + exp(-v.y * 95.) * exp(-v.x * 720.)) * 1.7; }
            o = vec4(pow(max(c * uDim, 0.), vec3(1. / 2.2)), 1.);
        }`;

    const LAY = A => `uniform vec4 uBox; uniform float uTurn; out vec2 uv;
        void main(){ uv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec2 p = (uv - .5) * uBox.zw; const float A = ${A};
            p.x *= A; p = mat2(cos(uTurn), sin(uTurn), -sin(uTurn), cos(uTurn)) * p; p.x /= A;
            gl_Position = vec4((p + uBox.xy) * 2. - 1., 0., 1.); }`;
    const INK = `in vec2 uv; out vec4 o; uniform sampler2D uArt; uniform float uAlpha, uWrite, uShine;
        void main(){ vec4 t = texture(uArt, uv);
            t.rgb += t.rgb * smoothstep(.075, 0., abs(uv.x - (uv.y - .5) * .35 - uShine)) * .9;
            o = t * uAlpha * smoothstep(uWrite, uWrite - .05, uv.x - (uv.y - .5) * .08); }`;

    const SPLICE = A => `${TOOLS}
        in vec2 uv; out vec4 o; uniform sampler2D uA, uB; uniform int uKind; uniform float uK;
        const float ASPECT = ${A};
        void main(){
            vec3 a = texture(uA, uv).rgb, b = texture(uB, uv).rgb; vec2 p = (uv - .5) * vec2(ASPECT, 1.); float m = 1.;
            if (uKind == 1) m = smoothstep(0., 1., uK);
            if (uKind == 2) m = smoothstep(-.02, .02, uK * 1.24 - .12 - (uv.x + (uv.y - .5) * .2));
            if (uKind == 3) m = smoothstep(-.012, .012, uK * uK * .9 - length(p));
            if (uKind == 4) m = smoothstep(-.02, .02, uK * 6.3832 - .05 - mod(atan(p.x, p.y) + 6.28318, 6.28318));
            if (uKind == 5) m = step(fract(uv.x * 9.), uK);
            if (uKind == 6) { float t = atan(p.x, p.y), r = length(p), w = abs(fract(t * 5. / 6.28318 + .5) - .5) * 2.; m = smoothstep(-.012, .012, uK * uK * 2.6 * mix(1., .42, w) - r); }
            if (uKind == 7) { o = vec4(mix(uK < .5 ? a : b, vec3(1.), 1. - abs(uK - .5) * 2.), 1.); return; }
            if (uKind == 8) { vec3 s = vec3(0.); float e = uK * uK * (3. - 2. * uK), v = 4. * uK * (1. - uK);
                for (int i = 0; i < 14; i++) { float x = uv.x + e + (float(i) / 13. - .5) * .28 * v; s += x < 1. ? texture(uA, vec2(x, uv.y)).rgb : texture(uB, vec2(x - 1., uv.y)).rgb; }
                o = vec4(s / 14., 1.); return; }
            if (uKind == 9) m = smoothstep(-.01, .01, uK * .56 - abs(uv.x - .5));
            o = vec4(mix(a, b, m), 1.);
        }`;

    // The print: gate weave, halation, stock, grain, wear and the aperture plate.
    const PRINT = `${TOOLS}
        in vec2 uv; out vec4 o;
        uniform sampler2D uFilm; uniform float uFrame, uColor, uLamp, uWear, uCue; uniform vec2 uPx;
        float r(float n){ return hash(vec2(uFrame * .37 + n, n * 1.7)); }
        void main(){
            vec2 weave = (vec2(r(1.), r(2.)) - .5) * vec2(.0011, .0016) + vec2(sin(uFrame * .21), cos(uFrame * .13)) * .0006;
            vec2 p = uv + weave; vec3 c;
            vec3 halo = textureLod(uFilm, p, 3.4).rgb * .55 + textureLod(uFilm, p, 5.2).rgb * .45;
            if (uColor > .5) {
                vec2 off = vec2(.0009, .0004);
                c = vec3(texture(uFilm, p + off).r, texture(uFilm, p).g, texture(uFilm, p - off).b);
                c += pow(halo, vec3(2.4)) * vec3(.3, .21, .14);
                float l = lum(c); c = l + (c - l) * 1.2;
                c = max(c, 0.) * mat3(1.07, -.05, -.02,  -.04, 1.06, -.02,  -.02, -.07, 1.09);
                c = mix(pow(max(c, 0.), vec3(.9)), c * c * (3. - 2. * c), .38);
                c = c * vec3(1.02, 1., .94) + vec3(.02, .014, .02);
            } else {
                float l = lum(texture(uFilm, p).rgb);
                l += pow(lum(halo), 2.4) * .34;
                l = mix(l, l * l * (3. - 2. * l), .55);
                c = (.022 + .965 * l) * vec3(1.015, 1., .962);
            }
            float g = hash(floor(uv / uPx / 1.35) + vec2(r(5.), r(6.)) * 311.) - .5 + (hash(floor(uv / uPx / 2.7) + r(7.) * 177.) - .5) * .7, l = lum(c);
            c += g * (.05 + .055 * (1. - abs(l * 2. - 1.))) * (uColor > .5 ? .62 : 1.);
            // Wear: a tramline or two, sparkle, hairs in the gate.
            for (int i = 0; i < 2; i++) { float n = float(i), e = floor(uFrame / (31. + n * 17.)), x = hash(vec2(e, n + 3.)) + (r(9. + n) - .5) * .002;
                float on = step(.72, hash(vec2(e, n + 8.))); c += on * uWear * smoothstep(.0011, .0, abs(uv.x - x)) * (.12 + .16 * noise(vec2(uv.y * 30., uFrame))) * (n > .5 ? -1. : 1.); }
            for (int i = 0; i < 4; i++) { float n = float(i); vec2 m = vec2(r(20. + n), r(30. + n)); float z = .0011 + .0045 * r(40. + n) * r(41. + n);
                vec2 v = (uv - m) * vec2(1.37, 1.); float a = noise(v * 420. + n * 9.); c = mix(c, vec3(r(50. + n) > .62 ? .93 : .03), uWear * step(.62, r(60. + n)) * smoothstep(z, z * .55, length(v) * (.75 + .6 * a))); }
            if (uCue > .5) c = mix(c, vec3(.02), smoothstep(.027, .023, length((uv - vec2(.925, .9)) * vec2(1.37, 1.))));
            // Lamp: brighter in the middle, never quite steady.
            vec2 v = uv - .5; c *= (1. - dot(v, v) * .62) * (1. + (r(3.) - .5) * .045) * uLamp;
            vec2 e = abs(v) - vec2(.5 - .024 / 1.37, .5 - .024) + (noise(uv * 38.) - .5) * .0016;
            c *= smoothstep(.0045, -.0045, length(max(e * vec2(1.37, 1.), 0.)) - .019);
            o = vec4(c, 1.);
        }`;

    // No print at all: bloom off the lights, a breath of grain, and flashbulbs.
    const EYE = A => `${TOOLS}
        in vec2 uv; out vec4 o; uniform sampler2D uFilm; uniform float uFrame, uLamp; uniform vec3 uPop; uniform vec2 uPx;
        void main(){
            vec3 c = texture(uFilm, uv).rgb, halo = textureLod(uFilm, uv, 3.6).rgb * .5 + textureLod(uFilm, uv, 5.4).rgb * .5;
            c += pow(halo, vec3(2.4)) * .24;
            float r = length((uv - uPop.xy) * vec2(${A}, 1.));
            c = c * (1. + uPop.z * .55) + uPop.z * vec3(1., .97, .9) * (exp(-r * 5.) * .95 + exp(-r * 38.) + .07);
            vec2 v = uv - .5; c *= 1. - dot(v, v) * .5;
            c += (hash(floor(uv / uPx / 1.4) + hash(vec2(uFrame, 3.)) * 311.) - .5) * .028;
            o = vec4(c * uLamp, 1.);
        }`;

    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const mix = (a, b, t) => a + (b - a) * t;
    const EASE = {
        glide: t => t * t * (3 - 2 * t),
        out: t => 1 - (1 - t) ** 3,
        in: t => t * t * t,
        even: t => t,
        over: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2
    };
    /** A value that may be a constant or a [from, to] pair. */
    const along = (v, t, otherwise) => v === undefined ? otherwise : Array.isArray(v) ? mix(v[0], v[1], t) : v;

    let able;
    /** Can this machine run film at all? */
    function can() {
        if (able === undefined) {
            const gl = typeof WebGL2RenderingContext === 'undefined' ? null : K.context(document.createElement('canvas'));
            able = !!gl;
            gl?.getExtension('WEBGL_lose_context')?.loseContext();
        }
        return able;
    }

    /** `wide` is width over height. Leave it out for the Academy frame. */
    function create(canvas, { wide = W / H, live = false } = {}) {
        const gl = K.context(canvas);
        if (!gl) return null;
        const P = {}, ratio = wide.toFixed(4);
        try {
            P.shot = K.program(gl, QUAD, SHOT(ratio));
            P.ink = K.program(gl, LAY(ratio), INK);
            P.splice = K.program(gl, QUAD, SPLICE(ratio));
            P.print = K.program(gl, QUAD, live ? EYE(ratio) : PRINT);
        } catch (error) {
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            return null;
        }
        const quality = K.isSoftware(gl) ? .5 : 1, tall = live ? 900 : H, w = Math.round(tall * wide * quality), h = Math.round(tall * quality);
        const blank = gl.createVertexArray();
        const target = mips => {
            const t = K.texture(gl, { width: w, height: h, internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE });
            if (mips) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            return { t, f: K.framebuffer(gl, t) };
        };
        const A = target(), B = target(), film = target(true);
        const flat = K.texture(gl, { width: 1, height: 1, internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, data: new Uint8Array([128, 128, 128, 255]) });
        const textures = new Map(), shapes = new Map();
        const meter = { fb: gl.createFramebuffer(), pbo: gl.createBuffer(), ready: false, level: Math.floor(Math.log2(Math.max(w, h))) };
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, meter.pbo);
        gl.bufferData(gl.PIXEL_PACK_BUFFER, 4, gl.STREAM_READ);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);

        let order = null, started = 0, frame = -1, running = false, passed = 0, light = 0, gone = false, now = 0;

        const bind = (unit, tex, where) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(where, unit); };
        const into = target => { gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null); target ? gl.viewport(0, 0, w, h) : gl.viewport(0, 0, canvas.width, canvas.height); };
        const triangle = () => { gl.bindVertexArray(blank); gl.drawArrays(gl.TRIANGLES, 0, 3); };

        /** Get every picture in an order ready to show. */
        async function develop(next) {
            const wanted = new Set();
            for (const s of next.shots) if (s.still) { wanted.add(s.still); wanted.add(s.still + '~'); }
            const prints = await Promise.all([...wanted].filter(key => !textures.has(key)).map(async key => [key, await window.ArtBank.image(key)]));
            if (gone) return false;
            for (const [key, image] of prints) if (image && !textures.has(key)) shapes.set(key, image.width / image.height);
            for (const [key, image] of prints) if (image && !textures.has(key)) textures.set(key, K.imageTexture(gl, image, { mips: !key.endsWith('~'), wrap: gl.MIRRORED_REPEAT }));
            for (const plate of next.shots.flatMap(s => [s.plate, s.depth])) if (plate && !textures.has(plate)) shapes.set(plate, plate.width / plate.height), textures.set(plate, K.imageTexture(gl, plate, { mips: true, wrap: gl.MIRRORED_REPEAT }));
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            for (const s of [...(next.supers || []), ...next.shots.map(s => s.sign).filter(Boolean)]) if (!textures.has(s.art)) textures.set(s.art, K.imageTexture(gl, s.art, { mips: true }));
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
            return true;
        }
        /** Thread a cutting order. Resolves when every frame of it can be shown. */
        async function load(next) {
            if (!await develop(next)) return false;
            order = next;
            passed = 0;
            frame = -1;
            return true;
        }

        function expose(s, t, end, where) {
            into(where);
            const picture = textures.get(s.plate || s.still);
            if (!picture) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
            const m = s.move || {}, k = clamp((t - s.at) / Math.max(.01, s.secs || end - s.at)), e = (EASE[m.ease] || EASE.even)(k), age = t - s.at;
            const rock = m.rock || 0;
            P.shot.use();
            const u = P.shot.u;
            bind(0, picture, u.uStill);
            bind(1, textures.get(s.depth || s.still + '~') || flat, u.uDepth);
            const sign = s.sign, hung = sign ? Math.floor((age - sign.from) / sign.each) : 0;
            if (sign) { bind(2, textures.get(sign.art), u.uSign); gl.uniform4f(u.uSignBox, ...sign.box); }
            gl.uniform1f(u.uHung, sign ? clamp(hung / sign.letters) : 0);
            const shape = shapes.get(s.plate || s.still), fit = [Math.min(1, wide / shape), Math.min(1, shape / wide)];
            gl.uniform2f(u.uFit, ...fit);
            gl.uniform2f(u.uHeart, ...(s.heart || [.5, .5]).map((x, i) => clamp(along(x, e), fit[i] / 2, 1 - fit[i] / 2)));
            const zoom = along(m.zoom, e, 1.08), dolly = along(m.dolly, e, 0), x = along(m.x, e, 0), y = along(m.y, e, 0);
            // Never let the lens see past the edge of the canvas.
            const reach = pan => Math.min(.5, .5 / zoom / (1 - Math.abs(dolly) / 2) + Math.abs(pan) / 2);
            gl.uniform2f(u.uPan, x, y);
            gl.uniform2f(u.uAim, clamp(along(m.aimX, e, .5), reach(x), 1 - reach(x)), clamp(along(m.aimY, e, .5), reach(y), 1 - reach(y)) + Math.sin(age * 1.7) * .012 * rock);
            gl.uniform1f(u.uZoom, zoom);
            gl.uniform1f(u.uDolly, dolly);
            gl.uniform1f(u.uRoll, along(m.roll, e, 0) + Math.sin(age * 1.15) * .028 * rock);
            gl.uniform1f(u.uTime, age + 3);
            gl.uniform1f(u.uSeed, s.seed || 1);
            gl.uniform1f(u.uDim, along(s.dim, clamp(age / .8), 1));
            for (const name of FX) gl.uniform1f(u['u_' + name], s.fx?.[name] || 0);
            gl.disable(gl.BLEND);
            triangle();
        }

        function lay(t, where) {
            const list = (order.supers || []).filter(s => t >= s.at && t < s.to);
            if (!list.length) return;
            into(where);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            P.ink.use();
            gl.bindVertexArray(blank);
            const u = P.ink.u;
            for (const s of list) {
                const age = t - s.at, a = clamp(age / (s.in || .42)), z = clamp((s.to - t) / (s.out || .3));
                let alpha = 1, scale = 1, turn = s.turn || 0, write = 2, x = 0, y = 0;
                if (s.enter === 'fly') { const e = EASE.out(a); scale = mix(3.4, 1, e); alpha = clamp(a * 2.2); }
                else if (s.enter === 'burst') { const e = EASE.over(a); scale = Math.max(.02, e); turn += (1 - EASE.out(a)) * -1.1; alpha = clamp(a * 4); }
                else if (s.enter === 'write') write = EASE.even(a) * 1.16;
                else if (s.enter === 'rise') { y = (1 - EASE.out(a)) * -.24; alpha = a; }
                else if (s.enter === 'slam') { scale = mix(1.7, 1, EASE.in(a)); alpha = clamp(a * 3); }
                else if (s.enter !== 'cut') alpha = EASE.glide(a);
                if (s.leave === 'fly') { const e = EASE.in(1 - z); scale *= mix(1, 2.6, e); alpha *= z; }
                else if (s.leave !== 'cut') alpha *= EASE.glide(z);
                scale *= 1 + (s.drift ?? .012) * age;
                const spot = s.spot || [.5, .5], size = s.size || 1;
                bind(0, textures.get(s.art), u.uArt);
                gl.uniform4f(u.uBox, spot[0] + x, spot[1] + y, size * scale, size * scale * (s.art.height / s.art.width) * wide);
                gl.uniform1f(u.uTurn, turn);
                gl.uniform1f(u.uAlpha, alpha * (s.alpha ?? 1));
                gl.uniform1f(u.uWrite, write);
                gl.uniform1f(u.uShine, s.shine ? -.3 + (age - s.shine) * 1.5 : -9);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            }
            gl.disable(gl.BLEND);
        }

        /** Print the frame at `t` seconds. */
        function show(t) {
            if (!order || gone || gl.isContextLost()) return;
            now = t;
            const shots = order.shots;
            let i = 0;
            while (i + 1 < shots.length && shots[i + 1].at <= t) i++;
            const s = shots[i], next = shots[i + 1], [kind, secs] = s.enter || ['cut', 0];
            const end = next ? next.at + (next.enter?.[1] || 0) : order.length || Infinity;
            const inside = i > 0 && secs && t < s.at + secs;
            expose(s, t, end, B);
            if (inside) {
                expose(shots[i - 1], t, s.at + secs, A);
                into(film);
                P.splice.use();
                bind(0, A.t, P.splice.u.uA);
                bind(1, B.t, P.splice.u.uB);
                gl.uniform1i(P.splice.u.uKind, CUTS[kind] || 0);
                gl.uniform1f(P.splice.u.uK, clamp((t - s.at) / secs));
                triangle();
            } else {
                gl.bindFramebuffer(gl.READ_FRAMEBUFFER, B.f);
                gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, film.f);
                gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
            }
            lay(t, film);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, film.t);
            gl.generateMipmap(gl.TEXTURE_2D);
            const left = (order.length || Infinity) - t, n = Math.floor(t * FPS);
            into(null);
            P.print.use();
            const u = P.print.u;
            bind(0, film.t, u.uFilm);
            gl.uniform1f(u.uFrame, n % 4096);
            gl.uniform1f(u.uLamp, clamp(t * (live ? .9 : 8)) * clamp(left / (live ? .8 : .35)));
            if (live) {
                const pop = (order.pops || []).filter(p => t >= p.at && t < p.at + .7).pop();
                gl.uniform3f(u.uPop, pop?.x || 0, pop?.y || 0, pop ? Math.exp((pop.at - t) * 9) * (pop.power || 1) : 0);
            } else {
                gl.uniform1f(u.uColor, order.color ? 1 : 0);
                gl.uniform1f(u.uWear, order.wear ?? .8);
                gl.uniform1f(u.uCue, order.cueMarks && ((left < 8 && left > 7.83) || (left < 1.4 && left > 1.23)) ? 1 : 0);
            }
            gl.uniform2f(u.uPx, 1 / canvas.width, 1 / canvas.height);
            triangle();
            measure();
        }

        /** How much light is coming off the screen, a frame late so the GPU never waits. */
        function measure() {
            gl.bindBuffer(gl.PIXEL_PACK_BUFFER, meter.pbo);
            if (meter.ready) {
                const px = new Uint8Array(4);
                gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px);
                light = (px[0] * .3 + px[1] * .55 + px[2] * .15) / 255 * clamp(((order.length || Infinity) - now) / .35);
            }
            gl.bindFramebuffer(gl.FRAMEBUFFER, meter.fb);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, film.t, meter.level);
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0);
            gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
            meter.ready = true;
        }

        function turn(ms) {
            if (!running) return;
            if (!started) started = ms;
            const t = (ms - started) / 1000, rate = live && quality === 1 ? 60 : FPS, n = Math.floor(t * rate);
            if (n !== frame) {
                frame = n;
                const cues = order.cues || [];
                while (passed < cues.length && cues[passed].at <= t) api.oncue?.(cues[passed++]);
                if (t >= order.length) {
                    running = false;
                    show(order.length);
                    api.onend?.();
                    return;
                }
                show(n / rate);
                api.onframe?.(t, light);
            }
            requestAnimationFrame(turn);
        }

        const api = {
            canvas, load, develop, show,
            get light() { return light; },
            get time() { return now; },
            get length() { return order?.length || 0; },
            /** Give the canvas as many pixels as it can use at this width on the page. */
            size(across) {
                canvas.width = Math.min(live ? 2000 : 1440, Math.round(across * Math.min(live ? 1.5 : 2, window.devicePixelRatio || 1) * (quality < 1 ? .6 : 1)));
                canvas.height = Math.round(canvas.width / wide);
            },
            play(from = 0) {
                started = from ? performance.now() - from * 1000 : 0;
                passed = (order.cues || []).filter(c => c.at < from).length;
                frame = -1;
                if (!running) { running = true; requestAnimationFrame(turn); }
            },
            stop() { running = false; },
            destroy() {
                running = false;
                gone = true;
                gl.getExtension('WEBGL_lose_context')?.loseContext();
            }
        };
        return api;
    }

    return { create, can, W, H, FPS };
})();
