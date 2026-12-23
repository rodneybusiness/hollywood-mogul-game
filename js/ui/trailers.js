/**
 * The trailer department. Every picture gets one, cut from its genre's footage
 * and sold with its own title, star and preview card. The same picture always
 * gets the same trailer. script() decides what is said and when; order() paints
 * the titles and hands the projector something it can run.
 */
window.Trailers = (() => {
    'use strict';
    const hash = s => window.GameRNG.hashStr(String(s));
    const pick = (list, seed) => list[hash(seed) % list.length];
    const shuffled = (list, seed) => list.map((x, i) => [hash(seed + '/' + i), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const genreOf = f => String(f.genre || 'drama').toLowerCase();
    const studioName = () => window.HollywoodMogul?.getGameState?.()?.studioName || 'The Studio';
    const brand = name => String(name).replace(/\s+pictures?$/i, '');
    // Every bed the band recorded is laid out alike, 84 to the minute, and the cutting follows it.
    const BEAT = 60 / 84, LAID = { emblem: 0, line: 4, answer: 8, star: 12, card: 16, title: 28, end: 34 };
    const BEDS = { romance: 'heart', drama: 'heart', biography: 'heart', comedy: 'laughs', musical: 'laughs', western: 'saddle', adventure: 'saddle', noir: 'shadow', gangster: 'shadow', crime: 'shadow', mystery: 'shadow', horror: 'cellar', thriller: 'cellar', war: 'colors' };
    const ordinal = n => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');

    /** What the last card says depends on where the picture is in its run. */
    function billing(f) {
        const r = f.distribution && window.BoxOfficeSystem?.getSettlement(f);
        if (!r) return ['Coming soon', 'to this theatre'];
        if (r.strategy === 'states_rights') return ['At better theatres', 'and some others'];
        if (f.inTheaters) return r.week >= 3 ? ['Held over', ordinal(r.week) + ' big week'] : ['Now showing', 'at this theatre'];
        return r.net >= 0 ? ['Brought back', 'by popular request'] : ['Good seats', 'still available'];
    }

    function script(film) {
        const genre = genreOf(film), F = window.FOOTAGE, title = film.title, seed = String(film.sourceTitle || title) + '/' + (film.sequelNumber || 1);
        const lines = film.isSequel ? F.SEQUEL : pick(F.LINES[genre] || F.LINES.drama, seed + '/copy');
        const cut = shuffled(F.vault(genre), seed + '/cut');
        const first = cut.find(s => s.opens) || cut[0], [second, third, ...rest] = cut.filter(s => s !== first);
        const [early, late] = F.SPLICES[genre] || F.SPLICES.drama;
        const star = film.leadActors?.[0], note = star && (window.TalentRoster?.getActorById?.(star.talentId)?.style || star.style || houseNote(star.talentId));
        const said = film.screening?.response;
        const beats = [
            { kind: 'leader', beats: 1 },
            { kind: 'emblem', text: studioName(), beats: 4 },
            { kind: 'line', shot: first, text: lines[0], beats: 4, enter: [early, .55] },
            { kind: 'line', shot: second, text: lines[1], beats: 4, on: LAID.answer, enter: [late, .5] }
        ];
        if (star?.name) beats.push({ kind: 'star', who: star, text: star.name, note: note || '', beats: 4, enter: ['iris', .55] });
        if (said) beats.push({ kind: 'card', shot: third, text: said, beats: said.length < 45 ? 4 : said.length < 100 ? 6 : 8, enter: ['dissolve', .5] });
        const montage = (rest.length > 2 ? rest : [...rest, third, second]).slice(0, 4);
        montage.forEach((shot, i) => beats.push({ kind: 'flash', shot, text: shot.see, beats: 1, on: LAID.title - montage.length + i, enter: i ? undefined : ['whip', .24] }));
        beats.push({ kind: 'title', shot: said ? first : third, text: title, star: star?.name || '', director: film.director?.name || '', beats: 6, enter: ['flash', .3] });
        beats.push({ kind: 'end', text: billing(film)[0], note: billing(film)[1], beats: 4, enter: ['curtain', .7] });
        let at = 0;
        for (const b of beats) { b.at = at; at += b.secs = b.beats * BEAT; b.on ??= LAID[b.kind]; }
        return { title, genre, bed: 'trailer_' + (BEDS[genre] || 'heart'), color: !!film.isColor, beats, length: at };
    }
    const houseNote = id => window.TalentManagement?.companyTalent('actor', window.HollywoodMogul.getGameState()).find(p => p.id === id)?.style;

    // ---- Paint -----------------------------------------------------------
    const W = 1040, H = 759;
    function board(w = W, h = H) {
        const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
        return [c, c.getContext('2d')];
    }
    const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
    const SILVER = { top: '#ffffff', bottom: '#cfcfcf', side: '#4c4c4c', line: '#080808' };

    /** Cast a line in type with sides to it, the way the title shop did. */
    function cast(g, text, style, [x, y, w, h], ink, most = 3) {
        const rows = window.OneSheet.setTitle(text, style, w, h, most);
        const depth = Math.max(3, Math.min(10, Math.max(...rows.map(r => r.size)) * .065));
        g.save();
        g.translate(x + w / 2, y + h / 2);
        g.rotate((style.tilt || 0) * Math.PI / 260);
        g.transform(1, 0, Math.tan((style.lean || 0) * Math.PI / 180), 1, 0, 0);
        g.translate(0, -h / 2);
        g.textAlign = 'center';
        g.lineJoin = 'round';
        const each = act => {
            for (const r of rows) {
                g.save();
                g.translate(0, r.y);
                g.scale(1, r.tall);
                g.font = `${style.weight || 400} ${r.size}px "${style.face}"`;
                act(r);
                g.restore();
            }
        };
        g.fillStyle = ink.side;
        g.shadowColor = 'rgba(0,0,0,.85)';
        g.shadowBlur = 22;
        each(r => g.fillText(r.text, depth, depth / r.tall));
        g.shadowBlur = 0;
        for (let d = depth; d > 0; d--) each(r => g.fillText(r.text, d, d / r.tall));
        g.strokeStyle = ink.line;
        g.lineWidth = depth * .55;
        each(r => g.strokeText(r.text, 0, 0));
        each(r => {
            const face = g.createLinearGradient(0, -r.size * .78, 0, r.size * .1);
            face.addColorStop(0, ink.top);
            face.addColorStop(.55, ink.top);
            face.addColorStop(1, ink.bottom);
            g.fillStyle = face;
            g.fillText(r.text, 0, 0);
        });
        g.restore();
    }
    /** One plain line, centred. Shrinks to fit. */
    function line(g, text, face, size, x, y, fill, room = W * .9, shadow = 14) {
        g.save();
        g.textAlign = 'center';
        g.font = `${size}px "${face}"`;
        const wide = g.measureText(text).width;
        if (wide > room) g.font = `${size * room / wide}px "${face}"`;
        g.shadowColor = 'rgba(0,0,0,.9)';
        g.shadowBlur = shadow;
        g.shadowOffsetX = g.shadowOffsetY = 3;
        g.fillStyle = fill;
        g.fillText(text, x, y);
        g.restore();
    }
    function wrap(g, text, room) {
        const rows = [''];
        for (const word of text.split(' ')) {
            const next = (rows[rows.length - 1] + ' ' + word).trim();
            if (g.measureText(next).width > room && rows[rows.length - 1]) rows.push(word);
            else rows[rows.length - 1] = next;
        }
        return rows;
    }
    /** The same, with the last line pulled out to match the others. */
    function even(g, text, room) {
        let rows = wrap(g, text, room);
        for (let r = room * .95; r > room * .5; r *= .95) {
            const next = wrap(g, text, r);
            if (next.length > rows.length || next.some(row => g.measureText(row).width > room)) break;
            rows = next;
        }
        return rows;
    }

    function leader(text, sub) {
        const [c, g] = board();
        g.fillStyle = '#16130f';
        g.fillRect(0, 0, W, H);
        g.strokeStyle = '#b9b2a2';
        g.lineWidth = 3;
        g.strokeRect(W * .09, H * .09, W * .82, H * .82);
        g.beginPath();
        g.moveTo(W / 2, H * .03); g.lineTo(W / 2, H * .97);
        g.moveTo(W * .03, H / 2); g.lineTo(W * .97, H / 2);
        g.stroke();
        line(g, text, 'League Gothic', sub ? 190 : 420, W / 2, sub ? H * .47 : H * .7, '#eee7d6', W * .7, 0);
        if (sub) line(g, sub, 'League Gothic', 190, W / 2, H * .76, '#eee7d6', W * .7, 0);
        return c;
    }
    function sunburst(hot = '#76726a', warm = '#35332f') {
        const [c, g] = board();
        const glow = g.createRadialGradient(W / 2, H * .62, 20, W / 2, H * .62, W * .72);
        glow.addColorStop(0, hot);
        glow.addColorStop(.42, warm);
        glow.addColorStop(1, '#0b0a09');
        g.fillStyle = glow;
        g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(8,8,8,.42)';
        for (let i = 0; i < 26; i++) {
            const a = i / 26 * Math.PI * 2;
            g.beginPath();
            g.moveTo(W / 2, H * .62);
            g.arc(W / 2, H * .62, W, a, a + Math.PI / 26);
            g.fill();
        }
        return c;
    }
    async function portrait(who, c, left) {
        const id = window.Faces.idOf(who);
        await window.ArtBank.need(window.Faces.pack(id));
        const [face, deep] = await Promise.all([window.ArtBank.image(id), window.ArtBank.image(id + '~')]);
        const lay = (image, ground, tint) => {
            const [sheet, g] = board();
            const back = g.createRadialGradient(W * (left ? .72 : .28), H * .4, 30, W * (left ? .72 : .28), H * .4, W * .6);
            back.addColorStop(0, ground[0]);
            back.addColorStop(1, ground[1]);
            g.fillStyle = back;
            g.fillRect(0, 0, W, H);
            if (!image) return sheet;
            const [p, q] = board();
            const tall = H * 1.06, wide = tall * image.width / image.height, x = left ? -W * .02 : W * 1.02 - wide;
            q.drawImage(image, x, -H * .03, wide, tall);
            // Colour pictures get a tinted portrait, as the lobby cards did.
            if (tint) {
                q.globalCompositeOperation = 'color';
                q.globalAlpha = .62;
                q.fillStyle = '#b8794f';
                q.fillRect(0, 0, W, H);
                q.globalAlpha = 1;
            }
            q.globalCompositeOperation = 'destination-out';
            const edge = q.createLinearGradient(left ? x + wide * .62 : x + wide * .38, 0, left ? x + wide : x, 0);
            edge.addColorStop(0, 'rgba(0,0,0,0)');
            edge.addColorStop(1, 'rgba(0,0,0,1)');
            q.fillStyle = edge;
            q.fillRect(0, 0, W, H);
            g.drawImage(p, 0, 0);
            return sheet;
        };
        return { plate: lay(face, c ? [c.ground, '#0c0808'] : ['#4d4a45', '#0c0b0a'], !!c), depth: deep && lay(deep, ['#303030', '#303030']) };
    }
    function previewCard(text, liked) {
        const [c, g] = board(820, 400);
        g.fillStyle = '#efe6cd';
        g.shadowColor = 'rgba(0,0,0,.75)';
        g.shadowBlur = 26;
        g.shadowOffsetY = 9;
        g.fillRect(30, 24, 760, 340);
        g.shadowColor = 'transparent';
        g.fillStyle = '#6d6552';
        g.font = '27px "League Gothic"';
        g.fillText('PREVIEW  CARD', 66, 70);
        g.textAlign = 'right';
        g.fillText('POMONA', 754, 70);
        g.fillRect(66, 82, 688, 2);
        g.textAlign = 'left';
        g.fillStyle = '#1c1a17';
        let size = 43, rows;
        do { g.font = `${size}px "Special Elite"`; rows = wrap(g, '“' + text + '”', 688); size -= 2; } while (rows.length * size * 1.22 > 196);
        const pitch = size * 1.24;
        rows.forEach((row, i) => g.fillText(row, 66, 130 + (196 - rows.length * pitch) / 2 + i * pitch + size * .3));
        g.font = '25px "League Gothic"';
        g.fillStyle = '#6d6552';
        ['EXCELLENT', 'GOOD', 'FAIR', 'POOR'].forEach((word, i) => {
            const x = 66 + i * 172;
            g.strokeStyle = '#6d6552';
            g.lineWidth = 2;
            g.strokeRect(x, 322, 19, 19);
            g.fillText(word, x + 29, 341);
            if (i === liked) {
                g.strokeStyle = '#1c1a17';
                g.lineWidth = 4;
                g.beginPath(); g.moveTo(x - 3, 328); g.lineTo(x + 8, 341); g.lineTo(x + 29, 309); g.stroke();
            }
        });
        return c;
    }

    /** Paint the titles and fix the timings. Needs the footage packs in the vault. */
    async function order(film) {
        const plan = script(film), color = plan.color, calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const style = window.OneSheet.letters(film), c = window.OneSheet.scheme(film);
        const ink = color ? { top: c.light, bottom: blend(c.light, c.loud, .5), side: c.loud, line: '#0a0605' } : SILVER;
        const pale = color ? c.light : '#ffffff', script_ = 'Yellowtail';
        const packs = new Set(plan.beats.filter(b => b.shot).map(b => window.FOOTAGE.pack(b.shot.key)));
        await Promise.all([window.OneSheet.ready(), document.fonts?.load?.('40px "Special Elite"'), ...[...packs].map(window.ArtBank.need)]);
        const shots = [], supers = [], cues = plan.beats.map(b => ({ at: b.at, on: b.on, name: b.kind }));
        const shoot = (b, more) => shots.push({ at: b.at, enter: b.enter, seed: 1 + hash(plan.title + b.at) % 50, ...more });
        const still = b => ({ still: b.shot.key, move: b.shot.move, fx: calm ? { ...b.shot.fx, bolt: 0, flicker: 0 } : b.shot.fx });
        const over = (b, art, more) => supers.push({ at: b.at + .2, to: b.at + b.secs, art, ...more });

        for (const [i, b] of plan.beats.entries()) {
            if (b.kind === 'leader') {
                [['PICTURE', 'START'], ['5'], ['3']].forEach((t, n) => shots.push({ at: b.at + n * .22, plate: leader(...t), move: { zoom: 1 } }));
            } else if (b.kind === 'emblem') {
                // The player's own front gate, at night, with its name in lights.
                const gate = window.LotStage?.photograph?.('emblem', W, H, 20.4);
                const [tail, k] = board(W, 230);
                if (gate) {
                    const [deep, d] = board(260, 190), air = d.createLinearGradient(0, 78, 0, 108);
                    air.addColorStop(0, '#000');
                    air.addColorStop(1, '#fff');
                    d.fillStyle = air;
                    d.fillRect(0, 0, 260, 190);
                    shoot(b, { plate: gate, depth: deep, move: { zoom: [1.03, 1.1], dolly: [0, .11], aimY: .44 }, fx: { beam: .55, spark: .4 }, dim: [0, 1.05], enter: calm ? undefined : ['flash', .12] });
                    line(k, 'presents', script_, 168, W / 2, 158, pale);
                } else {
                    shoot(b, { plate: sunburst('#e8e2d2', '#68645c'), move: { zoom: [1.02, 1.2], roll: [0, .05] }, dim: [0, 1] });
                    const [name, g] = board(W, 270);
                    cast(g, b.text, window.OneSheet.letters({ genre: 'musical' }), [90, 25, 860, 210], ink, 2);
                    over(b, name, { at: b.at + .35, enter: 'rise', in: .8, spot: [.5, .58], shine: 1.1 });
                    line(k, 'presents', script_, 112, W / 2, 140, pale);
                }
                over(b, tail, { at: b.at + 1.2, enter: 'write', in: .7, spot: [.5, gate ? .75 : .32] });
            } else if (b.kind === 'line') {
                shoot(b, { ...still(b), dim: .9 });
                const [art, g] = board(W, 330);
                cast(g, b.text, style, [105, 25, 830, 270], ink, 2);
                over(b, art, { enter: i % 2 ? 'write' : 'fly', in: i % 2 ? .7 : .45, leave: i % 2 ? undefined : 'fly', spot: [.5, i % 2 ? .24 : .27], turn: style.tilt ? 0 : .025 * (hash(b.text) % 2 ? 1 : -1) });
            } else if (b.kind === 'star') {
                const left = hash(b.text) % 2 === 0, x = left ? .7 : .3;
                shoot(b, { ...await portrait(b.who, color && c, left), move: { zoom: [1.05, 1.13], dolly: [0, .1], x: left ? [-.02, .02] : [.02, -.02] }, fx: { dust: .8 } });
                const [name, g] = board(560, 330), [note, k] = board(560, 210), [first, ...last] = b.text.split(' ');
                cast(g, last.length ? b.text : first, { face: 'Limelight', em: .66, caps: true }, [30, 20, 500, 280], ink, 3);
                k.font = `54px "${script_}"`;
                even(k, b.note, 500).forEach((row, n) => line(k, row, script_, 54, 280, 62 + n * 60, pale, 520));
                over(b, name, { enter: 'burst', in: .5, spot: [x, .62], size: .54, shine: .8 });
                if (b.note) over(b, note, { at: b.at + .95, enter: 'write', in: .8, spot: [x, .27], size: .54 });
            } else if (b.kind === 'card') {
                shoot(b, { ...still(b), dim: .5 });
                const q = film.finalQuality || 0;
                over(b, previewCard(b.text, q >= 82 ? 0 : q >= 62 ? 1 : 2), { at: b.at + .25, enter: 'slam', in: .28, size: .8, turn: -.05, spot: [.5, .5] });
            } else if (b.kind === 'flash') {
                shoot(b, { ...still(b), move: { ...window.FOOTAGE.MOVES.crash, zoom: [1.12, 1.34] } });
                const [art, g] = board(W, 260);
                cast(g, b.text, { ...style, caps: true }, [60, 20, 920, 210], ink, 2);
                over(b, art, { at: b.at + .04, enter: 'slam', in: .14, leave: 'cut', spot: [.5, .2 + .55 * (hash(b.text) % 2)], turn: -.05 });
            } else if (b.kind === 'title') {
                shoot(b, { ...still(b), move: { ...b.shot.move, zoom: [1.34, 1.2] }, dim: .42, enter: calm ? ['dissolve', .4] : b.enter });
                const [top, t] = board(W, 120), [art, g] = board(W, 470), [foot, k] = board(W, 170);
                if (b.star) line(t, b.star + '  in', script_, 76, W / 2, 84, pale);
                cast(g, b.text, style, [80, 30, 880, 400], ink, 4);
                if (b.director) line(k, 'DIRECTED BY ' + b.director.toUpperCase(), 'League Gothic', 54, W / 2, 58, pale);
                if (color) line(k, 'IN GLORIOUS TECHNICOLOR', 'Limelight', 56, W / 2, 130, pale);
                over(b, art, { enter: 'fly', in: .5, spot: [.5, .52], shine: .9 });
                if (b.star) over(b, top, { at: b.at + .75, spot: [.5, .87] });
                over(b, foot, { at: b.at + 1.3, spot: [.5, .13] });
            } else {
                shoot(b, { plate: color ? sunburst(blend(c.loud, '#ffffff', .15), blend(c.ground, c.loud, .25)) : sunburst(), move: { zoom: 1.25, roll: [0, .06], aimY: .46 } });
                const [art, g] = board(W, 300), [note, k] = board(W, 170), [mark, m] = board(W, 90);
                cast(g, b.text, window.OneSheet.letters({ genre: 'musical' }), [120, 20, 800, 240], ink, 2);
                line(k, b.note, script_, 100, W / 2, 104, pale);
                line(m, 'A  ' + brand(studioName()).toUpperCase() + '  PICTURE', 'League Gothic', 46, W / 2, 58, pale);
                over(b, art, { enter: 'burst', in: .5, spot: [.5, .6], shine: .9 });
                over(b, note, { at: b.at + .75, enter: 'write', in: .6, spot: [.5, .35] });
                over(b, mark, { at: b.at + 1.1, spot: [.5, .12] });
            }
        }
        return { shots, supers, cues, color, length: plan.length, cueMarks: true, bed: plan.bed, beat: BEAT, says: plan.beats.filter(b => b.text).map(b => ({ at: b.at, text: b.text + (b.note ? '. ' + b.note : '') })) };
    }

    const can = () => !!window.Reel?.can();
    /** Put it on at the Palace. */
    function run(film, options = {}) {
        if (!film || !can()) return false;
        window.Palace.run(() => order(film), { label: 'Trailer for ' + film.title, ...options });
        return true;
    }
    return { script, order, run, can, paint: { board, line, even, sunburst } };
})();
