/**
 * Pinnacle News, twice a week at better theaters. The reel belongs to a rival,
 * so Pinnacle's own pictures are always triumphs and yours are mentioned. It
 * reads the wire and the books, films what it finds there and decides nothing.
 * issue() is this month's, year() goes with the yearbook, career() is the last.
 */
window.Newsreel = (() => {
    'use strict';
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const DAY = 86400000;
    const hash = s => window.GameRNG.hashStr(String(s));
    const pick = (list, seed) => list[hash(seed) % list.length];
    const shuffled = (list, seed) => list.map((x, i) => [hash(seed + '/' + i), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const money = n => '$' + Math.round(n).toLocaleString('en-US');
    /** A title in quotation marks, with the comma or the period on the inside. */
    const quoted = (f, mark = '') => '“' + String(f.title).replace(/'/g, '’') + (/[?!]$/.test(f.title) ? '' : mark) + '”';
    const whose = name => name + (/s$/i.test(name) ? '’' : '’s');
    const WORDS = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
    const count = (n, thing) => (WORDS[n] || n) + ' ' + thing + (n === 1 ? '' : 's');
    const capital = text => text[0].toUpperCase() + text.slice(1);
    const monthOf = s => s.gameYear * 12 + s.currentDate.getMonth();
    /** Go round a list a month at a time, so nobody hears the same line twice running. */
    const turn = (list, s, n = 0) => list[(monthOf(s) + n + hash(s.runSeed)) % list.length];
    const genreOf = f => String(f.genre || 'drama').toLowerCase();
    const stamp = d => new Date(d?.date || d).getTime();

    // ---- What there is to report ----------------------------------------
    const story = (place, shot, title, text, more) => ({ place, shot, title, text, ...more });
    const fromWire = e => story(e.place, e.shot, e.title, e.text, { grave: !!e.grave, big: !!e.big, id: e.id });
    /** A still that goes with a picture, the same one every time. */
    function stillFor(film) {
        const vault = window.FOOTAGE.vault(genreOf(film));
        return vault[hash('news/' + (film.sourceTitle || film.title)) % vault.length].key;
    }
    /** A picture is news in one issue: the month it opened, or the next if it opened too late to make it. */
    function news(f, s) {
        const t = f.releaseDate ? stamp(f.releaseDate) : NaN, d = new Date(t + 10 * DAY);
        return t <= stamp(s.currentDate) && d.getFullYear() * 12 + d.getMonth() === monthOf(s);
    }
    const latest = list => list.slice().sort((a, b) => stamp(b.releaseDate) - stamp(a.releaseDate))[0];

    /** How your studio looks from across the street. */
    function ours(s, plain) {
        const { NOTICES, YOURS, SETS } = window.PinnacleNews, box = window.BoxOfficeSystem;
        const name = s.studioName, line = list => turn(list, s, s.completedFilms.length);
        // "lot" is the studio as it stands today, "front" is the Palace with the title up.
        const at = (shot, title, text, first = 'lot', film) => story('Hollywood', shot, title, text, { own: true, first, film, genre: film && genreOf(film) });
        const on = phase => s.activeFilms.find(f => f.phase === phase), booked = f => f.distribution && news(f, s);
        const sold = latest(s.completedFilms.filter(f => booked(f) && f.distribution.strategy === 'states_rights'));
        const opened = latest(s.completedFilms.filter(f => booked(f) && f.distribution.strategy !== 'states_rights'));

        if (plain) {
            if (opened) return at('queue', quoted(opened) + ' Is Playing', 'It opened as booked. The houses are quiet, and nobody is leaving early.', 'front', opened);
            if (s.activeFilms.length) return at('aerial', 'Work Goes On at ' + name, turn(YOURS.plain, s).replace('%', () => quoted(s.activeFilms[0])), 'lot', s.activeFilms[0]);
            return at('aerial', 'The Gate Is Open at ' + name, 'The stages are dark this week. So is most of the street.');
        }
        if (s.receivership) return at('capitol', 'The Bank ' + (s.receivership.weeksRemaining > 4 ? 'Calls on ' : 'Is Still at ') + name, turn(YOURS.bank, s));
        const ballot = s.currentDate.getMonth() === 2 && window.AwardsSystem.ceremonies(s).find(c => c.year === s.gameYear && c.winners);
        if (ballot?.playerWins) {
            const won = Object.values(ballot.winners).find(w => w && !w.isRival), n = ballot.playerWins;
            return at('statuette', name + ' Takes ' + (n === 1 ? 'a Statuette' : capital(count(n, 'Statuette'))), (won?.title ? '“' + won.title + '” did it. ' : '') + YOURS.won[s.gameYear % YOURS.won.length], 'banquet');
        }
        if (ballot?.playerNominations) return at('banquet', 'Nominated, and Home by Eleven', name + ' was up for ' + count(ballot.playerNominations, 'award') + '. ' + YOURS.nominated[s.gameYear % YOURS.nominated.length], '');
        if (opened) {
            const r = box.getSettlement(opened), kind = r.review === 'savage' ? 'negative' : r.review, [verdict, ...lines] = NOTICES[kind] || NOTICES.mixed;
            return at(stillFor(opened), quoted(opened) + ' ' + verdict, (r.gross ? money(r.gross) + ' so far. ' : '') + line(lines), 'front', opened);
        }
        if (window.HollywoodMogul.calculateRunwayWeeks() < 10) return at('office-night', name + ' Denies It', line(YOURS.broke));
        if (sold) return at(stillFor(sold), quoted(sold) + ' Goes by the Region', name + ' has sold the rights. It will be along on the second half of a bill near you.', '', sold);
        const shooting = on('PRINCIPAL_PHOTOGRAPHY'), cutting = on('POST_PRODUCTION'), prints = on('DISTRIBUTION_PREP'), waiting = s.completedFilms.find(f => box.isReady(f)), next = s.activeFilms[0];
        if (shooting) {
            const star = shooting.leadActors?.[0]?.name;
            return at(stillFor(shooting), name + ' Shoots ' + quoted(shooting), (star ? star + ' is in it. ' : '') + line(SETS[genreOf(shooting)] || SETS.drama), 'lot', shooting);
        }
        if (cutting) return at('cutting-room', quoted(cutting) + ' Is Being Cut', line(YOURS.cutting), '', cutting);
        if (waiting) return at(stillFor(waiting), quoted(waiting) + ' Is Ready and Waiting', name + ' has the prints. It is looking for somewhere to put them.', '', waiting);
        if (prints) return at('aerial', 'Prints Are Struck of ' + quoted(prints), line(YOURS.prints), 'lot', prints);
        if (next) return at('aerial', name + ' Will Make ' + quoted(next), line(YOURS.casting), 'lot', next);
        if (stamp(s.currentDate) - stamp(s.scenario?.startDate || s.currentDate) < 60 * DAY) return at('aerial', 'A New Name on an Old Gate', name + ' is open for business. The telephone was connected on Tuesday.');
        return at('musical4', 'All Quiet at ' + name, line(YOURS.idle));
    }

    /** The other lots, Pinnacle first. */
    function theirs(s, plain) {
        const { THEIRS, SETS, LOTS } = window.PinnacleNews;
        const lots = Object.values(s.rivalStudios || {}), house = lots.find(r => r.id === 'paramount');
        const items = [], add = (lot, film, shot, title, text) => items.push(story(LOTS[lot.id] || 'Hollywood', shot, title, text, { genre: genreOf(film) }));
        for (const lot of [house, ...shuffled(lots.filter(r => r !== house), s.runSeed + '/' + s.gameYear + '/' + s.currentDate.getMonth())].filter(Boolean)) {
            const film = latest((lot.completedFilms || []).filter(f => news(f, s) && Number.isFinite(f.boxOfficeGross)));
            if (!film) continue;
            const hit = film.studioRevenue > film.budget * 1.1, took = money(film.boxOfficeGross), line = list => list[(lot.completedFilms.indexOf(film) + hash(s.runSeed + lot.id)) % list.length];
            if (plain) add(lot, film, 'queue', lot.nickname + ' Opens ' + quoted(film), turn(THEIRS.plain, s));
            else if (lot === house) add(lot, film, stillFor(film), quoted(film) + (hit ? ' Is a Triumph' : ' Is Ahead of Its Time'), 'A Pinnacle picture. ' + line(hit ? THEIRS.triumph : THEIRS.early));
            else if (hit) add(lot, film, stillFor(film), lot.nickname + ' Has a Hit in ' + quoted(film), took + '. ' + line(THEIRS.hit));
            else add(lot, film, stillFor(film), quoted(film) + ' Comes and Goes', whose(lot.nickname) + ' picture took ' + took + '. ' + line(THEIRS.flop));
        }
        if (!plain) for (const lot of shuffled(lots, 'floor/' + s.gameYear + '/' + s.currentDate.getMonth())) {
            const film = (lot.activeProductions || []).at(-1);
            if (film) add(lot, film, stillFor(film), lot.nickname + ' Starts ' + quoted(film), pick(SETS[genreOf(film)] || SETS.drama, film.title));
        }
        return items;
    }
    /** Something from the drawer. The deck goes round once before anything is seen again. */
    function drawer(s, n, stories) {
        const deck = shuffled(window.PinnacleNews.DRAWER, s.runSeed + '/drawer'), at = monthOf(s) + n * 16;
        const fit = [0, 24, 12, 36, 6].map(hop => deck[(at + hop) % deck.length]).filter(x => !x[4] || x[4](s.gameYear));
        const [place, shot, title, text] = fit.find(x => !stories.some(y => y.shot === x[1])) || fit[0];
        return story(place, shot, title, text);
    }
    /** Nobody pays to see the same footage twice in one reel. */
    function recut(stories) {
        const used = new Set();
        for (const x of stories) {
            if (used.has(x.shot) && x.title && /\d$/.test(x.shot)) x.shot = window.FOOTAGE.vault(x.shot.replace(/\d+$/, '')).map(v => v.key).find(key => !used.has(key)) || x.shot;
            used.add(x.shot);
        }
        return stories;
    }
    const closing = year => { const [, place, shot, title, text] = window.PinnacleNews.LAST[year]; return story(place, shot, title, text); };

    /** This month's reel. Always four stories; what happened comes before who opened. */
    function issue(s) {
        const year = s.gameYear, month = s.currentDate.getMonth();
        const wire = window.HistoricalEvents.getEventsForYear(year).filter(e => e.month === month + 1)
            .sort((a, b) => (b.grave ? 2 : 0) + (b.big ? 1 : 0) - (a.grave ? 2 : 0) - (a.big ? 1 : 0));
        const [first, second] = wire, grave = !!first?.grave;
        let stories;
        if (grave) {
            const more = story('', first.then.shot || first.shot, '', first.then.text, { closer: !first.then.shot });
            stories = [fromWire(first), more, ours(s, true), theirs(s, true)[0] || story('Hollywood', 'queue', 'The Theaters Are Open', 'This reel closes here, without its usual last item.')];
        } else {
            const mine = ours(s), town = theirs(s), kinds = [mine.genre];
            // Across town, somebody making a different kind of picture if there is anybody.
            const across = () => { const [x] = town.splice(Math.max(0, town.findIndex(y => !kinds.includes(y.genre))), 1); kinds.push(x?.genre); return x; };
            stories = (first ? [fromWire(first), mine, second ? fromWire(second) : across()] : [mine, across(), across()]).filter(Boolean);
            while (stories.length < 3) stories.push(drawer(s, stories.length, stories));
            stories.push(window.PinnacleNews.LAST[year]?.[0] === month + 1 ? closing(year) : drawer(s, 0, stories));
        }
        const week = Math.floor((s.currentDate - new Date(year, 0, 1)) / DAY / 7), no = Math.max(1, week * 2 + 1);
        return { key: year + '-' + month, grave, stories: recut(stories), volume: year - 1927, no, date: MONTHS[month] + ' ' + year,
            slogan: grave ? '' : 'If it moved, we filmed it', foot: `VOL. ${year - 1927}   ·   NO. ${no}   ·   ${MONTHS[month].toUpperCase()} ${year}`, label: `Pinnacle News, ${MONTHS[month]} ${year}` };
    }

    /** The year on one reel, for the yearbook. */
    function year(s, y) {
        const wire = window.HistoricalEvents.getEventsForYear(y), weight = e => (e.big ? 2 : 0) + (e.effects ? 1 : 0);
        const [top, next] = wire.slice().sort((a, b) => weight(b) - weight(a) || a.month - b.month), grave = !!top.grave;
        const best = (films, gross) => films.filter(f => f.releaseDate && new Date(stamp(f.releaseDate)).getFullYear() === y).map(f => [f, gross(f)]).sort((a, b) => b[1] - a[1])[0];
        const mine = best(s.completedFilms.filter(f => f.distribution), f => window.BoxOfficeSystem.getSettlement(f).gross);
        const rival = best(Object.values(s.rivalStudios || {}).flatMap(r => (r.completedFilms || []).map(f => ({ ...f, lot: r.nickname }))), f => f.boxOfficeGross || 0);
        const stories = [fromWire(top)];
        if (mine) stories.push(story('Hollywood', stillFor(mine[0]), quoted(mine[0], ',') + ' by ' + s.studioName, (mine[1] ? 'It sold ' + money(mine[1]) + ' in tickets. ' : 'It was sold by the region. ') +
            (mine[0].oscarWins ? 'The Academy sent it home with ' + count(mine[0].oscarWins, 'statuette') + '.' : 'It was the studio’s best of the year' + (grave ? '.' : ', and the studio said so.')), { own: true, film: mine[0], first: mine[1] ? 'front' : '' }));
        if (rival?.[1]) stories.push(story('Hollywood', stillFor(rival[0]), rival[0].lot + ' Had ' + quoted(rival[0]), money(rival[1]) + ' at the windows. ' + (grave ? 'It was the best attended picture across town.' : 'Nobody across town did better, though several were asked.')));
        if (stories.length < 3 || grave && stories.length < 4) stories.push(fromWire(next));
        if (!grave) stories.push(closing(y));
        for (const e of wire) if (stories.length < 4 && !stories.some(x => x.id === e.id)) stories.push(fromWire(e));
        return { key: 'year-' + y, grave, stories: recut(stories.slice(0, 4)), slogan: 'The year in pictures', foot: String(y), label: 'Pinnacle News, the year ' + y };
    }

    /** The one they run when it is over. */
    function career(s) {
        const name = s.studioName, from = new Date(s.scenario?.startDate || s.currentDate).getFullYear(), to = Math.min(s.gameYear, 1949), lost = s.endingType === 'bankruptcy';
        const films = s.completedFilms.filter(f => f.distribution).map(f => ({ f, r: window.BoxOfficeSystem.getSettlement(f) }));
        const hit = films.slice().sort((a, b) => b.r.gross - a.r.gross)[0], flop = films.filter(x => x.r.net < 0 && x !== hit).sort((a, b) => a.r.net - b.r.net)[0];
        const year_ = f => f.releaseDate ? new Date(stamp(f.releaseDate)).getFullYear() : to, prized = films.find(x => x.f.oscarWins);
        const at = (shot, title, text, first = '', film) => story('Hollywood', shot, title, text, { own: true, first, film });
        const stories = [at('aerial', name + ' Opens Its Gate', MONTHS[new Date(s.scenario?.startDate || s.currentDate).getMonth()] + ' ' + from + '. ' +
            (films[0] ? 'The first picture out of it was ' + quoted(films[0].f, '.') + ' The paint on the gate was still wet.' : 'The paint on the sign outlasted the capital.'), 'lot')];
        if (hit?.r.gross) stories.push(at(stillFor(hit.f), quoted(hit.f) + ' Is the One They Remember', money(hit.r.gross) + ' at the windows in ' + year_(hit.f) + '.' + (hit.f.leadActors?.[0]?.name ? ' ' + hit.f.leadActors[0].name + ' was in it, and has mentioned it since.' : ''), 'front', hit.f));
        if (s.stats?.oscarsWon) stories.push(at('statuette', capital(count(s.stats.oscarsWon, 'Statuette')) + ' in the Lobby', (prized ? 'The first was for ' + quoted(prized.f, '.') + ' ' : '') + 'Visitors are asked not to lift ' + (s.stats.oscarsWon === 1 ? 'it' : 'them') + '.'));
        else if (flop) stories.push(at(stillFor(flop.f), quoted(flop.f) + ' Is the Other One', 'It lost ' + money(-flop.r.net) + ' in ' + year_(flop.f) + '. It was somebody’s favorite.'));
        else stories.push(at('stage', 'It Was Never Dull', 'The commissary closed at nine. The arguments were moved to the parking lot.'));
        const made = capital(count(films.length, 'picture')) + ' in ' + count(to - from + 1, 'year') + '. ';
        stories.push(!lost ? at('aerial', 'The Lights Are Still On', made + 'The gate is open and the guard is asleep.') :
            at('mystery2', 'The Gate Is Locked', films.length ? made + 'The bank has the stages. The public has the pictures.' : 'It never opened a picture. The bank has the stages, which are as good as new.'));
        if (stories.length < 4) stories.splice(1, 0, fromWire(window.HistoricalEvents.getEventsForYear(from)[0]));
        return { key: 'career', grave: lost, stories: recut(stories.slice(0, 4)), slogan: 'The story of ' + name, foot: from === to ? String(from) : from + ' – ' + to, label: 'Pinnacle News, the story of ' + name };
    }

    // ---- Paint -----------------------------------------------------------
    const W = 1040, H = 759, BEAT = .5, LEAD = 3, EACH = 8;
    // Roughly the world, in degrees east and north, and near enough at this distance.
    const LAND = [
        [-168, 66, -156, 71, -128, 70, -110, 68, -95, 69, -82, 68, -86, 64, -94, 60, -85, 55, -79, 52, -78, 58, -70, 61, -62, 57, -56, 52, -65, 48, -60, 46, -70, 43, -74, 40, -76, 35, -81, 31, -80, 25, -84, 30, -90, 29, -97, 27, -97, 20, -91, 18, -87, 21, -88, 15, -83, 10, -78, 8, -83, 8, -92, 14, -105, 20, -112, 30, -118, 34, -124, 40, -124, 48, -132, 55, -145, 60, -158, 57],
        [-78, 8, -72, 12, -60, 9, -50, 1, -35, -6, -39, -17, -48, -26, -58, -36, -66, -45, -69, -53, -75, -50, -73, -37, -70, -20, -80, -6],
        [-17, 15, -16, 24, -9, 32, -6, 36, 10, 37, 20, 32, 32, 31, 35, 24, 43, 12, 51, 11, 40, -3, 40, -15, 32, -28, 20, -35, 13, -17, 9, 3, 4, 6, -8, 5],
        [-9, 37, -9, 43, -1, 44, -5, 48, 4, 52, 9, 57, 5, 60, 14, 68, 28, 71, 40, 66, 40, 45, 28, 41, 22, 37, 14, 41, 8, 44, 0, 39],
        [-54, 82, -73, 78, -55, 70, -45, 60, -40, 65, -22, 70, -20, 80], [-6, 50, -6, 58, -2, 57, 1, 52]
    ];
    /** The world on top of a mountain, with a band round its middle. */
    function emblem(band, slogan, foot, grave) {
        const { board, line } = window.Trailers.paint, [c, g] = board(W, H), x = W / 2, y = 335, R = 188, tilt = .3, spin = 62;
        const fold = (points, fill) => { g.fillStyle = fill; g.beginPath(); points.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); };
        // The mountain it stands on, lit from the left. Every edge is broken the way rock is.
        const broken = ([ax, ay], [bx, by], n, rough, seed) => Array.from({ length: n + 1 }, (_, i) => {
            const t = i / n, off = i % n ? (hash(seed + i) % 1000 / 500 - 1) * rough * (.35 + t * .65) : 0, long = Math.hypot(bx - ax, by - ay);
            return [ax + (bx - ax) * t - (by - ay) / long * off, ay + (by - ay) * t + (bx - ax) / long * off];
        });
        const top = [x + 6, 486], west = broken(top, [-30, 716], 17, 15, 'west'), east = broken(top, [W + 30, 704], 17, 15, 'east'), spine = broken(top, [x + 92, H + 10], 9, 24, 'spine');
        const stone = (from, to) => { const l = g.createLinearGradient(0, 486, 0, H); l.addColorStop(0, from); l.addColorStop(1, to); return l; };
        fold([...west, [-30, H + 10], ...spine.slice().reverse()], stone('#a9a69c', '#24221f'));
        fold([...east, [W + 30, H + 10], ...spine.slice().reverse()], stone('#3a3833', '#0c0b0a'));
        for (let i = 1; i < 15; i++) {
            // Gullies run down from the skyline, one side of each in shadow.
            const lit = i % 2, line = lit ? west : east, [ax, ay] = line[1 + (i * 7) % 14], drop = 60 + hash('gully' + i) % 120, lean = (lit ? -1 : 1) * (18 + hash('lean' + i) % 40);
            const down = broken([ax, ay], [ax + lean, ay + drop], 5, 9, 'fall' + i);
            fold([...down, [ax + lean + (lit ? 46 : -40), ay + drop + 26], [ax + (lit ? 24 : -20), ay + drop * .4]], lit ? 'rgba(20,19,17,.5)' : 'rgba(150,146,136,.16)');
        }
        const snow = (line, n, seed) => [...line.slice(0, n), ...broken(line[n - 1], [spine[2][0], spine[2][1] + 8], 8, 20, seed), ...spine.slice(0, 2).reverse()];
        fold(snow(west, 6, 'snow'), '#f4f1e8');
        fold(snow(east, 6, 'shade'), '#8d8a81');

        const at = (lon, lat) => {
            const a = (lon + spin) * Math.PI / 180, b = lat * Math.PI / 180;
            const px = Math.cos(b) * Math.sin(a), py = Math.sin(b), pz = Math.cos(b) * Math.cos(a);
            return [x + R * px, y - R * (py * Math.cos(tilt) - pz * Math.sin(tilt)), py * Math.sin(tilt) + pz * Math.cos(tilt)];
        };
        g.save();
        g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
        const sea = g.createRadialGradient(x - 70, y - 80, 10, x, y, R * 1.05);
        sea.addColorStop(0, '#b9b6ad'); sea.addColorStop(.6, '#6f6c65'); sea.addColorStop(1, '#22211e');
        g.fillStyle = sea;
        g.fillRect(x - R, y - R, R * 2, R * 2);
        const trace = (points, keep) => { let on = false; g.beginPath(); for (const [a, b, z] of points) { if (z < 0 && keep) { on = false; continue; } on ? g.lineTo(a, b) : g.moveTo(a, b); on = true; } };
        for (const coast of LAND) {
            const points = [];
            for (let i = 0; i < coast.length; i += 2) {
                let [a, b, z] = at(coast[i], coast[i + 1]);
                if (z < 0) { const k = R / Math.hypot(a - x, b - y); a = x + (a - x) * k * 1.02; b = y + (b - y) * k * 1.02; }
                points.push([a, b, 1]);
            }
            trace(points);
            const land = g.createRadialGradient(x - 70, y - 80, 10, x, y, R);
            land.addColorStop(0, '#fffdf6'); land.addColorStop(.7, '#cfccc3'); land.addColorStop(1, '#5b5953');
            g.fillStyle = land;
            g.fill();
        }
        g.strokeStyle = 'rgba(12,12,10,.5)';
        g.lineWidth = 1.6;
        for (let lon = -180; lon < 180; lon += 20) { trace(Array.from({ length: 37 }, (_, i) => at(lon, -90 + i * 5)), true); g.stroke(); }
        for (let lat = -60; lat <= 60; lat += 20) { trace(Array.from({ length: 73 }, (_, i) => at(-180 + i * 5, lat)), true); g.stroke(); }
        g.restore();
        g.strokeStyle = '#f7f4ec';
        g.lineWidth = 4;
        g.beginPath(); g.arc(x, y, R + 1, 0, 7); g.stroke();

        // The band, and its two folded ends.
        const wide = band.length > 4 ? 300 : 262;
        fold([[x - wide - 58, y - 34], [x - wide + 30, y - 34], [x - wide + 30, y + 84], [x - wide - 58, y + 84], [x - wide - 26, y + 25]], '#33312d');
        fold([[x + wide + 58, y - 34], [x + wide - 30, y - 34], [x + wide - 30, y + 84], [x + wide + 58, y + 84], [x + wide + 26, y + 25]], '#33312d');
        g.fillStyle = '#0b0b0a';
        g.fillRect(x - wide, y - 66, wide * 2, 132);
        g.strokeStyle = '#f7f4ec';
        g.lineWidth = 3;
        g.strokeRect(x - wide + 7, y - 59, wide * 2 - 14, 118);
        line(g, band, 'League Gothic', 142, x, y + 51, '#ffffff', wide * 2 - 60, 0);
        line(g, 'P I N N A C L E', 'League Gothic', 118, x, 118, '#ffffff', 860, 16);
        if (slogan) line(g, slogan, 'Yellowtail', 66, x, 664, '#ffffff', 900, 16);
        line(g, foot, 'League Gothic', 44, x, 718, '#ffffff', 860, 12);
        return c;
    }
    const shade = (g, tall, up) => {
        const s = g.createLinearGradient(0, up ? 0 : tall, 0, up ? tall : 0);
        s.addColorStop(0, 'rgba(0,0,0,.86)'); s.addColorStop(.45, 'rgba(0,0,0,.6)'); s.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = s;
        g.fillRect(0, 0, W, tall);
    };
    function headline(place, title) {
        const { board, line, even } = window.Trailers.paint, [c, g] = board(W, 300), text = title.toUpperCase();
        shade(g, 300, true);
        // One line if it will go, two if it must, and smaller until it does.
        let rows, size = 112;
        const set = px => { g.font = `${size = px}px "League Gothic"`; return rows = even(g, text, 880); };
        for (let px = 112; px >= 84 && set(px).length > 1; px -= 4);
        if (rows.length > 1) for (let px = 92; px >= 40 && set(px).length > 2; px -= 4);
        line(g, place.toUpperCase().split('').join('\u200a\u200a'), 'League Gothic', 36, W / 2, 72, '#f2efe6', 800, 8);
        rows.forEach((row, i) => line(g, row, 'League Gothic', size, W / 2, 90 + size * (.88 + i * .98), '#ffffff', 920, 12));
        return c;
    }
    function caption(text) {
        const { board, line, even } = window.Trailers.paint, [c, g] = board(W, 300);
        shade(g, 300, false);
        g.font = '43px "Libre Caslon Text"';
        const rows = even(g, text, 880);
        rows.forEach((row, i) => line(g, row, 'Libre Caslon Text', 43, W / 2, 300 - 58 - (rows.length - 1 - i) * 57, '#ffffff', 920, 10));
        return c;
    }

    // ---- The cutting -----------------------------------------------------
    // Where to look when the camera goes in, from the lower left, and what is in the air.
    const LOOK = {
        aerial: [.44, .52], airfield: [.56, .6], atomic: [.5, .68], ballot: [.52, .34, { flicker: .1 }], beach: [.62, .42, { water: .4 }], bonds: [.55, .5], camp: [.42, .42, { dust: .6 }],
        capitol: [.5, .66], court: [.52, .4], europe: [.6, .5, { fog: .2 }], funeral: [.32, .4], harbor: [.55, .52, { water: .3, fog: .3 }], hearing2: [.5, .3], homefront: [.74, .52, { spark: .3 }],
        picketgate: [.5, .58], premiere: [.55, .42, { beam: .5, spark: .5 }], queue: [.34, .6, { rain: .6 }], radio: [.5, .55, { flicker: .25 }], repeal: [.5, .62], riviera: [.55, .52, { water: .3 }],
        stage: [.5, .5, { spark: .5 }], statuette: [.52, .62, { spark: .7 }], television: [.46, .52, { flicker: .7 }], victory: [.5, .5, { snow: .7 }],
        comedy0: [.58, .64], comedy1: [.46, .58], comedy2: [.44, .67], comedy4: [.62, .5], comedy5: [.72, .62], drama5: [.5, .68], noir3: [.3, .6], romance2: [.62, .5], biography2: [.38, .45], western0: [.5, .36], war0: [.66, .38]
    };
    const PAN = ['creep', 'right', 'left', 'up'];
    // Rooms the premiere and the cutting room already have standing.
    const ROOMS = ['banquet', 'cutting-room', 'office-night'];
    const packOf = key => ROOMS.includes(key) ? 'scene-' + key : /\d$/.test(key) && key !== 'hearing2' ? window.FOOTAGE.pack(key) : 'newsreel';
    /** The lot as it stands this week, by daylight, if there is one awake to photograph. */
    function lotShot(view) {
        const plate = window.LotStage?.photograph?.(view, W, H, 16.4);
        if (!plate) return null;
        const [depth, d] = window.Trailers.paint.board(260, 190), far = d.createLinearGradient(0, 30, 0, 190);
        far.addColorStop(0, '#000');
        far.addColorStop(1, '#fff');
        d.fillStyle = far;
        d.fillRect(0, 0, 260, 190);
        return { plate, depth };
    }

    /** Paint the titles and time the cuts. The projector does the rest. */
    async function order(reel) {
        const { sunburst } = window.Trailers.paint, calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, slow = calm || reel.grave;
        const night = window.HollywoodMogul.getGameState().currentDate, posed = new Map();
        for (const x of reel.stories) {
            if (x.first === 'lot') posed.set(x, lotShot('flyover'));
            else if (x.first === 'front') posed.set(x, window.Premiere.front(x.film, /^(career|year)/.test(reel.key) ? new Date(stamp(x.film.releaseDate)) : night));
            else if (x.first) posed.set(x, { still: x.first });
        }
        const packs = [...reel.stories.map(x => packOf(x.shot)), ...[...posed.values()].filter(p => p?.still).map(p => 'scene-' + p.still)];
        await Promise.all([window.OneSheet.ready(), document.fonts?.load?.('40px "Libre Caslon Text"'), ...[...new Set(packs)].map(window.ArtBank.need)]);
        const back = reel.grave ? sunburst('#4b4843', '#1e1c1a') : sunburst(), length = LEAD + EACH * reel.stories.length + LEAD;
        const shots = [{ at: 0, plate: back, move: { zoom: [1.26, 1.3], roll: calm ? 0 : [0, .1], aimY: .46 }, dim: [0, 1] }];
        const supers = [{ at: 0, to: LEAD, art: emblem('NEWS', reel.slogan, reel.foot), enter: slow ? 'fade' : 'burst', in: .55, out: .25, drift: .008, shine: slow ? 0 : 1 }];
        const cues = [{ at: 0, on: 0, name: 'title' }], says = [{ at: 0, text: reel.label }];
        reel.stories.forEach((x, i) => {
            const at = LEAD + i * EACH, [aimX, aimY, own] = LOOK[x.shot] || [.5, .5];
            const known = window.FOOTAGE.vault(x.shot.replace(/\d$/, '')).find(v => v.key === x.shot);
            const fx = { ...(own || known?.fx) };
            if (calm) fx.flicker = fx.bolt = 0;
            const wide = window.FOOTAGE.MOVES[PAN[(hash(x.title) + i) % PAN.length]], near = { zoom: slow ? [1.42, 1.5] : [1.55, 1.68], dolly: [.04, .16], aimX, aimY };
            const enter = slow ? ['dissolve', .7] : [['wipe', .4], ['iris', .5], ['clock', .5], ['wipe', .4]][i % 4], seed = 3 + i * 7;
            const opening = posed.get(x), second = { still: x.shot, fx, seed: seed + 1, ...(opening?.plate && x.shot === 'aerial' && lotShot('street')) };
            if (opening) {
                // Ours is shot twice: the place first, and then the business.
                const place = { zoom: [1.06, 1.16], dolly: [0, .1], aimX: opening.sign ? .54 : .5, aimY: opening.sign ? .47 : .5 };
                shots.push({ at, seed, ...opening, move: place, enter, dim: opening.sign ? 1 : .94 }, { ...second, at: at + EACH / 2, move: window.FOOTAGE.MOVES.creep, enter: slow ? ['dissolve', .7] : undefined });
            } else if (slow) shots.push({ ...second, at, move: x.closer ? near : { ...window.FOOTAGE.MOVES.creep, aimX, aimY }, enter, dim: .92 });
            else shots.push({ ...second, at, seed, move: wide, enter }, { ...second, at: at + EACH / 2, move: near });
            const over = { to: at + EACH - .08, drift: 0, out: .2 };
            // The headline is off before the closer shot, which is usually the joke.
            if (x.title) supers.push({ ...over, at: at + (slow ? .7 : .35), to: at + EACH / 2 - (slow ? -.4 : .05), art: headline(x.place, x.title), enter: slow ? 'fade' : 'write', in: slow ? .7 : .45, spot: [.5, 1 - 150 / H] });
            supers.push({ ...over, at: at + (slow ? 1.7 : 1.35), art: caption(x.text), in: .4, spot: [.5, 150 / H] });
            cues.push({ at, on: (LEAD + i * EACH) / BEAT, name: 'story' });
            says.push({ at, text: [x.place, x.title, x.text].filter(Boolean).map(t => t.replace(/[.]$/, '')).join('. ') + '.' });
        });
        const end = length - LEAD;
        shots.push({ at: end, plate: back, move: { zoom: [1.3, 1.26], roll: calm ? 0 : [.1, 0], aimY: .46 }, enter: slow ? ['dissolve', .7] : ['iris', .5] });
        supers.push({ at: end + .2, to: length, art: emblem('THE END', '', reel.key.startsWith('19') ? 'NEXT ISSUE SATURDAY' : reel.foot), enter: 'fade', in: .4, out: .3, drift: .008 });
        cues.push({ at: end, on: end / BEAT, name: 'end' });
        return { shots, supers, cues, says, length, color: false, wear: .95, cueMarks: true, bed: reel.grave ? 'newsreel_grave' : 'newsreel', beat: BEAT };
    }

    const can = () => !!window.Reel?.can();
    function run(reel, options = {}) {
        if (!reel || !can()) return false;
        window.Palace.run(() => order(reel), { label: reel.label, ...options });
        return true;
    }

    // ---- On the desk -----------------------------------------------------
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&rsquo;' })[c]);
    const contents = reel => reel.stories.map(x => x.title).join('/');
    let seen = '';
    /** A frame of this month's reel and what else is in the can. */
    function card(s) {
        const reel = issue(s), [lead] = reel.stories, frame = lead.first && lead.first !== 'lot' && lead.first !== 'front' ? lead.first : lead.shot, still = window.ArtBank.url(frame), key = contents(reel);
        if (!still) window.ArtBank.need(packOf(frame)).then(() => document.querySelectorAll(`[data-still="${frame}"]`).forEach(img => { img.src = window.ArtBank.url(frame); }));
        const picture = `<span class="nr-screen"><img data-still="${esc(frame)}" ${still ? `src="${still}"` : ''} alt=""><strong><small>${esc(lead.place)}</small>${esc(lead.title)}</strong></span>`;
        return `<section class="nr-card" aria-label="${esc(reel.label)}">
            ${can() ? `<button type="button" class="nr-frame" data-office="newsreel" tabindex="-1" aria-hidden="true">${picture}</button>` : `<div class="nr-frame">${picture}</div>`}
            <div class="nr-can"><b>Pinnacle News</b><small>Vol. ${reel.volume}, No. ${reel.no}</small></div>
            <ol>${reel.stories.slice(1).filter(x => x.title).map(x => `<li>${esc(x.title)}</li>`).join('')}</ol>
            ${can() ? `<button type="button" class="o-btn" data-office="newsreel">${seen === key ? 'Run it again' : 'Run the newsreel'}</button>` : ''}</section>`;
    }
    function show(s) {
        const reel = issue(s);
        return run(reel, { done: () => { seen = contents(reel); window.DashboardUI.updateDashboard(); } });
    }
    return { issue, year, career, order, run, show, card, can };
})();
