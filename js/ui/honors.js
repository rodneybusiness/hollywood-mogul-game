/**
 * The Academy ballot and the studio's permanent record.
 * Viewing a result is read-only. The year has already been scored once.
 */
window.Honors = (function () {
    'use strict';

    const academy = window.AwardsSystem;
    const awards = window.AchievementSystem;
    const cash = amount => '$' + Math.round(amount).toLocaleString('en-US');
    const escape = value => String(value ?? '').replace(/[&<>"']/g,
        char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[char]);
    const count = (n, noun, plural = noun + 's') => escape(n) + ' ' + (n === 1 ? noun : plural);
    let filter = 'all';
    let picked = null;

    function ballotReport(ceremony, screening) {
        const changes = ceremony.screeningChanges;
        const miss = ceremony.closestMiss;
        if (screening && changes) {
            const title = '<i>' + escape(screening.title) + '</i>';
            const effect = changes.length ? title + ' picked up ' + count(changes.length, 'nomination') +
                ' thanks to your screening.' : 'Screening ' + title + ' left the list of nominees unchanged.';
            return '<div class="honor-swing"><b>' + cash(screening.cost) + ' screening</b> ' + effect +
                changes.map(row => '<p>' + escape(row.category) + ' · In place of <i>' +
                    escape(row.displaced) + '</i></p>').join('') + '</div>';
        }
        if (!miss) return '';
        return '<p class="honor-swing"><b>Closest miss</b> <i>' + escape(miss.title) + '</i> fell ' +
            count(miss.places, 'place') + ' short of a nomination for ' + escape(miss.category) + '.' +
            (miss.withinReach ? ' A private screening would have put it on the ballot.' : '') + '</p>';
    }

    function showCeremony(ceremony, replay = false, container) {
        if (!ceremony || !ceremony.winners) return;
        const card = document.createElement('section');
        card.className = 'honor-program o-sheet';
        const wins = ceremony.playerWins || 0;
        const nominations = ceremony.playerNominations || 0;
        const entries = Object.values(academy.CATEGORIES)
            .filter(cat => ceremony.winners[cat.id]).reverse();
        const contenders = entries.filter(cat => ceremony.nominations?.[cat.id]?.some(f => !f.isRival));
        const historical = academy.HISTORICAL_WINNERS[ceremony.honoringYear];
        const screening = window.HollywoodMogul.getGameState().awardCampaigns?.[ceremony.honoringYear];
        // A live ceremony is held on the stage. The count waits on the desk behind it.
        const staged = !replay && !container && window.HollywoodMogul.getGameState().interactiveCuts && window.AcademyNight;
        let position = replay || staged || !contenders.length ? contenders.length : -1;

        function draw() {
            const done = position >= contenders.length;
            const cat = !done && contenders[Math.max(0, position)];
            const shortlist = cat ? ceremony.nominations[cat.id] : [];
            const winner = cat && ceremony.winners[cat.id];
            const victory = winner && !winner.isRival;
            const isLast = position + 1 === contenders.length;
            const lines = ceremony.reputationGain ? ' · +' + escape(ceremony.reputationGain) + ' reputation' : '';
            const principal = ceremony.winners.best_picture;
            card.innerHTML = `
                <div class="honor-eyebrow">Academy Awards &nbsp; ◆ &nbsp; ${escape(ceremony.year)}</div>
                <h2>${done ? 'The final count' : position < 0 ? 'Before the envelopes open' : escape(cat.name)}</h2>
                <p aria-live="polite">${done ?
                    count(wins, 'win') + ' from ' + count(nominations, 'nomination') + lines :
                    position < 0 ? 'Your studio has ' + count(nominations, 'nomination') + ' in ' +
                        count(contenders.length, 'category', 'categories') + '.' :
                        'Envelope ' + (position + 1) + ' of ' + contenders.length}</p>
                ${done ? `
                    <div class="honor-marquee">
                        <small>Best Picture${principal?.isRival ? '' : '  ·  Your studio'}</small>
                        <strong>${escape(principal?.title)}</strong>
                    </div>
                    ${ballotReport(ceremony, screening)}
                    <div class="honor-results">${entries.map(item => {
                        const f = ceremony.winners[item.id];
                        return `<details ${f.isRival ? '' : 'class="honor-win"'}>
                            <summary>${escape(item.name)} · <b>${escape(f.title)}</b>${f.isRival ? '' : ' ★'}</summary>
                            ${(ceremony.nominations?.[item.id] || []).map(n => `<p>
                            ${n.id === f.id ? '★ ' : ''}${escape(n.person ? n.person + ' · ' : '')}${escape(n.title)}
                            <small>${n.isRival ? escape(n.studio) : 'Your studio'}</small></p>`).join('')}
                        </details>`;
                    }).join('')}</div>
                    ${historical ? `<p class="honor-footnote">From the Academy archive · The actual ${escape(ceremony.year)}
                        picture winner was <i>${escape(historical.best_picture)}</i>.</p>` : ''}
                ` : position < 0 ? `
                    <div class="honor-shortlist">${contenders.map(item =>
                        `<p>${escape(item.name)} <b>${ceremony.nominations[item.id].filter(f => !f.isRival)
                            .map(f => escape(f.title)).join(' · ')}</b></p>`).join('')}</div>
                ` : `
                    <div class="honor-marquee ${victory ? 'honor-victory' : ''}">
                        <small>${victory ? '★  Your studio wins' : 'Winner  ·  ' + escape(winner.studio)}</small>
                        <strong>${escape(winner.title)}</strong>
                        ${winner.person ? `<span>${escape(winner.person)}</span>` : ''}
                    </div>
                    <p>Also nominated</p>
                    <div class="honor-shortlist">${shortlist.filter(f => f.id !== winner.id)
                        .map(f => `<p>${escape(f.title)} <b>${f.isRival ? escape(f.studio) : 'Your studio'}</b></p>`).join('')}</div>
                `}
                <div class="honor-actions">
                    <button type="button" data-honor="next">${done ? 'Close' :
                        position < 0 ? 'Open first envelope' : isLast ? 'Final count' : 'Next envelope'}</button>
                    ${done ? '' : '<button type="button" data-honor="skip">All results</button>'}
                </div>`;
        }
        card.onclick = event => {
            const action = event.target.closest('[data-honor]')?.dataset.honor;
            if (!action) return;
            if (position >= contenders.length) {
                window.HollywoodMogul.closeModal();
                return;
            }
            position = action === 'skip' ? contenders.length : position + 1;
            draw();
            card.closest('#modal-content')?.scrollTo?.(0, 0);
            card.querySelector('[data-honor="next"]').focus({ preventScroll: true });
            const winner = ceremony.winners[contenders[position]?.id];
            if (winner && !winner.isRival) window.AudioSystem?.playSFX?.('applause');
        };
        draw();
        if (container) {
            card.querySelector('.honor-actions').remove();
            container.appendChild(card);
        } else {
            window.HollywoodMogul.showModal(card, staged && { onShow: () => {
                window.AcademyNight.attend(ceremony, { done: () => card.querySelector('[data-honor="next"]')?.focus({ preventScroll: true }) })
                    .catch(() => window.Stage.open?.close());
            } });
        }
    }

    function campaignPanel(state) {
        const season = state.gameYear;
        const films = academy.getEligibleFilms(state, season);
        const booked = state.awardCampaigns?.[season];
        const fee = academy.CAMPAIGN_FEE;
        const title = '<div class="honor-eyebrow">' + season + ' releases · Academy ballot</div>';
        if (booked) return title + `<h3>${escape(booked.title)}</h3>
            <p role="status">Private screening booked. The studio spent ${cash(booked.cost)} to put this title in front of voters.
            Every theatrical release still competes.</p>`;
        if (!films.length) return title + `<h3>For your consideration</h3>
            <p>Open a picture in theaters to qualify. Each year you may spend ${cash(fee)} on one private screening
            before December ends. Regional rights sales stay off your ballot.</p>`;
        const active = films.find(f => String(f.id) === picked) || films[films.length - 1];
        const member = active.leadActors?.[0];
        const role = member?.name ? escape(member.name) + ' · ' : '';
        return title + `<h3>Who gets the screening?</h3>
            <p>Once this season, improve one film’s shot at nominations. The studio pays the bill.
            The final vote is unaffected.</p>
            <div class="honor-form">
                <select aria-label="Choose a picture for the screening" id="honor-candidate">
                    ${films.map(f => `<option value="${escape(f.id)}" ${f === active ? 'selected' : ''}>${escape(f.title)}</option>`).join('')}
                </select>
                <button type="button" data-screen="${escape(active.id)}" ${state.cash < fee || state.gameEnded ? 'disabled' : ''}>
                    Book for ${cash(fee)}</button>
            </div>
            <p class="honor-footnote">${role}Picture ${Math.round(active.finalQuality ?? 50)} · Script ${Math.round(active.scriptQuality ?? 50)}
                · Direction ${Math.round(active.directorSkill ?? 70)} · ${state.cash >= fee ?
                    cash(state.cash - fee) + ' left after booking' : 'Insufficient cash'}</p>`;
    }

    function archive(state) {
        const history = academy.ceremonies(state).slice().reverse();
        if (!history.length) return '';
        return `<div class="honor-archive"><div class="honor-eyebrow">Ceremony archive · View ballots</div>
            ${history.map(c => `<button type="button" data-ballot="${escape(c.year)}" ${c.winners ? '' : 'disabled'}>
            <b>${escape(c.year)}</b>
            <span>${escape(c.winners?.best_picture?.title || c.winner || 'Archive')}</span>
            <span>${count(c.playerWins || 0, 'win')} · ${count(c.playerNominations || 0, 'nomination')}</span>
            </button>`).join('')}</div>`;
    }

    function badges(section, state) {
        const records = new Map((state.achievementsUnlocked || []).map(item => [item.id, item]));
        const all = Object.values(awards.getAllAchievements());
        const shown = all.filter(a => filter === 'all' || (filter === 'secret' ? a.secret : a.category === filter));
        section.querySelectorAll('[data-category]').forEach(btn => {
            const selected = btn.dataset.category === filter;
            btn.setAttribute('aria-pressed', String(selected));
            btn.classList.toggle('active', selected);
        });
        const grid = section.querySelector('#achievements-grid');
        grid.innerHTML = shown.sort((a, b) =>
            (records.get(b.id)?.gameWeek ?? -1) - (records.get(a.id)?.gameWeek ?? -1)).map(a => {
                const record = records.get(a.id);
                const hidden = a.secret && !record;
                return `<article data-badge="${a.id}" class="${record ? 'honor-earned' : ''}">
                    <small>${record ? '★  Earned ' + escape(record.gameYear) : hidden ? 'Sealed' : 'Goal'} · ${a.points} pts</small>
                    <h4>${hidden ? 'Private file' : escape(a.title)}</h4>
                    <p>${hidden ? 'Revealed when earned.' : escape(a.description)}</p></article>`;
            }).join('');
    }

    function render() {
        const section = document.getElementById('achievements-section');
        if (!section) return;
        const state = window.HollywoodMogul.getGameState();
        const stats = academy.getStudioOscarStats(state);
        const progress = awards.getProgress();
        const overview = section.querySelector('#achievements-progress');
        overview.innerHTML = `
            <div class="honor-ledger">
                <div class="honor-counts"><div class="honor-eyebrow">The trophy case</div>
                    <strong>${count(stats.totalWins, 'Oscar')}</strong>
                    <span>${count(stats.totalNominations, 'nomination')}</span>
                    <hr>
                    <span>${progress.unlocked} of ${progress.total} milestones · ${awards.getTotalPoints()} pts</span>
                </div>
                <div class="honor-campaign">${campaignPanel(state)}</div>
            </div>
            <details class="honor-rules"><summary>How the ballot works</summary>
                <p>Every March the Academy considers the previous year’s theatrical releases. The epilogue counts the final 1949 ballot.
                A limited opening gives a small edge for nominations. A screening adds ${academy.CAMPAIGN_BOOST} points to the first ballot across eligible categories.</p>
                <p>Best Picture rewards craft, reviews and attendance. A strong director, script or lead can carry a category
                even when ticket sales disappoint. The technical prize favors musicals, westerns, adventure, war and horror.
                Each nomination raises reputation by one point and a win adds two more, up to ten per ceremony.</p>
            </details>
            ${archive(state)}
            <h3 class="honor-heading">Studio milestones</h3>`;
        section.onchange = e => {
            if (e.target.id !== 'honor-candidate') return;
            picked = e.target.value;
            section.querySelector('.honor-campaign').innerHTML = campaignPanel(state);
            section.querySelector('#honor-candidate')?.focus({ preventScroll: true });
        };
        section.onclick = e => {
            const btn = e.target.closest('button');
            if (!btn) return;
            const data = btn.dataset;
            if (data.category) {
                filter = data.category;
                badges(section, state);
            } else if (data.ballot) {
                showCeremony(academy.ceremonies(state).find(c => String(c.year) === data.ballot), true);
            } else if (data.screen) {
                if (academy.campaign(data.screen) && window.SaveLoadSystem?.isIronmanMode?.()) {
                    window.SaveLoadSystem.ironmanSave(state);
                }
                render();
            }
        };
        badges(section, state);
    }

    // The retrospective remains accessible after the end screen takes over.
    // Read only the saved films and the posted rentals, never run the sim.
    function openRetrospective(filmId) {
        if (document.querySelector('.hon-retro')) return;
        const state = window.HollywoodMogul.getGameState();
        const films = [...(state.completedFilms || []), ...(state.activeFilms || [])];
        const seasons = academy.ceremonies(state).filter(c => c.winners).slice().reverse();
        const books = films.map(f => f.distribution ? window.BoxOfficeSystem.getSettlement(f) : null);
        const dialog = document.createElement('dialog');
        dialog.className = 'hon-retro';
        dialog.setAttribute('aria-label', 'Studio retrospective');
        const direct = f => f.director?.name;
        const lead = f => f.leadActors?.[0]?.name || f.cast?.[0]?.name;
        const signedCash = n => (n < 0 ? '−' : '+') + cash(Math.abs(n));
        const year = f => academy.releaseYear(f) || (f.phase === 'COMPLETED' ? 'Unreleased' : 'In production');
        const link = (i, label) => `<button type="button" data-reel="${i}">${escape(label)}</button>`;
        const title = f => '<i>' + escape(f.title) + '</i>';

        function program() {
            const picks = new Map();
            const teams = new Map();
            films.forEach((film, i) => {
                if (film.finalQuality == null || !direct(film) || !lead(film)) return;
                const team = direct(film) + ' and ' + lead(film);
                if (!teams.has(team)) teams.set(team, []);
                teams.get(team).push(i);
            });
            const [duo, credits] = [...teams.entries()].sort((a,b) => b[1].length - a[1].length)[0] || [];
            let story = '';
            if (credits?.length > 1) {
                story = escape(duo) + ' made ' + credits.length + ' pictures together, from ' +
                    link(credits[0], films[credits[0]].title) + ' to ' +
                    link(credits.at(-1), films[credits.at(-1)].title) + '.';
            } else if (films.length) {
                const first = films.find(f => f.screening?.choice);
                story = first ? 'The first cut you signed off on, in ' + title(first) + ' — “' +
                    escape(first.screening.choice) + '”' : 'The first script you took a chance on was ' + title(films[0]) + '.';
            } else {
                story = 'The first reel is still blank. A greenlight puts a picture on the program.';
            }

            function pick(label, score, caption) {
                let best = -Infinity, index = -1;
                films.forEach((f,i) => {
                    const value = score(f, books[i]);
                    if (value > best) { best = value; index = i; }
                });
                if (index >= 0 && !picks.has(index)) picks.set(index, [label, caption(films[index], books[index])]);
            }
            pick('Academy favorite', f => f.oscarWins || -Infinity, f => count(f.oscarWins, 'win'));
            pick('Biggest audience', (_, r) => r?.gross || -Infinity, (_, r) => cash(r.gross) + ' gross');
            pick('The costly gamble', (_, r) => r?.complete && r.net < 0 ? -r.net : -Infinity,
                (_, r) => signedCash(r.net) + ' net');
            pick('Finest craft', f => f.finalQuality ?? -Infinity, f => 'Quality ' + Math.round(f.finalQuality));
            pick('The first reel', (_, r) => r ? 1 : -Infinity, f => escape(lead(f) || direct(f)));
            if (films.length && !picks.size) picks.set(0, ['On the lot', escape(direct(films[0]))]);
            const last = seasons[0];
            return `<div class="retro-title">
                <small>Studio retrospective · ${count(films.length, 'picture')}</small>
                <h2>${escape(state.studioName)}</h2><p>${story}</p>
                ${films.length && window.Newsreel.can() ? '<button type="button" data-career-reel>Run the newsreel’s story of the studio</button>' : ''}
                </div>
                <div class="retro-grid">${[...picks.entries()].slice(0,3).map(([i, [label, note]]) => `
                    <button type="button" data-reel="${i}">${window.OneSheet.sheet(films[i], { snipe: window.OneSheet.snipe(films[i]) })}
                    <span><small>${label}</small><b>${escape(films[i].title)}</b>
                    ${escape(year(films[i]))}${note ? ' · ' + note : ''}</span></button>`).join('')}</div>
                ${last ? `<button class="retro-last" type="button" data-panel="ballot">
                    ${escape(last.honoringYear)} releases · ${count(last.playerWins, 'win')} from
                    ${count(last.playerNominations, 'nomination')} &nbsp; View the ballot →</button>` : ''}`;
        }

        function picture(i) {
            const f = films[i], r = books[i], cut = f.screening;
            const together = films.findIndex((other, j) => j !== i && lead(f) && direct(f) &&
                direct(other) === direct(f) && lead(other) === lead(f));
            const prior = cut?.artistId ? films.findIndex(other =>
                other.screening?.artistId === cut.artistId && other.screening.week < cut.week) : -1;
            const cast = [...new Set([lead(f), ...(f.cast || []).map(a => a.name),
                ...(f.supportingCast || []).map(a => a.name)].filter(Boolean))];
            const ballot = seasons.findIndex(c => c.honoringYear === year(f));
            return `<div class="retro-focus">
                <div class="retro-print">${window.OneSheet.sheet(f, { snipe: window.OneSheet.snipe(f) })}
                    <div><small>${escape(year(f))} · ${escape(f.genre)}</small>
                    <h2>${escape(f.title)}</h2>
                    ${direct(f) ? '<p>Directed by <b>' + escape(direct(f)) + '</b></p>' : ''}
                    ${cast.length ? '<p>With ' + escape(cast.join(', ')) + '</p>' : ''}
                    ${f.finalQuality != null ? '<p>Final quality ' + Math.round(f.finalQuality) + ' / 100</p>' : ''}
                    </div>
                </div>
                <div class="retro-copy">
                    ${cut?.choice ? `<small>From the cutting room · ${escape(cut.artist || cut.role)}</small>
                        <blockquote>“${escape(cut.choice)}”</blockquote>
                        <p>${escape(cut.response)}</p>` : `<p>${escape(f.description || f.status)}</p>`}
                    ${(f.productionEvents || []).filter(e => e.text && e.type !== f.eventChoice?.title).map(e => `<p><b>${escape(e.type)}</b> · “${escape(e.text)}”</p>`).join('')}
                    ${f.eventChoice ? `<p><b>${escape(f.eventChoice.title)}</b> · You said, “${escape(f.eventChoice.choice)}” ${escape(f.eventChoice.outcome)}</p>` : ''}
                    ${f.letter?.reply ? `<p><b>${f.letter.kept?'Promise kept':'Studio recut'} · ${escape(f.letter.from)}</b> “${escape(f.letter.reply)}”</p>` : ''}
                    ${prior >= 0 ? '<p>You first backed ' + escape(cut.artist) + ' in the cutting room on ' +
                        link(prior, films[prior].title) + '.</p>' : together >= 0 ?
                        '<p>' + escape(direct(f)) + ' and ' + escape(lead(f)) + ' also worked together on ' +
                        link(together, films[together].title) + '.</p>' : ''}
                    ${r ? `<div class="retro-money"><small>${escape(r.headline)}</small>
                        <p>${r.strategy === 'states_rights' ? 'Rights sold for ' + cash(r.receipts) :
                            cash(r.gross) + ' at the box office · ' + cash(r.receipts + r.ancillary) + ' to the studio'}</p>
                        <b>${r.complete ? signedCash(r.net) + ' after production and marketing' :
                            'Open run · Week ' + escape(r.week)}</b></div>` : ''}
                    ${f.oscarNominations ? '<p>★ ' + count(f.oscarNominations, 'nomination') +
                        (f.oscarCategories?.length ? ' · Won ' + escape(f.oscarCategories.join(', ')) : '') + '</p>' : ''}
                    ${ballot >= 0 && r && r.strategy !== 'states_rights' ?
                        `<button type="button" data-season-index="${ballot}">Read the ${escape(year(f))} ballot →</button>` : ''}
                </div></div>`;
        }

        function show(panel, i = 0) {
            const list = panel === 'film' ? films : panel === 'ballot' ? seasons : [];
            const picker = list.length ? `<div class="retro-picker">
                <button type="button" data-step="-1" aria-label="Previous" ${i === 0 ? 'disabled' : ''}>←</button>
                <select aria-label="${panel === 'film' ? 'Picture' : 'Awards season'}">
                ${list.map((item,j) => `<option value="${j}" ${i === j ? 'selected' : ''}>
                    ${panel === 'film' ? escape(year(item)) + ' · ' + escape(item.title) :
                        escape(item.honoringYear) + ' releases'}</option>`).join('')}</select>
                <button type="button" data-step="1" aria-label="Next" ${i === list.length - 1 ? 'disabled' : ''}>→</button>
            </div>` : '';
            dialog.innerHTML = `<header>
                ${[['program','Program'], ['film','Pictures'], ['ballot','Ballots']].map(([id,label]) =>
                    `<button type="button" data-panel="${id}" aria-pressed="${panel === id}"
                        ${id === 'film' && !films.length || id === 'ballot' && !seasons.length ? 'disabled' : ''}>${label}</button>`).join('')}
                <button type="button" data-retro-close autofocus>Close</button>
            </header>${picker}
            <div class="retro-main">${panel === 'program' ? program() : panel === 'film' ? picture(i) : ''}</div>`;
            if (panel === 'ballot') showCeremony(seasons[i], true, dialog.querySelector('.retro-main'));
            dialog.onchange = e => show(panel, Number(e.target.value));
            dialog.onclick = e => {
                const btn = e.target.closest('button');
                if (!btn) return;
                const data = btn.dataset;
                if (data.panel) show(data.panel);
                else if (data.step) show(panel, i + Number(data.step));
                else if (data.reel != null) show('film', Number(data.reel));
                else if (data.seasonIndex != null) show('ballot', Number(data.seasonIndex));
                else if (data.retroClose != null) dialog.close ? dialog.close() : dialog.remove();
            };
            dialog.scrollTop = 0;
            if (dialog.open) {
                const target = dialog.querySelector('select') || dialog.querySelector('[aria-pressed="true"]');
                target.focus({preventScroll:true});
            }
        }
        const index = films.findIndex(f => filmId && String(f.id) === String(filmId));
        show(index < 0 ? 'program' : 'film', index < 0 ? 0 : index);
        dialog.onclose = () => dialog.remove();
        document.body.appendChild(dialog);
        if (dialog.showModal) dialog.showModal();
        else dialog.setAttribute('open', '');
    }

    document.addEventListener('click', e => {
        const button = e.target.closest?.('[data-retrospective], [data-career-reel]');
        if (!button) return;
        if (button.dataset.careerReel == null) openRetrospective(button.dataset.retrospective);
        else window.Newsreel.run(window.Newsreel.career(window.HollywoodMogul.getGameState()));
    });

    function clear() {
        picked = null;
        filter = 'all';
    }
    window.EventBus?.on('game:started', clear);
    window.EventBus?.on('game:loaded', clear);
    return { render, showCeremony, openRetrospective };
})();
