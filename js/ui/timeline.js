/**
 * A player's yearbook. Each release belongs to one slate, even if the
 * rentals arrive in January. The history column uses the events that fired.
 */
window.TimelineUI = (function () {
    'use strict';

    const first = window.GameConstants.TIME.GAME_START_YEAR;
    const last = window.GameConstants.TIME.GAME_END_YEAR - 1;
    const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
    const esc = value => String(value ?? '').replace(/[&<>"']/g,
        c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const dollars = n => Math.round(n).toLocaleString('en-US', {
        style: 'currency', currency: 'USD', maximumFractionDigits: 0
    });
    const signed = n => (n > 0 ? '+' : '') + dollars(n);
    const plural = (n, noun) => esc(n) + ' ' + noun + (n === 1 ? '' : 's');
    let selected = null;

    function init() {
        window.EventBus?.on('game:started', () => { selected = null; });
        window.EventBus?.on('game:loaded', () => { selected = null; });
    }

    function summarize(state) {
        const seasons = new Map();
        for (let year = first; year <= last; year++) {
            seasons.set(year, { year, films: [], gross: 0, net: 0, receipts: 0, pending: 0, wins: 0 });
        }
        for (const film of state.completedFilms || []) {
            if (!film.distribution) continue;
            const record = seasons.get(window.AwardsSystem.releaseYear(film));
            if (!record) continue;
            const report = window.BoxOfficeSystem.getSettlement(film);
            record.films.push({ film, report });
            record.gross += report.gross;
            record.receipts += report.receipts + report.ancillary;
            record.wins += film.oscarWins || 0;
            // Open engagements have expenses but more rentals to come.
            // Exclude them from both net and hit comparisons until they close.
            if (report.complete) record.net += report.net;
            else record.pending++;
        }
        return seasons;
    }

    function ribbon(seasons, current, founding, year) {
        const totals = Array.from(seasons.values(), item => item.net);
        const losses = Math.max(0, -Math.min(...totals));
        const scale = Math.max(1, Math.max(0, ...totals) + losses);
        return `<div class="yr-heading">
            <h2>The studio yearbook</h2>
            <span>Closed picture net by release year</span>
        </div>
        <div class="yr-ribbon" style="--yr-zero:${losses / scale * 100}%">${Array.from(seasons.values(), item => {
            const active = year === item.year;
            const future = item.year > current;
            const caption = item.year + (future ? ' · Ahead' : item.year < founding ?
                ' · Before opening' : ' · ' + signed(item.net) + ' net');
            const height = Math.abs(item.net) / scale * 100;
            return `<button type="button" data-season="${item.year}" aria-pressed="${active}"
                aria-label="${caption}" title="${caption}" class="${future || item.year < founding ? 'yr-ahead' : ''}">
                <span class="yr-bar">${item.net ? `<i class="${item.net < 0 ? 'yr-negative' : ''}" style="height:${height}%"></i>` : ''}</span>
                <span>${item.year}</span></button>`;
        }).join('')}</div>`;
    }

    function results(item, previous) {
        const closed = item.films.length - item.pending;
        const prior = previous && previous.films.length > previous.pending;
        const difference = prior && closed ? item.net - previous.net : null;
        return `<div class="yr-totals">
            <div>Releases<b>${item.films.length}</b></div>
            <div>Tickets sold · gross<b>${dollars(item.gross)}</b></div>
            <div>Studio receipts<b>${dollars(item.receipts)}</b></div>
            <div>Closed picture net<b class="${item.net < 0 ? 'yr-loss' : ''}">${closed ? signed(item.net) : '—'}</b></div>
        </div>
        <p class="yr-note">${difference !== null ?
            '<b>' + signed(difference) + ' vs. ' + previous.year + ' on closed pictures.</b> ' : ''}
            ${item.pending ? plural(item.pending, 'run') + ' still open. ' : ''}
            Receipts include rentals paid to date, rights sales and ancillary income.
            Net deducts production and release costs. Studio overhead and awards screenings are separate.</p>`;
    }

    function releases(item, state) {
        if (!item.films.length) return '<p class="yr-note">No releases on the books this year.</p>';
        const rows = item.films.map(({ film, report }) => {
            const month = film.distribution.releaseDate?.month ||
                (film.releaseDate && new Date(film.releaseDate).getMonth() + 1);
            const actor = film.leadActors?.[0]?.name;
            const director = film.director?.name;
            const stars = [director && 'Dir. ' + director, actor].filter(Boolean).join(' · ');
            const accolades = film.oscarWins ? ' · ★ ' + plural(film.oscarWins, 'Oscar') : '';
            return `<button type="button" data-report="${esc(film.id)}">
                <small>${months[month - 1] || '—'}</small>
                <span><b>${esc(film.title)}</b><small>${esc(stars)}${accolades}</small></span>
                <span class="${report.complete && report.net < 0 ? 'yr-loss' : ''}">
                    ${report.complete ? signed(report.net) : 'Open'}
                    <small>${report.strategy === 'states_rights' ? 'Rights sold' : report.complete ? 'Picture net' :
                        'Week ' + esc(report.week)}</small>
                </span></button>`;
        }).join('');
        const ballot = window.AwardsSystem.ceremonies(state).find(c => c.honoringYear === item.year);
        const campaign = state.awardCampaigns?.[item.year];
        return rows + (campaign ? `<p class="yr-note">Screening · ${esc(campaign.title)} · ${dollars(campaign.cost)}</p>` : '') +
            (ballot?.winners ? `<button type="button" data-ceremony="${esc(ballot.year)}" class="yr-ballot">
                ${esc(ballot.year)} Academy Awards · ${plural(ballot.playerWins || 0, 'win')} ·
                ${plural(ballot.playerNominations || 0, 'nomination')} →</button>` : '');
    }

    function history(state, year, archiveOnly) {
        const records = archiveOnly
            ? window.HistoricalEvents.getEventsForYear(year).filter(e => e.importance === 'major' || e.modal?.title)
            : (state.historicalEvents || []).filter(e => e.year === year);
        const items = records.map(e => {
            const source = window.HistoricalEvents.getEventById(e.id);
            const title = e.title || source?.title || source?.modal?.title;
            let detail = source?.description || source?.newspaperHeadline;
            if (!detail && source?.modal?.content) {
                // A number of the authored dispatches exist only as modals.
                // Recover plain text for the press file, including older saves.
                const template = document.createElement('template');
                template.innerHTML = source.modal.content;
                detail = template.content.textContent.trim();
            }
            return { month: e.month, title: title || 'Studio news', detail };
        });
        if (!archiveOnly) {
            for (const crisis of state.crises || []) {
                if (crisis.year !== year) continue;
                const choice = crisis.choice ? String(crisis.choice).replace(/_/g, ' ') : null;
                items.push({ month: crisis.month, title: 'Studio crisis · ' + crisis.title + (crisis.subject ? ' · ' + crisis.subject : ''),
                    detail: choice ? 'Your call · ' + choice : crisis.resolved ? 'Settled' : 'Pending' });
            }
            for (const milestone of state.achievementsUnlocked || []) {
                if (milestone.gameYear !== year) continue;
                const badge = window.AchievementSystem.ACHIEVEMENTS[milestone.id];
                if (badge) items.push({ month: new Date(milestone.unlockedAt).getMonth() + 1,
                    title: badge.title, detail: badge.description, milestone: true });
            }
        }
        return items.sort((a, b) => b.month - a.month).map(e => `
            <details class="${e.milestone ? 'yr-earned' : ''}">
                <summary><small>${months[e.month - 1] || '—'}</small>
                    <span>${e.milestone ? '★ ' : ''}${esc(e.title)}</span></summary>
                ${e.detail ? '<p>' + esc(e.detail) + '</p>' : ''}
            </details>`).join('') || '<p class="yr-note">The press file is empty.</p>';
    }

    function climate(state) {
        const { boxOffice = 1, productionCost = 1, distributionCost = 1, talentCost = 1, genre = {} } = state.eventMods || {};
        const adjustments = [['Attendance', boxOffice], ['Production', productionCost], ['Prints & ads', distributionCost],
            ['Talent', talentCost], ...Object.entries(genre)].filter(([, n]) => Math.abs(1 - n) > .005);
        if (!adjustments.length) return '';
        return `<div class="yr-climate"><strong>Current effects of history</strong>
            ${adjustments.map(([name, n]) => `<span>${esc(name.replace(/_/g, ' '))} ${n > 1 ? '+' : ''}${Math.round((n - 1) * 100)}%</span>`).join('')}
        </div>`;
    }

    function renderTimeline() {
        const root = document.getElementById('timeline-visualization');
        if (!root) return;
        const state = window.HollywoodMogul.getGameState();
        const founding = state.scenario?.startDate ? new Date(state.scenario.startDate).getFullYear() : first;
        const current = Math.min(last, state.gameYear);
        const year = selected || current;
        const archiveOnly = year < founding || year > current;
        const seasons = summarize(state);
        const item = seasons.get(year);
        const previous = seasons.get(year - 1);
        const period = window.TimeSystem.getCurrentPeriod(year);
        const label = year > current ? 'Coming up' : year < founding ? 'Before the studio opened' :
            year === current ? 'Current slate' : 'In the archive';
        root.innerHTML = ribbon(seasons, current, founding, year) + `
            <div class="yr-ledger">
                <div class="yr-label"><b>${year}</b><span>${esc(period?.name)} · ${label}</span>
                    ${year !== current ? `<button type="button" data-season="${current}">Return to ${current}</button>` : ''}</div>
                ${archiveOnly ? '' : results(item, previous)}
                <div class="yr-columns">
                    <section class="yr-catalog"><h3>${archiveOnly ? 'The period' : 'Release ledger'}</h3>
                        ${archiveOnly ? '<p>' + esc(period?.description) + '</p>' : releases(item, state)}</section>
                    <section class="yr-history"><h3>${archiveOnly ? 'Historical landmarks' : 'The press file'}</h3>
                        ${history(state, year, archiveOnly)}</section>
                </div>
                ${year === current ? climate(state) : ''}
            </div>`;
        root.onclick = e => {
            const btn = e.target.closest('button');
            if (!btn) return;
            const data = btn.dataset;
            if (data.season) {
                selected = Number(data.season) === current ? null : Number(data.season);
                renderTimeline();
                root.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
            } else if (data.report) {
                window.ReleaseDesk.open(data.report);
            } else if (data.ceremony) {
                window.Honors.showCeremony(window.AwardsSystem.ceremonies(state)
                    .find(c => String(c.year) === data.ceremony), true);
            }
        };
    }

    return { init, renderTimeline, summarize };
})();
