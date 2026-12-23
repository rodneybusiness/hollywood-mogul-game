/** Talent department. Filters survive clock updates and contract changes. */
window.TalentDesk = (function () {
    'use strict';
    const service = () => window.TalentManagement;
    const state = () => window.HollywoodMogul.getGameState();
    const by = id => document.getElementById(id);
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const money = n => '$' + n.toLocaleString('en-US');
    const caption = (name, person, type) =>
        '<div class="pkg-head">' + window.Faces.html({ id: person?.id, name }) + '<div><div class="pkg-byline">' + esc(type) +
        (person ? '  /  ' + (type === 'actor' ? 'Draw ' + (person.starPower >= 50 ? '+' : '') + (person.starPower - 50) + '%'
            : 'Skill ' + person.talent) : '') + '</div><h4>' + esc(name) + '</h4>' +
        (person?.style ? '<p>' + esc(person.style) + '</p>' : '') + '</div></div>';
    let filter = 'all';

    function recentCredit(id, s) {
        const films = s.completedFilms.filter(f => f.director?.talentId === id || f.leadActors?.[0]?.talentId === id);
        if (!films.length) return '';
        const recent = films.at(-1);
        return '<div class="pkg-history">' + films.length + (films.length === 1 ? ' credit' : ' credits') + ' · Last seen in ' +
            esc(recent.title) + ' (' + Math.round(recent.finalQuality || 0) + ')</div>';
    }

    function companyBook(s) {
        const book = document.querySelector('#talent-section .pkg-house') || Object.assign(document.createElement('details'), { open: true });
        const players = ['director','actor'].flatMap(type => service().companyTalent(type, s).map(p => {
            const busy = service().busyOn(p.id, s);
            const strength = type === 'director' ? 'Directs, skill ' + p.talent : 'Lead, draw +' + p.gain + '%';
            return '<div>' + window.Faces.html(p) + '<strong>' + esc(p.name) + '</strong><i>' + esc(p.style) + '</i>' + strength +
                '<br><span>' + esc(p.genres.join(' / ')) + '</span><br>' + (busy ? 'On ' + esc(busy.title) :
                    p.credits + (p.credits === 1 ? ' picture' : ' pictures')) + '</div>';
        }));
        book.className = 'pkg-house';
        book.innerHTML = '<summary>House company · ' + players.length + ' on the lot</summary>' +
            '<p>These players are included in your shooting budget. Each film rated 75 or higher raises a house director’s skill or a lead’s draw and chemistry by two points, up to twelve.</p>' +
            '<div class="pkg-lineup">' + players.join('') + '</div>';
        if (!book.isConnected) by('talent-section').querySelector('.section-header').after(book);
    }

    function updateTalentSection() {
        const s = state();
        const container = by('contract-players');
        const free = by('available-talent');
        if (!container || !free) return;
        const section = by('talent-section');
        section.querySelector('h2').textContent = 'The casting office';
        const titles = section.querySelectorAll('.panel-title');
        titles[0].textContent = 'Under contract';
        titles[1].textContent = 'The agency list';
        companyBook(s);
        const contracts = s.contractPlayers || [];
        const payroll = contracts.reduce((n, c) => n + (c.weeklyRate || 0) * 4, 0);
        const people = ['actor','director'].flatMap(type => service().available(type, s)
            .map(person => ({ ...person, type, power: person.talent || person.starPower })))
            .filter(p => !contracts.some(c => c.talentId === p.id));
        const intro = document.querySelector('#talent-section .section-description');
        const away = [...s.activeFilms,...s.completedFilms].filter(f=>f.letter?.awayUntil>s.gameWeek)
            .map(f=>f.letter.from + ' won’t work with you for ' + (f.letter.awayUntil-s.gameWeek) + ' more weeks after the recut of “' + f.title + '”.');
        if (intro) intro.textContent = 'A contract waives freelance fees and adds two points to skill or chemistry. Salaries continue between pictures. Base payroll now ' + money(payroll) + ' a month. ' + away.join(' ');
        container.innerHTML = contracts.length ? contracts.map(c => {
            const id = c.talentId || c.id;
            const busy = service().busyOn(id, s);
            const type = c.talentType || c.type;
            const person = type === 'actor' ? window.TalentRoster.getActorById(id) : window.TalentRoster.getDirectorById(id);
            return `<article class="pkg-player">
                ${caption(c.name, person, type)}
                <p>${c.isLegendary ? '+30% shoot · +20 quality' :
                    money(c.weeklyRate * 4) + ' / mo · ' + (c.monthsRemaining ?? c.yearsRemaining * 12) + ' months left'}</p>
                <div class="pkg-deal">${c.filmsCompleted || 0} wrapped · ${busy ? esc(busy.title) : 'Off set'}</div>
                ${!c.isLegendary && !busy ? '<button data-buyout="' + esc(id) + '">Buy out · ' + money(service().buyout(c)) + '</button>' : ''}
            </article>`;
        }).join('') : '<p class="pkg-empty">The house company is included in every budget. Sign a regular here or hire a freelancer when you cast a film.</p>';

        const filters = document.querySelectorAll('#talent-section .talent-filters button');
        for (const b of filters) {
            b.textContent = {all:'All', actor:'Actors', director:'Directors', 'a-list':'A-list'}[b.dataset.filter];
            b.classList.toggle('active', b.dataset.filter === filter);
            b.setAttribute('aria-pressed', String(b.dataset.filter === filter));
            b.onclick = () => { filter = b.dataset.filter; updateTalentSection(); };
        }
        const books = people.filter(p => filter === 'all' || filter === p.type || (filter === 'a-list' && p.power >= 85));
        books.sort((a, b) => b.power - a.power || a.name.localeCompare(b.name));
        free.innerHTML = books.map(t => {
            const salary = service().salaryFor(t, s);
            const button = years => `<button data-sign="${esc(t.id)}" data-type="${t.type}" data-term="${years}"
                ${s.cash < salary * 13 || s.gameYear + years - (s.currentDate.getMonth() === 0 ? 1 : 0) > t.availableTo ? 'disabled' : ''}>${years} yr · Sign</button>`;
            const booked = service().busyOn(t.id, s);
            return `<article class="pkg-player">
                ${caption(t.name, t, t.type)}
                <div class="pkg-genres">${esc(t.genres.join(' · '))}</div>
                ${recentCredit(t.id, s)}
                <div class="pkg-deal">${money(salary * 13)} to sign  +  ${money(salary * 4)} / mo</div>
                ${window.DirectorsLetters?.unavailable(s,t.id) ? '<div>Declining studio offers</div>' : booked ? '<div>On set · ' + esc(booked.title) + '</div>'
                    : '<div class="pkg-choices">' + button(1) + button(3) + '</div>'}
            </article>`;
        }).join('') || '<p class="pkg-empty">No further bookings available for this filter.</p>';
        free.onclick = e => {
            const button = e.target.closest('[data-sign]');
            if (button) signTalent(button.dataset.sign, button.dataset.type, Number(button.dataset.term));
        };
        container.onclick = e => {
            const button = e.target.closest('[data-buyout]');
            if (button) releaseContract(button.dataset.buyout);
        };
    }

    function confirmDeal(name, copy, label, proceed) {
        const owner = state();
        const panel = document.createElement('div');
        panel.className = 'pkg-incident';
        panel.innerHTML = `<small>Business affairs</small><h2>${esc(name)}</h2>
            <p>${esc(copy)}</p><button type="button">${label}</button><button type="button">Go back</button>`;
        const [confirm, cancel] = panel.querySelectorAll('button');
        cancel.onclick = () => window.HollywoodMogul.closeModal();
        confirm.onclick = () => {
            if (owner !== state()) return;
            const result = proceed();
            window.HollywoodMogul.closeModal();
            if (result.success) {
                updateTalentSection();
                window.EventBus?.emit('state:changed', owner);
                if (window.SaveLoadSystem?.isIronmanMode?.()) window.SaveLoadSystem.ironmanSave(owner);
            }
            window.DashboardUI?.showNotification(result.success ? 'Contract office' : 'Deal declined',
                result.message, result.success ? 'success' : 'warning');
        };
        window.HollywoodMogul.showModal(panel);
    }

    function signTalent(id, type, years) {
        const s = state();
        const person = service().available(type, s).find(p => p.id === id);
        if (!person) return;
        const salary = service().salaryFor(person, s);
        const bonus = salary * 13;
        confirmDeal(person.name, 'Pay ' + money(bonus) + ' now, then ' + money(salary * 4) +
            ' a month for ' + years * 12 + ' months. Base commitment ' +
            money(bonus + salary * 48 * years) + '. Inflation and labor costs can raise payroll. ' +
            'Cash after signing ' + money(s.cash - bonus) + '.', 'Sign for ' + years + (years === 1 ? ' year' : ' years'),
            () => service().signContract(id, type, years, s));
    }

    function releaseContract(id) {
        const s = state();
        const person = s.contractPlayers.find(p => p.talentId === id);
        if (!person) return;
        confirmDeal(person.name, 'Pay half the remaining base wages now. Releasing a player early costs five reputation points.',
            'Buy out · ' + money(service().buyout(person)), () => service().releaseFromContract(id, s));
    }

    window.EventBus?.on('game:started', () => { filter = 'all'; });
    return { updateTalentSection, signTalent, releaseContract };
})();
