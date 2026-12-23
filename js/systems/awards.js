/**
 * HOLLYWOOD MOGUL - ACADEMY AWARDS SYSTEM
 * Annual Oscar ceremonies, nominations, and industry prestige
 */

window.AwardsSystem = (function() {
    'use strict';

    // Oscar categories
    const CATEGORIES = {
        BEST_PICTURE: {
            id: 'best_picture',
            name: 'Best Picture',
            nominees: 5,
            prestige: 100,
            icon: '🏆'
        },
        BEST_DIRECTOR: {
            id: 'best_director',
            name: 'Best Director',
            nominees: 5,
            prestige: 80,
            icon: '🎬'
        },
        BEST_ACTOR: {
            id: 'best_actor',
            name: 'Best Actor',
            nominees: 5,
            prestige: 70,
            icon: '🎭'
        },
        BEST_ACTRESS: {
            id: 'best_actress',
            name: 'Best Actress',
            nominees: 5,
            prestige: 70,
            icon: '🎭'
        },
        BEST_SCREENPLAY: {
            id: 'best_screenplay',
            name: 'Best Screenplay',
            nominees: 5,
            prestige: 60,
            icon: '📝'
        },
        SPECIAL_ACHIEVEMENT: {
            id: 'special_achievement',
            name: 'Special Achievement',
            nominees: 3,
            prestige: 50,
            icon: '⭐'
        }
    };

    // Keyed by the films’ eligibility year. Source for 1933–49 picture winners
    // https://www.oscars.org/oscars/ceremonies/{year + 1}, including the
    // extended 1932/33 season. The game uses calendar years throughout.
    const HISTORICAL_WINNERS = {
        1933: {
            best_picture: 'Cavalcade',
            best_director: 'Frank Lloyd',
            studio: 'Fox'
        },
        1934: {
            best_picture: 'It Happened One Night',
            best_director: 'Frank Capra',
            studio: 'Columbia Pictures'
        },
        1935: {
            best_picture: 'Mutiny on the Bounty',
            best_director: 'John Ford (The Informer)',
            studio: 'Metro-Goldwyn-Mayer'
        },
        1936: {
            best_picture: 'The Great Ziegfeld',
            best_director: 'Frank Capra (Mr. Deeds Goes to Town)',
            studio: 'Metro-Goldwyn-Mayer'
        },
        1937: {
            best_picture: 'The Life of Emile Zola',
            best_director: 'Leo McCarey (The Awful Truth)',
            studio: 'Warner Bros.'
        },
        1938: {
            best_picture: 'You Can\'t Take It with You',
            best_director: 'Frank Capra',
            studio: 'Columbia Pictures'
        },
        1939: {
            best_picture: 'Gone with the Wind',
            best_director: 'Victor Fleming',
            studio: 'Selznick International / MGM'
        },
        1940: {
            best_picture: 'Rebecca',
            best_director: 'John Ford (The Grapes of Wrath)',
            studio: 'Selznick International'
        },
        1941: {
            best_picture: 'How Green Was My Valley',
            best_director: 'John Ford',
            studio: '20th Century Fox'
        },
        1942: {
            best_picture: 'Mrs. Miniver',
            best_director: 'William Wyler',
            studio: 'Metro-Goldwyn-Mayer'
        },
        1943: {
            best_picture: 'Casablanca',
            best_director: 'Michael Curtiz',
            studio: 'Warner Bros.'
        },
        1944: {
            best_picture: 'Going My Way',
            best_director: 'Leo McCarey',
            studio: 'Paramount Pictures'
        },
        1945: {
            best_picture: 'The Lost Weekend',
            best_director: 'Billy Wilder',
            studio: 'Paramount Pictures'
        },
        1946: {
            best_picture: 'The Best Years of Our Lives',
            best_director: 'William Wyler',
            studio: 'Samuel Goldwyn Productions'
        },
        1947: {
            best_picture: 'Gentleman\'s Agreement',
            best_director: 'Elia Kazan',
            studio: '20th Century Fox'
        },
        1948: {
            best_picture: 'Hamlet',
            best_director: 'John Huston (The Treasure of the Sierra Madre)',
            studio: 'J. Arthur Rank'
        },
        1949: {
            best_picture: 'All the King\'s Men',
            best_director: 'Joseph L. Mankiewicz (A Letter to Three Wives)',
            studio: 'Robert Rossen Productions'
        },
        1950: {
            best_picture: 'All About Eve',
            best_director: 'Joseph L. Mankiewicz',
            studio: '20th Century Fox'
        },
        1951: {
            best_picture: 'An American in Paris',
            best_director: 'Vincente Minnelli',
            studio: 'Metro-Goldwyn-Mayer'
        },
        1952: {
            best_picture: 'The Greatest Show on Earth',
            best_director: 'Cecil B. DeMille',
            studio: 'Paramount Pictures'
        },
        1953: {
            best_picture: 'From Here to Eternity',
            best_director: 'Fred Zinnemann',
            studio: 'Columbia Pictures'
        },
        1954: {
            best_picture: 'On the Waterfront',
            best_director: 'Elia Kazan',
            studio: 'Columbia Pictures'
        },
        1955: {
            best_picture: 'Marty',
            best_director: 'Delbert Mann',
            studio: 'United Artists'
        },
        1956: {
            best_picture: 'Around the World in 80 Days',
            best_director: 'Michael Anderson',
            studio: 'United Artists'
        },
        1957: {
            best_picture: 'The Bridge on the River Kwai',
            best_director: 'David Lean',
            studio: 'Columbia Pictures'
        },
        1958: {
            best_picture: 'Gigi',
            best_director: 'Vincente Minnelli',
            studio: 'Metro-Goldwyn-Mayer'
        },
        1959: {
            best_picture: 'Ben-Hur',
            best_director: 'William Wyler',
            studio: 'Metro-Goldwyn-Mayer'
        },
        1960: {
            best_picture: 'The Apartment',
            best_director: 'Billy Wilder',
            studio: 'United Artists'
        },
        1961: {
            best_picture: 'West Side Story',
            best_director: 'Robert Wise / Jerome Robbins',
            studio: 'United Artists'
        },
        1962: {
            best_picture: 'Lawrence of Arabia',
            best_director: 'David Lean',
            studio: 'Columbia Pictures'
        },
        1963: {
            best_picture: 'Tom Jones',
            best_director: 'Tony Richardson',
            studio: 'United Artists'
        },
        1964: {
            best_picture: 'My Fair Lady',
            best_director: 'George Cukor',
            studio: 'Warner Bros.'
        },
        1965: {
            best_picture: 'The Sound of Music',
            best_director: 'Robert Wise',
            studio: '20th Century Fox'
        },
        1966: {
            best_picture: 'A Man for All Seasons',
            best_director: 'Fred Zinnemann',
            studio: 'Columbia Pictures'
        },
        1967: {
            best_picture: 'In the Heat of the Night',
            best_director: 'Norman Jewison',
            studio: 'United Artists'
        },
        1968: {
            best_picture: 'Oliver!',
            best_director: 'Carol Reed',
            studio: 'Columbia Pictures'
        },
        1969: {
            best_picture: 'Midnight Cowboy',
            best_director: 'John Schlesinger',
            studio: 'United Artists'
        },
        1970: {
            best_picture: 'Patton',
            best_director: 'Franklin J. Schaffner',
            studio: '20th Century Fox'
        },
        1971: {
            best_picture: 'The French Connection',
            best_director: 'William Friedkin',
            studio: '20th Century Fox'
        },
        1972: {
            best_picture: 'The Godfather',
            best_director: 'Francis Ford Coppola',
            studio: 'Paramount Pictures'
        },
        1973: {
            best_picture: 'The Sting',
            best_director: 'George Roy Hill',
            studio: 'Universal Pictures'
        },
        1974: {
            best_picture: 'The Godfather Part II',
            best_director: 'Francis Ford Coppola',
            studio: 'Paramount Pictures'
        },
        1975: {
            best_picture: 'One Flew Over the Cuckoo\'s Nest',
            best_director: 'Milos Forman',
            studio: 'United Artists'
        },
        1976: {
            best_picture: 'Rocky',
            best_director: 'John G. Avildsen',
            studio: 'United Artists'
        },
        1977: {
            best_picture: 'Annie Hall',
            best_director: 'Woody Allen',
            studio: 'United Artists'
        },
        1978: {
            best_picture: 'The Deer Hunter',
            best_director: 'Michael Cimino',
            studio: 'Universal Pictures'
        },
        1979: {
            best_picture: 'Kramer vs. Kramer',
            best_director: 'Robert Benton',
            studio: 'Columbia Pictures'
        },
        1980: {
            best_picture: 'Ordinary People',
            best_director: 'Robert Redford',
            studio: 'Paramount Pictures'
        },
        1981: {
            best_picture: 'Chariots of Fire',
            best_director: 'Hugh Hudson',
            studio: 'Warner Bros.'
        },
        1982: {
            best_picture: 'Gandhi',
            best_director: 'Richard Attenborough',
            studio: 'Columbia Pictures'
        },
        1983: {
            best_picture: 'Terms of Endearment',
            best_director: 'James L. Brooks',
            studio: 'Paramount Pictures'
        },
        1984: {
            best_picture: 'Amadeus',
            best_director: 'Milos Forman',
            studio: 'Orion Pictures'
        },
        1985: {
            best_picture: 'Out of Africa',
            best_director: 'Sydney Pollack',
            studio: 'Universal Pictures'
        },
        1986: {
            best_picture: 'Platoon',
            best_director: 'Oliver Stone',
            studio: 'Orion Pictures'
        },
        1987: {
            best_picture: 'The Last Emperor',
            best_director: 'Bernardo Bertolucci',
            studio: 'Columbia Pictures'
        },
        1988: {
            best_picture: 'Rain Man',
            best_director: 'Barry Levinson',
            studio: 'United Artists'
        },
        1989: {
            best_picture: 'Driving Miss Daisy',
            best_director: 'Bruce Beresford',
            studio: 'Warner Bros.'
        },
        1990: {
            best_picture: 'Dances with Wolves',
            best_director: 'Kevin Costner',
            studio: 'Orion Pictures'
        },
        1991: {
            best_picture: 'The Silence of the Lambs',
            best_director: 'Jonathan Demme',
            studio: 'Orion Pictures'
        },
        1992: {
            best_picture: 'Unforgiven',
            best_director: 'Clint Eastwood',
            studio: 'Warner Bros.'
        },
        1993: {
            best_picture: 'Schindler\'s List',
            best_director: 'Steven Spielberg',
            studio: 'Universal Pictures'
        },
        1994: {
            best_picture: 'Forrest Gump',
            best_director: 'Robert Zemeckis',
            studio: 'Paramount Pictures'
        },
        1995: {
            best_picture: 'Braveheart',
            best_director: 'Mel Gibson',
            studio: 'Paramount Pictures'
        },
        1996: {
            best_picture: 'The English Patient',
            best_director: 'Anthony Minghella',
            studio: 'Miramax'
        },
        1997: {
            best_picture: 'Titanic',
            best_director: 'James Cameron',
            studio: 'Paramount Pictures / 20th Century Fox'
        },
        1998: {
            best_picture: 'Shakespeare in Love',
            best_director: 'John Madden',
            studio: 'Miramax'
        },
        1999: {
            best_picture: 'American Beauty',
            best_director: 'Sam Mendes',
            studio: 'DreamWorks'
        },
        2000: {
            best_picture: 'Gladiator',
            best_director: 'Ridley Scott',
            studio: 'DreamWorks'
        },
        2001: {
            best_picture: 'A Beautiful Mind',
            best_director: 'Ron Howard',
            studio: 'Universal Pictures'
        },
        2002: {
            best_picture: 'Chicago',
            best_director: 'Rob Marshall',
            studio: 'Miramax'
        },
        2003: {
            best_picture: 'The Lord of the Rings: The Return of the King',
            best_director: 'Peter Jackson',
            studio: 'New Line Cinema'
        },
        2004: {
            best_picture: 'Million Dollar Baby',
            best_director: 'Clint Eastwood',
            studio: 'Warner Bros.'
        },
        2005: {
            best_picture: 'Crash',
            best_director: 'Paul Haggis',
            studio: 'Lionsgate'
        },
        2006: {
            best_picture: 'The Departed',
            best_director: 'Martin Scorsese',
            studio: 'Warner Bros.'
        },
        2007: {
            best_picture: 'No Country for Old Men',
            best_director: 'Joel Coen / Ethan Coen',
            studio: 'Miramax'
        },
        2008: {
            best_picture: 'Slumdog Millionaire',
            best_director: 'Danny Boyle',
            studio: 'Fox Searchlight'
        },
        2009: {
            best_picture: 'The Hurt Locker',
            best_director: 'Kathryn Bigelow',
            studio: 'Summit Entertainment'
        },
        2010: {
            best_picture: 'The King\'s Speech',
            best_director: 'Tom Hooper',
            studio: 'The Weinstein Company'
        }
    };

    const CAMPAIGN_FEE = 5000;
    const CAMPAIGN_BOOST = 6;
    const categories = Object.values(CATEGORIES);
    const roll = () => window.HollywoodMogul?.random?.('awards') ?? Math.random();

    // Saved games from before the studio edition used a mixture of nested
    // release dates, ISO strings and {year, month, day}. A production start
    // date does not establish eligibility or belong on the release calendar.
    function releaseYear(film) {
        const dist = film.distribution;
        const date = film.releaseDate || dist?.releaseDate ||
            (dist?.strategy === 'states_rights' && dist.completedDate);
        return Number(film.yearReleased || date?.year || (date && new Date(date).getFullYear())) || null;
    }

    function getEligibleFilms(state, year) {
        return (state.completedFilms || []).filter(film =>
            releaseYear(film) === year && ['wide', 'limited'].includes(film.distribution?.strategy));
    }

    function ceremonies(state) {
        if (!state.oscarCeremonies) return [];
        if (Array.isArray(state.oscarCeremonies)) return state.oscarCeremonies;
        // Early saves indexed results by ceremony year.
        return Object.entries(state.oscarCeremonies).map(([year, item]) => ({
            year: Number(year), honoringYear: Number(year) - 1,
            winner: item.bestPicture, ...item
        }));
    }

    function shouldTriggerOscars(state) {
        const date = state.currentDate;
        const year = date.getFullYear();
        const start = state.scenario?.startDate;
        return date.getMonth() === 2 && year > (start ? new Date(start).getFullYear() : 1933) &&
            !ceremonies(state).some(c => c.year === year);
    }

    // Private screening is a once-per-year studio expense. It improves the
    // nomination ballot only and never changes the picture's quality or gross.
    function campaign(filmId) {
        const game = window.HollywoodMogul;
        const state = game.getGameState();
        const year = state.gameYear;
        const target = getEligibleFilms(state, year).find(f => String(f.id) === String(filmId));
        if (state.gameEnded || !target || state.awardCampaigns?.[year] || state.cash < CAMPAIGN_FEE ||
            ceremonies(state).some(c => c.honoringYear === year)) return false;
        state.awardCampaigns = state.awardCampaigns || {};
        state.awardCampaigns[year] = { filmId: target.id, title: target.title, cost: CAMPAIGN_FEE };
        game.spendCash(CAMPAIGN_FEE);
        window.FinancialSystem?.addTransaction(-CAMPAIGN_FEE, 'Awards screening · ' + target.title);
        window.EventBus?.emit('state:changed', state);
        return true;
    }

    // A ballot has its own random stream. Reopening a season, ordering a
    // screening or skipping a ceremony cannot reroll the rest of the economy.
    function ballotRandom(state, year) {
        return key => window.GameRNG?.forKey(state.runSeed || 0, 'awards:' + year + ':' + key) ?? roll();
    }

    function playerEntry(film, state) {
        const lead = film.leadActors?.[0];
        const credit = lead?.gender ? lead : Object.values(window.TalentRoster?.ACTORS || {})
            .find(actor => actor.name === lead?.name);
        const money = window.BoxOfficeSystem?.getSettlement?.(film);
        return {
            id: film.id, title: film.title, genre: film.genre,
            studio: state.studioName, isRival: false,
            finalQuality: film.finalQuality ?? film.currentQuality ?? 50,
            scriptQuality: film.scriptQuality ?? film.finalQuality ?? 50,
            director: film.director?.name, directorSkill: film.directorSkill ?? 70,
            star: lead?.name, gender: credit?.gender,
            performance: (film.castChemistry ?? 70) * 0.7 + (lead?.starPower ?? 70) * 0.3,
            gross: money?.gross ?? film.totalGross ?? 0, review: money?.review,
            limited: film.distribution.strategy === 'limited'
        };
    }

    function rivalEntries(state, year, random) {
        const entries = [];
        // Use titles and takings that actually competed against the studio.
        Object.values(state.rivalStudios || {}).forEach(studio => {
            (studio.completedFilms || []).filter(f => releaseYear(f) === year).forEach(f => {
                entries.push({
                    id: f.id, title: f.title, studio: studio.nickname || studio.name,
                    genre: f.genre, finalQuality: f.quality, gross: f.boxOfficeGross, isRival: true
                });
            });
        });
        // Smaller independents keep the ballot competitive in a thin year.
        const titles = ['Sugar on Credit', 'Forty Miles of Sunday', 'Third Class to Reno',
            'His Other Address', 'The Spare Room', 'How to Leave a Train',
            'Brother, Can You Spare a Bride?', 'When the Band Goes Home'];
        const genres = ['comedy', 'western', 'romance', 'drama', 'horror', 'adventure', 'comedy', 'musical'];
        for (let i = 0; entries.length < 8; i++) {
            const j = (year + i) % titles.length;
            entries.push({ id: 'independent_' + year + '_' + j, title: titles[j], genre: genres[j],
                studio: 'Independent', finalQuality: 67 + Math.floor(random('indie' + j) * 26),
                gross: Math.round(random('gross' + j) * 600000), isRival: true });
        }
        entries.forEach(entry => {
            const key = entry.title + entry.studio;
            // The rival simulation stores a premise score at greenlight
            // (roughly 50–88), with no second roll for cast or edit. Let
            // each rival bring a finished print to the Academy as we do.
            entry.directorSkill = 67 + random('director:' + key) * 31;
            entry.performance = 65 + random('lead:' + key) * 33;
            entry.scriptQuality = Math.min(99, entry.finalQuality + random('script:' + key) * 19);
            const polish = (entry.directorSkill - 70) * .25 + (entry.performance - 70) * .17;
            entry.finalQuality = Math.min(100, entry.scriptQuality + polish + random('cut:' + key) * 12 - 8);
            entry.review = ['mixed', 'positive', 'rave'][Math.floor(random('review:' + key) * 3)];
        });
        return entries;
    }

    function merit(film, category) {
        const quality = film.finalQuality ?? film.quality ?? film.scriptQuality ?? 50;
        const gross = film.gross ?? film.boxOfficeGross ?? film.totalGross ?? 0;
        const review = { rave: 4, positive: 2, mixed: 0, negative: -2, savage: -4 }[film.review] || 0;
        switch (category) {
            case 'best_director': return quality * 0.5 + (film.directorSkill ?? 70) * 0.5;
            case 'best_actor':
            case 'best_actress': return quality * 0.48 + (film.performance ?? 70) * 0.52;
            case 'best_screenplay': return quality * 0.25 + (film.scriptQuality ?? quality) * 0.75;
            case 'special_achievement':
                return quality + (['musical', 'western', 'adventure', 'war', 'horror'].includes(film.genre) ? 7 : 0);
            default:
                return quality + Math.min(6, gross / 100000) + review + (film.genre === 'drama' ? 3 : 0);
        }
    }

    function generateNominations(entries, state, year, random) {
        const ballot = {};
        const changed = [];
        let closest = null;
        const promoted = state.awardCampaigns?.[year]?.filmId;
        for (const {id, name, nominees} of categories) {
            const field = entries.filter(f => {
                if (f.isRival) return true;
                if (id === 'best_actor') return f.gender === 'male';
                if (id === 'best_actress') return f.gender === 'female';
                if (id === 'best_director') return Boolean(f.director);
                return true;
            });
            const ranked = field.map(film => {
                const raw = merit(film, id) + (film.limited ? 2 : 0) +
                    random('nom:' + id + ':' + film.studio + ':' + film.title) * 13;
                const screened = !film.isRival && promoted != null && film.id === promoted;
                return { film, raw, score: raw + (screened ? CAMPAIGN_BOOST : 0) };
            }).sort((a, b) => b.score - a.score);
            ballot[id] = ranked.slice(0, nominees).map(entry => entry.film);
            // Explain the purchase against the very same votes, without
            // drawing again or assuming every nomination was bought.
            if (promoted != null && ballot[id].some(f => f.id === promoted)) {
                const unboosted = ranked.slice().sort((a, b) => b.raw - a.raw);
                if (!unboosted.slice(0, nominees).some(e => e.film.id === promoted)) {
                    changed.push({ category: name, displaced: unboosted[nominees - 1].film.title });
                }
            }
            const index = ranked.findIndex((entry, i) => i >= nominees && !entry.film.isRival);
            if (index < 0) continue;
            const gap = ranked[nominees - 1].score - ranked[index].score;
            if (!closest || gap < closest.gap) {
                closest = { category: name, title: ranked[index].film.title, gap,
                    places: index - nominees + 1, withinReach: promoted == null && gap < CAMPAIGN_BOOST };
            }
        }
        return { ballot, changed, closest };
    }

    function determineWinners(nominations, state, random = roll) {
        const winners = {};
        const effects = state.longTermEffects || [];
        const standing = (effects.includes('cooperative_witness') ? -12 : 0)
            + (effects.includes('blacklisted') ? 6 : 0);
        for (const [category, nominees] of Object.entries(nominations)) {
            let best = -Infinity;
            for (const film of nominees) {
                const score = merit(film, category) + (film.isRival ? 0 : standing) +
                    random('win:' + category + ':' + film.studio + ':' + film.title) * 20;
                if (score > best) {
                    best = score;
                    winners[category] = film;
                }
            }
        }
        return winners;
    }

    // Rival pictures arrive as titles. Acting and directing nominees need a
    // name as well, so the roster lends one per picture. The name is hashed
    // from the title after the votes are in and changes no score or contract.
    function castRivals(nominations, state, year) {
        const roster = window.TalentRoster, credits = {};
        if (!roster || !window.GameRNG) return credits;
        const taken = new Set((state.contractPlayers || []).map(c => c.name));
        getEligibleFilms(state, year).forEach(f => [f.director, ...(f.leadActors || [])].forEach(t => t?.name && taken.add(t.name)));
        const actors = roster.getAvailableActors(year, state);
        const pools = {
            best_actor: actors.filter(t => t.gender === 'male'),
            best_actress: actors.filter(t => t.gender === 'female'),
            best_director: roster.getAvailableDirectors(year, state)
        };
        for (const [category, pool] of Object.entries(pools)) {
            const free = pool.filter(t => !taken.has(t.name)).sort((a, b) => a.name < b.name ? -1 : 1);
            credits[category] = new Map();
            for (const film of (nominations[category] || []).filter(f => f.isRival)) {
                if (!free.length) break;
                const [person] = free.splice(window.GameRNG.hashStr(category + film.title + year) % free.length, 1);
                credits[category].set(film, person.name);
            }
        }
        return credits;
    }

    // Store a compact credit instead of serializing the full film up to
    // twelve times in each save (weekly grosses, production events, cast…).
    function credit(film, category, cast) {
        let person = cast[category]?.get(film);
        if (category === 'best_director') person = film.director || person;
        if (category === 'best_actor' || category === 'best_actress') person = film.star || person;
        return { id: film.id, title: film.title, studio: film.studio, person, isRival: film.isRival };
    }

    function triggerOscarCeremony(state, silent = false) {
        const year = state.currentDate.getFullYear();
        const honoringYear = year - 1;
        const history = ceremonies(state);
        const existing = history.find(c => c.year === year);
        if (existing || year < 1934) return existing;
        const eligible = getEligibleFilms(state, honoringYear);
        const random = ballotRandom(state, honoringYear);
        const field = [...eligible.map(f => playerEntry(f, state)), ...rivalEntries(state, honoringYear, random)];
        const {ballot: nominations, changed, closest} = generateNominations(field, state, honoringYear, random);
        const winners = determineWinners(nominations, state, random), cast = castRivals(nominations, state, honoringYear);
        const ceremony = { year, honoringYear, nominations: {}, winners: {},
            playerNominations: 0, playerWins: 0, eligible: eligible.length,
            screeningChanges: changed, closestMiss: closest };
        for (const {id} of categories) {
            ceremony.nominations[id] = nominations[id].map(f => credit(f, id, cast));
            ceremony.winners[id] = credit(winners[id], id, cast);
        }
        for (const film of eligible) {
            film.oscarCategories = categories.filter(c => winners[c.id].id === film.id).map(c => c.name);
            film.oscarNominations = categories.filter(c => nominations[c.id].some(f => f.id === film.id)).length;
            film.oscarWins = film.oscarCategories.length;
            film.oscarNominated = film.oscarNominations > 0;
            film.oscarWinner = film.oscarWins > 0;
            ceremony.playerNominations += film.oscarNominations;
            ceremony.playerWins += film.oscarWins;
        }
        state.oscarCeremonies = [...history, ceremony];
        state.stats = state.stats || {};
        state.stats.oscarNominations = (state.stats.oscarNominations || 0) + ceremony.playerNominations;
        state.stats.oscarsWon = (state.stats.oscarsWon || 0) + ceremony.playerWins;
        if (ceremony.playerWins) state.isOscarWinningStudio = true;
        // A long slate shouldn't max out the studio's reputation in one night.
        const gain = Math.min(10, ceremony.playerNominations + 2 * ceremony.playerWins);
        ceremony.reputationGain = Math.max(0, Math.min(100 - state.reputation, gain));
        state.reputation += ceremony.reputationGain;
        window.AchievementSystem?.checkAchievements(state);
        if (!silent && eligible.length) window.Honors?.showCeremony(ceremony);
        return ceremony;
    }

    function closeFinalSeason(state) {
        // The sim ends in January, before the usual March awards. Settle the
        // 1949 ballot in the epilogue exactly once and include it in legacy.
        if (state.gameYear !== 1950) return;
        return triggerOscarCeremony(state, true);
    }

    function getFilmOscarCount(film) {
        return { nominations: film.oscarNominations || 0, wins: film.oscarWins || 0 };
    }

    function getStudioOscarStats(state) {
        return { totalNominations: state.stats?.oscarNominations || 0,
            totalWins: state.stats?.oscarsWon || 0, ceremonies: ceremonies(state).length };
    }

    return {
        determineWinners, shouldTriggerOscars, triggerOscarCeremony, closeFinalSeason,
        getFilmOscarCount, getStudioOscarStats, ceremonies, releaseYear, getEligibleFilms,
        campaign, CAMPAIGN_FEE, CAMPAIGN_BOOST, CATEGORIES, HISTORICAL_WINNERS
    };
})();
