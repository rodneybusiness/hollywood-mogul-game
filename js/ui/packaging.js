/** The studio's live cost sheet. No money moves until the final signature. */
window.Packaging = (function () {
    'use strict';

    const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const money = n => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US');
    const signed = n => n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0';
    const unit = n => n === 1 ? 'week' : 'weeks';

    // For the downside case, assume no incoming receipts, current
    // overhead and current debt service through a small opening. A 4.3-week
    // month approximation can miss a payroll when signing late in the month.
    function reserveAtOpening(q, state, prints) {
        const wrap = new Date(state.currentDate);
        wrap.setDate(wrap.getDate() + q.weeks * 7);
        const months = 12 * (wrap.getFullYear() - state.currentDate.getFullYear()) +
            wrap.getMonth() - state.currentDate.getMonth();
        const monthly = (window.FinancialSystem?.calculateTotalMonthlyPayments(state) || 0) + state.monthlyBurn;
        const due = state.debtPaymentSchedule;
        const through = state.gameWeek - 1 + q.weeks;
        const estate = due && due.frequency > 0 && through >= due.nextPayment
            ? Math.min(state.debt, (1 + Math.floor((through - due.nextPayment) / due.frequency)) * due.amount) : 0;
        return { balance: q.cashAfter - (months * monthly + estate + prints), months, monthly, estate,
            tooLate: wrap.getFullYear() >= window.GameConstants.TIME.GAME_END_YEAR };
    }

    function recommendations(list) {
        const house = list.find(t => t.isHouse);
        const best = list.find(t => t.isContractPlayer);
        const available = list.filter(t => t.totalCost);
        const pool = available.some(t => t.genreMatch) ? available.filter(t => t.genreMatch) : available;
        const value = pool.slice().sort((a, b) => a.totalCost - b.totalCost)[0];
        return [ ['House', house], [best ? 'Contract' : 'Value', best || value], ['Top bill', pool[0]] ]
            .filter(([, t]) => t);
    }

    function roleCard(label, role) {
        return '<div class="pkg-role"><div class="pkg-caption"><label for="pkg-' + role + '">' +
            label + '</label><b data-fee></b></div><select id="pkg-' + role + '" data-role="' + role +
            '"></select><div class="pkg-card"><div data-face-of></div><div><p></p><div class="pkg-stats"></div>' +
            '<div class="pkg-credit" hidden></div></div></div><div class="pkg-picks"></div></div>';
    }

    function renderRole(dialog, type, people, artist) {
        const select = dialog.querySelector('#pkg-' + type);
        const card = select.parentElement;
        const category = p => p.isHouse ? 'Studio company' : p.isContractPlayer ? 'Under contract' :
            p.genreMatch ? 'Genre specialists' : 'Other bookings';
        const groups = new Map();
        for (const p of people) {
            const key = category(p);
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(p);
        }
        select.innerHTML = Array.from(groups, ([key, list]) =>
            '<optgroup label="' + key + '">' + list.map(p =>
                '<option value="' + esc(p.id) + '">' + esc(p.name) +
                ' · ' + (type === 'actor' ? 'Draw ' + signed(p.power - 50) + '%' : 'Skill ' + p.ability) +
                (p.totalCost ? ' · ' + money(p.totalCost) : '') + '</option>').join('') + '</optgroup>'
        ).join('');
        select.value = artist.id;
        card.querySelector('[data-fee]').textContent = artist.totalCost ? money(artist.totalCost) :
            artist.isLegendary ? '+30% shoot' : artist.isContractPlayer ? 'On salary' : 'Included';
        card.querySelector('.pkg-picks').innerHTML = recommendations(people).map(([key, p]) =>
            '<button type="button" data-key="' + type + 'Id" data-id="' + esc(p.id) +
            '" aria-pressed="' + (p.id === artist.id) + '" title="' + esc(p.name + ' · ' + money(p.totalCost)) +
            '">' + window.Faces.html(p) + '<span>' + key + '</span></button>').join('');
        const portrait = card.querySelector('[data-face-of]');
        if (portrait.dataset.faceOf !== artist.id) {
            portrait.dataset.faceOf = artist.id;
            portrait.innerHTML = window.Faces.html(artist);
        }
        card.querySelector('.pkg-stats').textContent = (artist.genreMatch ? 'Genre match' : 'Against type') +
            '  ·  ' + (type === 'actor' ? 'Chemistry ' : 'Direction ') + artist.ability +
            (artist.gain ? '  ·  Trained +' + artist.gain : '') +
            (artist.loyalty ? '  ·  After the scandal ' + signed(artist.loyalty) : '');
        card.querySelector('p').textContent = artist.style;
        const last = window.HollywoodMogul.getGameState().completedFilms.slice().reverse().find(f =>
            (type === 'director' ? f.director?.talentId : f.leadActors?.[0]?.talentId) === artist.talentId);
        const credit = card.querySelector('.pkg-credit');
        credit.hidden = !last;
        if (last) credit.textContent = 'Last picture · ' + last.title + ' (' + (last.finalQuality || 0) + ')';
    }

    function open(scriptId) {
        const game = window.HollywoodMogul;
        const state = game.getGameState();
        const script = window.ScriptLibrary.getScriptById(scriptId);
        const production = window.ProductionSystem;
        const choices = { approach: 'classic', rewrite: false };
        const initial = production.quotePackage(scriptId, choices);
        if (!initial.director) {
            window.DashboardUI?.showNotification('Booking unavailable', initial.message, 'warning');
            return false;
        }
        if (document.getElementById('package-sheet')) return false;
        const prints = window.BoxOfficeSystem.termsFor('limited',state).marketingCost;
        const dialog = document.createElement('dialog');
        dialog.id = 'package-sheet';
        dialog.className = 'pkg-paper';
        dialog.setAttribute('aria-labelledby', 'pkg-title');
        dialog.innerHTML = `
            <header class="pkg-top">
              <div><div class="pkg-kicker">${esc(script.genre)} &nbsp; / &nbsp; Production order &nbsp; / &nbsp; ${state.gameYear}</div>
              <h2 id="pkg-title">${esc(script.title)}</h2></div>
              <button type="button" aria-label="Close production order" data-cancel>×</button>
            </header>
            <div class="pkg-main">
              <figure class="pkg-sheet"><div data-sheet></div><figcaption>Art department, first proof</figcaption></figure>
              <div class="pkg-order">
              <p class="pkg-logline">${esc(script.description || script.synopsis)}</p>
              ${script.letter ? `<div class="pkg-detail"><b>Personal project · ${esc(script.letter.from)}</b>
                <p>“${esc(script.letter.pitch)}”</p>After <i>${esc(script.letter.previous)}</i>, you have first refusal. Greenlight with this director and promise their ending for +4 quality. The studio cut can open up to two weeks sooner. Break the promise and lose 7 reputation and this director for 52 weeks.</div>` : ''}
              <div class="pkg-plans"  role="group" aria-label="Shooting plan">
                ${Object.entries(production.plans).map(([id, plan]) =>
                    `<button type="button" data-key="approach" data-id="${id}">
                    <strong>${plan.name}</strong><span>${id === 'classic' ? 'Base shoot' :
                        signed(Math.round(100 * (plan.factor - 1))) + '% shoot'}</span>
                    <span>${id === 'classic' ? 'Full schedule' : signed(plan.craft) + ' quality'}</span></button>`
                ).join('')}
              </div>
              <div class="pkg-team">${roleCard('Director', 'director')}${roleCard('Lead', 'actor')}</div>
              <div class="pkg-code" hidden>
                <strong>Production Code</strong><span></span>
                <label><input type="checkbox" id="pkg-rewrite"> Rewrite around the objection. Spend 50% more on revisions and one extra week to keep more of the original.</label>
              </div>
              <div class="pkg-detail" data-invoice></div>
              <details class="pkg-detail"><summary>What shapes the estimate?</summary>
                <div data-reserve></div><div data-craft></div>
                <div>Each house player earns two points for a finished film rated 75 or higher, up to twelve. The lead’s draw affects theatrical grosses. Both artists stay booked until wrap.</div>
              </details>
              </div>
            </div>
            <footer class="pkg-terms">
                <div class="pkg-totals" aria-live="polite"></div>
                <div class="pkg-sign"><div class="pkg-warning" role="status"></div>
                <button type="button" data-approve>Greenlight</button></div>
            </footer>`;
        document.body.appendChild(dialog);
        const el = selector => dialog.querySelector(selector);
        const approve = el('[data-approve]');
        function close() {
            if (dialog.close && dialog.open) dialog.close();
            dialog.remove();
        }
        function warn(text, danger) {
            el('.pkg-warning').textContent = text;
            el('.pkg-warning').classList.toggle('pkg-danger', !!danger);
        }
        function render(q = production.quotePackage(scriptId, choices)) {
            approve.disabled = !q.success;
            if (!q.director) {
                warn(q.message, true);
                return;
            }
            const previous = document.activeElement?.closest('.pkg-picks button');
            const focusTarget = previous ? [previous.dataset.key, previous.dataset.id] : null;
            for (const button of dialog.querySelectorAll('button[data-key="approach"]')) {
                button.setAttribute('aria-pressed', String(button.dataset.id === q.approach));
            }
            renderRole(dialog, 'director', q.directors, q.director);
            if (script.letter) {
                el('#pkg-director').disabled = true;
                el('#pkg-director').parentElement.querySelector('.pkg-picks').hidden = true;
            }
            renderRole(dialog, 'actor', q.actors, q.actor);
            el('[data-sheet]').innerHTML = window.OneSheet.sheet(script, { star: q.actor.name, director: q.director.name });
            if (focusTarget) Array.from(dialog.querySelectorAll('.pkg-picks button')).find(b =>
                b.dataset.key === focusTarget[0] && b.dataset.id === focusTarget[1])?.focus({ preventScroll: true });
            if (q.code.issues.length) {
                el('.pkg-code').hidden = false;
                el('.pkg-code span').textContent = ' · ' + q.code.issues.map(v => v.type.replace(/_/g, ' ')).join(', ') +
                    '  /  ' + money(q.code.cost) + '  ·  ' + signed(q.code.craft) + ' quality  ·  +' +
                    q.code.weeks + ' ' + unit(q.code.weeks);
            }
            const lot = q.lotFactor < 1 ? ' (lot saves ' + Math.round((1 - q.lotFactor) * 100) + '%)' : '';
            el('[data-invoice]').textContent = 'Shoot ' + money(q.negativeCost) + lot + '  +  fees ' + money(q.fees) +
                (q.code.cost ? '  +  edits ' + money(q.code.cost) : '') + '  ·  Due now. Marketing comes later.';
            el('[data-craft]').textContent = 'On screen ' + q.foundation + ' (80% of script + 4)  ·  Plan ' + signed(q.plan.craft) +
                (script.letter ? '  ·  Personal project +4' : '') + '  ·  Team ' + signed(q.teamCraft) + '  ·  Lot & tech ' + signed(q.lotCraft + q.techCraft) +
                (q.code.cost ? '  ·  Code ' + signed(q.code.craft) : '') + '. The shoot and final cut can change this.';
            el('.pkg-totals').innerHTML = [
                ['Quality est.', q.quality + '/100'], ['To wrap', q.weeks + ' wk'],
                ['Cash left', money(q.cashAfter)], ['Runway', Math.max(0, q.runway) + ' wk']
            ].map(([label, value]) => '<div>' + label + '<b>' + value + '</b></div>').join('');
            approve.textContent = 'Greenlight · ' + money(q.cost);
            const r = reserveAtOpening(q, state, prints);
            el('[data-reserve]').textContent = 'Runway covers overhead only. The opening estimate sets aside ' +
                r.months + ' monthly payments of ' + money(r.monthly) + ' for overhead and loans' +
                (r.estate ? ', ' + money(r.estate) + ' for the estate' : '') +
                ' and ' + money(prints) + ' for limited release at current rates. It excludes new receipts and overruns.';
            const warning = r.tooLate ? 'This picture would wrap after the 1949 deadline.' :
                r.balance < 0 ? 'A limited opening may leave you ' + money(-r.balance) + ' short without new receipts.' :
                'After bills and a limited opening, about ' + money(r.balance) + ' left before new receipts.';
            warn(q.message || warning, r.balance < state.monthlyBurn || !q.success || r.tooLate);
        }

        dialog.addEventListener('keydown', e => e.stopPropagation());
        dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
        dialog.addEventListener('change', e => {
            if (e.target.dataset.role) choices[e.target.dataset.role + 'Id'] = e.target.value;
            else if (e.target.id === 'pkg-rewrite') choices.rewrite = e.target.checked;
            render();
        });
        dialog.addEventListener('click', e => {
            const btn = e.target.closest('button');
            if (!btn) return;
            if (btn.hasAttribute('data-cancel')) return close();
            if (btn.dataset.key) {
                choices[btn.dataset.key] = btn.dataset.id;
                render();
            } else if (btn === approve && !btn.disabled) {
                if (state !== game.getGameState()) return close();
                const result = production.greenlightScript(scriptId, choices);
                if (!result.success) { warn(result.message, true); return; }
                close();
                window.DashboardUI.showSection('dashboard');
                window.EventBus?.emit('state:changed', state);
                if (window.SaveLoadSystem?.isIronmanMode?.()) window.SaveLoadSystem.ironmanSave(state);
            }
        });
        render(initial);
        if (dialog.showModal) dialog.showModal();
        else dialog.setAttribute('open', '');
        return true;
    }

    return {open};
})();
