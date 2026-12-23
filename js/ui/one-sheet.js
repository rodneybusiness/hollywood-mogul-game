/* One-sheets, 27 by 41 inches. The painting belongs to the script, the lettering
   to the genre, and the billing to whoever is under contract that week. */
window.OneSheet = (() => {
    'use strict';
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const hash = s => window.GameRNG.hashStr(String(s));
    const slug = title => String(title || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // face, width of an average letter in ems, and how the sign writer leans on it
    const LETTERS = {
        musical: { face: 'Limelight', em: .66, caps: true, tilt: 0, edge: 'arc' },
        comedy: { face: 'Leckerli One', em: .5, tilt: -4, edge: 'arc' },
        romance: { face: 'Yellowtail', em: .43, tilt: -5, edge: 'straight' },
        western: { face: 'Rye', em: .72, caps: true, tilt: 0, edge: 'torn' },
        adventure: { face: 'Trade Winds', em: .62, tilt: -3, edge: 'slash' },
        war: { face: 'Stardos Stencil', weight: 700, em: .66, caps: true, tilt: -2, edge: 'slash' },
        horror: { face: 'New Rocker', em: .5, tilt: 0, edge: 'jagged' },
        mystery: { face: 'Federant', em: .56, caps: true, tilt: 0, edge: 'jagged' },
        thriller: { face: 'League Gothic', em: .37, caps: true, tilt: -4, lean: -9, edge: 'slash' },
        gangster: { face: 'League Gothic', em: .37, caps: true, tilt: -4, lean: -9, edge: 'slash' },
        crime: { face: 'League Gothic', em: .37, caps: true, tilt: -3, lean: -9, edge: 'slash' },
        noir: { face: 'League Gothic', em: .37, caps: true, tilt: 0, lean: -9, edge: 'slash' },
        drama: { face: 'Abril Fatface', em: .55, tilt: 0, edge: 'straight' },
        biography: { face: 'Libre Caslon Text', em: .7, caps: true, tilt: 0, edge: 'straight' }
    };
    // Pictures without a painting of their own borrow one from the genre.
    const STOCK = {
        noir: ['city-of-shadows', 'shadow-of-suspicion', 'desperate-shadows', 'city-without-mercy'],
        gangster: ['little-caesar-s-empire', 'public-menace-no-1', 'scarface-nation', 'gangster-s-den'],
        crime: ['city-of-shadows', 'gangster-s-den', 'the-big-heist'],
        mystery: ['mystery-at-midnight', 'the-phantom-killer', 'the-slender-gentleman'],
        thriller: ['shadow-of-suspicion', 'the-long-slumber', 'city-without-mercy'],
        romance: ['a-shipboard-affair', 'london-bridge-at-midnight', 'brief-encounter-in-paris'],
        western: ['stagecoach-to-destiny', 'range-riders', 'six-gun-justice', 'western-justice'],
        comedy: ['screwball-society', 'the-dreadful-truth', 'the-divorcee-of-fifth-avenue'],
        musical: ['42nd-street-dreams', 'broadway-rhapsody-of-1940', 'top-hat-dreams', 'swing-fever'],
        horror: ['dracula-s-legacy', 'the-asylum-walls', 'storm-on-the-moors', 'the-vampire-s-curse'],
        war: ['bomber-command', 'midway-of-nightmares', 'coral-island', 'wings-over-the-pacific'],
        adventure: ['adventure-in-the-amazon', 'safari-danger', 'the-mark-of-the-fox'],
        biography: ['the-story-of-the-footslogger', 'the-conscience-of-monsieur-renard'],
        drama: ['scattered-harvest', 'suburban-dreams', 'of-dust-and-dreams', 'a-wife-s-suspicion']
    };
    const MINOR = /^(a|an|and|at|by|for|from|in|is|la|le|of|on|or|the|to|with|no\.?)$/i;

    const genreOf = f => String(f.genre || 'drama').toLowerCase();
    const letters = f => LETTERS[genreOf(f)] || LETTERS.drama;

    /** A sequel is sold with the first picture's painting. */
    function painting(f) {
        const inks = window.SHEET_INKS || {};
        const own = [f.sourceTitle, f.scriptTitle, f.title].map(slug).find(s => inks[s]);
        if (own) return own;
        const series = f.franchiseId && window.HollywoodMogul?.getGameState?.()?.franchises?.find(x => x.id === f.franchiseId);
        if (series && inks[slug(series.name)]) return slug(series.name);
        const pool = (STOCK[genreOf(f)] || STOCK.drama).filter(s => inks[s]);
        return pool[hash(f.title) % pool.length] || Object.keys(inks)[0] || '';
    }
    const source = f => window.ArtBank.path('posters/' + painting(f) + '.webp');

    /** The bare painting, for small frames. */
    const art = (f, extra = '') => `<span class="o-art ${extra}" aria-hidden="true"><img src="${esc(source(f))}" alt="" loading="lazy" decoding="async"></span>`;

    // ---- Lettering -------------------------------------------------------
    let pen;
    const sizes = new Map();
    function measure(style, text) {
        const key = style.face + '|' + text;
        if (sizes.has(key)) return sizes.get(key);
        if (pen === undefined) pen = window.WebGL2RenderingContext ? document.createElement('canvas').getContext('2d') : null;
        let m = { w: text.length * style.em, up: style.caps ? .74 : .78, down: style.caps ? .02 : .2 };
        if (pen) {
            const font = `${style.weight || 400} 100px "${style.face}"`;
            pen.font = font;
            const t = pen.measureText(text);
            m = { w: t.width / 100, up: t.actualBoundingBoxAscent / 100, down: Math.max(0, t.actualBoundingBoxDescent / 100) };
            if (document.fonts && !document.fonts.check(font)) return m;
        }
        sizes.set(key, m);
        return m;
    }

    /** Break a title the way a sign writer would: fill the board, keep the little words little. */
    function setTitle(title, style, W, H, most = 4) {
        const words = (style.caps ? String(title).toUpperCase() : String(title)).split(/\s+/).filter(Boolean);
        const n = words.length;
        let best = null;
        for (let cuts = 0; cuts < 1 << Math.min(n - 1, 9); cuts++) {
            const lines = [[words[0]]];
            for (let i = 1; i < n; i++) cuts & (1 << (i - 1)) ? lines.push([words[i]]) : lines[lines.length - 1].push(words[i]);
            if (lines.length > most) continue;
            const rows = lines.map(ws => {
                const text = ws.join(' '), m = measure(style, text);
                return { text, m, minor: ws.every(w => MINOR.test(w)), size: W / m.w };
            });
            const major = rows.filter(r => !r.minor);
            if (!major.length) continue;
            const small = Math.min(...major.map(r => r.size));
            for (const r of rows) r.size = Math.min(r.size, r.minor ? small * .46 : small * 1.9);
            const gap = small * .13;
            const tall = rows.reduce((h, r) => h + r.size * (r.m.up + r.m.down), 0) + gap * (rows.length - 1);
            const k = Math.min(1, H / tall);
            const filled = major.reduce((s, r) => s + r.size * r.m.w, 0) / major.length / W * k;
            const score = small * k * (.55 + .45 * filled);
            if (!best || score > best.score) best = { score, rows, k, gap: gap * k, tall: tall * k };
        }
        // Wood type came tall as well as wide. Stretch a short title to the board.
        const tall = Math.min(1.7, Math.max(1, H / best.tall));
        let y = (H - best.tall * tall) / 2;
        return best.rows.map(r => {
            const size = r.size * best.k;
            y += size * r.m.up * tall;
            const row = { text: r.text, size, width: size * r.m.w, y, tall, minor: r.minor };
            y += (size * r.m.down + best.gap) * tall;
            return row;
        });
    }

    const channel = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    const luma = hex => [1, 3, 5].reduce((s, at, i) => s + [.2126, .7152, .0722][i] * channel(parseInt(hex.slice(at, at + 2), 16)), 0);
    function contrast(a, b) {
        const x = luma(a), y = luma(b);
        return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
    }

    /** Paper, lettering and shadow for one sheet. */
    function scheme(f) {
        const [ground, loud, light] = (window.SHEET_INKS || {})[painting(f)] || ['#1d1a18', '#b23a26', '#f1e4c4'];
        const bright = hash(slug(f.title) + '/band') % 5 < 2 && contrast(loud, light) > 2.6;
        const band = bright ? loud : ground;
        const title = !bright && contrast(loud, ground) > 4.2 && hash(f.title) % 3 ? loud : light;
        return { band, title, shade: bright ? ground : '#0b0908', ink: light, accent: bright ? ground : contrast(loud, ground) > 4 ? loud : light, ground, loud, light };
    }

    function edge(kind, top, seed) {
        const y = top, wobble = i => ((hash(seed + i) % 100) / 100 - .5);
        if (kind === 'slash') return `M5 ${y + 13}L265 ${y - 13}`;
        if (kind === 'arc') return `M5 ${y + 9}Q135 ${y - 19} 265 ${y + 9}`;
        if (kind === 'straight') return `M5 ${y}L265 ${y}`;
        let d = `M5 ${y + 4}`;
        const steps = kind === 'jagged' ? 15 : 34;
        for (let i = 1; i <= steps; i++) d += `L${(5 + 260 * i / steps).toFixed(1)} ${(y + wobble(i) * (kind === 'jagged' ? 24 : 7) * (i % 2 ? 1 : .6)).toFixed(1)}`;
        return d;
    }

    /**
     * The printed sheet as SVG. `f` is a script or a picture.
     * options: star, director, studio, snipe, bare (no billing)
     */
    function sheet(f, options = {}) {
        const style = letters(f), seed = slug(f.title), c = scheme(f);
        const star = options.star ?? f.leadActors?.[0]?.name ?? '';
        const director = options.director ?? f.director?.name ?? '';
        const studio = options.studio ?? window.HollywoodMogul?.getGameState?.()?.studioName ?? '';
        const under = hash(seed + '/plan') % 3 !== 0;      // title under the painting, or over it
        const picture = `<image href="${esc(source(f))}" x="5" y="${under ? 5 : 146}" width="260" height="260" preserveAspectRatio="xMidYMid slice"/>`;
        const line = edge(style.edge, under ? 243 : 157, seed);
        const board = under ? `${line}V406H5Z` : `${line}V5H5Z`;
        const zone = under ? { y: star ? 271 : 257, h: star ? 76 : 88 } : { y: star ? 33 : 15, h: star ? 100 : 120 };
        const rows = setTitle(f.title, style, 236, zone.h);
        const cx = 135, cy = zone.y + zone.h / 2;
        const set = (dx, dy, fill, extra = '') => rows.map(r =>
            `<text transform="translate(${cx + dx} ${(zone.y + r.y + dy).toFixed(1)}) scale(1 ${r.tall.toFixed(3)})" font-size="${r.size.toFixed(2)}" textLength="${r.width.toFixed(1)}" lengthAdjust="spacingAndGlyphs" fill="${fill}"${extra}>${esc(r.text)}</text>`).join('');
        const rules = rows.filter(r => r.minor && r.width < 120 && style.caps).map(r => {
            const y = (zone.y + r.y - r.size * r.tall * .36).toFixed(1), a = r.width / 2 + 7, reach = Math.min(110, a + 46);
            return `<path d="M${cx - reach} ${y}H${cx - a}M${cx + a} ${y}H${cx + reach}" stroke="${c.title}" stroke-width="1.4"/>`;
        }).join('');
        const lean = style.lean ? ` skewX(${style.lean})` : '';
        const depth = Math.max(1.1, Math.min(2.6, Math.max(...rows.map(r => r.size)) * .045));
        const title = `<g transform="translate(${cx} ${cy}) rotate(${style.tilt})${lean} translate(${-cx} ${-cy})" text-anchor="middle" font-family="'${style.face}'" font-weight="${style.weight || 400}">
            ${set(depth, depth, c.shade)}${set(depth / 2, depth / 2, c.shade)}${set(0, 0, c.title, ` stroke="${c.shade}" stroke-width="${(depth * .7).toFixed(1)}" paint-order="stroke" stroke-linejoin="round"`)}${rules}</g>`;
        const head = under ? 265 : 27;
        const over = star ? `<text x="${cx}" y="${head}" text-anchor="middle" font-family="'League Gothic'" font-size="${star.length > 17 ? 15 : 18}" letter-spacing="1.6" fill="${c.ink}" stroke="${c.band}" stroke-width="2.4" paint-order="stroke">${esc(star.toUpperCase())}<tspan font-size="9" dx="3" letter-spacing=".6">in</tspan></text>` : '';
        const foot = [director && 'DIRECTED BY ' + director.toUpperCase(), studio && 'A ' + studio.toUpperCase().replace(/ PICTURES?$/, '') + ' PICTURE'].filter(Boolean);
        const credits = options.bare ? '' : `<g text-anchor="middle" font-family="'League Gothic'" fill="${under ? c.ink : '#f6ead0'}" letter-spacing=".9">
            ${under ? '' : '<path d="M5 352H265V406H5Z" fill="url(#sheet-foot)"/>'}
            ${f.isColor ? `<text x="${cx}" y="${foot.length > 1 ? 369 : 382}" font-size="12.5" letter-spacing="1.7" fill="${under ? c.title : '#f2c14a'}">IN GLORIOUS TECHNICOLOR</text>` : ''}
            ${foot.map((t, i) => `<text x="${cx}" y="${398 - (foot.length - 1 - i) * 14}" font-size="${i === foot.length - 1 ? 11.5 : 12.5}"${t.length > 46 ? ' textLength="236" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(t)}</text>`).join('')}</g>`;
        const paste = options.snipe ? `<g transform="translate(${under ? 203 : 66} ${under ? 40 : 322}) rotate(${under ? 9 : -8})"><rect x="-62" y="-14" width="124" height="28" fill="#f7e9bf"/><rect x="-59" y="-11" width="118" height="22" fill="none" stroke="#b3261a" stroke-width="1.2"/><text text-anchor="middle" y="5.6" font-family="'League Gothic'" font-size="16" letter-spacing=".8" fill="#b3261a" textLength="${Math.min(108, options.snipe.length * 6.8)}" lengthAdjust="spacingAndGlyphs">${esc(options.snipe)}</text></g>` : '';
        return `<svg class="one-sheet" viewBox="0 0 270 411" role="img" aria-label="${esc('One-sheet for ' + f.title)}">
            <defs><linearGradient id="sheet-foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0908" stop-opacity="0"/><stop offset=".5" stop-color="#0b0908" stop-opacity=".82"/></linearGradient></defs>
            <rect width="270" height="411" fill="#efe5cb"/>${picture}<path d="${board}" fill="${c.band}"/><path d="${line}" fill="none" stroke="${c.accent === c.band ? c.ink : c.accent}" stroke-width="2.2"/>${credits}${over}${title}${paste}
            <path class="one-sheet-fold" d="M135 0V411M0 103H270M0 205.5H270M0 308H270"/></svg>`;
    }

    /** What the exchange pastes across the corner. */
    function snipe(f) {
        if (f.oscarWins) return f.oscarWins === 1 ? 'ACADEMY AWARD' : f.oscarWins + ' ACADEMY AWARDS';
        const run = f.inTheaters && f.distribution ? window.BoxOfficeSystem?.getSettlement(f) : null;
        if (run?.week >= 3) return 'HELD OVER · WEEK ' + run.week;
        return '';
    }

    /** Load the lettering before the first sheet is set. */
    function ready() {
        if (!document.fonts?.load) return Promise.resolve();
        const faces = new Set(Object.values(LETTERS).map(l => `${l.weight || 400} 40px "${l.face}"`));
        return Promise.all([...faces].map(font => document.fonts.load(font, 'Aa'))).then(() => sizes.clear(), () => {});
    }

    return { sheet, art, painting, source, scheme, setTitle, letters, snipe, slug, ready };
})();
