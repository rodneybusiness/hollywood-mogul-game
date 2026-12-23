/**
 * Opening night at the Palace. The letters go up, the guests come up the
 * carpet, the picture runs, and the Record has its say before breakfast.
 * plan() decides every word from the picture and its notices. It never draws a
 * number, so opening the same picture always gets the same night.
 */
window.Premiere = (() => {
    'use strict';
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const hash = s => window.GameRNG.hashStr(String(s));
    const pick = (list, seed) => list[hash(seed) % list.length];

    /* ---------------- What is said ---------------- */
    const STAR = [
        'Arrived twenty minutes late and was forgiven on the steps.',
        'Signed eleven autographs and one parking ticket.',
        'Thanked the director, the cameraman and a doorman named Lou.',
        'The jewels are borrowed. The person behind them is from the insurance.',
        'Has not seen the picture. Says the stills look promising.',
        'Waved to the balcony. The balcony has talked of nothing else.',
        'Told the radio it was all down to the story. The writer had to sit.',
        'Walked the carpet twice. The newsreel had left the cap on.',
        'Came with an aunt from Fresno. The aunt gave the better interview.',
        'Asked which door was the quick one.'
    ];
    const DIRECTOR = [
        'Counted the house from across the street, then went in by the side.',
        'Has asked the projectionist about the volume three times.',
        'Would like it known that the second reel was longer.',
        'Paced the lobby until an usher offered a chair.',
        'Took a seat on the aisle, near the exit.',
        'Told the press it was only a picture, then corrected the spelling.',
        'Introduced the cutter as a personal friend. The cutter looked surprised.',
        'Wore the good coat. The last reel was under it.'
    ];
    const GUEST = [
        'Someone from {R}. The coat was their idea.',
        '{R} denies sending anyone. This is who they sent.',
        'A guest of {R}, who paid for the ticket and took notes.',
        '{R} sends its regards, and somebody to count the empty seats.'
    ];
    // What was in the air, by year.
    const TIMES = [
        [1933, 1934, 'Sent the car home so nobody would see it.'],
        [1942, 1945, 'Sold bonds in the lobby until the lights went down.'],
        [1947, 1947, 'Was asked about Washington. Answered about the weather.'],
        [1948, 1949, 'Declined to discuss television.']
    ];
    const HOUSE = {
        rave: ['Nobody has reached for a hat.', 'They are applauding the cast list.', 'The balcony would like the second reel again.'],
        positive: ['They stayed for the cast list.', 'Good applause. The ushers joined in, and nobody pays them to.', 'The manager has gone out to look at the line for tomorrow.'],
        mixed: ['Applause, of the kind that has a train to catch.', 'Half the house is clapping. The other half is looking at that half.', 'A pleasant murmur. It could be about dinner.'],
        negative: ['The applause was led by the studio.', 'Somebody coughed in the fourth reel and got a laugh.', 'The front rows have found their coats.'],
        savage: ['They clapped when the lights came on. It was for the lights.', 'The organist has been asked to start early.', 'The exits at the Palace are well marked. This is now widely known.']
    };
    const LOVED = {
        horror: 'Two people fainted. The manager has asked them back tomorrow.',
        comedy: 'They missed nine lines laughing at the tenth.',
        musical: 'They are humming it on the stairs.',
        romance: 'There is not a dry glove in the house.',
        war: 'Nobody clapped for a full minute. Then everybody did.',
        western: 'Three grown men have left the building walking differently.',
        gangster: 'Nobody wants to be first to the car.',
        noir: 'Nobody wants to be first to the car.',
        mystery: 'They are keeping the ending to themselves, and telling everyone so.'
    };
    const HEADLINE = {
        rave: ['{T} stops the traffic', 'Town falls for {T}', '{T} is the one to see'],
        positive: ['{T} goes over', 'Warm hands for {T}', '{T} earns its carpet'],
        mixed: ['{T} splits the house', 'Some kind words for {T}', '{T} has its moments'],
        negative: ['Long night at the Palace', '{T} fails to catch', 'Slow going for {T}'],
        savage: ['{T} lays an egg', 'Palace empties for {T}', '{T} comes and goes']
    };
    const DECK = {
        rave: '{S} has a hit. {A} has a new hat size.',
        positive: '{S} will sleep tonight. {A} has a car waiting.',
        mixed: '{A} is praised. {D} is discussed.',
        negative: '{A} is excused. {D} is not.',
        savage: '{S} thanks everybody for coming.'
    };
    const ENDING = {
        rave: 'The ending was settled in the cutting room at {S}. They may keep it.',
        positive: 'The ending was settled in the cutting room at {S}, and holds.',
        mixed: 'The ending was settled in the cutting room at {S}. A second opinion was available.',
        negative: 'The ending was settled in the cutting room at {S}. The room is still there.',
        savage: 'The ending was settled in the cutting room at {S}. It is the best thing in the picture, being last.'
    };
    const NEIGHBOR = [
        '{R} is {N} into “{T}.” Nobody is worried. They have said so twice.',
        '{R} has begun “{T}” and will let us know.',
        'The {G} picture at {R}, “{T},” has a new writer. This makes four.',
        '“{T}” is shooting nights at {R}. The neighbors have written in.'
    ];
    const WEATHER = ['Fair, 64. Snow at several studios.', 'Fair, 71. Fog in the hills by midnight.', 'Fair, 88. The theaters are cooled.', 'Hot wind, 93. Hold your hat.'];
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const day = d => `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    /** Southern California went dark by order from 20 August 1942 to 1 November 1943. */
    const dimout = d => d >= new Date(1942, 7, 20) && d < new Date(1943, 10, 1);

    function plan(film, state = window.HollywoodMogul.getGameState()) {
        const r = window.ReleaseDesk.report(film), seed = film.title + film.id, review = HOUSE[r.review] ? r.review : 'mixed';
        const night = new Date(state.currentDate), after = new Date(night.getTime() + 864e5), year = night.getFullYear(), dark = dimout(night);
        const star = film.leadActors?.[0]?.name ? film.leadActors[0] : film.cast?.[0]?.name ? film.cast[0] : null;
        const director = film.director?.name ? film.director : null;
        const rivals = Object.values(state.rivalStudios || {}).map(x => x.name).filter(Boolean);
        const topical = TIMES.find(([a, b]) => year >= a && year <= b)?.[2];
        const guests = [];
        if (star) guests.push({ who: star, name: star.name, line: film.isSequel ? 'Back again. The first one paid for the shoes.' : topical && hash(seed + '/air') % 4 === 0 ? topical : pick(STAR, seed + '/star') });
        if (director) guests.push({ who: director, name: director.name, line: pick(DIRECTOR, seed + '/director') });
        if (rivals.length) guests.push({ press: 'scandal', name: 'Unidentified guest', line: pick(GUEST, seed + '/guest').replace('{R}', pick(rivals, seed + '/rival')) });
        const minute = 4 + hash(seed + '/clock') % 52;
        const genre = String(film.genre || '').toLowerCase();
        const fill = (text, name) => text.replace('{T}', name).replace('{S}', state.studioName).replace('{A}', star?.name || 'The cast').replace('{D}', director?.name || 'The direction');
        const notice = window.ReleaseDesk.notice(film, r);
        const recent = (state.historicalEvents || []).filter(e => { const age = (year - e.year) * 12 + night.getMonth() + 1 - e.month; return age >= 0 && age < 3; }).at(-1);
        const history = recent && window.HistoricalEvents?.getEventById?.(recent.id)?.title;
        const across = Object.values(state.rivalStudios || {}).flatMap(x => (x.activeProductions || []).map(m => ({ ...m, by: x.name })));
        const next = across.length ? pick(across, seed + '/across') : null, weeks = next?.weeksInProduction || 0;
        const near = next && pick(NEIGHBOR.slice(weeks > 3 ? 0 : 1), seed + '/near').replace('{R}', next.by).replace('{T}', next.title).replace('{G}', next.genre).replace('{N}', weeks + ' weeks');
        return {
            title: film.title, review, dark,
            star: star?.name || '',
            banner: 'World premiere', where: 'The Palace', date: day(night),
            order: dark ? 'Dim-out regulations. No searchlights. People seem to have found it.' : '',
            guests,
            house: { time: `10:${String(minute).padStart(2, '0')} p.m.`, line: review === 'rave' && LOVED[genre] || pick(HOUSE[review], seed + '/house') },
            paper: {
                date: day(after),
                headline: fill(pick(HEADLINE[review], seed + '/headline'), '“' + film.title + '”'),
                deck: fill(DECK[review], film.title),
                quote: notice.quote, critic: notice.critic,
                run: `Opens today in ${film.theaterCount || film.distribution?.forecast?.theaters || (r.strategy === 'wide' ? 500 : 100)} houses.`,
                ending: film.screening?.choice ? fill(ENDING[review], film.title) : '',
                aside: history || '', near: near || '', weather: WEATHER[Math.floor((night.getMonth() + 1) % 12 / 3)]
            }
        };
    }

    /* ---------------- The marquee ---------------- */
    // The white band on the painted Palace: x, top edge, bottom edge, in its own pixels.
    const BAND = [
        [840, 590, 651], [860, 582, 646], [910, 560, 629], [960, 542, 615], [1010, 527, 601], [1060, 510, 588], [1110, 495, 576], [1160, 478, 561], [1210, 461, 548],
        [1260, 441, 532], [1310, 420, 520], [1360, 407, 512], [1410, 403, 511], [1460, 406, 513], [1510, 415, 520], [1560, 428, 530], [1610, 445, 543], [1630, 452, 550]
    ];
    const FRONT = [1672, 941], SIGN = { x: 820, y: 380, w: 840, h: 290, by: 2 };
    function band(x) {
        let i = BAND.findIndex(b => b[0] >= x);
        i = Math.max(1, i < 0 ? BAND.length - 1 : i);
        const [a, b] = [BAND[i - 1], BAND[i]], t = (x - a[0]) / (b[0] - a[0]);
        return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    /**
     * Hang the letters along the painted band, smaller where it runs away and
     * tighter where it turns the corner. Returns the art and how many went up.
     */
    function letters(rows, plain) {
        const c = Object.assign(document.createElement('canvas'), { width: SIGN.w * SIGN.by, height: SIGN.h * SIGN.by }), g = c.getContext('2d');
        // Distance along the sign, counted in letter heights.
        const walk = [];
        for (let x = 846, u = 0; x <= 1622; x += 2) {
            const [t, b] = band(x), turn = x < 1380 ? 1 : 1 - .42 * ((x - 1380) / 242) ** 1.4;
            walk.push([x, u, turn]);
            u += 2 / ((b - t) * turn);
        }
        const far = walk.at(-1)[1], at = u => walk.find(w => w[1] >= u) || walk.at(-1);
        const total = rows.reduce((n, r) => n + r.text.replace(/\s/g, '').length, 0);
        let up = 0;
        for (const { text, from, tall, red } of rows) {
            g.font = '100px "League Gothic"';
            const cap = g.measureText('H').actualBoundingBoxAscent / 100, size = tall / cap;
            const steps = [...text.toUpperCase()].map(ch => [ch, g.measureText(ch).width / 100 * size + .035]);
            const long = steps.reduce((n, s) => n + s[1], 0), small = tall < .3, squeeze = Math.min(small ? 1.1 : 1.45, far * (small ? .7 : .86) / long);
            let u = (far - long * squeeze) / 2;
            for (const [ch, wide] of steps) {
                const step = wide * squeeze;
                if (ch.trim()) {
                    const [x, , turn] = at(u + step / 2), [t, b] = band(x), [t0, b0] = band(x - 5), [t1, b1] = band(x + 5);
                    const slope = ((t1 - t0) * (1 - from) + (b1 - b0) * from) / 10, h = b - t, px = size * h;
                    const order = Math.round((up + .5) / total * 255);
                    g.save();
                    g.scale(SIGN.by, SIGN.by);
                    g.transform(1, slope, 0, 1, x - SIGN.x, t + h * from - SIGN.y);
                    g.scale(turn * squeeze, 1);
                    g.font = `${px}px "League Gothic"`;
                    g.textAlign = 'center';
                    g.fillStyle = plain ? (red ? '#8f1d13' : '#120f0e') : `rgb(${order},0,${red ? 255 : 0})`;
                    g.fillText(ch, 0, 0);
                    g.restore();
                    up++;
                }
                u += step;
            }
        }
        return { art: c, letters: total };
    }
    const billing = (title, star, unlit) => star ?
        [{ text: star + ' in', from: .3, tall: .235, red: !unlit }, { text: title, from: .93, tall: .545 }] :
        [{ text: title, from: .85, tall: .68 }];
    const BOX = [SIGN.x / FRONT[0], 1 - (SIGN.y + SIGN.h) / FRONT[1], SIGN.w / FRONT[0], SIGN.h / FRONT[1]];
    /** The front of the Palace with a picture's name already up, for the newsreel to photograph. */
    function front(film, night) {
        const dark = dimout(night), board = letters(billing(film.title, film.leadActors?.[0]?.name || '', true));
        return { still: dark ? 'palace-dimout' : 'palace', heart: [1, .5], fx: dark ? { spark: .06 } : { beam: .34, spark: .5 }, sign: { art: board.art, letters: board.letters, box: BOX, each: .05, from: -99 } };
    }

    /* ---------------- The night itself ---------------- */
    function canvas(w, h) {
        const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
        return [c, c.getContext('2d')];
    }
    /** Three stills of the picture, up on the painted screen. */
    async function showing(film) {
        const vault = window.FOOTAGE.vault(String(film.genre || 'drama').toLowerCase()), seed = film.title + film.id;
        const takes = vault.map((s, i) => [hash(seed + '/house' + i), s.key]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(s => s[1]);
        await Promise.all([...new Set(takes.map(window.FOOTAGE.pack))].map(window.ArtBank.need));
        return Promise.all(takes.map(key => window.Stage.screen(key, film.isColor)));
    }

    async function run(film, { done } = {}) {
        const p = plan(film), tall = innerHeight > innerWidth;
        const key = p.dark ? 'palace-dimout' : 'palace', front = { still: key };
        await Promise.all([window.ArtBank.need('scene-' + key), window.ArtBank.need('scene-palace-interior'), ...p.guests.filter(g => g.who).map(g => window.ArtBank.need(window.Faces.pack(window.Faces.idOf(g.who)))), document.fonts?.load?.('40px "League Gothic"')]);
        const can = !!window.Reel?.can(), board = letters(billing(p.title, p.star, p.dark), !can);
        if (!can) {
            // Without a projector the letters are painted straight onto the front.
            const [plate, g] = canvas(...FRONT);
            g.drawImage(await window.ArtBank.image(key), 0, 0);
            g.drawImage(board.art, SIGN.x, SIGN.y, SIGN.w, SIGN.h);
            front.plate = plate;
        }
        const reels = await showing(film);
        const lights = p.dark ? { spark: .06 } : { beam: .34, spark: .5 };
        const each = Math.min(.075, 1.7 / board.letters);
        const sign = { art: board.art, letters: board.letters, box: BOX, each };
        // Under the marquee, where a phone would be looking anyway.
        const arrive = { ...front, heart: tall ? [[.6, .87], .5] : [1, .5], fx: lights, secs: tall ? 6 : 9, move: tall ? { zoom: [1.02, 1.14], dolly: [0, .1], aimX: .55, aimY: .52 } : { zoom: [1.02, 1.16], dolly: [0, .16], aimX: .54, aimY: .47 }, sign: { ...sign, from: 1 } };
        const carpet = { ...front, heart: tall ? [.8, .5] : [1, .5], fx: lights, secs: 11, move: tall ? { zoom: [1.12, 1.22], dolly: [.1, .2], aimX: .55, aimY: .44 } : { zoom: [1.3, 1.44], dolly: [.1, .26], aimX: [.58, .62], aimY: .4 }, sign: { ...sign, from: -99 } };
        const seats = reels.map((plate, i) => ({ still: 'palace-interior', plate, heart: [.5, .5], fx: { dust: .5, flicker: .35 }, secs: 1.5, move: { zoom: [1.06 + i * .03, 1.09 + i * .03], dolly: [i * .05, .05 + i * .05], aimY: .52 } }));
        const last = { ...seats.at(-1), secs: 8, dim: [1, .3], move: { zoom: [1.15, 1.25], dolly: [.15, .24], aimY: .52 } };

        const stage = await window.Stage.set({ label: 'Premiere of ' + film.title, look: 'premiere', shots: [arrive, carpet, ...seats, last] });
        if (!stage) return;
        const sound = (name, level) => window.AudioSystem?.playSFX?.(name, level);
        const band = window.AudioSystem?.scene?.('premiere', { volume: 1.5 });
        let street = sound('crowd', .8), reel;
        stage.onclose = () => { [band, street, reel].forEach(it => it?.stop(1)); done?.(); };
        const bar = stage.put('stage-bar', '<button type="button" data-rush>Skip to the notices</button>');
        bar.firstChild.onclick = () => stage.rush();
        stage.onescape = () => stage.rushed ? stage.close() : stage.rush();

        const card = stage.put('pm-card', `<b>${esc(p.banner)}</b><span>${esc(p.where)} · ${esc(p.date)}</span>${p.order ? `<i>${esc(p.order)}</i>` : ''}`);
        card.setAttribute('aria-live', 'polite');
        if (stage.live && !stage.calm) for (let i = 0, n = 0; i < board.letters && !stage.rushed; i++) if (i * each >= n) { const beat = n + 1; n += Math.max(each, .07); setTimeout(() => window.Stage.open === stage && !stage.rushed && sound('clack'), beat * 1000); }
        await stage.wait(1 + board.letters * each + 1.3 + (p.order ? 1.6 : 0));

        stage.cut(carpet, ['dissolve', 1.1]);
        card.classList.add('gone');
        await stage.wait(.6);
        const pile = stage.put('pm-pile');
        for (const [i, guest] of p.guests.entries()) {
            if (stage.rushed) break;
            stage.pop(.42 + .2 * (i % 2), .3 + .06 * i);
            const face = guest.press ? `<img src="${esc(window.ArtBank.path('press/' + guest.press + '.webp'))}" alt="">` : window.Faces.html(guest.who);
            const photo = document.createElement('figure');
            photo.className = 'pm-photo' + (guest.press ? ' wide' : '');
            photo.style.setProperty('--lean', [-4, 3, -1.5][i % 3] + 'deg');
            photo.innerHTML = `${face}<figcaption><b>${esc(guest.name)}</b>${esc(guest.line)}</figcaption>`;
            pile.append(photo);
            window.Faces.develop(photo);
            await stage.wait(2.6);
        }
        pile.classList.add('gone');

        if (!stage.rushed) {
            stage.cut(seats[0], ['dissolve', .9]);
            band?.stop(.8);
            street?.stop(.8);
            reel = sound('projector');
            const word = stage.put('pm-house', `<b>${esc(p.house.time)}</b><span>${esc(p.house.line)}</span>`);
            for (const seat of seats) { stage.cut(seat, ['cut', 0]); await stage.wait(1.15); }
            reel?.stop(.4);
            sound({ rave: 'ovation', positive: 'applause', mixed: 'claps', negative: 'cough', savage: 'cough' }[p.review]);
            await stage.wait(1);
            word.classList.add('gone');
        }
        stage.cut(last, ['dissolve', .5]);
        bar.remove();
        [band, street, reel].forEach(it => it?.stop(.8));
        const still = reels.at(-1) && window.FOOTAGE.vault(String(film.genre || 'drama').toLowerCase());
        const photo = window.ArtBank.url(pick(still, film.title + film.id + '/front').key);
        const n = p.paper;
        sound('newspaper');
        const paper = stage.put('pm-paper', `<article aria-live="polite"><header><span>Late edition</span><b>The Coast Record</b><span>${esc(n.date)}</span></header>
            <h2>${esc(n.headline)}</h2><p class="pm-deck">${esc(n.deck)}</p>
            <div><figure>${photo ? `<img src="${photo}" alt="">` : ''}<figcaption>A scene from “${esc(p.title)},” at the Palace.</figcaption></figure>
            <section><blockquote>${esc(n.quote)}</blockquote><cite>${esc(n.critic)}</cite>${n.ending ? `<p>${esc(n.ending)}</p>` : ''}<p>${esc(n.run)}</p>
            ${n.near ? `<p class="pm-aside"><b>Across town</b> ${esc(n.near)}</p>` : ''}${n.aside ? `<p class="pm-aside"><b>Elsewhere</b> ${esc(n.aside)}</p>` : ''}<p class="pm-aside"><b>Weather</b> ${esc(n.weather)}</p></section></div></article>
            <button type="button" data-end>Read the returns</button>`);
        const end = paper.querySelector('[data-end]');
        end.onclick = () => stage.close();
        end.focus({ preventScroll: true });
    }

    /** Only where somebody is watching. The sim and its tests go straight to the books. */
    function attend(film, options) {
        const s = window.HollywoodMogul.getGameState();
        if (!s.interactiveCuts || !film?.distribution || film.distribution.strategy === 'states_rights') return false;
        run(film, options).catch(() => window.Stage.open?.close());
        return true;
    }
    return { plan, letters, billing, front, dimout, attend };
})();
