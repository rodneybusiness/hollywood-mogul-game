/**
 * HOLLYWOOD MOGUL - BOX OFFICE SIMULATION SYSTEM
 * The brutal mathematics of movie success and failure
 */
window.BoxOfficeSystem = (function() {
    'use strict';

    // Genre heat trends - changes over time based on historical data
    const GENRE_HEAT = {
        1933: { western: 0.8, crime: 1.2, musical: 0.9, drama: 1.0, comedy: 1.1, horror: 0.7, romance: 1.0, war: 0.3 },
        1934: { western: 0.9, crime: 1.0, musical: 1.1, drama: 1.0, comedy: 1.2, horror: 0.8, romance: 1.0, war: 0.4 },
        1935: { western: 1.0, crime: 0.9, musical: 1.3, drama: 1.1, comedy: 1.2, horror: 0.8, romance: 1.0, war: 0.4 },
        1936: { western: 1.1, crime: 0.8, musical: 1.2, drama: 1.0, comedy: 1.1, horror: 0.9, romance: 1.1, war: 0.5 },
        1937: { western: 1.2, crime: 0.7, musical: 1.4, drama: 1.1, comedy: 1.0, horror: 0.8, romance: 1.2, war: 0.6 },
        1938: { western: 1.1, crime: 0.8, musical: 1.3, drama: 1.2, comedy: 1.1, horror: 0.9, romance: 1.1, war: 0.7 },
        1939: { western: 1.0, crime: 0.9, musical: 1.2, drama: 1.4, comedy: 1.0, horror: 0.8, romance: 1.0, war: 0.8 },
        1940: { western: 0.9, crime: 1.0, musical: 1.1, drama: 1.3, comedy: 1.0, horror: 0.9, romance: 1.0, war: 1.0 },
        1941: { western: 0.8, crime: 1.0, musical: 1.0, drama: 1.2, comedy: 0.9, horror: 0.8, romance: 0.9, war: 1.4 },
        1942: { western: 0.7, crime: 0.9, musical: 1.1, drama: 1.1, comedy: 1.0, horror: 0.7, romance: 1.0, war: 1.6 },
        1943: { western: 0.8, crime: 0.8, musical: 1.2, drama: 1.0, comedy: 1.1, horror: 0.6, romance: 1.1, war: 1.5 },
        1944: { western: 0.9, crime: 0.9, musical: 1.1, drama: 1.1, comedy: 1.0, horror: 0.7, romance: 1.0, war: 1.3 },
        1945: { western: 1.0, crime: 1.0, musical: 1.0, drama: 1.2, comedy: 1.1, horror: 0.8, romance: 1.2, war: 1.0 },
        1946: { western: 1.1, crime: 1.1, musical: 0.9, drama: 1.3, comedy: 1.0, horror: 0.9, romance: 1.1, noir: 1.4, war: 0.7 },
        1947: { western: 1.2, crime: 1.2, musical: 0.8, drama: 1.2, comedy: 0.9, horror: 1.0, romance: 1.0, noir: 1.6, war: 0.5 },
        1948: { western: 1.3, crime: 1.1, musical: 0.9, drama: 1.1, comedy: 1.0, horror: 1.1, romance: 0.9, noir: 1.5, war: 0.4 },
        1949: { western: 1.2, crime: 1.0, musical: 1.0, drama: 1.0, comedy: 1.1, horror: 1.0, romance: 1.0, noir: 1.3, war: 0.3 },

        // ============================================================
        // 1950s: TELEVISION THREAT — CinemaScope spectacles, westerns peak, sci-fi emerges
        // ============================================================
        1950: { western: 1.3, crime: 1.1, musical: 1.1, drama: 1.0, comedy: 1.0, horror: 0.8, romance: 0.9, war: 1.2, noir: 1.3, sci_fi: 0.8 },
        1951: { western: 1.4, crime: 1.0, musical: 1.1, drama: 1.0, comedy: 1.0, horror: 0.8, romance: 0.9, war: 1.3, noir: 1.3, sci_fi: 0.9 },
        1952: { western: 1.5, crime: 1.0, musical: 1.2, drama: 1.0, comedy: 1.0, horror: 0.8, romance: 0.9, war: 1.2, noir: 1.2, sci_fi: 0.9 },
        1953: { western: 1.5, crime: 0.9, musical: 1.1, drama: 1.1, comedy: 1.0, horror: 0.8, romance: 0.9, war: 1.1, noir: 1.2, sci_fi: 1.0 },
        1954: { western: 1.6, crime: 0.9, musical: 1.0, drama: 1.1, comedy: 1.0, horror: 0.9, romance: 0.9, war: 0.9, noir: 1.1, sci_fi: 1.1 },
        1955: { western: 1.5, crime: 0.9, musical: 1.0, drama: 1.2, comedy: 1.1, horror: 0.9, romance: 0.9, war: 0.8, noir: 1.0, sci_fi: 1.1 },
        1956: { western: 1.5, crime: 0.8, musical: 1.1, drama: 1.1, comedy: 1.1, horror: 0.9, romance: 1.0, war: 0.7, noir: 0.9, sci_fi: 1.2 },
        1957: { western: 1.4, crime: 0.9, musical: 1.0, drama: 1.1, comedy: 1.0, horror: 0.9, romance: 1.0, war: 0.7, noir: 0.8, sci_fi: 1.1 },
        1958: { western: 1.3, crime: 0.9, musical: 0.9, drama: 1.1, comedy: 1.0, horror: 0.9, romance: 1.0, war: 0.6, noir: 0.7, sci_fi: 1.0 },
        1959: { western: 1.3, crime: 0.9, musical: 0.9, drama: 1.2, comedy: 1.0, horror: 0.8, romance: 1.0, war: 0.6, noir: 0.6, sci_fi: 0.9 },

        // ============================================================
        // 1960s: NEW WAVE — Hitchcock thrillers, Hays Code crumbles, musicals peak then crash
        // ============================================================
        1960: { western: 1.2, crime: 0.9, musical: 0.9, drama: 1.2, comedy: 1.0, horror: 1.0, romance: 1.0, war: 0.7, sci_fi: 0.7, thriller: 1.1 },
        1961: { western: 1.1, crime: 0.9, musical: 1.0, drama: 1.1, comedy: 1.0, horror: 0.9, romance: 1.0, war: 0.7, sci_fi: 0.7, thriller: 1.0 },
        1962: { western: 1.1, crime: 0.9, musical: 0.9, drama: 1.1, comedy: 1.0, horror: 0.8, romance: 1.0, war: 0.8, sci_fi: 0.7, thriller: 1.1 },
        1963: { western: 1.0, crime: 0.9, musical: 0.8, drama: 1.2, comedy: 1.1, horror: 0.9, romance: 1.0, war: 0.7, sci_fi: 0.6, thriller: 1.1 },
        1964: { western: 1.1, crime: 0.9, musical: 0.9, drama: 1.1, comedy: 1.1, horror: 0.8, romance: 1.0, war: 0.7, sci_fi: 0.6, thriller: 1.2 },
        1965: { western: 1.0, crime: 0.8, musical: 1.3, drama: 1.1, comedy: 1.0, horror: 0.8, romance: 1.1, war: 0.7, sci_fi: 0.7, thriller: 1.1 },
        1966: { western: 1.1, crime: 0.9, musical: 1.0, drama: 1.1, comedy: 1.0, horror: 0.8, romance: 1.0, war: 0.6, sci_fi: 0.7, thriller: 1.1 },
        1967: { western: 1.0, crime: 1.0, musical: 0.8, drama: 1.2, comedy: 1.0, horror: 0.9, romance: 0.9, war: 0.7, sci_fi: 0.7, thriller: 1.2 },
        1968: { western: 0.9, crime: 1.0, musical: 0.6, drama: 1.3, comedy: 1.0, horror: 1.0, romance: 0.9, war: 0.7, sci_fi: 0.8, thriller: 1.2 },
        1969: { western: 0.9, crime: 1.0, musical: 0.5, drama: 1.3, comedy: 1.0, horror: 0.9, romance: 0.9, war: 0.6, sci_fi: 0.7, thriller: 1.1 },

        // ============================================================
        // 1970s: NEW HOLLYWOOD — Auteurs, blockbusters born, action emerges, horror golden age
        // ============================================================
        1970: { western: 0.8, crime: 1.1, musical: 0.4, drama: 1.2, comedy: 1.0, horror: 1.0, romance: 0.9, war: 0.8, sci_fi: 0.7, thriller: 1.2, action: 0.5 },
        1971: { western: 0.8, crime: 1.1, musical: 0.4, drama: 1.2, comedy: 1.0, horror: 1.0, romance: 0.9, war: 0.7, sci_fi: 0.7, thriller: 1.3, action: 0.5 },
        1972: { western: 0.7, crime: 1.3, musical: 0.4, drama: 1.2, comedy: 1.0, horror: 1.0, romance: 0.9, war: 0.7, sci_fi: 0.7, thriller: 1.3, action: 0.6 },
        1973: { western: 0.7, crime: 1.2, musical: 0.3, drama: 1.2, comedy: 1.0, horror: 1.3, romance: 0.9, war: 0.7, sci_fi: 0.8, thriller: 1.4, action: 0.7 },
        1974: { western: 0.7, crime: 1.1, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 1.2, romance: 0.9, war: 0.6, sci_fi: 0.8, thriller: 1.4, action: 0.7 },
        1975: { western: 0.6, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.0, horror: 1.2, romance: 0.9, war: 0.6, sci_fi: 0.9, thriller: 1.3, action: 0.8 },
        1976: { western: 0.6, crime: 1.0, musical: 0.3, drama: 1.2, comedy: 1.0, horror: 1.1, romance: 1.0, war: 0.6, sci_fi: 0.9, thriller: 1.2, action: 0.8 },
        1977: { western: 0.5, crime: 0.9, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 1.1, romance: 0.9, war: 0.6, sci_fi: 1.6, thriller: 1.1, action: 0.9 },
        1978: { western: 0.5, crime: 0.9, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 1.3, romance: 0.9, war: 0.7, sci_fi: 1.5, thriller: 1.1, action: 0.9 },
        1979: { western: 0.4, crime: 0.9, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 1.2, romance: 0.9, war: 0.8, sci_fi: 1.4, thriller: 1.1, action: 1.0 },

        // ============================================================
        // 1980s: BLOCKBUSTER AGE — Action peak, sci-fi huge, teen comedies, slasher horror
        // ============================================================
        1980: { western: 0.4, crime: 0.9, musical: 0.3, drama: 1.0, comedy: 1.2, horror: 1.2, romance: 0.9, war: 0.6, sci_fi: 1.4, thriller: 1.1, action: 1.2 },
        1981: { western: 0.4, crime: 0.9, musical: 0.3, drama: 1.0, comedy: 1.1, horror: 1.2, romance: 0.9, war: 0.5, sci_fi: 1.3, thriller: 1.1, action: 1.3 },
        1982: { western: 0.3, crime: 0.9, musical: 0.3, drama: 1.0, comedy: 1.2, horror: 1.1, romance: 0.9, war: 0.5, sci_fi: 1.5, thriller: 1.1, action: 1.4 },
        1983: { western: 0.3, crime: 0.8, musical: 0.3, drama: 1.0, comedy: 1.2, horror: 1.0, romance: 0.9, war: 0.5, sci_fi: 1.4, thriller: 1.1, action: 1.5 },
        1984: { western: 0.3, crime: 0.8, musical: 0.2, drama: 1.0, comedy: 1.3, horror: 1.0, romance: 0.9, war: 0.5, sci_fi: 1.4, thriller: 1.1, action: 1.6 },
        1985: { western: 0.3, crime: 0.8, musical: 0.2, drama: 1.0, comedy: 1.3, horror: 0.9, romance: 1.0, war: 0.5, sci_fi: 1.3, thriller: 1.0, action: 1.7 },
        1986: { western: 0.3, crime: 0.9, musical: 0.2, drama: 1.0, comedy: 1.2, horror: 0.9, romance: 1.0, war: 0.6, sci_fi: 1.3, thriller: 1.1, action: 1.8 },
        1987: { western: 0.3, crime: 0.9, musical: 0.2, drama: 1.0, comedy: 1.2, horror: 0.9, romance: 1.0, war: 0.5, sci_fi: 1.2, thriller: 1.2, action: 1.7 },
        1988: { western: 0.3, crime: 0.9, musical: 0.2, drama: 1.0, comedy: 1.2, horror: 0.8, romance: 1.0, war: 0.5, sci_fi: 1.2, thriller: 1.2, action: 1.7 },
        1989: { western: 0.3, crime: 0.9, musical: 0.2, drama: 1.0, comedy: 1.1, horror: 0.8, romance: 1.0, war: 0.5, sci_fi: 1.2, thriller: 1.2, action: 1.6, animated: 0.8, superhero: 0.5 },

        // ============================================================
        // 1990s: INDIE BOOM — Disney Renaissance, Tarantino, CGI revolution, rom-com peak
        // ============================================================
        1990: { western: 0.4, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 0.8, romance: 1.1, war: 0.5, sci_fi: 1.2, thriller: 1.2, action: 1.5, animated: 0.9, superhero: 0.4 },
        1991: { western: 0.4, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 0.9, romance: 1.1, war: 0.5, sci_fi: 1.3, thriller: 1.3, action: 1.5, animated: 1.0, superhero: 0.3 },
        1992: { western: 0.6, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 0.8, romance: 1.1, war: 0.5, sci_fi: 1.2, thriller: 1.2, action: 1.4, animated: 1.1, superhero: 0.4 },
        1993: { western: 0.4, crime: 1.0, musical: 0.3, drama: 1.2, comedy: 1.1, horror: 0.8, romance: 1.1, war: 0.5, sci_fi: 1.4, thriller: 1.2, action: 1.4, animated: 1.0, superhero: 0.3 },
        1994: { western: 0.4, crime: 1.2, musical: 0.3, drama: 1.2, comedy: 1.1, horror: 0.8, romance: 1.1, war: 0.5, sci_fi: 1.2, thriller: 1.2, action: 1.4, animated: 1.2, superhero: 0.3 },
        1995: { western: 0.3, crime: 1.1, musical: 0.3, drama: 1.2, comedy: 1.1, horror: 0.8, romance: 1.2, war: 0.5, sci_fi: 1.2, thriller: 1.2, action: 1.4, animated: 1.3, superhero: 0.4 },
        1996: { western: 0.3, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.2, horror: 1.1, romance: 1.2, war: 0.5, sci_fi: 1.3, thriller: 1.1, action: 1.3, animated: 1.1, superhero: 0.3 },

        // ============================================================
        // 1997-2004: DIGITAL DAWN — DVD boom, franchise era, internet, CGI standard
        // ============================================================
        1997: { western: 0.3, crime: 1.0, musical: 0.3, drama: 1.2, comedy: 1.1, horror: 0.9, romance: 1.2, war: 0.6, sci_fi: 1.2, thriller: 1.1, action: 1.3, animated: 1.1, superhero: 0.4 },
        1998: { western: 0.3, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 0.9, romance: 1.2, war: 1.1, sci_fi: 1.2, thriller: 1.1, action: 1.3, animated: 1.2, superhero: 0.4 },
        1999: { western: 0.3, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 1.0, romance: 1.1, war: 0.7, sci_fi: 1.3, thriller: 1.1, action: 1.3, animated: 1.2, superhero: 0.4 },
        2000: { western: 0.3, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 0.9, romance: 1.1, war: 0.6, sci_fi: 1.2, thriller: 1.1, action: 1.3, animated: 1.2, superhero: 0.6 },
        2001: { western: 0.3, crime: 1.0, musical: 0.4, drama: 1.1, comedy: 1.0, horror: 0.9, romance: 1.0, war: 0.7, sci_fi: 1.1, thriller: 1.0, action: 1.2, animated: 1.3, superhero: 0.7 },
        2002: { western: 0.3, crime: 1.0, musical: 0.4, drama: 1.1, comedy: 1.1, horror: 0.9, romance: 1.0, war: 0.8, sci_fi: 1.2, thriller: 1.1, action: 1.2, animated: 1.3, superhero: 0.9 },
        2003: { western: 0.3, crime: 1.0, musical: 0.3, drama: 1.0, comedy: 1.1, horror: 0.9, romance: 1.0, war: 0.7, sci_fi: 1.2, thriller: 1.1, action: 1.2, animated: 1.3, superhero: 1.0 },
        2004: { western: 0.3, crime: 1.0, musical: 0.3, drama: 1.1, comedy: 1.1, horror: 0.9, romance: 1.0, war: 0.6, sci_fi: 1.1, thriller: 1.1, action: 1.3, animated: 1.4, superhero: 1.1 },

        // ============================================================
        // 2005-2010: CONVERGENCE — Superhero dominance, streaming disrupts, 3D revival
        // ============================================================
        2005: { western: 0.3, crime: 0.9, musical: 0.4, drama: 1.0, comedy: 1.1, horror: 0.9, romance: 0.9, war: 0.6, sci_fi: 1.2, thriller: 1.0, action: 1.3, animated: 1.3, superhero: 1.2 },
        2006: { western: 0.3, crime: 1.0, musical: 0.4, drama: 1.1, comedy: 1.1, horror: 0.9, romance: 0.9, war: 0.6, sci_fi: 1.1, thriller: 1.1, action: 1.3, animated: 1.3, superhero: 1.2 },
        2007: { western: 0.4, crime: 1.0, musical: 0.4, drama: 1.1, comedy: 1.0, horror: 0.9, romance: 0.9, war: 0.6, sci_fi: 1.2, thriller: 1.0, action: 1.3, animated: 1.3, superhero: 1.3 },
        2008: { western: 0.3, crime: 1.0, musical: 0.3, drama: 1.0, comedy: 1.0, horror: 0.9, romance: 0.8, war: 0.6, sci_fi: 1.2, thriller: 1.0, action: 1.3, animated: 1.4, superhero: 1.5 },
        2009: { western: 0.3, crime: 0.9, musical: 0.3, drama: 1.0, comedy: 1.0, horror: 0.9, romance: 0.8, war: 0.7, sci_fi: 1.3, thriller: 1.0, action: 1.3, animated: 1.4, superhero: 1.5 },
        2010: { western: 0.3, crime: 0.9, musical: 0.3, drama: 1.0, comedy: 1.0, horror: 0.9, romance: 0.8, war: 0.6, sci_fi: 1.2, thriller: 1.0, action: 1.3, animated: 1.4, superhero: 1.6 }
    };

    // Opening night has two separate verdicts. A strong notice sells seats in
    // the first week. Word of mouth changes the shape of the entire run.
    // The booking desk prices every combination using these same rules.
    const REVIEWS = [
        { type: 'savage', multiplier: 0.72 },
        { type: 'negative', multiplier: 0.86 },
        { type: 'mixed', multiplier: 1.00 },
        { type: 'positive', multiplier: 1.10 },
        { type: 'rave', multiplier: 1.25 }
    ];
    const CROWDS = [
        { name: 'Walkouts',   chance: .17, draw: .67, curve: [55, 25, 13, 7] },
        { name: 'Steady',     chance: .58, draw: .99, curve: [44, 27, 18, 11] },
        { name: 'Holdovers',  chance: .18, draw: 1.17, curve: [37, 28, 20, 15] },
        { name: 'Repeaters',  chance: .07, draw: 1.43, curve: [26, 31, 25, 18] }
    ];
    const DISTRIBUTION_STRATEGIES = {
        wide: {
            name: 'Wide release', theaters: 500, marketingCost: 30000, theaterCut: .45,
            potential: { min: 150000, max: 600000 },
            description: 'Five hundred houses. Best shot at a big gross, most exposed to rival openings.'
        },
        limited: {
            name: 'Limited release', theaters: 100, marketingCost: 7000, theaterCut: .30,
            potential: { min: 80000, max: 250000 },
            description: 'Open in a hundred houses. After week one, decide whether to order extra prints.'
        },
        states_rights: {
            name: 'Sell regional rights', theaters: 0, marketingCost: 0, theaterCut: 0,
            description: 'Payment today. The buyer keeps every dollar after that. No studio Oscar campaign.'
        }
    };

    function roll() {
        return window.HollywoodMogul?.random?.('boxoffice') ?? Math.random();
    }

    function pickWeighted(items) {
        let r = roll();
        for (const item of items) {
            r -= item.chance;
            if (r < 0) return item;
        }
        return items[items.length - 1];
    }

    function yearOfRelease() {
        return window.TimeSystem?.getCurrentDate()?.year || 1933;
    }

    function costOf(film) {
        return film.actualBudget ?? Math.max(film.originalBudget ?? film.budget ?? film.currentBudget ?? 0, film.spentToDate || 0);
    }

    function qualityOf(film) {
        return Math.max(0, Math.min(100, film.finalQuality ?? film.currentQuality ?? film.scriptQuality ?? 50));
    }

    function getAllFilms(state) {
        const byId = new Map();
        for (const collection of [state.completedFilms, state.activeFilms, state.films]) {
            if (!Array.isArray(collection)) continue;
            for (const film of collection) {
                if (film && film.id != null && !byId.has(String(film.id))) byId.set(String(film.id), film);
            }
        }
        return Array.from(byId.values());
    }

    function findFilmById(state, filmId) {
        return getAllFilms(state).find(film => String(film.id) === String(filmId));
    }

    function isReady(film) {
        return !!film && !film.distribution && !film.inTheaters && !film.distributionStrategy &&
            !film.unmarketable && !film.pcaRejected &&
            ['completed', 'post_production_complete'].includes(String(film.phase).toLowerCase());
    }

    // Per-run bid. Reading the desk cannot change the bid or draw game RNG.
    function rightsOffer(film) {
        const seed = window.HollywoodMogul?.getGameState()?.runSeed || 0;
        const bid = window.GameRNG?.forKey(seed, 'rights:' + film.id) ?? .5;
        const negative = film.negativeCost || film.originalBudget || costOf(film);
        return Math.floor(negative * (.45 + .6 * qualityOf(film) / 100 + .05 * bid));
    }

    function reviewOdds(film) {
        const q = qualityOf(film);
        const weights = q >= 90 ? [0, 3, 22, 45, 30]
            : q >= 80 ? [1, 7, 41, 40, 11]
            : q >= 70 ? [3, 15, 52, 27, 3]
            : q >= 60 ? [6, 28, 48, 17, 1]
            : q >= 40 ? [18, 53, 24, 5, 0] : [60, 30, 10, 0, 0];
        return REVIEWS.map((item, i) => ({ ...item, chance: weights[i] / 100 }));
    }

    // Calendar weeks count local dates across daylight saving changes.
    function sameWeek(a, b) {
        const day = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
        return Math.abs(day(new Date(a)) - day(new Date(b))) < 7 * 86400000;
    }

    function calendar(film, state, weeksAhead) {
        const date = new Date(state.currentDate);
        date.setDate(date.getDate() + weeksAhead * 7);
        const titles = [];
        const add = (other, by) => {
            const genre = String(other.genre || '').toLowerCase();
            titles.push({ by, title: other.title, genre, sameGenre: genre === String(film.genre).toLowerCase() });
        };
        for (const studio of Object.values(state.rivalStudios || {})) {
            const slate = weeksAhead ? studio.upcomingReleases : studio.completedFilms;
            for (const other of slate || []) {
                const opening = weeksAhead ? other.scheduledRelease : other.releaseDate;
                if (opening && sameWeek(date, opening)) add(other, studio.nickname);
            }
        }
        // Competing with your own opening is an avoidable scheduling decision.
        if (!weeksAhead) {
            for (const other of state.completedFilms || []) {
                if (other.id !== film.id && other.inTheaters && sameWeek(date, other.releaseDate)) {
                    add(other, state.studioName);
                }
            }
        }
        const overlap = Math.min(.30, titles.reduce((sum, title) => sum + (title.sameGenre ? .16 : .04), 0));
        return {
            date, titles, overlap,
            season: window.TimeSystem?.getCurrentHoliday(date)?.name || window.TimeSystem?.getCurrentSeason(date.getMonth())?.name,
            factor: window.TimeSystem?.getTimeBasedBoxOfficeModifier(date) || 1
        };
    }

    function getBookingCalendar(film) {
        const state = window.HollywoodMogul.getGameState();
        return [0, 1, 2].map(offset => calendar(film, state, offset));
    }

    // An outstanding circuit advance locks in its cut when the release is
    // booked. A later repayment cannot change a contract already signed.
    function termsFor(key, state) {
        const terms = { ...DISTRIBUTION_STRATEGIES[key] };
        const year = yearOfRelease();
        const scale = window.GameConstants?.getEraScalingForYear(year) || {};
        const costMultiplier = (scale.marketingMult || 1) * (state.eventMods?.distributionCost || 1);
        const advance = state.finances?.loans?.find(l => l.specialTerms?.distributionLock && l.remainingBalance > 0);
        terms.marketingCost = Math.floor(terms.marketingCost * costMultiplier);
        terms.locked = !!advance;
        if (advance && terms.theaters) terms.theaterCut = advance.specialTerms.revenueShare || .60;
        terms.canAfford = key === 'states_rights' ? !terms.locked : state.cash >= terms.marketingCost;
        if (terms.potential) {
            terms.floor = Math.floor(terms.potential.min * .3 * (scale.inflationMult || 1));
            terms.ceiling = Math.floor(terms.potential.max * 1.5 * (scale.inflationMult || 1));
        }
        return terms;
    }

    function booking(film, strategy, state) {
        const year = yearOfRelease();
        const market = calendar(film, state, 0);
        const genre = String(film.genre || '').toLowerCase();
        const heat = (getGenreHeatForYear(year)[genre] || 1) * (state.eventMods?.genre?.[genre] || 1);
        const cast = film.cast || [];
        const stars = cast.length ? cast.reduce((n, a) => n + (a.starPower ?? 50), 0) / cast.length : 50;
        const star = 1 + (stars - 50) / 100;
        const screening = 1 + (film.screening?.audience || 0) / 100;
        const competition = 1 - market.overlap * (strategy === 'limited' ? .5 : 1);
        const tv = window.TVCompetitionSystem?.getBoxOfficePenalty?.(year, state) || 1;
        const climate = (state.eventMods?.boxOffice || 1) * tv;
        const buzz = Math.max(.4, Math.min(2, film.boxOfficeMultiplier || 1)) *
            (1 + ((film.hype ?? 50) - 50) / 250) * (film.audienceMultiplier || 1);
        const sequel = film.isSequel ? window.FranchiseSystem?.getFranchiseBoxOfficeMultiplier?.(film, state) || 1 : 1;
        const tech = (window.TechnologySystem?.getTotalRevenueMultiplier?.(state) || 1) *
            (1 + (window.TechnologySystem?.getGenreBonus?.(genre, state) || 0));
        const lot = window.StudioLotSystem?.getRevenueBonus?.(film, state) || 1;
        const craft = Math.min(4, tech * sequel * lot);
        const factors = { star, heat, screening, competition, season: market.factor, climate, buzz, craft };
        const era = window.GameConstants?.getEraScalingForYear(year)?.inflationMult || 1;
        const reference = 150000 * era;
        // Cast fees, regulatory charges and overruns don't buy a bigger spectacle.
        const spend = film.negativeCost || film.originalBudget || reference;
        const spectacle = Math.min(3, .6 + .8 * Math.sqrt(spend / reference));
        const draw = (film.scriptQuality ?? qualityOf(film)) * .4 + qualityOf(film) * .6;
        const base = draw * 1700 * era * spectacle * (strategy === 'wide' ? 2.04 : 1.42);
        const gross = Math.floor(Object.values(factors).reduce((n, factor) => n * factor, base));
        return { gross, market, factors };
    }

    function calculateBaseBoxOffice(film, strategy) {
        if (strategy === 'states_rights') return rightsOffer(film);
        return booking(film, strategy, window.HollywoodMogul.getGameState()).gross;
    }

    function share(gross, theaterCut) {
        return Math.floor(gross * Math.round((1 - theaterCut) * 100) / 100);
    }

    // Share out every dollar. Assign the rounding remainder to the final week.
    function splitRun(total, curve, theaterCut) {
        let remaining = total;
        return curve.map((pct, i) => {
            const grossRevenue = i === curve.length - 1 ? remaining : Math.floor(total * pct / 100);
            remaining -= grossRevenue;
            const studioRevenue = share(grossRevenue, theaterCut);
            return { week: i + 1, grossRevenue, studioRevenue, theaterCut: grossRevenue - studioRevenue };
        });
    }

    function sales(base, terms, review, crowd) {
        // Reviews travel further on the art-house circuit.
        const press = 1 + (review.multiplier - 1) * (terms.theaters === 100 ? 1.3 : 1);
        // Fixed screens give diminishing returns to pre-opening demand.
        // Capacity constrains the advance estimate before the audience reacts
        // so even a well-sold picture can slump on poor word of mouth.
        const knee = terms.ceiling * (terms.theaters === 100 ? .52 : .40);
        const room = terms.ceiling * (terms.theaters === 100 ? .22 : .30);
        const draw = base <= knee ? base : knee + room * (base - knee) / (base - knee + room);
        const total = Math.max(terms.floor, Math.min(terms.ceiling, Math.floor(draw * press * crowd.draw)));
        return splitRun(total, crowd.curve, terms.theaterCut);
    }

    function finishRun(run) {
        run.totalGross = 0;
        run.totalStudioRevenue = 0;
        run.weeks.forEach((w, i, weeks) => {
            run.totalGross += w.grossRevenue;
            run.totalStudioRevenue += w.studioRevenue;
            w.dropoff = i && weeks[i - 1].grossRevenue ? Math.round((1 - w.grossRevenue / weeks[i - 1].grossRevenue) * 100) : 0;
        });
        run.netRevenue = run.totalStudioRevenue - run.marketingCost;
        return run;
    }

    function simulateWeeklyBoxOffice(film, strategy, totalProjectedGross) {
        const terms = termsFor(strategy, window.HollywoodMogul.getGameState());
        const review = pickWeighted(reviewOdds(film));
        const crowd = pickWeighted(CROWDS);
        const weeks = sales(totalProjectedGross, terms, review, crowd);
        return finishRun({
            weeks, strategy, marketingCost: terms.marketingCost, events: [],
            crowd: crowd.name,
            criticalReception: { ...review, description: 'The notices for “' + film.title + '” are ' + review.type + '.' }
        });
    }

    function summary(outcomes) {
        const mean = key => Math.round(outcomes.reduce((n, o) => n + o[key] * o.chance, 0));
        outcomes.sort((a, b) => a.net - b.net);
        function at(p) {
            for (const o of outcomes) {
                p -= o.chance;
                if (p <= 1e-8) return o.net;
            }
            return outcomes[outcomes.length - 1].net;
        }
        return {
            projectedGross: mean('gross'), projectedStudioRevenue: mean('receipts'),
            projectedProfit: mean('net'), projectedAncillary: mean('ancillary'),
            opening: mean('opening'), low: at(.1), high: at(.9),
            recoup: Math.round(outcomes.reduce((n, o) => n + (o.net >= 0 ? o.chance : 0), 0) * 100)
        };
    }

    function quote(film, key, state) {
        const terms = termsFor(key, state);
        const cost = costOf(film);
        if (key === 'states_rights') {
            const guaranteedPayment = rightsOffer(film);
            return { ...terms, guaranteedPayment, projectedProfit: guaranteedPayment - cost };
        }
        const plan = booking(film, key, state);
        const end = new Date(state.currentDate);
        let playable = 0;
        while (playable < 4) {
            end.setDate(end.getDate() + 7);
            // The clock closes the ballot before running the first January
            // tick. An opening in the final week cannot collect a rental.
            if (end.getFullYear() >= (window.GameConstants?.TIME?.GAME_END_YEAR || 1950)) break;
            playable++;
        }
        // Price all possible reviews × word-of-mouth curves. No speculative
        // roll, and no future ticket revenue beyond the campaign boundary.
        const outcomes = [];
        for (const review of reviewOdds(film)) {
            for (const crowd of CROWDS) {
                const weeks = sales(plan.gross, terms, review, crowd).slice(0, playable);
                const gross = weeks.reduce((n, w) => n + w.grossRevenue, 0);
                const receipts = weeks.reduce((n, w) => n + w.studioRevenue, 0);
                const ancillary = playable === 4 ? calculateAncillaryRevenue({ totalGross: gross }, end.getFullYear()).total : 0;
                outcomes.push({
                    chance: review.chance * crowd.chance, gross, receipts, ancillary,
                    net: receipts + ancillary - terms.marketingCost - cost, opening: weeks[0]?.grossRevenue || 0
                });
            }
        }
        return {
            ...terms, plan, playable, ...summary(outcomes),
            breakEven: Math.ceil((cost + terms.marketingCost) / (1 - terms.theaterCut))
        };
    }

    function getDistributionStrategies(film) {
        const state = window.HollywoodMogul.getGameState();
        return Object.fromEntries(Object.keys(DISTRIBUTION_STRATEGIES).map(key => [key, quote(film, key, state)]));
    }

    function event(title, message, severity) {
        window.HollywoodMogul.addEvent({ type: 'financial', title, message, severity });
    }

    // A matched comparison for the closed ledger. Hold the picture, opening
    // date, press and audience constant. Compare only contracts we could
    // actually sign at booking. Never reroll or change the cash account.
    function alternative(film, state, strategy, run) {
        const key = strategy === 'limited' ? 'wide' : 'limited';
        const terms = termsFor(key, state);
        if (!terms.canAfford) return null;
        const base = booking(film, key, state).gross;
        const reaction = CROWDS.find(c => c.name === run.crowd);
        const weeks = sales(base, terms, run.criticalReception, reaction);
        const gross = weeks.reduce((n, w) => n + w.grossRevenue, 0);
        const rentals = weeks.reduce((n, w) => n + w.studioRevenue, 0);
        const end = new Date(state.currentDate);
        end.setDate(end.getDate() + 28);
        const extra = calculateAncillaryRevenue({ totalGross: gross }, end.getFullYear()).total;
        return { key, net: rentals + extra - terms.marketingCost - costOf(film) };
    }

    function releaseFilm(filmId, strategy) {
        const state = window.HollywoodMogul.getGameState();
        const film = findFilmById(state, filmId);
        if (state.gameEnded || !isReady(film)) return { success: false, message: 'This picture is not available for booking.' };
        if (!Object.hasOwn(DISTRIBUTION_STRATEGIES, strategy)) return { success: false, message: 'Unknown release plan.' };
        const terms = quote(film, strategy, state);
        if (!terms.canAfford) {
            return { success: false, message: strategy === 'states_rights' ?
                'Your circuit advance requires a theatrical release.' : 'Insufficient cash for prints and advertising.' };
        }
        film.releaseDate = new Date(state.currentDate);
        film.yearReleased = state.gameYear;
        film.distributionStrategy = strategy;
        film.marketingBudget = terms.marketingCost;
        film.theaterCount = terms.theaters;
        const sale = strategy === 'states_rights';
        film.phase = sale ? 'completed' : 'in_theaters';
        film.inTheaters = !sale;
        film.status = sale ? 'Rights sold' : 'In theaters';
        film.distribution = {
            strategy, currentWeek: 0, marketingCost: terms.marketingCost,
            releaseDate: window.TimeSystem.getCurrentDate(), forecast: terms
        };
        const dist = film.distribution;
        if (sale) {
            const payment = terms.guaranteedPayment;
            state.cash += payment;
            state.totalRevenue += payment;
            window.FinancialSystem.addTransaction(payment, 'Regional rights: ' + film.title);
            dist.totalRevenue = film.studioRevenue = film.totalRevenue = payment;
            dist.netProfit = payment - costOf(film);
            dist.completedDate = new Date(state.currentDate);
            event('Rights sold', '“' + film.title + '” brought in $' + payment.toLocaleString() + ' today.', 'info');
        } else {
            const run = simulateWeeklyBoxOffice(film, strategy, terms.plan.gross);
            dist.boxOfficeResults = run;
            dist.comparison = alternative(film, state, strategy, run);
            state.cash -= terms.marketingCost;
            state.totalExpenses += terms.marketingCost;
            window.FinancialSystem.addTransaction(-terms.marketingCost, 'Prints and ads: ' + film.title);
            // Prestige is earned. Even a small booking can get a good notice.
            const notices = run.criticalReception.type;
            const gain = { rave: 5, positive: 2, mixed: 0, negative: -1, savage: -3 }[notices];
            const rep = Math.min(100, Math.max(0, state.reputation + gain * (strategy === 'limited' && gain > 0 ? 2 : 1)));
            dist.reputationDelta = rep - state.reputation;
            state.reputation = rep;
            event(terms.name, run.criticalReception.description, gain > 0 ? 'success' : gain < 0 ? 'warning' : 'info');
        }
        window.EventBus?.emit('film:released', { filmId: film.id, strategy });
        return sale ? { success: true, payment: terms.guaranteedPayment } : { success: true, results: dist.boxOfficeResults };
    }

    // Expand the limited run once. New theaters keep a larger cut. Each bid
    // prices only the additional business, preserving all prior receipts.
    function expansionOffer(film) {
        const state = window.HollywoodMogul.getGameState();
        const d = film?.distribution;
        if (state.gameEnded || !film?.inTheaters || d?.strategy !== 'limited' ||
            d.currentWeek !== 1 || d.expansion || !d.forecast || d.forecast.playable < 4) return null;
        const run = d.boxOfficeResults;
        const opening = run.weeks[0].grossRevenue;
        const cost = Math.round(termsFor('wide', state).marketingCost * 1.2);
        const cut = Math.max(.45, d.forecast.theaterCut);
        const draw = { Walkouts: .29, Steady: .70, Holdovers: 1.05, Repeaters: 1.32 }[run.crowd] || .70;
        const end = new Date(state.currentDate);
        end.setDate(end.getDate() + 21);
        const extra = gross => calculateAncillaryRevenue({ totalGross: gross }, end.getFullYear()).total;
        const outcomes = [.45, 1, 1.45].map((factor, i) => {
            const gross = Math.floor(opening * draw * factor);
            const weeks = splitRun(gross, [48, 32, 20], cut);
            const receipts = weeks.reduce((n, w) => n + w.studioRevenue, 0);
            const ancillary = extra(run.totalGross + gross) - extra(run.totalGross);
            return {
                chance: [.25, .5, .25][i], gross, receipts, ancillary, weeks,
                opening: weeks[0].grossRevenue, net: receipts + ancillary - cost
            };
        });
        return { cost, theaters: 150, cut, canAfford: state.cash >= cost, outcomes, ...summary(outcomes) };
    }

    function expandRun(filmId) {
        const state = window.HollywoodMogul.getGameState();
        const film = findFilmById(state, filmId);
        const offer = expansionOffer(film);
        if (!offer || !offer.canAfford) return { success: false, message: 'Expansion unavailable.' };
        const d = film.distribution;
        const run = d.boxOfficeResults;
        const bonus = pickWeighted(offer.outcomes);
        state.cash -= offer.cost;
        state.totalExpenses += offer.cost;
        film.theaterCount += offer.theaters;
        d.marketingCost += offer.cost;
        film.marketingBudget = run.marketingCost = d.marketingCost;
        d.expansion = { cost: offer.cost, expected: offer.projectedProfit, theaters: offer.theaters, ancillary: bonus.ancillary };
        bonus.weeks.forEach((extra, i) => {
            const week = run.weeks[i + 1];
            week.extraReceipts = extra.studioRevenue;
            week.grossRevenue += extra.grossRevenue;
            week.studioRevenue += extra.studioRevenue;
            week.theaterCut += extra.theaterCut;
        });
        finishRun(run);
        window.FinancialSystem.addTransaction(-offer.cost, 'Extra prints: ' + film.title);
        event('Extra prints ordered', '“' + film.title + '” adds ' + offer.theaters + ' houses.', 'info');
        window.EventBus?.emit('film:expanded', { filmId: film.id });
        return { success: true };
    }

    function getSettlement(film) {
        const d = film.distribution || {};
        const run = d.boxOfficeResults || {};
        const sale = d.strategy === 'states_rights';
        const complete = sale || !!d.completedDate || !!(d.strategy && film.phase === 'completed');
        const week = d.currentWeek ?? (complete ? run.weeks?.length : 0) ?? 0;
        const paid = (run.weeks || []).slice(0, week);
        const sum = key => paid.reduce((n, x) => n + (x[key] || 0), 0);
        const gross = paid.length ? sum('grossRevenue') : (film.totalGross || 0);
        const receipts = sale ? d.totalRevenue || 0 : paid.length ? sum('studioRevenue') : (film.studioRevenue || 0);
        const ancillary = film.ancillaryRevenue?.total || 0;
        const cost = costOf(film);
        const marketing = d.marketingCost ?? film.marketingBudget ?? 0;
        const net = receipts + ancillary - marketing - cost;
        const review = run.criticalReception?.type || '';
        const opening = paid[0]?.grossRevenue || 0;
        const latest = paid[paid.length - 1]?.grossRevenue || 0;
        let headline = 'Awaiting a booking';
        if (sale) headline = 'Regional rights sold';
        else if (complete) {
            if (net < 0) headline = review === 'rave' ? 'Raves, red ink' : 'A loss on the books';
            else if (d.expansion && net < sum('extraReceipts') + d.expansion.ancillary - d.expansion.cost) headline = 'Extra prints save the picture';
            else if (review === 'negative' || review === 'savage') headline = 'The public overrules the critics';
            else if (net >= marketing + cost) headline = 'Double the money';
            else headline = 'In the black';
        } else if (week === 1) headline = 'Opening returns';
        else if (week > 1) headline = 'Week ' + week + ' returns';
        else if (d.strategy) headline = 'First notices';
        return {
            gross, receipts, ancillary, marketing, cost, net, week, weeks: run.weeks?.length || 0, strategy: d.strategy,
            complete, review, headline, opening, latest, paid, canExpand: !!expansionOffer(film)
        };
    }

    function processWeeklyBoxOffice() {
        const state = window.HollywoodMogul.getGameState();
        for (const film of getAllFilms(state)) {
            if (film.phase !== 'in_theaters') continue;
            const d = film.distribution;
            const w = d?.boxOfficeResults?.weeks?.[d.currentWeek];
            if (!w) continue;
            state.cash += w.studioRevenue;
            state.totalRevenue += w.studioRevenue;
            window.FinancialSystem.addTransaction(w.studioRevenue, 'Box office: ' + film.title + ' (Week ' + w.week + ')');
            d.currentWeek++;
            film.theaterWeek = d.currentWeek;
            film.weeklyRevenue = w.studioRevenue;
            const done = d.currentWeek === d.boxOfficeResults.weeks.length;
            film.inTheaters = !done;
            if (done) {
                film.phase = 'completed';
                film.status = 'Run complete';
                d.completedDate = new Date(state.currentDate);
            }
            const settled = getSettlement(film);
            film.totalGross = film.boxOfficeGross = settled.gross;
            film.studioRevenue = film.totalRevenue = settled.receipts;
            // Previous saves accounted only for gross on closing day.
            if (d.forecast) state.stats.boxOfficeTotal += w.grossRevenue;
            else if (done) state.stats.boxOfficeTotal += settled.gross;
            if (done) {
                d.totalRevenue = settled.receipts;
                const extra = applyAncillaryRevenue(film, state)?.total || 0;
                film.totalRevenue += extra;
                d.netProfit = settled.net + extra;
                const message = '“' + film.title + '” closes with a ' + (d.netProfit < 0 ? 'loss' : 'profit') +
                    ' of $' + Math.abs(d.netProfit).toLocaleString() + ' after prints and ads.';
                event('Final settlement', message, d.netProfit < 0 ? 'warning' : 'success');
                const offer = window.FranchiseSystem?.checkAndOfferSequel?.(film, state);
                if (offer) d.sequelTitle = offer.sequelScript.title;
            } else {
                const label = w.week === 1 ? 'Opening week' : 'Week ' + w.week;
                event(label, '“' + film.title + '” grossed $' + w.grossRevenue.toLocaleString() +
                    '. Studio share $' + w.studioRevenue.toLocaleString() + '.', 'info');
            }
            window.EventBus?.emit('film:boxOffice', { filmId: film.id, week: w.week, complete: done });
        }
    }

    function getCurrentBoxOfficeData() {
        const state = window.HollywoodMogul.getGameState();
        return getAllFilms(state).filter(f => f.distribution).map(film => ({
            id: film.id, title: film.title, phase: film.phase, distribution: film.distribution, actualBudget: costOf(film)
        }));
    }

    // ANCILLARY REVENUE — Home video, TV syndication, international, streaming
    // Revenue streams that unlock as the game progresses through eras.
    // Calculated as % of domestic theatrical gross, paid as lump sum
    // when theatrical run completes.
    // ================================================================

    const ANCILLARY_STREAMS = {
        tv_syndication: {
            name: 'TV Syndication',
            startYear: 1955,
            // Revenue as fraction of domestic theatrical gross, by era
            revenueByEra: {
                TV_THREAT: 0.10,
                NEW_WAVE: 0.15,
                RATINGS_ERA: 0.20,
                NEW_HOLLYWOOD: 0.25,
                BLOCKBUSTER_AGE: 0.30,
                INDIE_BOOM: 0.25,
                DIGITAL_DAWN: 0.20,
                CONVERGENCE: 0.15
            }
        },
        home_video: {
            name: 'Home Video (VHS/DVD/Blu-ray)',
            startYear: 1980,
            revenueByEra: {
                BLOCKBUSTER_AGE: 0.40,
                INDIE_BOOM: 0.55,
                DIGITAL_DAWN: 0.85,
                CONVERGENCE: 0.60
            }
        },
        international: {
            name: 'International Markets',
            startYear: 1945,
            revenueByEra: {
                POST_WAR: 0.15,
                TV_THREAT: 0.20,
                NEW_WAVE: 0.25,
                RATINGS_ERA: 0.30,
                NEW_HOLLYWOOD: 0.40,
                BLOCKBUSTER_AGE: 0.55,
                INDIE_BOOM: 0.65,
                DIGITAL_DAWN: 0.75,
                CONVERGENCE: 0.85
            }
        },
        streaming: {
            name: 'Digital/Streaming',
            startYear: 2005,
            revenueByEra: {
                CONVERGENCE: 0.15
            }
        }
    };

    /**
     * Calculate ancillary revenue for a completed film.
     * Returns breakdown by stream and total.
     */
    function calculateAncillaryRevenue(film, gameYear) {
        var eraKey = null;
        if (window.GameConstants && window.GameConstants.getEraKeyForYear) {
            eraKey = window.GameConstants.getEraKeyForYear(gameYear);
        }
        if (!eraKey) return { streams: [], total: 0 };

        var domesticGross = film.totalGross || 0;
        if (domesticGross <= 0) return { streams: [], total: 0 };

        var streams = [];
        var total = 0;

        for (var key in ANCILLARY_STREAMS) {
            var stream = ANCILLARY_STREAMS[key];
            if (gameYear < stream.startYear) continue;

            var pct = stream.revenueByEra[eraKey] || 0;
            if (pct <= 0) continue;

            var revenue = Math.floor(domesticGross * pct);
            streams.push({
                name: stream.name,
                key: key,
                percentage: Math.round(pct * 100),
                revenue: revenue
            });
            total += revenue;
        }

        return { streams: streams, total: total };
    }

    /**
     * Apply ancillary revenue to game state when theatrical run completes
     */
    function applyAncillaryRevenue(film, gameState) {
        if (film.ancillaryRevenue) return null;
        var gameYear = gameState.gameYear || 1933;
        var result = calculateAncillaryRevenue(film, gameYear);

        if (result.total <= 0) return null;

        // Add revenue
        gameState.cash += result.total;
        gameState.totalRevenue += result.total;

        if (window.FinancialSystem && window.FinancialSystem.addTransaction) {
            window.FinancialSystem.addTransaction(result.total, 'Ancillary revenue: ' + film.title);
        }

        // Store on film for reporting
        film.ancillaryRevenue = result;

        // Generate alert with breakdown
        var breakdownParts = [];
        for (var i = 0; i < result.streams.length; i++) {
            breakdownParts.push(result.streams[i].name + ': $' + result.streams[i].revenue.toLocaleString());
        }

        if (window.HollywoodMogul) {
            window.HollywoodMogul.addAlert({
                type: 'financial',
                icon: '&#x1F4C0;',
                message: '"' + film.title + '" ancillary revenue: $' + result.total.toLocaleString() +
                    ' (' + breakdownParts.join(', ') + ')',
                priority: 'medium'
            });
        }

        return result;
    }

    // The weekly pipeline already calls processWeeklyBoxOffice exactly once.
    // Kept for older pages that still invoke init at startup.
    function init() {}

    // Public API
    /**
     * Get genre heat multipliers for a specific year.
     * This is the single source of truth for per-year genre popularity.
     * TimeSystem.getEraGenreModifiers delegates here when available.
     * @param {number} year
     * @returns {Object} genre -> multiplier map
     */
    function getGenreHeatForYear(year) {
        return GENRE_HEAT[year] || GENRE_HEAT[2010] || {};
    }

    return {
        init, termsFor, isReady, getSettlement, getBookingCalendar, expansionOffer, expandRun,
        releaseFilm: releaseFilm,
        getDistributionStrategies: getDistributionStrategies,
        getCurrentBoxOfficeData: getCurrentBoxOfficeData,
        calculateBaseBoxOffice: calculateBaseBoxOffice,
        simulateWeeklyBoxOffice: simulateWeeklyBoxOffice,
        processWeeklyBoxOffice: processWeeklyBoxOffice,
        getGenreHeatForYear: getGenreHeatForYear,
        calculateAncillaryRevenue: calculateAncillaryRevenue,
        applyAncillaryRevenue: applyAncillaryRevenue,
        GENRE_HEAT: GENRE_HEAT,
        ANCILLARY_STREAMS: ANCILLARY_STREAMS
    };
})();