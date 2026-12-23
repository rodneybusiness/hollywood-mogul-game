/**
 * The Academy's evening. Your table, the program, and one name at a time. The
 * votes were counted before anybody sat down; this only decides how the news is
 * broken. Names were read off a list until 1941 and out of sealed envelopes
 * after it, over dinner until 1943 and from a stage from 1944.
 */
window.AcademyNight = (() => {
    'use strict';
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const pick = (list, seed) => list[window.GameRNG.hashStr(String(seed)) % list.length];
    const cash = n => '$' + Math.round(n).toLocaleString('en-US');

    const PLACE = y => y === 1934 || y === 1940 || y === 1943 ? 'The Ambassador Hotel' : y < 1943 ? 'The Biltmore Hotel' :
        y < 1947 ? 'Grauman’s Chinese Theatre' : y < 1949 ? 'The Shrine Auditorium' : 'The Academy’s own theater';
    const NOTE = {
        1941: 'New this year: the names are sealed. The newspapers are not pleased.',
        1942: 'Business suits, by request. There is a war.',
        1943: 'The statuettes are plaster for the duration. So is some of the dinner.',
        1944: 'No banquet this year. The Academy has taken a theater, and the uniforms have the good seats.',
        1945: 'Plaster again. The Academy will exchange it for bronze when there is bronze.',
        1946: 'Metal statuettes this year. Everyone is weighing theirs.',
        1947: 'The Shrine seats six thousand. The Academy has fewer friends than that.',
        1948: 'The Shrine again. The echo got good notices last year.',
        1949: 'The big studios have stopped paying for the party. It is being held somewhere smaller.'
    };
    const LIST = 'The newspapers have had the list since supper. They promised to sit on it until eleven.';
    const LOST = [
        '{W} thanks eleven people. Your table is not among them.',
        '{W} had a speech ready. It ran to two pages.',
        'You applaud. The newsreel is checking.',
        'Somebody pats your arm. It helps less than they think.',
        '{W} kisses the statuette, the presenter and a waiter.',
        'You remember that you never liked this category.'
    ];
    const WON = [
        'Your table stands up. So does the one behind it, to see.',
        'The walk to the stage is forty feet. Nobody has ever walked it better.',
        'The gentleman from Meridian is clapping with two fingers.',
        'Someone will have to hold the coats. It will not be you.'
    ];
    const THANKS = [
        '{P} thanks the studio. It is the last time that will be free.',
        '{P} thanks the studio, then an agent. The agent is already writing.',
        '{P} forgets one name. It is yours.',
        '{P} cries on the presenter, the microphone and the statuette, in that order.'
    ];

    /** Who is up for what, and what gets said. No draws, so it can be read back. */
    function plan(ceremony, state = window.HollywoodMogul.getGameState()) {
        const { year } = ceremony, seed = year + '/' + (state.studioName || '');
        const categories = Object.values(window.AwardsSystem.CATEGORIES).filter(c => ceremony.winners[c.id]).reverse()
            .filter(c => ceremony.nominations?.[c.id]?.some(f => !f.isRival));
        const bought = state.awardCampaigns?.[ceremony.honoringYear];
        const told = new Map();
        const beats = categories.map(({ id, name }) => {
            const winner = ceremony.winners[id], mine = !winner.isRival;
            const list = mine ? winner.person ? THANKS : WON : LOST;
            const said = told.get(list) || 0;
            told.set(list, said + 1);
            let line = list[(window.GameRNG.hashStr(seed + (mine ? '/won' : '/lost')) + said) % list.length];
            if (!mine && bought && id === categories.at(-1).id) line = `The private screening cost ${cash(bought.cost)}. The sandwiches were well liked.`;
            if (mine && year >= 1943 && year <= 1945 && id === categories.at(-1).id) line = 'It is plaster, for the duration. Nobody at your table can tell.';
            return {
                id, name, winner, mine,
                nominees: ceremony.nominations[id].map(f => ({ ...f, mine: !f.isRival })),
                line: line.replace('{W}', winner.person || (winner.studio && winner.studio !== 'Independent' ? winner.studio : 'The winner')).replace('{P}', winner.person || '')
            };
        });
        return {
            year, honoring: ceremony.honoringYear, sealed: year >= 1941, hall: year >= 1944 ? 'palace-interior' : 'banquet',
            place: PLACE(year), note: NOTE[year] || LIST, beats,
            empty: pick(['Your studio is not on the program this year. The chicken was very good.',
                'No nominations. You have an excellent view of a pillar.',
                'Nothing for your studio this year. The band knew three songs.'], seed + '/none')
        };
    }

    async function attend(ceremony, { done } = {}) {
        const state = window.HollywoodMogul.getGameState(), p = plan(ceremony, state), house = p.hall === 'banquet';
        const lights = { dust: .5, spark: house ? .16 : 0 };
        await Promise.all([window.ArtBank.need('scene-' + p.hall), house || window.ArtBank.need('newsreel')]);
        const plate = house ? undefined : await window.Stage.screen('statuette');
        const wide = { still: p.hall, pack: 'scene-' + p.hall, plate, fx: lights, secs: 26, dim: .95, move: { zoom: [1.02, 1.2], dolly: [0, .16], aimY: house ? .6 : .53 } };
        const near = { ...wide, secs: 14, dim: house ? .46 : .55, move: { zoom: [1.42, 1.62], dolly: [.1, .26], aimY: house ? .66 : .53 } };
        const stage = await window.Stage.set({ label: 'The Academy Awards, ' + p.year, look: 'academy', shots: [wide, near] });
        if (!stage) return;
        const sound = (name, level) => window.AudioSystem?.playSFX?.(name, level);
        const band = window.AudioSystem?.scene?.('banquet', { volume: 1.2, round: true }), room = sound('crowd', .8);
        const hush = (on, secs = .4) => { band?.duck(on ? .16 : .8, secs); room?.level(on ? .1 : .8, secs); };
        stage.onclose = () => { band?.stop(); room?.stop(1); done?.(); };
        stage.onescape = () => stage.close();
        const films = [...(state.completedFilms || []), ...(state.activeFilms || [])];
        const bar = stage.put('stage-bar', '<button type="button">All results</button>');
        bar.firstChild.onclick = stage.close;

        const card = stage.put('pm-card an-title', `<b>Academy Awards</b><span>${esc(p.place)} · ${p.year}</span>
            <i>${esc(p.beats.length ? p.note : p.empty)}</i>
            ${p.beats.length ? `<p>Your studio has ${count(p.beats.reduce((n, b) => n + b.nominees.filter(f => f.mine).length, 0), 'nomination')}.</p>` : ''}
            <button type="button" class="an-go">${p.beats.length ? 'Take your seat' : 'Read the results'}</button>`);
        const go = card.querySelector('.an-go');
        go.focus({ preventScroll: true });
        await press(go);
        if (!p.beats.length) return stage.close();
        card.classList.add('gone');

        for (const [i, b] of p.beats.entries()) {
            stage.cut(i % 2 ? { ...near } : { ...near, move: { ...near.move, aimX: [.47, .53] } }, ['dissolve', .8]);
            const sheet = stage.put('an-room', `
                <section class="an-program"><small>${p.year} · ${i + 1} of ${p.beats.length}</small><h2>${esc(b.name)}</h2>
                    <ul>${b.nominees.map(f => `<li class="${f.mine ? 'mine' : ''}"><b>${esc(f.person || f.title)}</b><span>${esc(f.person ? f.title : '')}${f.person ? ' · ' : ''}${f.mine ? 'Your studio' : esc(f.studio)}</span></li>`).join('')}</ul></section>
                <div class="an-hand"><button type="button" class="an-letter ${p.sealed ? 'sealed' : 'folded'}" aria-label="${p.sealed ? 'Open the envelope' : 'Read the name'}">
                    <span class="an-back"></span>
                    <span class="an-name"><small>${p.sealed ? 'The winner' : 'The Academy names'}</small><strong>${esc(b.winner.person || b.winner.title)}</strong>
                        <em>${esc(b.winner.person ? b.winner.title : b.mine ? state.studioName : b.winner.studio)}</em></span>
                    <span class="an-front"></span><span class="an-flap">${p.sealed ? '<i></i>' : `<small>The Academy of Motion Picture Arts and Sciences</small><strong>${esc(b.name)}</strong>`}</span></button>
                    <p class="an-line" aria-live="polite"></p></div>`);
            const letter = sheet.querySelector('.an-letter');
            letter.focus({ preventScroll: true });
            // The name stays out of reach of a screen reader until it has been read out.
            sheet.querySelector('.an-name').setAttribute('aria-hidden', 'true');
            await press(letter);
            letter.disabled = true;
            sheet.classList.add('opening');
            hush(true);
            sound('drumroll');
            await stage.wait(stage.calm ? .3 : 1.15);
            sheet.classList.add('open', b.mine ? 'won' : 'lost');
            sound('envelope');
            await stage.wait(.75);
            sound(b.mine ? 'ovation' : 'claps');
            hush(false, 2.4);
            if (b.mine) {
                const film = films.find(f => String(f.id) === String(b.winner.id));
                if (film) sheet.insertAdjacentHTML('beforeend', `<div class="an-sheet">${window.OneSheet.sheet(film, { snipe: 'ACADEMY AWARD' })}</div>`);
                stage.pop(.34, .4, .9);
                setTimeout(() => window.Stage.open === stage && stage.pop(.68, .52, .8), 380);
            }
            const line = sheet.querySelector('.an-line');
            line.innerHTML = `<span class="an-said">${esc(b.winner.person || b.winner.title)} wins.</span> ${esc(b.line)}`;
            const next = document.createElement('button');
            next.type = 'button';
            next.className = 'an-go';
            next.textContent = i + 1 < p.beats.length ? 'Next award' : 'The final count';
            line.after(next);
            next.focus({ preventScroll: true });
            await press(next);
            sheet.classList.add('gone');
            setTimeout(() => sheet.remove(), 700);
        }
        stage.close();
    }
    const press = button => new Promise(done => button.addEventListener('click', done, { once: true }));
    const count = (n, noun) => n + ' ' + noun + (n === 1 ? '' : 's');
    return { plan, attend };
})();
