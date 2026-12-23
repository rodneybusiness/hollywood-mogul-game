/**
 * The lot on the page. Points the camera at whichever department is open,
 * hangs a sign over whatever the pointer is on, and tells the lot when time
 * passes, a picture starts or a wall goes up. Without WebGL2 the painted
 * palace stands in and every department still works.
 */
window.LotStage = (() => {
    'use strict';
    const by = id => document.getElementById(id);
    const state = () => HollywoodMogul.getGameState();
    const VIEW = {
        dashboard: 'office',
        studio: 'lot',
        scripts: 'writers',
        talent: 'casting',
        archive: 'palace',
        finances: 'admin',
        timeline: 'hills',
        achievements: 'night'
    };
    let lot = null,
        section = 'dashboard',
        atGate = false,
        returning = null,
        typing = null,
        signs = [],
        hovered = null;

    function mount() {
        const host = by('lot-stage');
        if (!host || lot || !window.LotView || !window.WebGL2RenderingContext)
            return void document.body.classList.add('no-lot');
        try {
            const headroom = () =>
                by('game-navigation').getBoundingClientRect().bottom - host.getBoundingClientRect().top;
            lot = LotView.create(host, { onPick, onHover, onLost, onFrame, headroom });
        } catch (error) {
            lot = null;
            host.querySelector('canvas')?.remove();
        }
        document.body.classList.toggle('no-lot', !lot);
        if (!lot) return;
        lot.sync(state(), true);
        lot.shoot(atGate ? 'title' : VIEW[section], 0);
    }

    /* ---------------- Signs over the buildings ---------------- */
    const offers = s => Object.values(StudioLotSystem.getAvailableFacilities(s)).flat();
    const brief = n => (n >= 1e6 ? '$' + (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M' : '$' + Math.round(n / 1000) + 'k');
    function describe(part) {
        const s = state();
        if (part.plot) {
            const x = offers(s).find(o => o.id === part.plot);
            return (
                x && [
                    x.name,
                    !x.meetsRequirements
                        ? x.requirementMessage
                        : x.canAfford
                          ? 'Build for ' + brief(x.cost)
                          : brief(x.cost - s.cash) + ' short of ' + brief(x.cost)
                ]
            );
        }
        if (part.stage) {
            const bays = Object.entries(lot.now.boards).filter(([n]) => lot.part('bay' + n)?.of === part.id);
            return [
                part.label,
                bays.length
                    ? bays.map(([, b]) => b.title + ' · ' + b.note.toLowerCase()).join(' / ')
                    : 'Dark. It costs the same either way'
            ];
        }
        if (part.id === 'palace' && lot.now.mine)
            return [part.label, (lot.now.fresh ? 'Opening ' : 'Playing ') + lot.now.mine.title];
        const own = StudioLotSystem.getOwnedFacilities(s),
            mine = [...own.backlots, ...own.specialFacilities].find(o => o.id === part.id);
        return [
            part.label,
            part.hint || (mine?.maintenanceCost ? brief(mine.maintenanceCost) + ' a month to keep up' : 'Paid for')
        ];
    }
    function onHover(part) {
        const tag = by('lot-tag');
        hovered = part;
        const words = part && !atGate && describe(part);
        tag.hidden = !words;
        if (!words) return;
        tag.replaceChildren(
            Object.assign(document.createElement('b'), { textContent: words[0] }),
            Object.assign(document.createElement('span'), { textContent: words[1] })
        );
        place(tag, part);
    }
    // Signs hang in the window, which starts below the header.
    function place(node, part) {
        const [x, y, ahead] = lot.where(part),
            stage = by('lot-stage').getBoundingClientRect(),
            box = by('lot-window').getBoundingClientRect();
        const top = y - (box.top - stage.top),
            wide = node.offsetWidth / 2 + 6;
        node.style.transform = `translate(${Math.round(Math.max(wide, Math.min(box.width - wide, x)))}px,${Math.round(Math.max(node.offsetHeight + 2, top))}px) translate(-50%,-100%)`;
        node.classList.toggle('away', !ahead || top > box.height + 10 || x < -40 || x > box.width + 40);
    }
    /** The words printed over the view from the office, line by line. */
    function headline() {
        const line = document.createRange();
        return [...document.querySelectorAll('#dashboard-section .o-hero > *')].map(node => {
            line.selectNodeContents(node);
            const { left, right, top, bottom } = line.getBoundingClientRect();
            return { left: left - 8, right: right + 8, top: top - 4, bottom };
        });
    }
    const adrift = new WeakSet();
    /** A sign moves up until it's clear of the headline and of any stage in front. */
    function spread() {
        const words = section === 'dashboard' ? headline() : [],
            ceiling = by('lot-window').getBoundingClientRect().top;
        const hung = signs
            .filter(([node]) => !node.classList.contains('away'))
            .map(([node]) => {
                const box = node.getBoundingClientRect();
                return { node, left: box.left, right: box.right, top: box.top, bottom: box.bottom };
            })
            .sort((a, b) => b.bottom - a.bottom);
        hung.forEach((sign, i) => {
            let up = 0;
            for (const below of [...words, ...hung.slice(0, i)].sort((a, b) => b.bottom - a.bottom))
                if (
                    sign.left < below.right + 4 &&
                    sign.right > below.left - 4 &&
                    sign.bottom - up > below.top - 4 &&
                    sign.top - up < below.bottom
                )
                    up = sign.bottom - below.top + 4;
            sign.top -= up;
            sign.bottom -= up;
            if (up) sign.node.style.transform += ` translateY(${-Math.round(up)}px)`;
            // Pushed this far off its roof, or out of a short window, it points at nothing. The board has the
            // picture too. One that has gone waits for real room, so a swaying camera can't make it blink.
            const lost = section === 'dashboard' && up > (adrift.has(sign.node) ? 60 : 84);
            adrift[lost ? 'add' : 'delete'](sign.node);
            if (lost || sign.top < ceiling) {
                sign.node.classList.add('away');
                sign.left = sign.right = -1e4;
            }
        });
    }
    function onFrame() {
        for (const [node, part] of signs) place(node, part);
        spread();
        if (hovered && !by('lot-tag').hidden) place(by('lot-tag'), hovered);
    }
    /** Price boards on the empty plots, and a slate over every stage at work. */
    function hang() {
        signs.forEach(([node]) => node.remove());
        signs = [];
        const s = state();
        if (!lot || atGate || !s.gameStarted) return;
        const sign = (part, title, line, kind, act, note) => {
            if (!part) return;
            const node = document.createElement('button');
            node.type = 'button';
            node.className = 'lot-sign ' + kind;
            node.onclick = act;
            node.append(Object.assign(document.createElement('b'), { textContent: title }));
            if (line) node.append(Object.assign(document.createElement('span'), { textContent: line }));
            if (note) node.append(Object.assign(document.createElement('i'), { textContent: note }));
            by('lot-window').append(node);
            signs.push([node, part]);
        };
        if (section === 'studio')
            for (const x of offers(s)) {
                const open = x.meetsRequirements && x.canAfford;
                sign(
                    lot.part('plot:' + x.id),
                    x.name,
                    open ? brief(x.cost) : '',
                    open ? 'open' : 'shut',
                    () => review(x.id),
                    describe(lot.part('plot:' + x.id))?.[1]
                );
            }
        if (section === 'dashboard' || section === 'studio')
            for (const [bay, b] of Object.entries(lot.now.boards)) {
                sign(
                    lot.part('bay' + bay),
                    b.title,
                    b.note,
                    b.live ? 'live' : 'slate',
                    () =>
                        document
                            .querySelector(`[data-office="production"][data-id="${CSS.escape(String(b.id))}"]`)
                            ?.click() ?? DashboardUI.showSection('dashboard')
                );
            }
        lot.redraw();
    }
    function review(id) {
        const x = offers(state()).find(o => o.id === id);
        if (!x) return;
        if (section !== 'studio') DashboardUI.showSection('studio');
        const button = document.querySelector(`#studio-management [data-buy][data-key="${x.key}"]`);
        if (button) button.click();
        else
            DashboardUI.showNotification(
                x.name,
                x.meetsRequirements ? brief(x.cost - state().cash) + ' short.' : x.requirementMessage + '.',
                'warning'
            );
    }

    /* ---------------- What the lot reports back ---------------- */
    function onPick(part) {
        if (atGate) return;
        window.AudioSystem?.playSFX?.('navigation');
        if (part.plot) return review(part.plot);
        if (part.stage) {
            const film = Object.entries(lot.now.boards).find(([n]) => lot.part('bay' + n)?.of === part.id)?.[1];
            const sheet =
                film &&
                document.querySelector(`[data-office="production"][data-id="${CSS.escape(String(film.id))}"]`);
            if (sheet) return sheet.click();
            return DashboardUI.showSection(film ? 'dashboard' : 'scripts');
        }
        DashboardUI.showSection(part.dept);
    }
    function onLost() {
        lot?.canvas.remove();
        lot = null;
        signs.forEach(([node]) => node.remove());
        signs = [];
        document.body.classList.add('no-lot');
    }

    /* ---------------- What the game tells the lot ---------------- */
    /** Rain on the lot can be heard in the office. At the gate it is dusk, and the hills are close. */
    function listen(away) {
        const night = atGate || section === 'achievements';
        window.AudioSystem?.weather?.(!lot || away ? null : night ? 'crickets' : lot.now.rain ? 'rain' : null);
    }
    function show(key) {
        const moved = key !== section || !document.body.dataset.section;
        section = key;
        document.body.dataset.section = key;
        by('lot-tag') && (by('lot-tag').hidden = true);
        hovered = null;
        if (!lot || atGate) return;
        clearTimeout(returning);
        const boards = by('lot-window').classList,
            away = boards.contains('visiting');
        boards.remove('visiting');
        if (moved || away) {
            lot.hold(key === 'achievements' ? 21.2 : null);
            lot.shoot(VIEW[key], 1.5);
        }
        hang();
        listen();
    }
    /** Look at one building, then come back to the open department. */
    function visit(id, stay = 3400) {
        if (!lot || atGate || lot.still) return;
        lot.focus(id, 1.7);
        const boards = by('lot-window').classList;
        boards.add('visiting');
        clearTimeout(returning);
        returning = setTimeout(() => {
            boards.remove('visiting');
            if (lot && !atGate) lot.shoot(VIEW[section], 1.9);
        }, stay);
    }
    /** The title page: the whole street, then the gate while its name goes up. */
    function gate(on, naming) {
        const arriving = on && !atGate;
        atGate = on;
        document.body.classList.toggle('at-gate', on);
        clearTimeout(returning);
        if (!lot) return;
        hang();
        if (on) {
            lot.hold(19.1);
            lot.shoot(naming ? 'gate' : 'title', arriving ? 0 : 2.4);
        } else {
            lot.hold(null);
            lot.sync(state(), false);
            lot.shoot(VIEW[section], 2.8);
            hang();
        }
        listen();
    }
    function name(text) {
        clearTimeout(typing);
        typing = setTimeout(() => lot?.rename(text), 90);
    }

    const events = {
        'game:started': () => {
            lot?.sync(state(), true);
            gate(false);
        },
        'game:loaded': () => {
            lot?.sync(state(), true);
            gate(false);
        },
        'state:changed': () => {
            lot?.sync(state());
            hang();
        },
        'time:advanced': summary => {
            lot?.sync(state());
            lot?.lapse(summary.elapsed > 2 ? 'month' : 'week');
            hang();
            listen();
        },
        'film:greenlit': ({ film }) => {
            if (!lot) return;
            lot.sync(state());
            const bay = Object.entries(lot.now.boards).find(([, b]) => b.id === film.id)?.[0];
            if (bay) visit(lot.part('bay' + bay).of);
            hang();
        }
    };
    function init() {
        if (!by('lot-stage')) return;
        Object.entries(events).forEach(([event, act]) => EventBus.on(event, act));
        mount();
    }
    /** A wall went up. Watch it rise. */
    function built(id) {
        if (!lot) return;
        lot.sync(state());
        hang();
        visit(id, 4200);
    }

    /** A print of the lot as it stands, or null where there is no lot to photograph. */
    function photograph(shot, width, height, hour) {
        try {
            return lot && lot.photograph(shot, width, height, hour);
        } catch (_) {
            return null;
        }
    }

    return {
        init,
        photograph,
        show,
        gate,
        name,
        visit,
        built,
        get live() {
            return !!lot;
        },
        set paused(p) {
            if (lot) lot.paused = p;
            listen(p);
        },
        get view() {
            return lot;
        }
    };
})();
