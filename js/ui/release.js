/**
 * Release desk. The same signed booking sheet drives projections, receipts
 * and the archive. Only settled weeks appear in the trade column.
 */
window.ReleaseDesk = (function () {
    'use strict';

    const box = window.BoxOfficeSystem;
    const state = () => window.HollywoodMogul.getGameState();
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
        ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&rsquo;'})[c]);
    const cash = n => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
    const change = n => (n > 0 ? '+' : '') + cash(n);
    const pct = m => (m > 1 ? '+' : '') + Math.round((m - 1) * 100) + '%';
    const date = d => new Date(d).toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'});
    const find = id => state().completedFilms.find(f => String(f.id) === String(id));
    const row = (a, b, cls = '') => '<div class="rd-row ' + cls + '"><span>' + esc(a) + '</span><b>' + esc(b) + '</b></div>';
    const lead = f => f.cast?.[0]?.name || f.leadActors?.[0]?.name || 'The lead';
    const dir = f => f.director?.name || 'The director';
    const report = film => box.getSettlement(film);
    let dialog;

    /** The one-sheet that goes out with the prints, and the trailer that goes with it. */
    function bill(f) {
        const sheet = window.OneSheet;
        if (!sheet) return '';
        return '<div class="rd-bill">' + sheet.sheet(f, { snipe: sheet.snipe(f) }) +
            (window.Trailers?.can() ? '<button type="button" data-trailer>Run the trailer</button>' : '') + '</div>';
    }

    function creditLine(film, result) {
        const text = [film.genre, 'Final cut ' + (film.finalQuality ?? film.scriptQuality) + '/100',
            'Cost ' + cash(result.cost), result.complete ? null : 'Cash ' + cash(state().cash)];
        return text.filter(Boolean).map(esc).join(' &nbsp;·&nbsp; ');
    }

    // Reviews change with the notices and players on the call sheet.
    // The flavor text is stable and never consumes a simulation draw.
    function notice(f, r) {
        const player = lead(f), director = dir(f);
        const options = {
            rave: [
                'I knew perfectly well what ' + player + ' would do. I held my breath just the same.',
                'I missed the beginning and stayed to catch it. A second time I missed my train.',
                'There are about six feet of film in which ' + player + ' does absolutely nothing. I would buy those six feet.',
                'A lady on the aisle kept saying “Oh, please.” I know just how she felt.'
            ],
            positive: [
                director + ' has the rare courtesy to leave the theater a few minutes before the audience does.',
                'The studio ought to put ' + player + ' under contract before the evening papers come out.',
                'I came to this picture in the worst possible temper. It lasted nine minutes.',
                'For once, the person who made the picture and the person who wrote the advertisement appear to have met.'
            ],
            mixed: [
                'I’d buy a ticket for ' + player + '. I’d bring along a paper for the stretches in between.',
                'When ' + director + ' lets the picture get a word in, it has quite a lot to say.',
                'The picture has two endings. I am rather fond of the first.',
                'The gentleman to my left liked it. His wife is writing a separate review.'
            ],
            negative: [
                'A great deal of money has been spent sparing us the trouble of imagining anything.',
                'Someone ought to tell ' + director + ' that even in a talking picture it is permissible to stop.',
                'A half hour out of the middle would make it shorter. I hesitate to promise anything more.',
                player + ' makes a valiant attempt to leave through a window. I sympathize.'
            ],
            savage: [
                'The ushers have been instructed to wake us for the fire regulations.',
                'My seat folded up underneath me and I believe it was right.',
                'The word “End” has seldom looked better in lights.'
            ]
        }[r.review];
        if (!options) return { quote: '', critic: '' };
        const hash = window.GameRNG?.hashStr(f.title + f.id) || 0;
        return { quote: options[hash % options.length],
            critic: ['Ida Bell', 'Cal Baxter', 'Marie Fay', 'J. P. Lovett'][(hash >>> 12) % 4] };
    }
    function clipping(f, r) {
        const { quote, critic } = notice(f, r);
        return quote && '<blockquote>“' + esc(quote) + '”<cite>' + esc(critic) + ' &nbsp;·&nbsp; ' +
            esc(r.review) + ' notices</cite></blockquote>';
    }

    function drivers(f, plan) {
        if (!plan) return '';
        const labels = { star: lead(f), heat: f.genre + ' demand', screening: 'Preview cut', competition: 'Other openings',
            season: plan.market.season, climate: 'Attendance', buzz: 'Publicity', craft: 'Studio & series' };
        const list = Object.entries(plan.factors).filter(([, v]) => Math.abs(1 - v) >= .005)
            .map(([k, v]) => esc(labels[k]) + ' <b>' + pct(v) + '</b>');
        if (!list.length) return '';
        return '<div class="rd-factors"><strong>Ticket demand</strong> ' + list.join(' &nbsp;·&nbsp; ') + '</div>';
    }

    function calendar(f) {
        const dates = box.getBookingCalendar(f);
        return '<div class="rd-dates">' + dates.filter(d => d.date.getFullYear() < window.GameConstants.TIME.GAME_END_YEAR)
            .map((d, index) => {
                const news = d.titles.map(t => '<span>' + esc(t.by) + ' · <i>' + esc(t.title) +
                    '</i>' + (t.sameGenre ? ' (same genre)' : '') + '</span>').join('');
                return '<div><strong>' + (index ? esc(date(d.date).split(',')[0]) : 'This week') + ' &nbsp; ' +
                    (d.overlap ? '−' + Math.round(d.overlap * 100) + '%' : 'Open') + '</strong>' +
                    (news || '<span>Clear so far</span>') + '</div>';
            }).join('') + '</div>';
    }

    function choice(key, q) {
        const sale = key === 'states_rights';
        const tag = key === 'wide' ? '01 &nbsp; National' : sale ? '03 &nbsp; Cash today' : '02 &nbsp; Select cities';
        const button = sale ? 'Sell for ' + cash(q.guaranteedPayment) : 'Book ' + q.theaters + ' theaters';
        const net = q.projectedProfit;
        const cashAfter = state().cash + (q.guaranteedPayment || 0) - q.marketingCost;
        const status = q.canAfford ? button : sale ? 'Circuit lock' : cash(-cashAfter) + ' short';
        const figures = sale ?
            row('Cash offer', cash(q.guaranteedPayment)) + row('Payment', 'Immediate') + row('Future rentals', '$0') :
            row('Prints & ads now', cash(q.marketingCost)) +
            row('Ticket sales, est.', cash(q.projectedGross)) +
            row('Your share, ' + Math.round(100 * (1 - q.theaterCut)) + '%', cash(q.projectedStudioRevenue)) +
            (q.projectedAncillary ? row('Other markets, est.', cash(q.projectedAncillary)) : '') +
            row('Tickets to break even¹', cash(q.breakEven));
        const caption = sale ? 'Net after production' :
            'Estimated net · ' + q.recoup + '% to break even';
        return '<article class="rd-choice" data-book="' + key + '" ' + (key === 'wide' ? 'data-book-current' : '') + '><div class="rd-eyebrow">' + tag + '</div><h3>' + esc(q.name) + '</h3>' +
            '<p>' + esc(q.description) + '</p><div>' + figures + '</div>' +
            '<div class="rd-price"><small>' + caption + '</small><b class="' + (net < 0 ? 'rd-loss' : '') + '">' +
            change(net) + '</b><span>' + (sale ? 'Fixed offer' : 'Range ' + change(q.low) + ' to ' + change(q.high)) +
            '</span></div><button type="button" data-release="' + key + '" ' + (q.canAfford ? '' : 'disabled') +
            '>' + status + '</button><small>Cash after deal &nbsp; ' + cash(cashAfter) + '</small></article>';
    }

    function tabs(offers) {
        const titles = {wide: 'Wide', limited: 'Limited', states_rights: 'Sale'};
        return '<div class="rd-menu" role="group" aria-label="Compare estimated net">' + Object.entries(offers)
            .map(([key, q]) => '<button type="button" aria-pressed="' + (key === 'wide') + '" data-plan="' + key +
                '">' + titles[key] + '<span>' + (q.canAfford ? change(q.projectedProfit) : 'Unavailable') + '</span></button>')
            .join('') + '</div>';
    }

    function dealSheet(f) {
        const offers = box.getDistributionStrategies(f);
        const q = offers.wide;
        return '<div class="rd-tagline">Choose an opening &nbsp; · &nbsp; ' + q.playable + (q.playable === 1 ? ' week' : ' weeks') + ' of receipts</div>' +
            (q.locked ? '<p class="rd-warn">Circuit advance in force. The chain requires a theatrical opening and keeps 60% of ticket sales.</p>' : '') +
            (q.playable < 4 ? '<p class="rd-warn">The accounts close before the first January payment. Estimates count only receipts through December.</p>' : '') +
            calendar(f) + tabs(offers) + '<div class="rd-options">' + Object.entries(offers).map(([key, q]) => choice(key, q)).join('') + '</div>' +
            '<details><summary>How the bookers priced it</summary>' + drivers(f, q.plan) +
            '<p>The calendar shows competing titles and their effect on wide demand. Limited loses half as much and earns double the reputation for good reviews. To wait for another opening, close this sheet and advance a week. The studio still pays overhead.</p>' +
            '<p>Ranges mark the 10th and 90th percentiles across possible notices and audience reactions. Estimates deduct this picture’s full cost and ads, before studio overhead. Limited assumes you keep the original booking.</p>' +
            '<p>¹ Ticket sales needed to cover the negative, talent, extra work and ads from theaters alone. Ticket splits round down each week. Other markets can put a picture in profit sooner.</p></details>';
    }

    function expansion(f) {
        const bid = box.expansionOffer(f);
        if (!bid) return '';
        return '<section class="rd-expand"><div><div class="rd-eyebrow">Offer expires next week</div>' +
            '<h3>Another ' + bid.theaters + ' theaters want prints.</h3>' +
            '<p>Extra net ' + change(bid.low) + ' to ' + change(bid.high) + ' after prints. ' + bid.recoup +
            '% chance the extra houses pay for themselves. Close to keep the original booking.</p></div>' +
            '<button type="button" data-release="expand" ' + (bid.canAfford ? '' : 'disabled') +
            '>' + (bid.canAfford ? 'Expand for ' + cash(bid.cost) : cash(bid.cost - state().cash) + ' short') + '</button></section>';
    }

    function takings(r) {
        const peak = Math.max(1, ...r.paid.map(w => w.grossRevenue));
        return '<div class="rd-chart" aria-label="Reported ticket sales and studio share"><div><b>Week</b><b>Ticket sales</b><b>Studio share</b></div>' +
            Array.from({length: r.weeks}, (_, i) => {
                const w = r.paid[i];
                return '<div><b>' + (i + 1) + '</b><span>' + (w ? cash(w.grossRevenue) +
                    '<i style="width:' + Math.round(w.grossRevenue * 100 / peak) + '%"></i>' : '—') +
                    '</span><span>' + (w ? cash(w.studioRevenue) : '—') + '</span></div>';
            }).join('') + '</div>';
    }

    function comparison(f, r) {
        const alt = f.distribution.comparison;
        if (!r.complete || !alt) return '';
        const label = alt.key === 'wide' ? '500 theaters' : '100 theaters, without expansion';
        const delta = alt.net - r.net;
        return '<div class="rd-compare"><strong>The booking you passed up</strong>' +
            'With the same opening date, reviews and audience reaction, ' + label + ' would have returned ' +
            change(alt.net) + ' net' + (delta ? ' (' + cash(Math.abs(delta)) + (delta > 0 ? ' more' : ' less') + ')' : '') +
            '. This comparison covers one picture and excludes any effect on later bookings.</div>';
    }

    function reportPage(f, r) {
        const d = f.distribution, q = d.forecast, sale = r.strategy === 'states_rights';
        const notices = d.reputationDelta ? 'Reputation ' + (d.reputationDelta > 0 ? '+' : '') + d.reputationDelta : '';
        const rank = state().completedFilms.filter(other => other.id !== f.id &&
            other.distribution?.strategy !== 'states_rights' && (other.totalGross || 0) > r.gross).length + 1;
        const label = r.complete ? 'Picture net' : r.week ? 'Ticket sales this week' : 'Critical reception';
        const amount = r.complete ? change(r.net) : r.week ? cash(r.latest) : r.review;
        const saleText = '<p>The buyer keeps all future rentals. This picture leaves the studio’s awards slate.</p>';
        const crowd = d.boxOfficeResults?.crowd;
        const wire = {
            Walkouts: 'Seats emptying before the house lights come on. Expect a steep drop.',
            Steady: 'Business steady. The evening shows are carrying the matinees.',
            Holdovers: 'The neighborhood houses want another week. Word is getting around.',
            Repeaters: 'They’re coming back with friends. The second week may beat the first.'
        }[crowd];
        const angle = sale ? 'Paid in full' : r.complete ? 'No. ' + rank + ' at your studio by gross to date' :
            r.week ? esc(crowd || 'Returns posted') + ' &nbsp;·&nbsp; Week ' + r.week + ' of ' + r.weeks : 'First payment next week';
        const extra = d.expansion;
        const extraNet = extra && r.complete ?
            r.paid.reduce((n, w) => n + (w.extraReceipts || 0), 0) + extra.ancillary - extra.cost : null;
        const result = r.complete ? row('Picture net', change(r.net), 'rd-total') :
            row(r.net >= 0 ? 'Profit to date' : 'Still to recover', cash(Math.abs(r.net)), 'rd-total');
        const ledger = row(sale ? 'Rights sale' : 'Studio receipts', cash(r.receipts)) +
            (r.ancillary ? row('Other markets', cash(r.ancillary)) : '') +
            row('Production', cash(-r.cost)) + (!sale ? row('Prints & ads', cash(-r.marketing)) : '') + result;
        const booking = q?.name || (r.strategy === 'wide' ? 'Wide release' : 'Limited release');
        const projection = q && !sale ? row('Net estimate at booking', change(q.projectedProfit)) : '';
        return '<div class="rd-results"><section><div class="rd-eyebrow">' + label + '</div>' +
            '<div class="rd-big ' + (r.complete && r.net < 0 ? 'rd-loss' : '') + '">' + esc(amount) + '</div>' +
            '<strong>' + angle + '</strong>' + (sale ? saleText : clipping(f, r)) +
            (r.week === 1 && wire ? '<p><b>Manager’s wire &nbsp;</b>' + wire + '</p>' : '') +
            (r.week === 1 && q?.opening ? '<p>Opening sales ' + pct(r.opening / q.opening) + ' against forecast.</p>' : '') +
            (r.canExpand ? '<button type="button" class="rd-jump">Review the 150-theater offer ↓</button>' : '') +
            (d.sequelTitle ? '<p class="rd-sequel">New script on your desk &nbsp; <b>' + esc(d.sequelTitle) + '</b></p>' : '') +
            bill(f) + '</section><section><div class="rd-tagline">' + (sale ? 'Regional sale' : esc(booking) + ' · ' + (f.theaterCount || q?.theaters || '') + ' houses') +
            '</div>' + (!sale && r.week ? takings(r) : '') + (r.week ? row('Box office gross', cash(r.gross)) : '') +
            ledger + projection + (extra ? row(extraNet === null ? 'Extra prints included' : 'Net from expansion alone', extraNet === null ? cash(extra.cost) : change(extraNet)) : '') +
            (notices ? '<p>' + notices + ' from the notices.</p>' : '') +
            '<small>Before studio overhead</small></section></div>' + expansion(f) +
            comparison(f, r) + (q?.plan ? drivers(f, q.plan) : '') +
            (f.screening ? '<p class="rd-cut"><b>' + esc(f.screening.title) + '</b> &nbsp; ' + esc(f.screening.choice) +
                ' &nbsp;·&nbsp; “' + esc(f.screening.response) + '”</p>' : '') +
            '<button class="rd-back" type="button" data-close>Back to the studio</button>';
    }

    function render(film) {
        const r = report(film);
        const published = !!film.distribution;
        const when = r.complete ? film.distribution.completedDate : state().currentDate;
        const heading = r.complete ? 'Settlement' : published && r.week ? 'Box office' : published ? 'Opening night' : 'Bookings';
        dialog.innerHTML = '<header><strong>' + heading + '</strong><span>' + esc(date(when?.date || when || film.releaseDate)) +
            '</span><button type="button" data-close aria-label="Close release desk">×</button></header>' +
            '<div class="rd-page"><div class="rd-head">' + (published ? '' : bill(film)) +
            '<div class="rd-eyebrow">' + (published ? esc(r.headline) : 'Distribution circular') + '</div>' +
            '<h2 id="rd-title" tabindex="-1">' + esc(film.title) + '</h2><div class="rd-credit">' + creditLine(film, r) + '</div></div>' +
            (published ? reportPage(film, r) : dealSheet(film)) + '<div role="alert"></div></div>';
        dialog.scrollTop = 0;
        dialog.querySelector('h2').focus({preventScroll:true});
    }

    function close() {
        if (!dialog) return;
        const node = dialog;
        dialog = null;
        if (node.open && node.close) node.close();
        node.remove();
    }

    function open(filmId) {
        const f = find(filmId);
        if (!f || (!f.distribution && !box.isReady(f))) return false;
        close();
        const node = dialog = document.createElement('dialog');
        node.className = 'release-desk';
        node.setAttribute('aria-labelledby', 'rd-title');
        node.addEventListener('cancel', e => { e.preventDefault(); close(); });
        node.addEventListener('keydown', e => {
            e.stopPropagation();
            if (e.key === 'Escape') { e.preventDefault(); close(); }
        });
        node.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b || !node.contains(b)) return;
            e.stopPropagation();
            if (b.hasAttribute('data-close')) return close();
            if (b.hasAttribute('data-trailer')) return window.Trailers.run(f);
            if (b.matches('.rd-jump')) {
                const offer = node.querySelector('.rd-expand');
                offer.scrollIntoView({block: 'center'});
                offer.querySelector('button').focus({preventScroll:true});
                return;
            }
            if (b.dataset.plan) {
                for (const tab of node.querySelectorAll('[data-plan]')) tab.setAttribute('aria-pressed', tab === b);
                for (const article of node.querySelectorAll('[data-book]')) {
                    article.toggleAttribute('data-book-current', article.dataset.book === b.dataset.plan);
                }
                return;
            }
            const key = b.dataset.release;
            if (!key || b.disabled || f !== find(filmId)) return;
            const result = key === 'expand' ? box.expandRun(filmId) : box.releaseFilm(filmId, key);
            if (!result.success) {
                node.querySelector('[role=alert]').textContent = result.message;
                return;
            }
            window.EventBus?.emit('state:changed', state());
            if (window.SaveLoadSystem?.isIronmanMode?.()) window.SaveLoadSystem.ironmanSave(state());
            window.AudioSystem?.playSFX?.(key === 'states_rights' ? 'cash_register' : 'film_release');
            render(f);
            if (key !== 'expand') window.Premiere?.attend(f, { done: () => dialog?.querySelector('h2').focus({preventScroll:true}) });
        });
        document.body.appendChild(node);
        if (node.showModal) node.showModal();
        else node.setAttribute('open', '');
        render(f);
        return true;
    }

    return { open, close, report, notice };
})();
