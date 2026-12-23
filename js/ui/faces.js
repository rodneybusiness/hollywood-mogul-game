/* Portraits for everyone on the payroll. A face develops when its pack lands. */
window.Faces = (() => {
    'use strict';
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const idOf = who => String(who?.talentId || who?.id || '');
    const pack = id => id.startsWith('lot_') ? 'faces-house' :
        window.TalentRoster?.getDirectorById?.(id) ? 'faces-directors' : 'faces-actors';
    const initials = name => String(name || '').split(/\s+/).map(w => w[0]).join('').slice(0, 2);

    const waiting = new Set();

    function html(who, look = '') {
        const id = idOf(who), src = window.ArtBank.url(id);
        if (id && !src) order(pack(id));
        return `<span class="face ${look}" data-face="${esc(id)}" aria-hidden="true">${src ?
            `<img src="${src}" alt="">` : `<i>${esc(initials(who?.name))}</i>`}</span>`;
    }

    function order(name) {
        if (waiting.has(name)) return;
        waiting.add(name);
        window.ArtBank.need(name).then(ok => {
            waiting.delete(name);
            if (ok) develop();
        });
    }

    function develop(root = document) {
        for (const frame of root.querySelectorAll('.face[data-face]')) {
            const src = !frame.querySelector('img') && window.ArtBank.url(frame.dataset.face);
            if (src) frame.innerHTML = `<img class="face-new" src="${src}" alt="">`;
        }
    }

    return { html, develop, pack, idOf };
})();
