/**
 * What is on the desk in the front office: a production board with the whole
 * town on one calendar, and the top half of this week's trade paper. It reads
 * the books and decides nothing.
 */
window.FrontOffice = (() => {
    'use strict';
    const WEEK = 7 * 86400000;
    // A phone shows less of the past, so that a week stays wide enough to read.
    const phone = window.matchMedia?.('(max-width: 740px)');
    let past = 7, ahead = 19;
    phone?.addEventListener?.('change', () => window.DashboardUI?.updateDashboard?.());
    const PHASES = {
        DEVELOPMENT: 'Script', PRE_PRODUCTION: 'Sets', PRINCIPAL_PHOTOGRAPHY: 'Shooting', POST_PRODUCTION: 'Cutting', DISTRIBUTION_PREP: 'Prints'
    };
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const money = n => '$' + Math.round(n || 0).toLocaleString('en-US');
    const brief = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'm' : n >= 1000 ? '$' + Math.round(n / 1000) + 'k' : '$' + Math.round(n);
    const weeks = n => n + (n === 1 ? ' week' : ' weeks');
    const date = (d, more) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...more });
    const button = (action, id, label, look, more = '') => `<button type="button" class="${look}" data-office="${action}" data-id="${esc(id)}" ${more}>${label}</button>`;

    /* ---------------- The calendar ---------------- */
    const at = w => 100 * Math.min(1, Math.max(0, (w + past) / (past + ahead)));
    /** Places something on the calendar, in weeks from today. Nothing if it is off the edge. */
    const place = (from, to, look, html = '', note = '') => to <= -past || from >= ahead ? '' :
        `<span class="${look}" style="left:${at(from).toFixed(2)}%;width:${(at(to) - at(from)).toFixed(2)}%" ${note ? `title="${esc(note)}"` : ''}>${html}</span>`;

    function calendar(now) {
        const months = [], good = [];
        for (let d = new Date(now.getFullYear(), now.getMonth() - 2, 1); d - now < ahead * WEEK; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
            const w = (d - now) / WEEK;
            if (w > -past) months.push(`<i class="bd-month" style="left:${at(w).toFixed(2)}%"><b>${d.toLocaleDateString('en-US', { month: 'short' })}${d.getMonth() ? '' : ` <u>${d.getFullYear()}</u>`}</b></i>`);
        }
        // Weeks when the whole country goes to the pictures.
        for (let w = 0; w < ahead; w++) {
            const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7 * w), feast = window.TimeSystem.getCurrentHoliday(day), last = good[good.length - 1];
            if (!feast) continue;
            if (last?.key === feast.key && last.to === w) last.to++;
            else good.push({ key: feast.key, from: w, to: w + 1, lift: Math.round(100 * window.TimeSystem.getTimeBasedBoxOfficeModifier(day) - 100) });
        }
        const names = { CHRISTMAS: 'Christmas', THANKSGIVING: 'Thanksgiving', JULY_FOURTH: 'The Fourth' };
        return months.join('') + good.map(g => place(g.from, g.to, 'bd-feast' + (g.from > ahead - 6 ? ' late' : ''), `<b>${names[g.key] || g.key}</b>`, `Openings this week draw about ${g.lift}% above an ordinary one`)).join('');
    }

    /* ---------------- Your pictures ---------------- */
    /** When each stage of the work began or will, counted in weeks from today. */
    function timetable(f) {
        const keys = Object.keys(PHASES), now = keys.indexOf(f.phase), long = key => f.schedule?.[key] || window.ProductionSystem.PRODUCTION_PHASES[key].duration;
        const parts = [], begun = -(f.weeksInCurrentPhase || 0);
        for (let k = now - 1, end = begun; k >= 0; k--) parts.unshift({ key: keys[k], to: end, from: end -= long(keys[k]) });
        let end = Math.max(1, begun + long(f.phase) + (f.delayWeeks || 0));
        parts.push({ key: f.phase, from: begun, to: end });
        for (const key of keys.slice(now + 1)) parts.push({ key, from: end, to: end += long(key) });
        return { parts, ready: end };
    }
    const row = (look, f, line, track) => `<div class="bd-row ${look}"><div class="bd-head">
        ${button('picture', f.id, window.OneSheet.sheet(f), 'bd-sheet', `aria-label="Open the file on ${esc(f.title)}"`)}
        <div><h4>${esc(f.title)}</h4><p>${line}</p></div></div><div class="bd-track">${track}</div></div>`;

    function working(f, now) {
        const { parts, ready } = timetable(f), due = date(+now + ready * WEEK);
        // If today falls inside a stage, its name moves to the side with room for it.
        const strip = p => {
            const name = PHASES[p.key], shown = Math.max(p.from, -past), room = Math.max(p.to, -shown), long = p.to - shown;
            const aside = shown < 0 && p.to > 0 && room > name.length * (phone?.matches ? .46 : .36);
            return `<b${aside ? ` style="padding-${p.to >= -shown ? 'left' : 'right'}:${(100 * (long - room) / long).toFixed(0)}%"` : ''}>${name}</b>`;
        };
        return row('', f, `<b>${PHASES[f.phase]}</b> · ready about ${due}`, parts.map(p => place(p.from, p.to, `bd-strip ${PHASES[p.key].toLowerCase()} ${p.to <= 0 ? 'done' : ''}`,
            strip(p), `${PHASES[p.key]}, ${weeks(p.to - p.from)}`)).join('') + (ready < ahead - (phone?.matches ? 3 : 1) ? `<span class="bd-flag" style="left:${at(ready).toFixed(2)}%">${due}</span>` : ''));
    }
    const deciding = (f, action, label, line) => row('urgent', f, line, `<span class="bd-call" style="left:${at(0).toFixed(2)}%">${button(action, f.id, label, 'o-btn')}</span>`);

    function playing(f) {
        const r = window.ReleaseDesk.report(f), best = Math.max(1, ...r.paid.map(w => w.grossRevenue));
        const bars = r.paid.map((w, i) => place(i - r.week, i - r.week + 1, 'bd-take', `<i style="height:${Math.max(6, 100 * w.grossRevenue / best).toFixed(0)}%"></i>`, `Week ${w.week}: ${money(w.grossRevenue)} in ticket sales`)).join('');
        const line = r.week ? `<b>Week ${r.week}</b> · took ${money(r.latest)}` : '<b>Opening</b> · first returns next week';
        return row('playing', f, line, bars + place(0, Math.max(1, r.weeks - r.week), 'bd-run') +
            `<span class="bd-sum" style="left:${at(0).toFixed(2)}%">${r.week ? `<b>${money(r.gross)}</b> ` : ''}${button('release', f.id, r.canExpand ? 'Consider expansion →' : r.week ? 'Returns →' : 'Notices →', r.canExpand ? 'o-btn' : 'o-link')}</span>`);
    }

    /* ---------------- The rest of the town ---------------- */
    const MARKS = {
        mgm: '<circle cx="16" cy="16" r="11"/><path d="M5 16h22M16 5c-7 6-7 16 0 22M16 5c7 6 7 16 0 22"/>',
        warner: '<path d="M5 6h22v9c0 7-5 11-11 13C10 26 5 22 5 15z"/><path d="M9 11l3 9 4-8 4 8 3-9"/>',
        rko: '<path d="M16 8L9 28M16 8l7 20M12 20h8M10.500 24h11"/><path d="M11 9a6 6 0 0 1 0-6M21 9a6 6 0 0 0 0-6M7 11a11 11 0 0 1 0-10M25 11a11 11 0 0 0 0-10"/>',
        paramount: '<path d="M3 26L13 8l5 8 3-4 8 14z"/><path d="M10 13.500l3 2 2.500-3"/>'
    };
    const mark = r => `<svg class="fo-mark" viewBox="0 0 32 32" style="--house:${/^#[0-9a-f]{3,8}$/i.test(r.color) ? r.color : '#666'}" aria-hidden="true">${MARKS[r.id] || '<circle cx="16" cy="16" r="10"/>'}</svg>`;

    /** Ticket sales for the pictures a company opened this year. */
    function standings(s) {
        const now = new Date(s.currentDate), opened = f => f.releaseDate && new Date(f.releaseDate) <= now && new Date(f.releaseDate).getFullYear() === now.getFullYear();
        const out = s.completedFilms.filter(f => opened(f) && f.distribution && f.distribution.strategy !== 'states_rights');
        return [{ mine: true, name: s.studioName, out: out.length, gross: out.reduce((n, f) => n + window.ReleaseDesk.report(f).gross, 0) },
            ...Object.values(s.rivalStudios || {}).map(r => {
                const films = (r.completedFilms || []).filter(opened);
                return { studio: r, name: r.nickname, out: films.length, gross: films.reduce((n, f) => n + (f.boxOfficeGross || 0), 0) };
            })].sort((a, b) => b.gross - a.gross);
    }
    /** Stacks a company's pictures so that no title runs into the next. */
    function lanes(items) {
        const ends = [];
        for (const item of items.sort((a, b) => a.from - b.from)) {
            const from = Math.max(item.from, -past);
            item.lane = ends.findIndex(end => end <= from);
            if (item.lane < 0) item.lane = ends.push(0) - 1;
            ends[item.lane] = Math.max(item.to, from + item.title.length * (phone?.matches ? .42 : .31)) + .5;
        }
        return ends.length;
    }
    function slate(r, now, genres) {
        const items = [
            ...(r.activeProductions || []).map(f => ({ ...f, from: -f.weeksInProduction, to: Math.max(1, f.productionLength - f.weeksInProduction), look: 'making' })),
            ...(r.upcomingReleases || []).map(f => ({ ...f, from: (new Date(f.completionDate || now) - now) / WEEK, to: Math.max(.5, (new Date(f.scheduledRelease) - now) / WEEK), look: 'dated' }))
        ];
        const deep = lanes(items);
        return { deep, clash: items.some(f => genres.has(String(f.genre).toLowerCase())), html: items.map(f => {
            const clash = genres.has(String(f.genre).toLowerCase()), what = esc(f.genre), when = f.look === 'dated' ? 'opens ' + date(f.scheduledRelease) : 'due out in about ' + weeks(Math.round(f.to) + 3);
            return place(f.from, f.to, `bd-rival ${f.look} ${clash ? 'clash' : ''}`, `<b>${esc(f.title)}</b><span class="fo-sr">, ${what}, ${when}${clash ? '. You have one too' : ''}</span>`,
                `${f.title}, ${f.genre}, ${when}${clash ? '. You have one too' : ''}`).replace('style="', `style="--lane:${f.lane};`);
        }).join('') };
    }

    /**
     * The board. `cuts` and `ready` are the pictures waiting for a decision,
     * `free` the number of stages with nothing on them.
     */
    function board(s, { cuts, ready, free }) {
        [past, ahead] = phone?.matches ? [3, 16] : [7, 19];
        const now = new Date(s.currentDate), mine = [...s.activeFilms, ...ready], genres = new Set(mine.map(f => String(f.genre).toLowerCase())), table = standings(s), top = Math.max(1, table[0].gross);
        const run = s.completedFilms.filter(f => f.inTheaters);
        const plans = table.map(({ mine: us, studio, out }) => us ? { deep: 1, html: `<span class="bd-us" style="left:${at(0).toFixed(2)}%">${out ? `${out} opened this year` : 'Nothing opened yet'}${s.activeFilms.length ? ', ' + s.activeFilms.length + ' in work' : ''}</span>` } : slate(studio, now, genres));
        const rows = [
            ...cuts.map(f => deciding(f, 'cut', 'See the preview →', '<b>Previewed</b> · the editor is waiting')),
            ...ready.map(f => deciding(f, 'release', 'Book theaters →', '<b>Ready</b> · no opening date')),
            ...run.map(playing), ...s.activeFilms.filter(f => !cuts.includes(f)).map(f => working(f, now))
        ].join('');
        const empty = free > 0 ? `<div class="bd-row free"><div class="bd-head"><span class="bd-blank" aria-hidden="true">+</span><div><h4>${free > 1 ? free + ' stages free' : 'A stage is free'}</h4><p>${mine.length ? 'Room for another picture' : 'Nothing is shooting'}</p></div></div>
            <div class="bd-track"><span class="bd-open" style="left:${at(0).toFixed(2)}%">${button('go', 'scripts', 'Read the scripts →', 'o-link')}</span></div></div>` : '';
        return `<section class="bd" aria-label="Production board"><header><h3>On the board</h3><p>${free > 0 ? '' : 'All stages booked'}</p></header>
            <div class="bd-body"><div class="bd-grid" aria-hidden="true">${calendar(now)}<i class="bd-today" style="left:${at(0).toFixed(2)}%"></i></div>
            <div class="bd-top"></div>${rows}${empty}
            <div class="bd-town"><div><h4>Across town</h4><p>Ticket sales, ${now.getFullYear()} openings</p></div>${plans.some(p => p.clash) ? '<p class="bd-key">Your genre too. Sharing an opening week with one costs you 16%</p>' : ''}</div>
            ${table.map(({ mine: us, studio, name, gross }, i) => {
                const plan = plans[i];
                return `<div class="bd-row town ${us ? 'us' : ''}" style="--deep:${Math.max(1, plan.deep)}"><div class="bd-head">${us ? '<span class="fo-mark star" aria-hidden="true">★</span>' : mark(studio)}<div><h4>${esc(name)}</h4>
                    <p><i class="bd-gross" style="width:${(100 * gross / top).toFixed(1)}%"></i><b>${brief(gross)}</b></p></div></div><div class="bd-track">${plan.html}</div></div>`;
            }).join('')}</div></section>`;
    }

    /* ---------------- The paper ---------------- */
    /** The top half of this week's trade paper, folded the way it lands on a desk. */
    function paper(s) {
        const n = window.NewspaperSystem.generateNewspaper(s), main = n.mainHeadline, second = n.industryNews[0] || null, note = n.gossipColumn[0];
        const picture = main.film ? window.OneSheet.art(main.film) : `<img src="${window.ArtBank.path(`press/${main.section === 'finances' ? 'bank' : 'camera'}.webp`)}" alt="">`;
        const story = (head, copy) => `<span class="fo-story"><b>${esc(head)}</b>${esc(copy)}</span>`;
        return `<button type="button" class="fo-paper" data-office="press" aria-label="Read the trades. ${esc(main.headline)}">
            <span class="fo-flag">${esc(n.masthead)}</span><span class="fo-dateline"><i>No. ${n.issue}</i><i>Los Angeles</i><i>${esc(n.date)}</i></span>
            <strong>${esc(main.headline)}</strong>
            <span class="fo-fold"><span class="fo-picture">${picture}</span><span class="fo-story">${esc(main.copy)}</span></span>
            <span class="fo-below">${second ? story('Across town', second.message) : ''}${note ? story(note.headline, note.copy) : ''}</span></button>`;
    }

    /** The last five results on the wall, and nails for the ones still to come. */
    const wall = (films, hang) => '<div class="fo-returns">' + films.slice(0, 5).map(hang).join('') +
        '<span class="fo-nail" aria-hidden="true"></span>'.repeat(Math.max(0, 5 - films.length)) + '</div>';

    return { board, paper, wall, standings, timetable, mark };
})();
