/**
 * A small WebGL2 toolkit: programs, render targets, matrices and a private
 * random source. Nothing in js/gfx may draw from Math.random or the game's
 * seeded streams, or looking at the lot would change how a career plays out.
 */
window.GLKit = (() => {
    'use strict';

    const HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2DShadow;\n';

    function context(canvas, options) {
        if (typeof WebGL2RenderingContext === 'undefined' || !canvas.getContext) return null;
        try {
            return canvas.getContext(
                'webgl2',
                Object.assign(
                    {
                        alpha: false,
                        antialias: false,
                        depth: false,
                        stencil: false,
                        powerPreference: 'high-performance',
                        preserveDrawingBuffer: false
                    },
                    options
                )
            );
        } catch (_) {
            return null;
        }
    }

    function isSoftware(gl) {
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
        return /swiftshader|llvmpipe|software|basic render/i.test(name);
    }

    function shader(gl, type, source) {
        const s = gl.createShader(type);
        gl.shaderSource(s, HEAD + source);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
            throw new Error('Shader: ' + gl.getShaderInfoLog(s));
        }
        return s;
    }

    /** Returns { use(), u: {name: location}, id }. Uniform locations resolve once, on first use. */
    function program(gl, vertex, fragment, attributes) {
        const id = gl.createProgram();
        gl.attachShader(id, shader(gl, gl.VERTEX_SHADER, vertex));
        gl.attachShader(id, shader(gl, gl.FRAGMENT_SHADER, fragment));
        (attributes || []).forEach((name, i) => gl.bindAttribLocation(id, i, name));
        gl.linkProgram(id);
        if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) {
            throw new Error('Program: ' + gl.getProgramInfoLog(id));
        }
        const cache = {};
        const u = new Proxy(cache, {
            get: (_, name) => (name in cache ? cache[name] : (cache[name] = gl.getUniformLocation(id, name)))
        });
        return { id, u, use: () => gl.useProgram(id) };
    }

    function texture(gl, { width, height, internal, format, type, data = null, filter, wrap, compare }) {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, internal, width, height, 0, format, type, data);
        const f = filter || gl.LINEAR,
            w = wrap || gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
        if (compare) {
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
        }
        return t;
    }

    /** Upload an image, canvas or bitmap. Local files taint WebGL, so callers pass packed (data:) art. */
    function imageTexture(gl, source, { mips = false, flip = true, wrap } = {}) {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
        if (mips) gl.generateMipmap(gl.TEXTURE_2D);
        return t;
    }

    function framebuffer(gl, color, depth) {
        const fb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        if (color) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
        if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
        if (!color) {
            gl.drawBuffers([gl.NONE]);
            gl.readBuffer(gl.NONE);
        }
        return fb;
    }

    /* Column-major 4x4 matrices. */
    const mat = {
        identity: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
        multiply(a, b) {
            const o = new Float32Array(16);
            for (let c = 0; c < 4; c++)
                for (let r = 0; r < 4; r++) {
                    o[c * 4 + r] =
                        a[r] * b[c * 4] +
                        a[4 + r] * b[c * 4 + 1] +
                        a[8 + r] * b[c * 4 + 2] +
                        a[12 + r] * b[c * 4 + 3];
                }
            return o;
        },
        /** shiftX/shiftY slide the picture inside the frame, like a view camera's rising front. */
        perspective(fovY, aspect, near, far, shiftX = 0, shiftY = 0) {
            const f = 1 / Math.tan(fovY / 2),
                n = 1 / (near - far);
            return new Float32Array([
                f / aspect,
                0,
                0,
                0,
                0,
                f,
                0,
                0,
                shiftX,
                shiftY,
                (far + near) * n,
                -1,
                0,
                0,
                2 * far * near * n,
                0
            ]);
        },
        ortho(l, r, b, t, n, f) {
            return new Float32Array([
                2 / (r - l),
                0,
                0,
                0,
                0,
                2 / (t - b),
                0,
                0,
                0,
                0,
                -2 / (f - n),
                0,
                -(r + l) / (r - l),
                -(t + b) / (t - b),
                -(f + n) / (f - n),
                1
            ]);
        },
        lookAt(eye, at, up) {
            const z = norm(sub(eye, at)),
                x = norm(cross(up, z)),
                y = cross(z, x);
            return new Float32Array([
                x[0],
                y[0],
                z[0],
                0,
                x[1],
                y[1],
                z[1],
                0,
                x[2],
                y[2],
                z[2],
                0,
                -dot(x, eye),
                -dot(y, eye),
                -dot(z, eye),
                1
            ]);
        },
        /** Yaw, uniform scale, then translate. */
        place(x, y, z, yaw = 0, s = 1) {
            const c = Math.cos(yaw) * s,
                n = Math.sin(yaw) * s;
            return new Float32Array([c, 0, -n, 0, 0, s, 0, 0, n, 0, c, 0, x, y, z, 1]);
        },
        invert(m) {
            const o = new Float32Array(16),
                b = [];
            const p = (i, j, k, l) => m[i] * m[j] - m[k] * m[l];
            b[0] = p(0, 5, 1, 4);
            b[1] = p(0, 6, 2, 4);
            b[2] = p(0, 7, 3, 4);
            b[3] = p(1, 6, 2, 5);
            b[4] = p(1, 7, 3, 5);
            b[5] = p(2, 7, 3, 6);
            b[6] = p(8, 13, 9, 12);
            b[7] = p(8, 14, 10, 12);
            b[8] = p(8, 15, 11, 12);
            b[9] = p(9, 14, 10, 13);
            b[10] = p(9, 15, 11, 13);
            b[11] = p(10, 15, 11, 14);
            const d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
            o[0] = (m[5] * b[11] - m[6] * b[10] + m[7] * b[9]) * d;
            o[1] = (m[2] * b[10] - m[1] * b[11] - m[3] * b[9]) * d;
            o[2] = (m[13] * b[5] - m[14] * b[4] + m[15] * b[3]) * d;
            o[3] = (m[10] * b[4] - m[9] * b[5] - m[11] * b[3]) * d;
            o[4] = (m[6] * b[8] - m[4] * b[11] - m[7] * b[7]) * d;
            o[5] = (m[0] * b[11] - m[2] * b[8] + m[3] * b[7]) * d;
            o[6] = (m[14] * b[2] - m[12] * b[5] - m[15] * b[1]) * d;
            o[7] = (m[8] * b[5] - m[10] * b[2] + m[11] * b[1]) * d;
            o[8] = (m[4] * b[10] - m[5] * b[8] + m[7] * b[6]) * d;
            o[9] = (m[1] * b[8] - m[0] * b[10] - m[3] * b[6]) * d;
            o[10] = (m[12] * b[4] - m[13] * b[2] + m[15] * b[0]) * d;
            o[11] = (m[9] * b[2] - m[8] * b[4] - m[11] * b[0]) * d;
            o[12] = (m[5] * b[7] - m[4] * b[9] - m[6] * b[6]) * d;
            o[13] = (m[0] * b[9] - m[1] * b[7] + m[2] * b[6]) * d;
            o[14] = (m[13] * b[1] - m[12] * b[3] - m[14] * b[0]) * d;
            o[15] = (m[8] * b[3] - m[9] * b[1] + m[10] * b[0]) * d;
            return o;
        },
        project(m, x, y, z) {
            const w = m[3] * x + m[7] * y + m[11] * z + m[15];
            return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w];
        }
    };

    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = a => {
        const l = Math.hypot(a[0], a[1], a[2]) || 1;
        return [a[0] / l, a[1] / l, a[2] / l];
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const smooth = (a, b, v) => {
        const t = clamp((v - a) / (b - a));
        return t * t * (3 - 2 * t);
    };

    /** Deterministic, private to the pictures. */
    function random(seed) {
        let a = seed >>> 0;
        return () => {
            a = (a + 0x6d2b79f5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function hash(text) {
        let h = 2166136261;
        for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
        return h >>> 0;
    }

    return {
        context,
        isSoftware,
        program,
        texture,
        imageTexture,
        framebuffer,
        mat,
        sub,
        dot,
        cross,
        norm,
        lerp,
        clamp,
        smooth,
        random,
        hash
    };
})();
