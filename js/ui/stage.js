/**
 * A painting big enough to walk into. Fills the window with a scene, keeps the
 * camera moving through it, and puts people, paper and envelopes in front. The
 * premieres, the Academy banquet and the changes of era all play here. Without
 * WebGL the painting still hangs there and every word still arrives.
 */
window.Stage = (() => {
    'use strict';
    const calm = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let open = null;

    /**
     * `shots` are for js/gfx/reel.js; the first one opens the scene.
     * Resolves to a stage, or null if another one took the room.
     */
    async function set({ label, shots, look = '' }) {
        open?.close();
        const node = document.createElement('dialog');
        node.className = 'stage ' + look;
        node.setAttribute('aria-label', label);
        node.innerHTML = '<div class="stage-back"></div><div class="stage-front"></div>';
        document.body.append(node);
        const back = node.firstChild, front = node.lastChild, still = calm();
        const timers = new Set();
        let hurry = null, rushed = false, reel = null, last = null;

        const api = open = {
            node, front, calm: still,
            get live() { return !!reel; },
            get reel() { return reel; },
            /** Put something in front of the painting. */
            put(className, html = '') {
                const it = document.createElement('div');
                it.className = className;
                it.innerHTML = html;
                front.append(it);
                return it;
            },
            /** Go to another shot. */
            cut(shot, how = ['dissolve', .9]) {
                if (last === shot) return;
                last = shot;
                if (reel) {
                    const at = reel.time;
                    order.shots = [...order.shots.slice(-1), { ...shot, at, enter: still ? ['dissolve', .5] : how }];
                } else hang(shot);
            },
            /** A flashbulb, in fractions of the window from its lower left. */
            pop(x, y, power = 1) {
                if (still) return;
                if (reel) order.pops = [...order.pops.slice(-3), { at: reel.time, x, y, power }];
                window.AudioSystem?.playSFX?.('flashbulb');
            },
            /** Wait for a beat. A click, Space or Enter moves things along. */
            wait: secs => new Promise(done => {
                if (open !== api) return;
                if (rushed) return void done();
                const go = () => { clearTimeout(timer); timers.delete(timer); hurry = null; if (open === api) done(); };
                const timer = setTimeout(go, secs * 1000);
                timers.add(timer);
                hurry = go;
            }),
            /** Run every remaining beat at once. */
            rush() { rushed = true; node.classList.add('rushed'); hurry?.(); },
            get rushed() { return rushed; },
            close() {
                if (open !== api) return;
                open = null;
                timers.forEach(clearTimeout);
                reel?.destroy();
                node.close?.();
                node.remove();
                if (window.LotStage) window.LotStage.paused = false;
                api.onclose?.();
            }
        };
        const order = { shots: [], pops: [], supers: [], cues: [] };

        // The painting itself, for machines without a projector.
        function hang(shot) {
            const old = back.lastElementChild, [x, y] = (shot.heart || [.5, .5]).map(v => [].concat(v).reduce((a, b) => (a + b) / 2) * 100);
            const it = document.createElement('div');
            it.className = 'stage-still';
            it.style.setProperty('--heart', `${x}% ${100 - y}%`);
            it.style.opacity = shot.dim === undefined ? 1 : [].concat(shot.dim).at(-1);
            const picture = shot.plate || Object.assign(new Image(), { src: window.ArtBank.url(shot.still), alt: '' });
            it.append(picture);
            back.append(it);
            if (old) setTimeout(() => old.remove(), 900);
        }

        if (window.LotStage) window.LotStage.paused = true;
        if (node.showModal) node.showModal(); else node.setAttribute('open', '');
        node.addEventListener('cancel', e => { e.preventDefault(); api.onescape ? api.onescape() : api.close(); });
        node.addEventListener('keydown', e => {
            e.stopPropagation();
            if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button, summary, a, select') && hurry) { e.preventDefault(); hurry(); }
        });
        node.addEventListener('click', e => { if (!e.target.closest('button, summary, a, select')) hurry?.(); });

        await Promise.all([...new Set(shots.map(s => s.pack).filter(Boolean))].map(window.ArtBank.need));
        if (open !== api) return null;
        const wide = Math.max(.4, node.clientWidth / Math.max(1, node.clientHeight) || 1.6);
        if (window.Reel?.can()) {
            const canvas = document.createElement('canvas');
            canvas.setAttribute('aria-hidden', 'true');
            back.append(canvas);
            reel = window.Reel.create(canvas, { wide, live: true });
            if (reel) {
                reel.size(node.clientWidth);
                await reel.develop({ shots });
                if (open !== api) return null;
                order.shots = [{ ...shots[0], at: 0 }];
                await reel.load(order);
                if (open !== api) return null;
                reel.play();
            } else canvas.remove();
        }
        if (!reel) hang(shots[0]);
        last = shots[0];
        return api;
    }

    /** The painted house with a still up on its screen, and the light that throws. */
    async function screen(key, color) {
        const [room, still] = await Promise.all([window.ArtBank.image('palace-interior'), window.ArtBank.image(key)]);
        const c = Object.assign(document.createElement('canvas'), { width: room.width, height: room.height }), g = c.getContext('2d');
        g.drawImage(room, 0, 0);
        g.globalCompositeOperation = 'multiply';
        const dark = g.createRadialGradient(767, 430, 120, 767, 430, 900);
        dark.addColorStop(0, '#9aa3ad');
        dark.addColorStop(.5, '#59616b');
        dark.addColorStop(1, '#2c3138');
        g.fillStyle = dark;
        g.fillRect(0, 0, c.width, c.height);
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#050606';
        g.fillRect(444, 235, 647, 374);
        if (still) {
            g.filter = color ? 'saturate(1.12) brightness(1.03)' : 'grayscale(1) contrast(1.04) brightness(1.04)';
            g.shadowColor = '#fff3d6';
            g.shadowBlur = 60;
            g.drawImage(still, 531, 248, 473, 345);
        }
        return c;
    }
    return { set, calm, screen, get open() { return open; } };
})();
