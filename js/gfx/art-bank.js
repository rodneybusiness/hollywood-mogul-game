/* The vault. Footage, portraits and records arrive as scripts, on demand, so a
   copy of the game opened straight from disk can still show and play them. */
window.ArtBank = (() => {
    'use strict';
    const prints = Object.create(null), filed = Object.create(null);
    const asked = new Map(), arrived = new Set(), images = new Map();

    function add(pack, table) {
        Object.assign(prints, table);
        arrived.add(pack);
    }

    /** Resolves true once everything in the pack is here. 'audio/menu' is a record; a bare name is art. */
    function need(pack) {
        if (arrived.has(pack)) return Promise.resolve(true);
        if (!asked.has(pack)) asked.set(pack, new Promise(done => {
            const tag = document.createElement('script'), aboard = document.getElementById('pack/' + pack);
            if (aboard) {
                tag.textContent = aboard.textContent;
                aboard.remove();
                document.head.appendChild(tag).remove();
                return done(arrived.has(pack));
            }
            tag.src = 'assets/' + (pack.includes('/') ? pack : 'art/' + pack) + '.js';
            tag.onload = () => done(arrived.has(pack));
            tag.onerror = () => { asked.delete(pack); tag.remove(); done(false); };
            document.head.appendChild(tag);
        }));
        return asked.get(pack);
    }

    const data = key => prints[key];
    const url = key => prints[key] ? 'data:image/webp;base64,' + prints[key] : '';

    /** A decoded image, or null if the vault has no such print. */
    function image(key) {
        if (!prints[key]) return Promise.resolve(null);
        if (!images.has(key)) images.set(key, new Promise(done => {
            const picture = new Image();
            picture.onload = () => done(picture);
            picture.onerror = () => done(null);
            picture.src = url(key);
        }));
        return images.get(key);
    }

    /** The one-file copy of the game carries its pictures inside, and its packs as scripts nobody has run yet. */
    function file(table) { Object.assign(filed, table); }
    const path = name => filed[name] || 'assets/images/' + name;

    return { add, need, data, url, image, file, path };
})();
