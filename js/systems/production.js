/**
 * HOLLYWOOD MOGUL - FILM PRODUCTION SYSTEM
 * The heart of the game - where dreams are made and budgets explode
 */

window.ProductionSystem = (function() {
    'use strict';
    
    // Production phases with realistic durations
    const PRODUCTION_PHASES = {
        DEVELOPMENT: { 
            name: 'Development', 
            duration: 2, // weeks
            description: 'Script revisions, casting, pre-production planning'
        },
        PRE_PRODUCTION: { 
            name: 'Pre-Production', 
            duration: 3,
            description: 'Set construction, rehearsals, final preparations'
        },
        PRINCIPAL_PHOTOGRAPHY: { 
            name: 'Principal Photography', 
            duration: 4, // Base duration, varies by budget
            description: 'Main filming with cast and crew'
        },
        POST_PRODUCTION: { 
            name: 'Post-Production', 
            duration: 6,
            description: 'Editing, sound mixing, musical scoring'
        },
        DISTRIBUTION_PREP: { 
            name: 'Distribution Prep', 
            duration: 2,
            description: 'Marketing materials, theater bookings'
        }
    };
    
    const phases = Object.keys(PRODUCTION_PHASES);
    const plans = {
        lean:    { name: 'Quickie', factor: .82, craft: -8, shoot: -1, prep: 0, post: -1 },
        classic: { name: 'Studio', factor: 1, craft: 0, shoot: 0, prep: 0, post: 0 },
        atelier: { name: 'Rehearsals', factor: 1.16, craft: 6, shoot: 1, prep: 1, post: 0 }
    };
    const roll = () => window.HollywoodMogul?.random?.('production') ?? Math.random();
    const money = n => '$' + n.toLocaleString('en-US');
    const clamp = q => Math.min(100, Math.max(10, Math.floor(q)));
    const isRow = s => s.scenario?.id === 'poverty_row';

    function calculateShootingDays(budget) {
        return budget < 50000 ? 12 : budget < 100000 ? 18 : budget < 200000 ? 25 : 35;
    }

    function calculateWeeklyBurn(script) {
        return Math.floor(script.budget / 20);
    }

    function getGenreHeat(genre, year) {
        return (window.TimeSystem?.getEraGenreModifiers?.(year)?.[genre] || 1) * 100;
    }

    function scheduleFor(plan, state, codeWeeks, days = 21) {
        const speed = Math.min(40, (window.TechnologySystem?.getProductionSpeedBonus(state) || 0)
            + (window.StudioLotSystem?.getProductionSpeedBonus(state) || 0) + (isRow(state) ? 20 : 0));
        // A short second feature can come in a week early. Location
        // pictures with a lot of company moves can take two extra weeks.
        const length = days <= 15 ? -1 : days >= 35 ? 2 : days >= 27 ? 1 : 0;
        const offsets = { PRINCIPAL_PHOTOGRAPHY: plan.shoot + length, PRE_PRODUCTION: plan.prep, POST_PRODUCTION: plan.post };
        const schedule = {};
        let total = 0;
        let allocated = 0;
        for (const phase of phases) {
            total += PRODUCTION_PHASES[phase].duration + (offsets[phase] || 0);
            // Round the cumulative schedule so a 5% improvement saves about
            // one week on a 17-week film, instead of one week in every phase.
            const duration = Math.max(1, Math.round(total * (1 - speed / 100)) - allocated);
            schedule[phase] = duration;
            allocated += duration;
        }
        schedule.DEVELOPMENT += codeWeeks;
        return schedule;
    }

    function weeksRemaining(film, state = window.HollywoodMogul.getGameState()) {
        const i = phases.indexOf(film.phase);
        if (i < 0) return 0;
        const duration = film.schedule || scheduleFor(plans.classic, state, 0);
        return Math.max(0, phases.slice(i).reduce((n, phase) => n + duration[phase], 0)
            - (film.weeksInCurrentPhase || 0) + (film.delayWeeks || 0));
    }

    function codeReview(script, state, rewrite) {
        const evaluation = window.CensorshipSystem?.evaluateScript(script, state);
        const issues = evaluation?.violations || [];
        const cost = issues.reduce((n, x) => n + x.penalty.budget, 0);
        const points = issues.reduce((n, x) => n + x.penalty.quality, 0);
        const weeks = issues.reduce((n, x) => n + x.penalty.weeks, 0);
        if (rewrite && issues.length) {
            return { issues, cost: Math.round(cost * 1.5), craft: Math.floor(points * .3), weeks: weeks + 1, rewrite: true };
        }
        return { issues, cost, craft: points, weeks, rewrite: false };
    }

    function capacityReason(state) {
        const cap = Math.max(window.StudioLotSystem?.getMaxConcurrentProductions(state) || 0, Math.max(1, state.soundStages || 1) * 2);
        const count = (state.activeFilms || []).filter(f => f.phase !== 'COMPLETED').length;
        if (state.gameEnded) return 'The studio has closed.';
        if (count >= cap) return 'All sound stages are in use (' + count + '/' + cap + '). Finish a picture or add a stage.';
        return '';
    }

    // This single calculation powers both the live cost sheet and the final
    // commitment. Only IDs and production choices are accepted from the UI.
    function price(script, options, state, reviewed = true) {
        const approach = options.approach || 'classic';
        if (!Object.hasOwn(plans, approach)) return { success: false, message: 'Unknown shooting plan.' };
        const plan = plans[approach];
        const code = reviewed ? codeReview(script, state, options.rewrite) : { issues: [], cost: 0, craft: 0, weeks: 0 };
        const schedule = scheduleFor(plan, state, code.weeks, script.shootingDays);
        const weeks = Object.values(schedule).reduce((a, b) => a + b, 0);
        const shootingDays = Math.max(6, (script.shootingDays || calculateShootingDays(script.budget)) + plan.shoot * 5);
        const bookingWeeks = Math.ceil(shootingDays / 6) + 4 + plan.prep;
        const brief = { genre: script.genre, shootingDays, bookingWeeks };
        const roster = window.TalentManagement;
        const directors = roster.getAvailableTalentForHiring('director', brief, state)
            .filter(t => !script.letter || script.letter.directorId === t.id);
        if (script.letter && !directors.length) return { success:false,
            message:script.letter.from + ' is unavailable. This project comes with its director.' };
        const actors = roster.getAvailableTalentForHiring('actor', brief, state);
        const choose = (list, id) => id ? list.find(t => t.id === id) :
            list.find(t => !t.totalCost && !t.isLegendary) ||
            list.slice().sort((a, b) => a.totalCost - b.totalCost)[0];
        if (script.letter && options.directorId && options.directorId !== script.letter.directorId)
            return { success:false, message:'This project comes with its director.' };
        const director = choose(directors, options.directorId);
        const actor = choose(actors, options.actorId);
        if (!actor || !director) return { success: false, message: 'That player is unavailable. Reopen the call sheet.' };

        const lotFactor = window.StudioLotSystem?.getProductionCostModifier(brief, state) ?? 1;
        const lotCraft = window.StudioLotSystem?.getQualityBonus(brief, state) || 0;
        const negativeCost = Math.round(script.budget * plan.factor * lotFactor * (state.costMultiplier || 1) *
            (director.isLegendary ? 1.3 : 1));
        const fees = director.totalCost + actor.totalCost;
        const cost = negativeCost + fees + code.cost;
        const cashAfter = state.cash - cost;
        const teamCraft = Math.round((director.ability - 70) * .26 + (actor.ability - 70) * .15)
            + (director.genreMatch ? 2 : 0) + (actor.genreMatch ? 1 : 0) + (director.isLegendary ? 20 : 0);
        const techCraft = window.TechnologySystem?.getTotalQualityBonus(state) || 0;
        // Page scores measure potential. Good direction and casting have
        // room to change the result even on a 95-point script.
        const foundation = Math.round(script.quality * .8 + 4);
        const quality = clamp(foundation + (script.letter ? 4 : 0) + plan.craft + code.craft + teamCraft + techCraft + lotCraft);
        const burn = Math.max(1, state.monthlyBurn || 20000);
        const runway = Math.floor(cashAfter * 4 / burn);
        const limit = state.maxBudget && state.reputation < 40 ? state.maxBudget : Infinity;
        let message = capacityReason(state);
        if (!message && cost > limit) message = 'Poverty Row caps pictures at ' + money(limit) + ' until reputation reaches 40.';
        if (!message && cashAfter < 0) message = money(-cashAfter) + ' short. Try a house player or a quicker shoot.';
        if (!Number.isSafeInteger(cost) || cost <= 0 || !Number.isFinite(quality)) message = 'Invalid production estimate.';
        return {
            success: !message, message, directors, actors, director, actor, approach, plan, code,
            cost, cashAfter, runway, weeks, quality, foundation, teamCraft, techCraft, lotCraft, lotFactor, negativeCost, fees,
            shootingDays, schedule, bookingWeeks
        };
    }

    function quotePackage(scriptId, options = {}) {
        const state = window.HollywoodMogul.getGameState();
        const script = window.ScriptLibrary.getScriptById(scriptId);
        if (!script || script.available === false || script.optioned) {
            return { success: false, message: 'This script is no longer on the market.' };
        }
        return price(script, options, state);
    }

    function debit(state, cost, memo) {
        state.cash -= cost;
        state.totalExpenses = (state.totalExpenses || 0) + cost;
        if (window.HollywoodMogul?.getGameState() === state) window.FinancialSystem?.addTransaction(-cost, memo);
    }

    // Direct expenses (e.g. pickups) increase actual cost, but never eat into
    // the prepaid shooting balance. Only incremental crew overages cost cash.
    function chargeExtra(film, amount, label, state = window.HollywoodMogul.getGameState()) {
        const cost = Math.round(amount);
        if (!Number.isSafeInteger(cost) || cost < 0) return false;
        if (!cost) return true;
        debit(state, cost, film.title + ' · ' + label);
        film.actualBudget = (film.actualBudget ?? film.originalBudget ?? 0) + cost;
        film.spentToDate = (film.spentToDate || 0) + cost;
        film.currentBudget = film.actualBudget;
        film.onBudget = film.actualBudget <= film.originalBudget * 1.1;
        return true;
    }

    function startProduction(script, state) {
        if (!script || script.available === false || script.optioned) return null;
        const q = price(script, {}, state);
        return q.success ? commit(script, state, q) : null;
    }

    function commit(script, state, q) {
        const next = (state.nextFilmId || state.activeFilms.length + state.completedFilms.length +
            (state.cancelledFilms?.length || 0)) + 1;
        state.nextFilmId = next;
        const film = {
            id: 'film_' + next, title: script.title, sourceTitle: script.sourceTitle || script.title,
            scriptTitle: script.sourceTitle || script.title, genre: script.genre, description: script.description || '',
            letter: script.letter ? {...script.letter} : undefined,
            starPower: q.actor.power, hasFemaleLead: q.actor.gender === 'female',
            hasRomanticPlot: script.genre === 'romance' || !!script.themes?.includes('romance'),
            hasLocation: (script.locationNeeds || []).length > 0,
            isColor: !!state.technologies?.some(t => t.id === 'color_film') ||
                !!state.studioLot?.specialFacilities?.some(f => f.id === 'technicolor_lab'),
            originalBudget: q.cost, currentBudget: q.cost, actualBudget: q.cost, budget: q.cost,
            negativeCost: q.negativeCost, fees: q.fees, codeCost: q.code.cost,
            spentToDate: Math.floor(q.negativeCost * .1) + q.fees + q.code.cost,
            crewSpent: Math.floor(q.negativeCost * .1), weeklyBurnRate: calculateWeeklyBurn({budget: q.negativeCost}),
            approach: q.approach, phase: 'DEVELOPMENT', schedule: q.schedule, weeksInCurrentPhase: 0, totalWeeks: 0,
            shootingDays: q.shootingDays, plannedWeeks: q.weeks,
            scriptQuality: script.quality, currentQuality: q.quality, teamCraft: q.teamCraft, techCraft: q.techCraft,
            castChemistry: q.actor.ability, directorSkill: q.director.ability,
            director: q.director, leadActors: [q.actor], cast: [q.actor], supportingCast: [], crewEfficiency: 70,
            status: 'In Development', completion: 0, onSchedule: true, onBudget: true,
            productionEvents: [], crisisCount: 0, delayWeeks: 0,
            startDate: new Date(state.currentDate), genreHeat: getGenreHeat(script.genre, state.gameYear),
            censorRisk: script.censorRisk, pcaViolations: q.code.issues.length, pcaCensored: !!q.code.issues.length,
            codeRewrite: q.code.rewrite || false,
            marketingBudget: 0, distributionStrategy: null, releaseDate: null, boxOfficeWeeks: [],
            totalGross: 0, studioRevenue: 0, inTheaters: false, theaterCount: 0,
            mpaaRating: script.mpaaRating || null, audienceMultiplier: script.audienceMultiplier || null,
            isSequel: script.isSequel || false, franchiseId: script.franchiseId || null,
            sequelNumber: script.sequelNumber || 0, audienceBonus: script.audienceBonus || 0
        };
        if (isRow(state) && q.cost <= 75000) film.boxOfficeMultiplier = 1.15;
        state.activeFilms.push(film);
        debit(state, q.cost, 'Greenlit “' + film.title + '”');
        window.ScriptLibrary?.removeScript(script.id);
        window.HollywoodMogul?.addAlert({
            type: 'production', priority: 'high',
            message: film.title + ' · ' + q.actor.name + ' for ' + q.director.name + '. Committed ' + money(q.cost) + '.'
        });
        window.EventBus?.emit('film:greenlit', {film, gameState: state});
        return film;
    }

    function greenlightScript(scriptId, options) {
        const s = window.HollywoodMogul.getGameState();
        const script = window.ScriptLibrary.getScriptById(scriptId);
        if (!script || script.available === false || script.optioned) {
            return { success: false, message: 'This script is no longer on the market.' };
        }
        // Integration's legacy one-argument flow applies its own Code review.
        const q = price(script, options || {}, s, options !== undefined);
        if (!q.success) return { success: false, message: q.message };
        const film = commit(script, s, q);
        return { success: true, film, message: 'Production begins on “' + film.title + '”.' };
    }

    function calculateWeeklyCost(film, state) {
        const phases = { DEVELOPMENT: .3, PRE_PRODUCTION: .5, PRINCIPAL_PHOTOGRAPHY: 1.5, POST_PRODUCTION: .4, DISTRIBUTION_PREP: .2 };
        const technology = window.TechnologySystem?.getBudgetMultiplier(state) || 1;
        const efficiency = 1.2 - (film.crewEfficiency - 70) / 100;
        return Math.floor(film.weeklyBurnRate * (phases[film.phase] || 1) * efficiency *
            technology * (state.eventMods?.productionCost || 1));
    }

    function processWeeklyProduction(state) {
        // A film can leave activeFilms as it finishes. Snapshot so today's
        // next production gets its week even when another wraps on this tick.
        for (const film of state.activeFilms.slice()) {
            if (!phases.includes(film.phase) || film.pendingIncident || window.Screening?.needsCut(film, state)) continue;
            film.schedule ||= scheduleFor(plans.classic, state, 0);
            film.actualBudget ??= Math.max(film.originalBudget, film.spentToDate || 0);
            // Saves from before the casting desk may be in development,
            // with both credits still blank. Honor all existing attachments.
            if (!film.director || !film.leadActors?.length) {
                const house = type => window.TalentManagement.getAvailableTalentForHiring(type, film, state)
                    .find(p => p.isHouse);
                film.director ||= house('director');
                if (!film.leadActors?.length) {
                    const lead = house('actor');
                    if (lead) film.leadActors = [lead];
                }
                film.directorSkill = film.director?.ability || film.directorSkill;
                film.castChemistry = film.leadActors?.[0]?.ability || film.castChemistry;
            }
            film.totalWeeks++;
            if (film.delayWeeks > 0) {
                film.delayWeeks--;
                continue;
            }
            film.weeksInCurrentPhase++;
            const weekly = calculateWeeklyCost(film, state);
            const prepaid = film.negativeCost || film.originalBudget;
            film.crewSpent = (film.crewSpent ?? film.spentToDate) + weekly;
            const excess = Math.min(weekly, Math.max(0, film.crewSpent - prepaid));
            film.spentToDate += weekly - excess;
            if (excess) chargeExtra(film, excess, 'Crew overrun', state);

            if (film.phase === 'PRE_PRODUCTION' && roll() < .2) {
                film.scriptQuality = clamp(film.scriptQuality + 2);
                film.currentQuality = clamp(film.currentQuality + 2);
            }
            if (film.phase === 'POST_PRODUCTION' && roll() < .15) film.currentQuality = clamp(film.currentQuality + 1);
            if (film.phase === 'PRINCIPAL_PHOTOGRAPHY') {
                film.shootingProgress = Math.min(100, Math.round(100 * film.weeksInCurrentPhase / film.schedule[film.phase]));
                if (film.weeksInCurrentPhase === 1) considerIncident(film, state);
            }
            const left = weeksRemaining(film, state);
            film.completion = Math.min(99, Math.round(100 * film.totalWeeks / Math.max(1, film.totalWeeks + left)));
            if (film.weeksInCurrentPhase < film.schedule[film.phase]) continue;
            const next = phases[phases.indexOf(film.phase) + 1];
            if (next) {
                film.phase = next;
                film.weeksInCurrentPhase = 0;
                film.status = PRODUCTION_PHASES[next].description;
            } else {
                completeProduction(film, state);
            }
        }
    }

    function completeProduction(film, state) {
        film.phase = 'COMPLETED';
        film.completion = 100;
        film.status = 'Ready for Distribution';
        const tech = window.TechnologySystem?.getTotalQualityBonus(state) || 0;
        const team = film.teamCraft === undefined ?
            ((film.directorSkill || 70) - 70) * .2 + ((film.castChemistry || 70) - 70) * .1 : 0;
        film.finalQuality = clamp((film.currentQuality ?? film.scriptQuality) + team +
            (film.screening?.quality || 0) + tech - (film.techCraft || 0) + (film.crewEfficiency - 70) * .1);
        film.spentToDate = film.actualBudget;
        state.activeFilms.splice(state.activeFilms.indexOf(film), 1);
        state.completedFilms.push(film);
        state.stats.filmsProduced += 1;
        window.TalentManagement.recordCredits(film, state);
        window.HollywoodMogul.addAlert({
            type: 'success', priority: 'high',
            message: film.title + ' is ready. Final cost ' + money(film.actualBudget) + '.'
        });
        window.DirectorsLetters?.offer(state, film);
        window.EventBus?.emit('film:readyForDistribution', { filmId: film.id });
    }

    // One possible production problem at first photography. The selected
    // incident travels with its picture, so two units can need a decision.
    function considerIncident(film, state) {
        if (!state.interactiveCuts) return;
        const chance = .4 + (state.eventMods?.budgetRisk || 0) * .1
            - (film.directorSkill >= 85 ? .12 : 0) + (film.approach === 'lean' ? .12 : 0);
        if (roll() >= chance) return;
        const player = film.leadActors?.[0]?.name || 'Your star';
        const chief = film.director?.name || 'The director';
        const cost = Math.max(1500, Math.round(film.originalBudget * .06 / 100) * 100);
        // Store the exact offer with the film. Reloading or opening a second
        // production must not redraw the offer or reprice it.
        const choice = (text, quality, { weeks = 0, draw = 0, fee = 0 } = {}) =>
            ({ text, quality, weeks, draw, cost: Math.round(fee * cost) });
        const deck = [];
        function scene(title, text, choices, genres) {
            if (state.recentIncidents?.includes(title)) return;
            if (!genres || genres.includes(film.genre)) deck.push({ title, text, choices, genres });
        }

        scene('Room tone', 'Every time ' + player + ' whispers, you can hear the Number 4 trolley taking the corner.', [
            choice('Pay for a night shoot.', 2, {fee: 1}),
            choice('Move to an empty stage.', 0, {weeks: 1}),
            choice('Let the trolley take the scene.', -4)
        ]);
        scene('The wrong door', 'In the rushes ' + player + ' enters through the kitchen and comes out of a closet. The set went down last night.', [
            choice('Rebuild the kitchen.', 2, {fee: 1}),
            choice('Wait for a matching set.', 0, {weeks: 1}),
            choice('Cut away to the cat.', -3, {draw: 3})
        ]);
        scene('A brief shower', 'Rain has taken the roof off Stage Two. Good news from the front office. The roof was rented.', [
            choice('Rent indoor space across town.', 1, {fee: 1}),
            choice('Wait for repairs.', 0, {weeks: 1}),
            choice('Reframe everything below the waterline.', -4)
        ]);
        scene('The mirror', 'In fourteen takes, the mirror shows a camera and a very worried man eating a pear.', [
            choice('Rebuild the room in reverse.', 3, {fee: 1.25}),
            choice('Borrow a trick mirror.', 0, {weeks: 1}),
            choice('Cut around the pear.', -3)
        ]);
        scene('More light', chief + ' wants a shaft of morning light on the face of ' + player + '. The sun is in the wrong place.', [
            choice('Rent the big arcs.', 2, {fee: 1, draw: 3}),
            choice('Come back at dawn next week.', 3, {weeks: 1}),
            choice('Make it a night scene.', -2)
        ]);
        scene('The union clock', 'The crew has been waiting on a rewrite for hours. The pages arrive as the last streetcar pulls in.', [
            choice('Pay overtime and send taxis.', 2, {fee: .75}),
            choice('Give the crew the night off.', 1, {weeks: 1}),
            choice('Drop the new pages.', -3)
        ]);
        scene('The missing voice', player + ' has lost their voice. The only person on the lot who sounds like them is your accountant.', [
            choice('Book a recording session for next month.', 1, {fee: .5}),
            choice('Rearrange the schedule.', 0, {weeks: 1}),
            choice('Give the accountant a screen credit.', -4, {draw: 5})
        ]);
        scene('A perfect take', chief + ' got the performance of a lifetime. The lab got a can of unexposed stock.', [
            choice('Reassemble the cast tonight.', 2, {fee: 1}),
            choice('Wait for the location to reopen.', 1, {weeks: 2}),
            choice('Print the rehearsal.', -4)
        ]);
        scene('Page forty-six', 'The script clerk keeps a private draft. In hers, the two people arguing over breakfast never mention what happened last night. ' + chief + ' has read it twice.', [
            choice('Pay her to rewrite the whole second act.', 5, {fee: 1.5, weeks: 1}),
            choice('Keep the silence. Let the audience work.', 3, {draw: -6}),
            choice('Give the big speech to ' + player + '.', -1, {draw: 4})
        ]);
        scene('The replacement', 'While ' + player + ' was at lunch, the stand-in made the camera crew cry. Now the star wants to see the footage.', [
            choice('Show it. Give them a week together.', 4, {weeks: 1}),
            choice('Write the stand-in a part.', 2, {fee: .5}),
            choice('Bury the test and protect the close-up.', -2, {draw: 4})
        ]);
        scene('A face in the crowd', 'The scene calls for a hundred happy people. One extra keeps looking straight through the camera. ' + chief + ' wants to follow her home.', [
            choice('Build a whole reel around her.', 4, {fee: 1, weeks: 1}),
            choice('Hold on her face after the music stops.', 2, {draw: -4}),
            choice('Use the wide shot in the trailer.', -1, {draw: 3})
        ]);
        scene('The autograph', 'A fan has brought ' + player + ' a scrapbook of every time the star has died on screen. Your publicity chief would like a copy.', [
            choice('Buy the rights and send it on tour.', 0, {fee: 1, draw: 9}),
            choice('Let the fan interview the star on set.', -1, {draw: 4}),
            choice('Clear the stage and finish a quiet scene.', 1)
        ]);
        scene('Front row', 'A theater owner in Fresno will book the picture blind if his mother gets a line. She used to play the Palace. She wants four.', [
            choice('Let her do the old act.', -3, {draw: 9}),
            choice('Give her one line and a proper fee.', 0, {fee: .5, draw: 5}),
            choice('Keep the scene as written.', 1)
        ]);
        scene('The lunch whistle', 'At noon the stage next door empties into the alley. For ninety seconds your painted street looks like a place people live.', [
            choice('Hire everyone back to do it again.', 3, {fee: 1}),
            choice('Film one angle at noon every day.', 2, {weeks: 1}),
            choice('Use the four extras on hand.', -2)
        ]);
        scene('A bad likeness', 'The painter has put twenty years on ' + player + ' in the portrait over the fireplace. The star stares at it and asks for a scene alone with it.', [
            choice('Put the camera behind the canvas.', 4, {fee: .75}),
            choice('Let the scene play in one long take.', 2, {draw: -4}),
            choice('Send the portrait to the gossip columns.', -2, {draw: 6})
        ]);
        scene('One more', 'The crew applauds. ' + chief + ' asks for another take. For the first time all day, ' + player + ' says nothing.', [
            choice('Clear the set and give them the night.', 3, {fee: .75}),
            choice('Wrap. Save the applause for the trailer.', 0, {draw: 2}),
            choice('Come back after a week apart.', 4, {weeks: 1})
        ]);

        scene('The eighth bar', 'The orchestra stops eight bars early. You can hear every dancer breathing in time. The choreographer wants a whole number like that.', [
            choice('Rehearse it in stocking feet.', 5, {weeks: 1, fee: 1}),
            choice('Lose the orchestra for the last chorus.', 3, {draw: -5}),
            choice('Bring back the brass for a big finish.', -1, {draw: 6})
        ], ['musical']);
        scene('Saddle sore', 'The horse walks back to the saloon every time ' + player + ' rides out of town. The wrangler says it knows where a story ends.', [
            choice('Pay for a double and a fresh horse.', 2, {fee: 1}),
            choice('Give the horse the last laugh.', -2, {draw: 7}),
            choice('Write a reason to come back.', 3, {weeks: 1})
        ], ['western']);
        scene('The laugh after', 'The crew laughs at the joke. Then ' + player + ' waits for the laugh to stop, and the crew laughs twice as hard.', [
            choice('Keep the pause. Lose the next gag.', 3, {draw: -3}),
            choice('Shoot a dozen variations for a preview.', 4, {fee: 1, weeks: 1}),
            choice('Sell the first laugh in the trailer.', -1, {draw: 6})
        ], ['comedy']);
        scene('The landing', 'The lovers are meant to kiss. Instead, both pretend to have forgotten something upstairs. The elevator doors close on an empty car.', [
            choice('Let the empty car play.', 4, {draw: -7}),
            choice('Build an elevator interior for the kiss.', 1, {fee: 1, draw: 5}),
            choice('Kiss on the stairs. Get the stills.', -2, {draw: 7})
        ], ['romance']);
        scene('The third shadow', 'Two people cross the room. Three shadows reach the wall. The electrician can explain it. ' + chief + ' has asked him to stop.', [
            choice('Rebuild the lighting plot around it.', 4, {weeks: 1}),
            choice('Hire a second unit to follow the shadow.', 2, {fee: 1, draw: 4}),
            choice('Put the shadow on every lobby card.', -2, {draw: 8})
        ], ['horror', 'mystery', 'noir', 'thriller']);
        scene('His mother calls', 'Halfway through the big threat, the heavy gets a call from his mother. He takes off his hat before saying hello. The camera was still running.', [
            choice('Pay her to play herself.', 2, {fee: 1, draw: 4}),
            choice('Keep his half of the conversation.', 3, {draw: -5}),
            choice('Protect the menace. Cut before hello.', -1, {draw: 4})
        ], ['gangster', 'crime', 'noir']);
        scene('Two cups', 'At breakfast the widow sets down two cups, notices, and silently pours both. The writer spent three weeks on the speech that follows.', [
            choice('End on the second cup.', 4, {draw: -6}),
            choice('Give the speech to the son.', 3, {weeks: 1}),
            choice('Save the speech for the trailer.', -1, {draw: 5})
        ], ['drama', 'biography']);
        scene('The long way home', 'The men in the homecoming scene keep stopping to look at the station clock. An extra who served says he remembers counting every minute of that wait.', [
            choice('Shoot a second arrival from the platform.', 3, {fee: 1}),
            choice('Stay on the clock. Let us hear the reunion.', 2, {draw: -4}),
            choice('Bring up the band and wave the flags.', -2, {draw: 6})
        ], ['war']);
        scene('Landfall', 'The miniature ship sinks beautifully. As it vanishes, a duck the size of a cathedral paddles through the wreckage.', [
            choice('Rebuild in a covered tank.', 4, {fee: 1.5}),
            choice('Wait for the model shop to mend the hull.', 1, {weeks: 1}),
            choice('End on the wave. Send the duck to newsreels.', -3, {draw: 7})
        ], ['adventure']);

        // Prefer a fresh genre scene roughly a third of the time. Sixteen
        // general scenes keep the deck live through any twelve-scene run.
        const local = deck.filter(entry => entry.genres);
        const pool = local.length && roll() >= .65 ? local : deck;
        const { title, text, choices } = pool[Math.floor(roll() * pool.length)];
        state.recentIncidents = [...(state.recentIncidents || []), title].slice(-12);
        film.pendingIncident = { title, text, choices };
        presentIncident(film, state);
    }

    function presentIncident(film, state) {
        const issue = film.pendingIncident;
        const card = document.createElement('div');
        card.className = 'pkg-incident';
        function line(tag, text) {
            const node = document.createElement(tag);
            node.textContent = text;
            card.appendChild(node);
            return node;
        }
        line('small', 'From the set  /  ' + film.title);
        line('h2', issue.title);
        line('p', issue.text);
        const buttons = issue.choices.map((option, index) => {
            const b = line('button', option.text);
            const detail = document.createElement('span');
            const signed = n => (n > 0 ? '+' : '−') + Math.abs(n);
            detail.textContent = [
                option.cost && money(option.cost),
                option.weeks && '+' + option.weeks + (option.weeks === 1 ? ' week' : ' weeks'),
                option.quality && signed(option.quality) + ' quality',
                option.draw && signed(option.draw) + '% draw'
            ].filter(Boolean).join(' · ');
            b.appendChild(detail);
            b.addEventListener('click', () => resolveEvent(film.id, index));
            return b;
        });
        const note = line('small', '');
        window.HollywoodMogul.showModal(card, {
            required: true,
            onShow() {
                note.textContent = 'Cash on hand  /  ' + money(state.cash);
                buttons.forEach((b, i) => b.disabled = issue.choices[i].cost > 0 && state.cash < issue.choices[i].cost);
            }
        });
    }

    function resolveEvent(filmId, index) {
        const state = window.HollywoodMogul.getGameState();
        const film = state.activeFilms.find(f => f.id === filmId);
        const issue = film?.pendingIncident;
        const option = Number.isInteger(index) && issue?.choices[index];
        if (!option || (option.cost && state.cash < option.cost)) return false;
        delete film.pendingIncident;
        chargeExtra(film, option.cost, issue.title, state);
        film.delayWeeks += option.weeks;
        film.currentQuality = clamp(film.currentQuality + option.quality);
        if (option.draw) film.boxOfficeMultiplier = (film.boxOfficeMultiplier || 1) * (1 + option.draw / 100);
        if (option.weeks) film.onSchedule = false;
        film.crisisCount++;
        film.productionEvents.push({ week: film.totalWeeks, type: issue.title, description: issue.text, ...option });
        window.HollywoodMogul.addAlert({ type: 'production', priority: 'medium', message: film.title + ' · ' + option.text });
        window.HollywoodMogul.closeModal();
        window.EventBus?.emit('state:changed', state);
        if (window.SaveLoadSystem?.isIronmanMode?.()) window.SaveLoadSystem.ironmanSave(state);
        return true;
    }

    function restorePendingEvents(state) {
        for (const film of state.activeFilms) if (film.pendingIncident) presentIncident(film, state);
    }

    return {
        startProduction, greenlightScript, processWeeklyProduction, calculateWeeklyBurn, calculateShootingDays,
        getGenreHeat, PRODUCTION_PHASES, quotePackage, weeksRemaining, chargeExtra, plans,
        resolveEvent, restorePendingEvents
    };
})();
