/** The trade paper prints a snapshot of the played world. It never rolls a story. */
window.NewspaperSystem = (() => {
    'use strict';
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
        '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    })[c]);
    const cash = n => Math.round(n).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
    const when = d => new Date(d?.date || d).getTime();
    const short = d => new Date(when(d)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    const title = name => '“' + name + '”';
    const count = (n, item) => n + ' ' + item + (n === 1 ? '' : 's');
    const artist = f => f.leadActors?.[0] || f.cast?.[0];
    const value = n => n < 0 ? 'a loss of ' + cash(-n) : n === 0 ? 'an even break' : 'a profit of ' + cash(n);
    const current = () => window.HollywoodMogul.getGameState();

    function printRun(f) {
        const r = window.ReleaseDesk.report(f);
        const date = f.distribution.completedDate || f.releaseDate || f.distribution.releaseDate;
        return { id:f.id, title:f.title, genre:f.genre, date, ...r };
    }

    function lead(s, runs) {
        const live = runs.filter(r => !r.complete);
        const opening = live.find(r => r.week === 1);
        const ready = s.completedFilms.find(f => window.BoxOfficeSystem.isReady(f));
        const production = s.activeFilms[s.activeFilms.length - 1];
        const latest = runs.find(r => r.complete);
        const closedThisWeek = latest && when(s.currentDate) - when(latest.date) < 6 * 86400000;
        const name = s.studioName;
        if (s.receivership && s.cash <= 0) {
            return { kicker:'At the bank', headline:name + ' on the clock',
                copy:count(s.receivership.weeksRemaining,'week') + ' left under receivership. The books show ' +
                    cash(s.cash) + ' in cash. ' + (ready ? 'A finished negative, ' + title(ready.title) + ', awaits a buyer.' : ''),
                section:'finances', link:'Inspect the books' };
        }
        if (opening) {
            const f = s.completedFilms.find(x => x.id === opening.id);
            const diff = opening.gross - (f.distribution.forecast?.opening || 0);
            const forecast = f.distribution.forecast?.opening ?
                ' The first returns came in ' + (diff ? cash(Math.abs(diff)) + (diff > 0 ? ' above' : ' below') : 'right on') + ' the bookers’ estimate.' : '';
            return { kicker:'Opening week', headline:title(f.title) + ' takes ' + cash(opening.gross),
                copy:name + ' gets ' + cash(opening.receipts) + ' after the houses take their cut.' + forecast +
                    (opening.canExpand ? ' An offer for another 150 theaters is good through this week.' : ''),
                film:f, link:opening.canExpand ? 'Read the offer' : 'See the receipts' };
        }
        if (live.length && !closedThisWeek) {
            const r = live[0], f = s.completedFilms.find(x => x.id === r.id);
            const earlier = r.paid[r.week - 2]?.grossRevenue;
            let story = r.week ? 'The picture has sold ' + cash(r.gross) + ' in tickets through week ' + r.week + '. ' +
                name + ' has collected ' + cash(r.receipts) + '.' :
                'The first notices are in. The studio has laid out ' + cash(r.marketing) + ' for prints and advertising. The box office has yet to report.';
            const headline = earlier && r.latest > earlier ? title(r.title) + ' gains in week ' + r.week :
                r.week ? title(r.title) + ' adds ' + cash(r.latest) : title(r.title) + ' opens at ' + count(f.theaterCount || f.distribution.forecast?.theaters || (r.strategy === 'wide' ? 500 : 100),'house');
            if (earlier) story += ' Ticket sales ' + (r.latest === earlier ? 'held even.' : (r.latest > earlier ? 'rose ' : 'fell ') +
                cash(Math.abs(r.latest - earlier)) + ' from last week.');
            return { kicker:'On the circuit', headline, copy:story, film:f, link:'Read the notices' };
        }
        if (ready && !closedThisWeek) return {
            kicker:'Distribution', headline:title(ready.title) + ' ready for the houses',
            copy:name + ' has ' + cash(ready.actualBudget ?? ready.originalBudget) + ' tied up in the finished ' + ready.genre +
                ' picture. Its release date is still open.', film:ready, link:'Review bookings'
        };
        if (latest && (closedThisWeek || !production)) {
            const r = latest, f = s.completedFilms.find(x => x.id === r.id);
            const sold = r.strategy === 'states_rights';
            const headline = sold ? title(r.title) + ' goes for ' + cash(r.receipts) :
                r.net < 0 ? title(r.title) + ' closes in the red' : r.net > 0 ?
                title(r.title) + ' clears ' + cash(r.net) : title(r.title) + ' breaks even';
            const copy = (sold ? name + ' sold the regional rights.' : 'The public paid ' + cash(r.gross) + ' at the windows. ' +
                'The studio kept ' + cash(r.receipts) + ' in rentals.' + (r.ancillary ? ' Other markets added ' + cash(r.ancillary) + '.' : '')) +
                ' Against ' + cash(r.cost + r.marketing) + ' spent, the picture shows ' + value(r.net) + ' before overhead.';
            return { kicker:'Last settlement · ' + short(r.date), headline, copy, film:f, link:'Open settlement' };
        }
        if (production) {
            const f = production;
            const credit = f.director?.name && artist(f)?.name ? f.director.name + ' directs ' + artist(f).name + ' in the ' + f.genre + ' picture.' : '';
            const status = window.ProductionSystem.PRODUCTION_PHASES[f.phase]?.name || 'Production';
            return { kicker:'On the lot · ' + status, headline:name + ' backs ' + title(f.title),
                copy:credit + ' The production account stands at ' + cash(f.actualBudget ?? f.originalBudget) +
                    '. ' + count(f.totalWeeks || 0, 'week') + ' on the clock.', film:f, section:'archive', link:'Inspect the slate' };
        }
        const scripts = (s.availableScripts || []).filter(sc => sc.available !== false && !sc.optioned);
        const costs = scripts.map(sc => sc.budget).filter(Number.isFinite);
        return { kicker:'The independent lots', headline:name + ' weighs its first negative',
            copy:'The company has ' + cash(s.cash) + ' on hand and a monthly overhead of ' +
                cash(s.monthlyBurn) + '.' + (costs.length ? ' The story department has ' + count(costs.length,'script') +
                ' on offer, starting at ' + cash(Math.min(...costs)) + ' before casting.' : ''),
            section:'scripts', link:'Read the scripts' };
    }

    function companyNote(s, subject) {
        const f = subject || s.activeFilms[0] || s.completedFilms[s.completedFilms.length - 1];
        const person = f && artist(f);
        const director = f?.director;
        if (!person?.name || !director?.name) return null;
        const paired = [...s.completedFilms, ...s.activeFilms].filter(x => x.id !== f.id &&
            artist(x)?.name === person.name && x.director?.name === director.name);
        const other = paired[paired.length - 1];
        return other ? { headline:'A standing engagement', copy:person.name + ' and ' + director.name + ' share ' +
            count(paired.length + 1,'credit') + ' on the studio slate, including ' + title(f.title) + ' and ' + title(other.title) + '.' } :
            { headline:'First pairing', copy: title(f.title) + ' puts ' + person.name + ' in front of ' + director.name +
                '’s camera for the first time on this lot.' };
    }

    function generateNewspaper(s = current()) {
        const now = when(s.currentDate);
        const runs = s.completedFilms.filter(f => f.distribution && when(f.releaseDate || f.distribution.releaseDate ||
            f.distribution.completedDate) <= now).map(printRun).sort((a,b) => when(b.date) - when(a.date));
        const main = lead(s, runs);
        const studioGross = runs.reduce((sum,r) => sum + r.gross, 0);
        const rivals = Object.values(s.rivalStudios || {});
        // Rivals settle a whole run at once. Their ledger cannot provide
        // weekly ticket numbers. Keep the two measures in separate tables.
        const rivalFilms = rivals.flatMap(studio => (studio.completedFilms || []).filter(f =>
            f.releaseDate && when(f.releaseDate) <= now && Number.isFinite(f.boxOfficeGross)).map(f =>
            ({ studio:studio.nickname, title:f.title, date:f.releaseDate, gross:f.boxOfficeGross })))
            .sort((a,b) => when(b.date) - when(a.date) || b.gross - a.gross).slice(0,4);
        const combined = [{studio:s.studioName, gross:studioGross, own:true},
            ...rivals.map(r => ({studio:r.nickname, gross:r.boxOfficeTotal || 0}))].sort((a,b) => b.gross - a.gross);
        const history = (s.historicalEvents || []).filter(e => e.year < s.gameYear ||
            (e.year === s.gameYear && e.month <= s.currentDate.getMonth() + 1)).map(e => {
                const source = window.HistoricalEvents?.getEventById(e.id);
                return { date:new Date(e.year,e.month - 1,1), title:e.title || source?.title || source?.modal?.title };
            }).filter(e => e.title).sort((a,b) => b.date - a.date).slice(0,3);
        const news = (s.competitionData?.industryNews || []).filter(e => e.message && when(e.timestamp) <= now &&
            now - when(e.timestamp) < 28 * 86400000).slice(-3).reverse();
        const notes = [companyNote(s, main.film)];
        const lastAward = (s.oscarCeremonies || []).filter(c => c.year <= s.gameYear && c.playerNominations).slice(-1)[0];
        if (lastAward) notes.push({ headline:'Academy returns', copy:s.studioName + ' took ' + count(lastAward.playerWins, 'award') +
            ' from ' + count(lastAward.playerNominations, 'nomination') + ' for the ' + lastAward.honoringYear + ' season.' });
        if (s.debtPaymentSchedule) {
            const schedule = s.debtPaymentSchedule;
            notes.unshift({ headline:'The estate account', copy:s.debt > 0 ? cash(s.debt) + ' remains outstanding. The next ' +
                cash(Math.min(schedule.amount,s.debt)) + ' instalment falls due in ' +
                count(Math.max(0,schedule.nextPayment - (s.gameWeek - 1)), 'week') + '.' : 'The estate debt has been paid in full.' });
        }
        const active = rivals.filter(r => r.activeProductions?.length).map(r => ({studio:r.nickname, film:r.activeProductions[0].title}));
        const published = runs.filter(r => r.week > 0 && r.strategy !== 'states_rights').slice(0,5);
        if (main.film) {
            const {id,title,genre,screening,sourceTitle} = main.film;
            main.film = {id,title,genre,screening,sourceTitle};
        }
        const scripts = (s.availableScripts || []).filter(sc => sc.available !== false && !sc.optioned)
            .slice(0,4).map(sc => [sc.title, sc.genre, sc.budget]);
        return {
            scripts, date:short(s.currentDate), issue:s.gameWeek, masthead:'The Coast Record', mainHeadline:main,
            industryNews:news, historicalNews:history, gossipColumn:notes.filter(Boolean),
            boxOfficeSection:{ player:published, rivals:rivalFilms, studios:combined }, active
        };
    }

    function html(n) {
        const main = n.mainHeadline, f = main.film, sheet = n.boxOfficeSection;
        const slip = f?.screening;
        const picture = f && window.DashboardUI?.art ? window.DashboardUI.art(f) : '';
        const illustration = picture ? '<figure>' + picture + '<figcaption>' + esc(f.title) + ' · ' + esc(f.genre) + '</figcaption></figure>' : '';
        const table = (label, rows, note) => rows.length ? '<section><h3>' + label + '</h3>' +
            rows.map(([name, by, number, cls]) => '<div class="tr-amount ' + (cls || '') + '"><div>' + esc(name) +
                (by ? '<small>' + esc(by) + '</small>' : '') + '</div><b>' + esc(cash(number)) + '</b></div>').join('') +
            (note ? '<p class="tr-note">' + esc(note) + '</p>' : '') + '</section>' : '';
        const local = table('Studio ticket ledger', sheet.player.map(r => [r.title, r.complete ? 'Final gross' : 'Through week ' + r.week, r.gross]));
        const other = table('Across town', sheet.rivals.map(x => [x.title, x.studio + ' · ' + short(x.date), x.gross]),
            'Rivals report full runs at release.');
        const totals = sheet.studios.some(x => x.gross) ? table('Gross since opening', sheet.studios.map(x =>
            [x.studio, '', x.gross, x.own ? 'tr-own' : '']), 'Ticket sales to date. Excludes regional rights and ancillary income.') : '';
        const wire = n.industryNews.map(item => '<p><strong>' + esc(short(item.timestamp)) + '</strong> &nbsp;' +
            esc(item.message) + '</p>').join('');
        const stages = n.active.map(x => '<p><b>' + esc(x.studio) + '</b> &nbsp; ' + esc(x.film) + '</p>').join('');
        return '<div class="tr-rail"><span>West Coast edition</span><button type="button" class="newspaper-close">Close &nbsp; ×</button></div>' +
            '<article><div class="tr-flag" id="tr-name">' + esc(n.masthead) + '</div>' +
            '<div class="tr-stamp"><span>No. ' + esc(n.issue) + '</span><span>Los Angeles &nbsp; · &nbsp; ' + esc(n.date) + '</span><span>Trade weekly</span></div>' +
            '<div class="tr-columns"><main><div class="tr-brow">' + esc(main.kicker) + '</div><h2>' + esc(main.headline) + '</h2>' +
            '<div class="tr-cover">' + illustration + '<div><p>' + esc(main.copy) + '</p>' +
            '<button class="tr-read" type="button">' + esc(main.link) + ' &nbsp;→</button></div></div>' +
            (slip?.response ? '<blockquote>“' + esc(slip.response) + '”<cite>From a preview card · ' + esc(f.title) + '</cite></blockquote>' : '') +
            n.gossipColumn.map(g => '<section><h4>' + esc(g.headline) + '</h4><p>' + esc(g.copy) + '</p></section>').join('') +
            (wire ? '<section><h3>Studio wire</h3>' + wire + '</section>' : '') + '</main>' +
            '<aside>' + local + other + totals +
            (!local && !other ? table('On the market', n.scripts, 'Script budget before cast and additional costs.') : '') +
            (stages ? '<section><h3>In production elsewhere</h3>' + stages + '</section>' : '') +
            (n.historicalNews.length ? '<section><h3>Recent history</h3>' + n.historicalNews.map(item =>
                '<p><b>' + esc(item.date.toLocaleDateString('en-US',{month:'short',year:'numeric'})) + '</b> &nbsp;' +
                esc(item.title) + '</p>').join('') + '</section>' : '') + '</aside></div></article>';
    }

    function closeNewspaper() {
        const node = document.getElementById('newspaper-modal');
        if (!node) return;
        if (node.open && node.close) node.close();
        node.remove();
    }

    function showNewspaper(s = current()) {
        closeNewspaper();
        const issue = generateNewspaper(s);
        const modal = document.createElement('dialog');
        modal.id = 'newspaper-modal';
        modal.setAttribute('aria-labelledby','tr-name');
        modal.innerHTML = html(issue);
        modal.querySelector('.newspaper-close').onclick = closeNewspaper;
        modal.querySelector('.tr-read').onclick = () => {
            const {film, section} = issue.mainHeadline;
            closeNewspaper();
            if (section) window.DashboardUI.showSection(section);
            else if (film) window.ReleaseDesk.open(film.id);
        };
        modal.addEventListener('cancel', e => { e.preventDefault(); closeNewspaper(); });
        modal.addEventListener('keydown', e => {
            e.stopPropagation();
            if (e.key === 'Escape') { e.preventDefault(); closeNewspaper(); }
        });
        document.body.appendChild(modal);
        if (modal.showModal) modal.showModal();
        else modal.setAttribute('open', '');
        window.AudioSystem?.playSFX?.('newspaper');
    }

    return { generateNewspaper, showNewspaper, closeNewspaper };
})();
