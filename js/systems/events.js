/* Something happens on one of your pictures about one week in ten, and you have to
   say something about it. The stories are in js/data/studio-events.js. This picks
   one for the picture it suits, puts it on your desk, and makes your answer true. */
window.EventSystem = (() => {
    'use strict';
    const roll = () => window.HollywoodMogul?.random?.('events') ?? Math.random();
    const PHASES = { prep: 'PRE_PRODUCTION', shoot: 'PRINCIPAL_PHOTOGRAPHY', post: 'POST_PRODUCTION', lab: 'DISTRIBUTION_PREP' };
    const clamp = (n, low = 0, high = 100) => Math.max(low, Math.min(high, n));
    const getEventById = id => window.STUDIO_EVENTS.find(event => event.id === id) || null;

    function getEligibleEvents(state, film) {
        return window.STUDIO_EVENTS.filter(event =>
            event.when.split(' ').some(when => PHASES[when] === film.phase) && (!event.needs || event.needs(film, state)));
    }

    function generateRandomEvent(state) {
        const films = state.activeFilms || [];
        if (!films.length) return null;
        const film = films[Math.floor(roll() * films.length)];
        if (film.pendingIncident || film.eventChoice || window.Screening?.needsCut?.(film, state)) return null;
        // One story to a picture, and none you have heard lately.
        const heard = [...(state.completedFilms || []).slice(-12), ...films, ...(state.cancelledFilms || []).slice(-6)].map(f => f.eventChoice?.id);
        const pool = getEligibleEvents(state, film).filter(event => !heard.includes(event.id));
        let ticket = roll() * pool.reduce((sum, event) => sum + event.odds, 0);
        const event = pool.find(entry => (ticket -= entry.odds) <= 0);
        return event ? triggerEvent(event, film, state) : null;
    }

    function triggerEvent(event, film, state) {
        window.EventSystem._currentEvent = { event, film, gameState: state };
        if (state.interactiveCuts) {
            state.pendingIncident = { eventId: event.id, filmId: film.id };
            present(event, film, state);
        }
        return { event, film, triggered: true };
    }

    function resume(state) {
        const film = state.activeFilms.find(f => f.id === state.pendingIncident?.filmId);
        const event = getEventById(state.pendingIncident?.eventId);
        if (film && event) triggerEvent(event, film, state);
        else delete state.pendingIncident;
    }

    // ------------------------------------------------------------ who is in it
    const lead = film => film.leadActors?.[0] || film.cast?.[0];

    /** The people on the lot who could step in. Best at this kind of picture first; the newest hand for `green`. */
    function understudy(type, film, state, green) {
        const now = type === 'actor' ? lead(film) : film.director;
        const free = window.TalentManagement.getAvailableTalentForHiring(type, film, state).filter(p => p.talentId !== now?.talentId && !p.isLegendary);
        const house = free.filter(p => p.isHouse || p.isContractPlayer);
        const pool = (house.length ? house : free).slice().sort((a, b) =>
            Number(b.gender === now?.gender) - Number(a.gender === now?.gender) || (green ? a.ability - b.ability : b.ability - a.ability));
        return pool[0];
    }

    function replacements(effects, film, state) {
        const who = effects.recast;
        if (who === 'you') return { director: { id: 'front_office', talentId: 'front_office', type: 'director', name: 'The Front Office', genres: [], ability: 60, skill: 60, power: 50 } };
        return {
            actor: who === 'lead' || who === 'both' ? understudy('actor', film, state) : undefined,
            director: who === 'director' || who === 'both' || who === 'assistant' ? understudy('director', film, state, who === 'assistant') : undefined
        };
    }

    /** The story's blanks. Anyone we can't place keeps their name, which is always good grammar. */
    function fill(text, film, state, incoming = {}) {
        const star = lead(film) || { name: 'Your star' };
        const he = { male: ['he', 'him', 'his', 'himself'], female: ['she', 'her', 'her', 'herself'] }[star.gender] || [star.name, star.name, star.name + '’s', 'personally'];
        const rivals = Object.values(state.rivalStudios || {}).map(r => r.nickname || r.name);
        const words = {
            star: star.name, director: film.director?.name || 'Your director', title: film.title,
            rival: rivals[window.GameRNG.hashStr(film.id + film.title) % (rivals.length || 1)] || 'Another studio',
            new: (incoming.actor || incoming.director)?.name || 'The replacement',
            he: he[0], He: he[0][0].toUpperCase() + he[0].slice(1), him: he[1], his: he[2], himself: he[3]
        };
        return text.replace(/\{(\w+)\}/g, (blank, key) => words[key] ?? blank);
    }

    /** Everything a choice will do, in words. */
    function terms(effects, film, incoming) {
        const list = window.Slip.terms(effects), star = lead(film);
        if (incoming.actor) {
            const change = Math.round((incoming.actor.starPower ?? 50) - (star?.starPower ?? 50));
            list.push([incoming.actor.name + ' takes the part' + (change ? ' (' + (change > 0 ? '+' : '−') + Math.abs(change) + '% draw)' : ''), change]);
        }
        if (incoming.director) list.push([effects.recast === 'you' ? 'You direct' : incoming.director.name + ' directs', 0]);
        if (effects.mono) list.push(['Black and white', -1]);
        if (effects.gamble) list.push(['A gamble: 15 quality either way', 0]);
        if (effects.shelve) list.push(['Ends the picture', -1]);
        return list;
    }

    // ------------------------------------------------------------ on your desk
    function present(event, film, state) {
        const seats = event.choices.map(([, effects]) => replacements(effects, film, state));
        window.Slip.show({
            photo: event.photo, slug: state.studioName + '  ·  ' + window.Slip.dated(state.currentDate),
            kicker: film.title, title: fill(event.title, film, state), text: fill(event.text, film, state), wire: event.wire,
            choices: event.choices.map(([say, effects], i) => ({
                say: fill(say, film, state), cost: effects.cost, terms: terms(effects, film, seats[i])
            }))
        }, selectChoice);
    }

    /** Takes your answer once. Returns how it went. */
    function selectChoice(index) {
        const { event, film, gameState: state } = window.EventSystem._currentEvent || {};
        if (!event?.choices[index]) return null;
        window.EventSystem._currentEvent = null;
        const [say, effects, came] = event.choices[index], incoming = replacements(effects, film, state);
        const said = fill(say, film, state), printed = terms(effects, film, incoming);
        const settled = won => terms({ ...effects, ...swing(effects, won), gamble: false }, film, incoming);
        const results = effects.gamble && [settled(false), settled(true)];
        // The story is told about the people who were in it, so it is written down before anybody leaves.
        const lines = [].concat(came).map(line => fill(line, film, state, incoming));
        const won = applyChoiceEffects(effects, film, state, incoming);
        const outcome = lines[won === false ? 1 : 0];
        delete state.pendingIncident;
        const title = fill(event.title, film, state);
        film.eventChoice = { id: event.id, title, choice: said, outcome };
        window.HollywoodMogul.addEvent?.({ type: 'production', title, message: film.title + ' · ' + said + ' ' + outcome });
        window.HollywoodMogul.addAlert?.({ type: 'info', message: film.title + ' · ' + outcome, priority: 'high' });
        if (window.SaveLoadSystem?.isIronmanMode?.()) window.SaveLoadSystem.ironmanSave(state);
        window.EventBus?.emit('state:changed', state);
        return { text: outcome, terms: results ? results[+won] : printed };
    }

    /** What a gamble does to the picture and the people making it, once it has come out. */
    const swing = ({ quality = 0, morale = 0 }, won) => ({ quality: quality + (won ? 15 : -15), morale: morale + (won ? 10 : -15) });

    /** Every effect lands on a field the pictures and the box office read. Returns how a gamble came out. */
    function applyChoiceEffects(effects, film, state, incoming) {
        if (effects.cost > 0) window.ProductionSystem.chargeExtra(film, effects.cost, 'Front office', state);
        else if (effects.cost < 0) {
            const saving = Math.min((film.actualBudget || film.originalBudget) - 1, -effects.cost);
            state.cash += saving;
            state.totalExpenses -= saving;
            film.actualBudget = (film.actualBudget || film.originalBudget) - saving;
            window.FinancialSystem?.addTransaction?.(saving, film.title + ' · production savings');
        }
        if (effects.weeks > 0) {
            film.delayWeeks = (film.delayWeeks || 0) + effects.weeks;
            film.onSchedule = false;
        } else if (effects.weeks < 0) {
            // Never skip a phase or an unresolved preview.
            film.weeksInCurrentPhase = Math.min(Math.max(0, (film.schedule?.[film.phase] || 1) - 1), (film.weeksInCurrentPhase || 0) - effects.weeks);
        }
        const won = effects.gamble ? roll() > .5 : undefined;
        const { quality, morale } = effects.gamble ? swing(effects, won) : effects;
        if (quality) film.currentQuality = clamp((film.currentQuality ?? film.scriptQuality ?? 50) + quality);
        if (effects.publicity) film.hype = clamp((film.hype ?? 50) + effects.publicity);
        if (effects.draw) film.boxOfficeMultiplier = (film.boxOfficeMultiplier || 1) * (1 + effects.draw / 100);
        if (morale) {
            // Morale is what a week of the crew's time gets you.
            film.morale = clamp((film.morale ?? 50) + morale);
            film.crewEfficiency = clamp((film.crewEfficiency ?? 70) + morale / 2, 30);
        }
        if (effects.reputation) state.reputation = clamp((state.reputation ?? 50) + effects.reputation);
        if (effects.mono) film.isColor = false;
        if (incoming.actor) {
            film.leadActors = [incoming.actor];
            film.cast = [incoming.actor, ...(film.cast || []).slice(1)];
            film.starPower = incoming.actor.power;
            film.castChemistry = incoming.actor.ability;
            film.hasFemaleLead = incoming.actor.gender === 'female';
        }
        if (incoming.director) {
            film.director = incoming.director;
            film.directorSkill = incoming.director.ability;
        }
        if (effects.shelve) {
            film.status = 'CANCELLED';
            film.active = false;
            state.activeFilms = state.activeFilms.filter(item => item !== film);
            (state.cancelledFilms ||= []).push(film);
        }
        return won;
    }

    return { generateRandomEvent, resume, selectChoice, getEventById, getEligibleEvents, triggerEvent, fill, terms, replacements, _currentEvent: null };
})();
