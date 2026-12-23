/**
 * The end. The studio gate at dawn, what it all came to, and the pictures that
 * are still out there without you. It arrives the way credits do and stays as
 * long as the player does.
 */
window.LastScreen = (() => {
    'use strict';
    const by = id => document.getElementById(id);
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const cash = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString();
    const say = n => 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen'.split(' ')[n] || String(n);
    const quoted = f => '“' + f.title.replace(/'/g, '’') + '”';
    const taken = f => window.BoxOfficeSystem?.getSettlement?.(f)?.gross ?? f.totalGross ?? 0;
    const TIERS = {
        'A Hollywood Legend': 'There were five big studios in this town. The trades have started saying six.',
        'A Major Studio': 'The gates are intact and the stars are under contract. Every network in New York has telephoned about the library, and been asked to hold.',
        'A Respected Independent': 'You never had the biggest lot in town. The pictures were good and the checks cleared, and people who had worked everywhere else came back to you.',
        'A Footnote in the Trades': 'The studio goes into 1950 breathing. The trades have it under Miscellaneous, and they spelled it right.'
    };

    /** What people will say, going by what the studio made and how it behaved. */
    function epilogue(s, ending) {
        const films = (s.completedFilms || []).filter(f => f.distribution), did = x => (s.longTermEffects || []).includes(x);
        const hit = [...films].sort((a, b) => taken(b) - taken(a))[0], prize = films.filter(f => f.oscarWins).sort((a, b) => b.oscarWins - a.oscarWins)[0];
        const playing = hit && quoted(hit) + ' is playing tonight in a town you have never heard of';
        const years = Math.floor(s.stats.yearsSurvived || 0), made = s.stats.filmsProduced || 0;
        if (ending === 'bankruptcy') {
            if (did('cooperative_witness')) return 'The lot went at auction. Several of the people you named to the committee came to watch.';
            const end = playing ? ` ${playing}. The bank gets the receipts.` : '';
            if (s.gameYear <= 1935) return 'The trades gave it two paragraphs. The stages went to an outfit that makes a western in four days, and it had its name on the gate by lunch.' + end;
            return `The sign stayed lit for ${years ? say(years) + (years > 1 ? ' years' : ' year') : 'less than a year'}, and ${say(made)} ${made === 1 ? 'picture' : 'pictures'} went out under it.${end || ' The creditors have asked what was in the vault, and been shown the vault.'}`;
        }
        const opened = Math.round(s.gameYear - years), through = (opened < 1935 ? 'the Code, the war' : opened < 1942 ? 'the war' : 'the strikes') + (opened < 1942 ? ', the strikes and the Decree' : ', the hearings and the Decree');
        const lines = [TIERS[s.legacy?.tier] || `You came through ${through}. Half the names that were on Gower Street when you opened have been painted over since.`];
        if (prize) lines.push(prize.oscarWins > 1 ? `${quoted(prize)} won ${say(prize.oscarWins)} statuettes, and they are holding doors open all over the building.` : `The statuette for ${quoted(prize)} is holding a door open somewhere in the building.`);
        else if (playing) lines.push(playing + '.');
        if (did('cooperative_witness')) lines.push('You gave the committee names, and some people still cross the street.');
        if (did('blacklisted')) lines.push('The committee asked you for names and you gave it yours. The writers remember.');
        return lines.join(' ');
    }
    function record(s) {
        const best = [...(s.completedFilms || [])].sort((a, b) => taken(b) - taken(a))[0], years = Math.floor(s.stats.yearsSurvived || 0);
        return [
            ['In business', years ? years + (years > 1 ? ' years' : ' year') : 'Under a year'],
            ['Pictures made', s.stats.filmsProduced],
            ['Box office', cash(s.stats.boxOfficeTotal)],
            ['Academy Awards', s.stats.oscarsWon],
            ['In the bank', cash(s.cash), s.legacy ? '' : 'wide'],
            s.legacy && ['Legacy Score', s.legacy.score.toLocaleString()],
            best && taken(best) > 0 && ['Biggest picture', best.title + ', ' + cash(taken(best)), 'wide'],
            s.equityLoss && ['Silent partner', 'Took ' + s.equityLoss + '% of the legacy', 'wide'],
            s.scenario && [s.scenario.name, s.scenarioVictoryAchieved ? 'Assignment complete' : 'Assignment unfinished', 'wide'],
            s.runSeed != null && ['Replay number', String(s.runSeed), 'wide']
        ].filter(Boolean);
    }
    /** The best remembered, one to a painting. Any of them opens its page in the retrospective. */
    function sheets(s) {
        const seen = new Set();
        return [...(s.completedFilms || [])].filter(f => f.distribution).sort((a, b) => taken(b) - taken(a))
            .filter(f => { const art = window.OneSheet.painting(f); return !seen.has(art) && seen.add(art); }).slice(0, 4)
            .map(f => `<button type="button" data-retrospective="${esc(f.id)}" aria-label="${esc('Remember ' + quoted(f))}">${window.OneSheet.sheet(f, { snipe: window.OneSheet.snipe(f) })}</button>`).join('');
    }

    let reel = null;
    async function paint(back) {
        await window.ArtBank.need('scene-era-gone');
        if (!back.isConnected) return;
        const canvas = window.Reel?.can() && document.createElement('canvas');
        if (canvas) {
            back.append(canvas);
            reel = window.Reel.create(canvas, { wide: Math.max(.4, back.clientWidth / Math.max(1, back.clientHeight) || 1.6), live: true });
            const move = window.Stage.calm() ? {} : { zoom: [1.1, 1.22], dolly: [0, .2], aimX: [.4, .38], aimY: [.5, .46] };
            if (reel) {
                reel.size(back.clientWidth);
                await reel.load({ shots: [{ at: 0, still: 'era-gone', heart: [.4, .5], move, fx: { dust: .5 }, secs: 80 }], pops: [], supers: [], cues: [] });
                return reel?.play();
            }
            canvas.remove();
        }
        back.append(Object.assign(new Image(), { src: window.ArtBank.url('era-gone'), alt: '' }));
    }

    function show(s, ending) {
        const screen = by('game-over-screen');
        if (!screen) return;
        hide();
        const broke = ending === 'bankruptcy', date = s.currentDate, studio = s.studioName;
        const put = (id, html) => { const it = by(id); if (it) it.innerHTML = html; };
        put('game-over-date', date.toLocaleString('en-US', { month: 'long' }) + ' ' + date.getFullYear());
        put('game-over-title', broke ? 'Closed by the Bank' : esc(s.legacy?.tier || 'The End'));
        put('game-over-message', broke ? 'The bank has the lot, the stages and the typewriters. The man with the broom is paid through Friday.' :
            `The big lots are selling their theaters, and there is an antenna on every third roof. The lights are still on at ${esc(studio)}.`);
        const hang = () => put('final-stats', `<p class="epilogue-reel">${esc(epilogue(s, ending))}</p><div class="ls-sheets">${sheets(s)}</div>
            <dl>${record(s).map(([label, value, size = '']) => `<div class="${size}"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`);
        hang();
        window.OneSheet?.ready().then(hang);
        const button = screen.querySelector('[data-career-reel]');
        if (button) button.hidden = !window.Newsreel?.can();
        screen.classList.toggle('broke', broke);
        screen.classList.remove('hidden');
        screen.scrollTop = 0;
        const back = screen.querySelector('.ls-back');
        if (!s.interactiveCuts || !back) return;
        if (window.LotStage) window.LotStage.paused = true;
        paint(back).catch(() => {});
        by('game-over-title').focus({ preventScroll: true });
    }
    function hide() {
        const screen = by('game-over-screen');
        if (!screen || screen.classList.contains('hidden')) return;
        screen.classList.add('hidden');
        reel?.destroy();
        reel = null;
        screen.querySelector('.ls-back')?.replaceChildren();
        if (window.LotStage) window.LotStage.paused = false;
    }
    return { show, hide, epilogue, record };
})();
