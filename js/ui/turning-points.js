/**
 * Four mornings when the business changed. By the time one of these opens the
 * wire has carried the news and the books have moved, so nothing here changes
 * the game. It stops the clock for a minute, shows the player the painting and
 * says what moved. The slip behind it carries the same words for anybody whose
 * machine cannot put on the painting.
 */
window.TurningPoints = (() => {
    'use strict';
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const quoted = x => '“' + x.title.replace(/'/g, '’') + '”';
    const others = n => ['', ' and one other', ' and two others', ' and three others', ' and four others'][n] ?? ` and ${n} others`;
    const all = names => names.length > 3 ? names.slice(0, 2).join(', ') + others(names.length - 2) : names.slice(0, -1).join(', ') + ' and ' + names.at(-1);
    const say = n => 'no one two three four five six seven eight nine ten'.split(' ')[n] || n;

    /** Actors and directors who have worked here and are of an age to be sent for. */
    function called(s) {
        const names = [...s.completedFilms, ...s.activeFilms].flatMap(f => [f.leadActors?.[0]?.name, f.director?.name]).filter(Boolean);
        const due = new Set([...Object.values(window.TalentRoster.ACTORS), ...Object.values(window.TalentRoster.DIRECTORS)].filter(t => t.draftRisk).map(t => t.name));
        return [...new Set(names)].filter(name => due.has(name)).slice(-4);
    }

    const POINTS = {
        hays_code_enforced: {
            scene: 'era-code', look: 'tp-code', heart: [.52, .5], record: 'code_era_1', sound: 'splice',
            move: { zoom: [1.03, 1.2], dolly: [0, .2], aimX: [.46, .53], aimY: [.5, .57] }, fx: { dust: .35 },
            when: 'Hollywood, July 1934', title: 'The Scissors Come Out', go: 'Look over the scripts', to: 'scripts',
            text: 'Every script now goes to Mr. Breen before it goes to a stage. A picture without his seal plays nowhere, and costs you $25,000. He used to be a newspaperman, and he reads to the end.',
            yours(s) {
                const read = (s.availableScripts || []).filter(x => x.available !== false && !x.optioned).map(x => [x, window.CensorshipSystem.evaluateScript(x, s)]);
                const [doomed, noted] = [read.filter(([, r]) => !r.approved), read.filter(([, r]) => r.approved && r.violations.length)].map(list => list.map(([x]) => x));
                if (doomed.length) return quoted(doomed[0]) + others(doomed.length - 1) + ' on your desk will not pass as written.';
                if (noted.length) return 'He would like a word about ' + quoted(noted[0]) + others(noted.length - 1) + ' on your desk.';
                return 'Nothing on your desk would trouble him. You may want to look into that.';
            }
        },
        pearl_harbor: {
            scene: 'era-war', look: 'tp-war', heart: [.3, .5], record: 'war_era_1', grave: true,
            move: { zoom: [1.02, 1.14], dolly: [0, .16], aimX: [.36, .5], aimY: .4 }, fx: { beam: .3, dust: .2 },
            when: 'Hollywood, December 1941', title: 'The Country Is at War', go: 'Open the lot',
            text: 'It came over the radio on Sunday, in the middle of the football. By Monday there was a line outside the recruiting office, and half your grips were in it.',
            yours(s) {
                const names = called(s);
                if (!names.length) return 'The Army has asked for the trucks. The rest of the lot is open tomorrow.';
                return names.length > 1 ? all(names) + ' have signed their papers. They will not be working for you until it is over.' : names[0] + ' has signed the papers, and will not be working for you until it is over.';
            }
        },
        wwii_ends: {
            scene: 'era-peace', look: 'tp-peace', heart: [.72, .5], record: 'war_era_2', sound: 'crowd',
            move: { zoom: [1.2, 1.03], dolly: [.18, 0], aimX: [.66, .52], aimY: .48 }, fx: { spark: .3, dust: .5 },
            when: 'Hollywood, August 1945', title: 'They Are Coming Home', go: 'Open the doors',
            text: 'Twelve million men and women have been promised a ride. They want a bath, a steak and somewhere dark to sit with somebody. You are in the third business.',
            yours(s) {
                const names = called(s);
                if (!names.length) return 'The carpenters are back already. One of them has asked who painted the stages.';
                return names.length > 1 ? all(names) + ' are on a ship. Their agents met the one before it, to be safe.' : names[0] + ' is on a ship. The agent met the one before it, to be safe.';
            }
        },
        television_threat: {
            scene: 'era-television', look: 'tp-tv', heart: [.46, .45], record: 'post_war_1', sound: 'crickets',
            move: { zoom: [1.02, 1.3], dolly: [0, .22], aimX: [.5, .47], aimY: [.5, .36] }, fx: { flicker: .05 },
            when: 'Hollywood, August 1948', title: 'Count the Blue Windows', go: 'Get back to work',
            text: 'Each of them is a family that was going to the pictures tonight. The set cost three hundred dollars, and they mean to get the use of it.',
            yours(s) {
                const n = s.completedFilms.length;
                return n > 1 ? `You own ${say(n)} finished pictures. Somebody in New York has asked what you want for the old ones.` : 'There is a set in your office, for research. The staff is researching until eleven.';
            }
        }
    };

    /** The words. Everything that changed that month is on the bill, whichever headline brought it. */
    function plan(id, s) {
        const point = POINTS[id], event = window.HistoricalEvents.getEventById(id);
        if (!point || !event) return null;
        const bill = window.HistoricalEvents.getEventsForYear(event.year).filter(e => e.month === event.month).flatMap(window.HistoricalEvents.consequences)
            .map(line => { const [, what, much] = /^(.*?) ([+−]\d+%)$/.exec(line) || [, line, '']; return { what, much }; });
        return { ...point, id, bill, yours: point.yours(s) };
    }
    const bill = p => p.bill.length ? `<ul>${p.bill.map(b => `<li><span>${esc(b.what)}</span>${b.much ? `<b>${b.much}</b>` : ''}</li>`).join('')}</ul>` : '';

    function show(id) {
        const p = plan(id, window.HollywoodMogul.getGameState());
        if (!p) return;
        const slip = document.createElement('section');
        let over = false;
        slip.className = 'career-slip tp-slip';
        slip.innerHTML = `<small>${esc(p.when)}</small><h2>${esc(p.title)}</h2><p>${esc(p.text)}</p>${bill(p)}<p>${esc(p.yours)}</p><button type="button" class="o-btn">${esc(p.go)}</button>`;
        const done = () => {
            if (over) return;
            over = true;
            window.HollywoodMogul.closeModal();
            if (p.to) window.HollywoodMogul.switchSection(p.to);
        };
        slip.querySelector('button').onclick = done;
        window.HollywoodMogul.showModal(slip, { onShow: () => stage(p, done).catch(() => window.Stage.open?.close()) });
    }

    async function stage(p, done) {
        const set = await window.Stage.set({
            label: p.title, look: 'tp ' + p.look,
            shots: [{ pack: 'scene-' + p.scene, still: p.scene, heart: p.heart, move: p.move, fx: p.fx, secs: 44, dim: [0, 1] }]
        });
        if (!set) return;
        const music = window.AudioSystem?.scene?.(p.record, { fade: p.grave ? 3 : 1.2 }), air = p.sound && window.AudioSystem?.playSFX?.(p.sound, .7);
        set.onclose = () => { music?.stop(); air?.stop?.(1); done(); };
        const card = set.put('tp-card', `<small>${esc(p.when)}</small><h2>${esc(p.title)}</h2><p>${esc(p.text)}</p>${bill(p)}<p class="tp-yours">${esc(p.yours)}</p><button type="button" class="an-go">${esc(p.go)}</button>`);
        const go = card.querySelector('.an-go'), lines = [...card.querySelectorAll('small, h2, p:not(.tp-yours), li, .tp-yours, .an-go')];
        go.onclick = set.close;
        if (set.calm) lines.forEach(line => line.classList.add('on'));
        else {
            // The painting gets a moment to itself, and then one thing is said at a time.
            await set.wait(p.grave ? 2.4 : 1.5);
            for (const line of lines) {
                line.classList.add('on');
                await set.wait(line.matches('small') ? .5 : line.matches('h2') ? 1.1 : line.matches('p') ? 1.7 : .4);
            }
        }
        go.focus({ preventScroll: true });
    }

    window.EventBus.on('history:event', event => {
        if (POINTS[event.id] && window.HollywoodMogul.getGameState().interactiveCuts) show(event.id);
    });
    return { POINTS, plan, show };
})();
