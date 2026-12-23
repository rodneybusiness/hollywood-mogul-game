/**
 * The picture house. Dims the lights, runs whatever it is handed and lets the
 * light off the screen fall on the audience. One film at a time.
 */
window.Palace = (() => {
    'use strict';
    // The painted screen in palace-interior.webp, in its own pixels.
    const HOUSE = [1536, 864], FRAME = { x: 767.5, y: 421, h: 345 };
    let room = null;

    async function build(label) {
        await window.ArtBank.need('scene-palace-interior');
        const dialog = document.createElement('dialog');
        dialog.className = 'palace';
        dialog.setAttribute('aria-label', label);
        const matte = window.ArtBank.url('palace-interior');
        dialog.innerHTML = `<div class="palace-house">
                <img src="${matte}" alt=""><i class="palace-night"></i>
                <img class="palace-spill" src="${matte}" alt=""><i class="palace-mask"></i>
                <canvas aria-hidden="true"></canvas>
            </div>
            <i class="palace-hats" style="background-image:url('${matte}')"></i>
            <p class="palace-says" aria-live="polite"></p>
            <div class="palace-bar"><button type="button" data-again hidden>Run it again</button>
                <button type="button" data-stop>Stop the projector</button></div>`;
        document.body.append(dialog);
        return dialog;
    }

    /** Fit the picture to the window, then find where the house must sit for that. */
    function place() {
        const { dialog, near } = room, w = innerWidth, h = innerHeight;
        const wide = FRAME.h * window.Reel.W / window.Reel.H;
        const cover = Math.max(w / HOUSE[0], h / HOUSE[1]);
        const close = Math.min(w * .95 / wide, h * .74 / FRAME.h);
        const s = near ? close : Math.min(cover, close), y = near ? h * (w > h ? .455 : .44) - FRAME.y * s : (h - HOUSE[1] * s) / 2;
        dialog.style.setProperty('--at', `translate(${(w / 2 - FRAME.x * s).toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`);
        return close * wide;
    }

    /** `make` returns a promise of a cutting order. */
    async function run(make, { label = 'Screening', done } = {}) {
        if (room) close();
        const dialog = await build(label), canvas = dialog.querySelector('canvas'), says = dialog.querySelector('.palace-says');
        const mine = room = { dialog, near: false, done };
        if (window.LotStage) window.LotStage.paused = true;
        place();
        dialog.showModal();
        dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
        dialog.addEventListener('keydown', e => e.stopPropagation());
        dialog.querySelector('[data-stop]').onclick = close;
        addEventListener('resize', place);
        // The still for the studio emblem needs a lot that is awake, so the order is made first.
        const order = await make().catch(() => null);
        if (room !== mine) return;
        const reel = mine.reel = order && window.Reel.create(canvas);
        if (!reel || !await reel.load(order) || room !== mine) return room === mine ? close() : undefined;
        const lines = order.says || [];
        let next = 0;
        reel.size(place());
        reel.onframe = (t, light) => {
            dialog.style.setProperty('--light', light.toFixed(3));
            if (next < lines.length && lines[next].at <= t) says.textContent = lines[next++].text;
        };
        const sound = (name, volume) => window.AudioSystem?.playSFX?.(name, volume);
        reel.oncue = cue => {
            if (cue.name === 'leader') sound('splice');
            mine.score?.cue?.(cue);
        };
        reel.onend = () => {
            mine.hum?.stop(.9);
            // The last chord is still in the room.
            mine.wait = setTimeout(() => mine.score?.stop(1), 2400);
            mine.near = false;
            place();
            dialog.classList.remove('dark');
            dialog.style.setProperty('--light', 0);
            dialog.querySelector('[data-again]').hidden = false;
            dialog.querySelector('[data-stop]').textContent = 'Back to the studio';
            dialog.querySelector('[data-stop]').focus();
        };
        const roll = () => {
            next = 0;
            mine.near = true;
            place();
            dialog.classList.add('dark', 'seated');
            dialog.querySelector('[data-again]').hidden = true;
            dialog.querySelector('[data-stop]').textContent = 'Stop the projector';
            clearTimeout(mine.wait);
            mine.wait = setTimeout(async () => {
                mine.hum = sound('projector', .55);
                mine.score = order.bed && await window.AudioSystem?.score?.(order);
                if (room === mine) reel.play();
                else mine.score?.stop?.();
            }, 1300);
        };
        dialog.querySelector('[data-again]').onclick = roll;
        roll();
    }

    function close() {
        if (!room) return;
        const { dialog, reel, wait, score, hum, done } = room;
        room = null;
        clearTimeout(wait);
        removeEventListener('resize', place);
        score?.stop?.();
        hum?.stop();
        reel?.destroy();
        dialog.close?.();
        dialog.remove();
        if (window.LotStage) window.LotStage.paused = false;
        done?.();
    }
    return { run, close, get open() { return !!room; }, get reel() { return room?.reel; } };
})();
