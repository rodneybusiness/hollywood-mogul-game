/* The slips that land on your desk: a press photograph, what has happened, and
   the things you could say about it. What a choice will do is printed under it,
   and once you have said it the slip tells you how it went. */
window.Slip = (() => {
    'use strict';
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const money = n => '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
    const signed = n => (n > 0 ? '+' : '−') + Math.abs(n);
    const MONTHS = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
    const dated = d => MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();

    /** The usual terms, money first. Each is [words, 1 for welcome or -1 for not]. */
    function terms({ cost = 0, weeks = 0, quality = 0, draw = 0, publicity = 0, reputation = 0, morale = 0 }) {
        const row = (n, word) => n ? [signed(n) + word, n] : null;
        return [
            cost ? [(cost > 0 ? money(cost) : 'Saves ' + money(cost)), -cost] : null,
            weeks ? [signed(weeks) + (Math.abs(weeks) === 1 ? ' week' : ' weeks'), -weeks] : null,
            row(quality, ' quality'), row(draw, '% draw'), row(publicity, ' publicity'), row(reputation, ' reputation'), row(morale, ' morale')
        ].filter(Boolean);
    }
    const chips = list => `<span class="slip-terms">${(list?.length ? list : [['Costs nothing', 0]]).map(([words, side]) =>
        `<i class="${side > 0 ? 'up' : side < 0 ? 'down' : ''}">${esc(words)}</i>`).join('')}</span>`;

    const picture = ({ photo, slug }) => photo ? `<figure class="slip-photo"><img src="${esc(window.ArtBank.path('press/' + photo + '.webp'))}" alt="">${
        slug ? `<figcaption>${esc(slug)}</figcaption>` : ''}</figure>` : '';

    /**
     * card: {photo, slug, kicker, title, text, wire, cash, choices:[{say, terms, cost}]}. `pick(i)` applies a
     * choice and returns how it went, or nothing if there is no more to say.
     */
    function show(card, pick) {
        const slip = document.createElement('section');
        slip.className = 'career-slip slip';
        const least = Math.min(...card.choices.map(c => Math.max(0, c.cost || 0)));
        slip.innerHTML = `${picture(card)}<div class="slip-copy"><small>${esc(card.kicker)}</small><h2>${esc(card.title)}</h2>
            <p class="${card.wire ? 'slip-wire' : ''}">${esc(card.text)}</p>
            ${card.choices.map((c, i) => `<button type="button" data-say="${i}"><b>${esc(c.say)}</b>${chips(c.terms)}</button>`).join('')}
            <small class="slip-cash"></small></div>`;
        const buttons = [...slip.querySelectorAll('[data-say]')];
        buttons.forEach((button, i) => button.onclick = () => {
            const news = pick(i);
            if (news) after(slip, card, card.choices[i], news);
        });
        window.HollywoodMogul.showModal(slip, {
            required: true,
            onShow() {
                // Whatever you can't pay for is off the table. If that is everything, the bank covers the cheapest.
                const cash = window.HollywoodMogul.getGameState().cash;
                buttons.forEach((button, i) => { const cost = card.choices[i].cost || 0; button.disabled = cost > least && cost > cash; });
                slip.querySelector('.slip-cash').textContent = 'Cash on hand  ·  ' + (cash < 0 ? '−' : '') + money(cash);
            }
        });
    }

    function after(slip, card, choice, news) {
        const done = document.createElement('section');
        done.className = 'career-slip slip slip-after';
        done.innerHTML = `${picture(card)}<div class="slip-copy"><small>${esc(card.kicker)}</small><p class="slip-said">${esc(choice.say)}</p>
            <h2>${esc(news.text)}</h2>${chips(news.terms || choice.terms)}<button type="button">${esc(news.go || 'Back to work')}</button></div>`;
        done.querySelector('button').onclick = () => window.HollywoodMogul.closeModal();
        window.HollywoodMogul.showModal(done, { replace: true });
    }

    return { show, terms, dated, money };
})();
