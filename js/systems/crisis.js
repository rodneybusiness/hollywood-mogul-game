/* Seven things that can go wrong with a studio, and what you say when they do.
   Each one grows out of something you own: a star, a contract, a finished
   picture, an empty bank account. What you say stays in the yearbook. */
window.CrisisSystem = (function() {
    'use strict';

    const roll = () => window.HollywoodMogul?.random?.('crisis') ?? Math.random();

    /* `terms` are printed on the button; the usual ones (cost, reputation, draw,
       quality) are worked out from the effects. `after` is what came of it.
       `slate` is a change in draw on every picture you have not opened yet. */
    const CRISIS_SCENARIOS = {
        star_scandal: {
            id: 'star_scandal', photo: 'scandal', title: 'The wrong house',
            text: 'A columnist has a photograph of {star} leaving the wrong house at six in the morning. The last edition goes to press at noon.',
            // It never happens twice to the same star, or twice the same way.
            again: [
                { photo: 'picket', title: 'The studio car', text: '{star} was caught borrowing a studio car to drive picketers to the front gate. The picture in the paper is excellent. It even got your name on the door.' },
                { photo: 'fan-mail', title: 'The fan mail', text: 'A fan magazine has found the person who answers {star}’s love letters. She is eighty, lives in Pomona and is marrying one of the fans on Saturday.' }
            ],
            trigger: { probability: 0.08, requiresActiveFilm: true, minReputation: 0 },
            choices: [
                {
                    id: 'support_star', say: 'Stand by {star}.', terms: [['{star} works harder for you from now on', 1]],
                    effects: { reputation: -8, boxOffice: -0.15 },
                    after: '{star} sent flowers. Kansas sent the prints back.'
                },
                {
                    id: 'distance_studio', say: 'Put out a statement.', terms: [['{star} won’t forget it', -1]],
                    effects: { reputation: 3, boxOffice: -0.05 },
                    after: 'The statement was very dignified. {star} heard it on the radio.'
                },
                {
                    id: 'hire_pr', say: 'Hire a man who knows the editors.', memo: 'Press agent', effects: { cash: -25000, boxOffice: -0.03 },
                    after: 'The story ran on page thirty, next to the tide tables.'
                }
            ]
        },
        huac_investigation: {
            id: 'huac_investigation', photo: 'hearing', title: 'The Caucus Room, Monday',
            text: 'A marshal has left a subpoena on your blotter. The House committee already has the names. It wants to hear you say them.',
            trigger: { probability: 0.15, requiresHUAC: true, years: [1947, 1948, 1949] },
            choices: [
                {
                    id: 'cooperate_name_names', say: 'Say the names.', longTermEffect: 'cooperative_witness',
                    terms: [['Everyone you hire asks 25% more', -1], ['Academy voters will remember', -1]],
                    effects: { integrity: -35, reputation: -25 },
                    after: 'The chairman thanked you by name. Several people you know will not work again.'
                },
                {
                    id: 'plead_fifth', say: 'Decline, politely, on constitutional grounds.', longTermEffect: 'suspicious_witness',
                    effects: { integrity: 5, reputation: -10, slate: -0.05 },
                    after: 'You said nothing for forty minutes. The committee wrote all of it down.'
                },
                {
                    id: 'defiant_stand', say: 'Tell them what you think of the hearing.', longTermEffect: 'blacklisted',
                    terms: [['Academy voters will remember', 1]],
                    effects: { integrity: 20, reputation: 15, slate: -0.2 },
                    after: 'The gallery applauded and the chairman broke a gavel. Two theater chains have returned your calls to say they won’t be returning your calls.'
                }
            ]
        },
        huac_employee_accused: {
            id: 'huac_employee_accused', photo: 'visitors', title: 'A name on a list',
            text: 'One of your writers has been named. The evidence is a magazine subscription, a petition and a cousin.',
            trigger: { probability: 0.20, requiresHUAC: true, years: [1947, 1948, 1949] },
            choices: [
                {
                    id: 'fire_immediately', say: 'Fire the writer today.', effects: { integrity: -30, reputation: -5 },
                    after: 'The office was empty by three. The plant is still there.'
                },
                {
                    id: 'defend_employee', say: 'Keep the writer.', longTermEffect: 'huac_target',
                    effects: { integrity: 15, reputation: 12, slate: -0.1 },
                    after: 'The writer is at the same desk. The men in the parked car are at the same curb.'
                },
                {
                    id: 'quiet_dismissal', say: 'Let the contract run out.', effects: { integrity: -10, reputation: -2 },
                    after: 'Nobody was fired. Nobody was renewed, either.'
                }
            ]
        },
        near_bankruptcy: {
            id: 'near_bankruptcy', photo: 'cashier', title: 'Payroll',
            text: 'The cashier has asked to see you with the door closed. There’s not enough in the bank to meet the payroll. Three men are sitting in the outer office, and all three have heard.',
            trigger: { probability: 1.0, cashThreshold: 10000 },
            choices: [
                {
                    id: 'emergency_loan', say: 'See the one with the briefcase.', memo: 'Emergency loan', terms: [['$50,000 today', 1], ['$70,000 back, over twelve months', -1]],
                    effects: { cash: 50000, loan: { amount: 50000, interest: 0.40, term: 12 } },
                    after: 'He counted it out on your desk. Then he counted it again.'
                },
                {
                    id: 'sell_assets', say: 'Sell the cameras, and rent them back.', memo: 'Cameras sold', terms: [['$75,000 today', 1], ['$5,000 more a month', -1]],
                    effects: { cash: 75000, monthlyBurn: 5000, reputation: -10 },
                    after: 'The cameras haven’t moved an inch. They belong to somebody else now.'
                },
                {
                    id: 'find_investor', say: 'Take on a silent partner.', memo: 'Silent partner', longTermEffect: 'partnership',
                    terms: [['$100,000 today', 1], ['30% of what you leave behind', -1]],
                    effects: { cash: 100000, equityLoss: 30 },
                    after: 'The silent partner has telephoned twice since lunch.'
                },
                {
                    id: 'hold_on', say: 'Send all three home.', terms: [['The bank gives you eight weeks in the red', 0]], effects: {},
                    after: 'They put their hats back on. They won’t be back.'
                }
            ]
        },
        union_strike: {
            id: 'union_strike', photo: 'picket', title: 'The gate, 6 a.m.',
            text: 'The painters walked out, then the carpenters, and by breakfast the whole crew was on the sidewalk. The signs are beautifully lettered. They were made in your art department.',
            trigger: { probability: 0.10, requiresActiveFilm: true, years: [1945, 1946, 1947] },
            choices: [
                {
                    id: 'meet_demands', say: 'Give them what they’re asking.', terms: [['$8,000 more a month', -1]],
                    effects: { monthlyBurn: 8000, reputation: 8 },
                    after: 'They were back by lunch. The signs are hanging in the paint shop.'
                },
                {
                    id: 'hire_scabs', say: 'Send buses for replacements.', terms: [['Four weeks lost on every picture', -1]],
                    effects: { reputation: -15, productionDelay: 4 },
                    after: 'The buses got through. Nobody inside knows where anything is.'
                },
                {
                    id: 'negotiate', say: 'Meet them halfway.', terms: [['$4,000 more a month', -1], ['Two weeks lost on every picture', -1]],
                    effects: { monthlyBurn: 4000, reputation: 2, productionDelay: 2 },
                    after: 'Both sides say they lost, so it must be fair.'
                }
            ]
        },
        controversial_film: {
            id: 'controversial_film', photo: 'preview', title: 'Banned in Boston',
            text: 'Boston has banned “{title}” without seeing it. Three other cities would like to ban it too and have asked for tickets.',
            trigger: { probability: 0.12, requiresCompletedFilm: true },
            choices: [
                {
                    id: 'defend_film', say: 'Refuse to cut a frame.', effects: { reputation: 10, boxOffice: -0.20 },
                    after: 'The editorial pages are with you. The theaters in nine states are not.'
                },
                {
                    id: 'cut_scenes', say: 'Cut whatever they object to.', effects: { reputation: -8, quality: -15, boxOffice: 0.05 },
                    after: 'Boston has passed it. It’s now about a man who considers doing something.'
                },
                {
                    id: 'cancel_release', say: 'Buy ads in the Sunday papers.', memo: 'Sunday papers', effects: { cash: -25000, reputation: 2 },
                    after: 'The Sunday editorial page now belongs to your studio.'
                }
            ]
        },
        rival_studio_bid: {
            id: 'rival_studio_bid', photo: 'messenger', title: 'The messenger',
            text: 'A rival has sent {star} an offer by messenger. The messenger is still in the lobby.',
            trigger: { probability: 0.08, minReputation: 40 },
            choices: [
                {
                    id: 'match_offer', say: 'Match it.', terms: [['$750 more a week', -1]], effects: { monthlyBurn: 3000 },
                    after: '{star} is staying. The messenger went back with a very short note.'
                },
                {
                    id: 'let_them_go', say: 'Let {star} go.', terms: [['The contract ends today', 0]], effects: { reputation: -5, boxOffice: -0.10 },
                    after: 'The messenger held the door for them.'
                },
                {
                    id: 'long_term_deal', say: 'Offer another year.', terms: [['$375 more a week, for twelve more months', -1]],
                    effects: { monthlyBurn: 1500, contractLength: 5 },
                    after: 'Signed in the lobby. The messenger was the witness.'
                }
            ]
        }
    };

    /**
     * Check if a crisis should trigger
     */
    function checkForCrisis(gameState) {
        const history = gameState.crises || [];
        const last = history[history.length - 1];
        if (gameState.pendingCrisis) return null;
        const active = gameState.activeFilms || [];
        const waiting = (gameState.completedFilms || []).find(f =>
            f.phase === 'COMPLETED' && !f.distribution && !f.distributionStrategy && !f.hadControversy);
        const contracted = (gameState.contractPlayers || []).find(c => c.talentType === 'actor' && c.weeklyRate);

        // A crisis should grow out of a specific commitment. Don't put the
        // same picture on trial every week or offer infinite emergency cash.
        for (const crisis of Object.values(CRISIS_SCENARIOS)) {
            const { trigger, id } = crisis;
            if (roll() > trigger.probability) continue;
            if (trigger.years && !trigger.years.includes(gameState.gameYear)) continue;
            if (trigger.requiresHUAC && !gameState.huacActive) continue;
            if (trigger.requiresActiveFilm && !active.length) continue;
            if (trigger.requiresCompletedFilm && !waiting) continue;
            if (trigger.cashThreshold && gameState.cash > trigger.cashThreshold) continue;
            if (trigger.minReputation && gameState.reputation < trigger.minReputation) continue;
            if (id === 'rival_studio_bid' && !contracted) continue;
            if (id !== 'near_bankruptcy' && last && gameState.gameWeek - last.week < 12) continue;
            if (history.some(c => c.id === id && (trigger.requiresHUAC || id === 'union_strike' ||
                id === 'near_bankruptcy' || gameState.gameWeek - c.week < 52))) continue;

            const target = id === 'controversial_film' ? waiting : id === 'rival_studio_bid' ?
                active.find(f => f.leadActors?.some(a => a.talentId === contracted.talentId)) : active[0];
            const subject = id === 'rival_studio_bid' ? contracted.name :
                (id === 'star_scandal' ? target?.leadActors?.[0]?.name :
                    (id === 'controversial_film' ? waiting.title : ''));
            // A star only lives through a scandal once. Each of the
            // three stories implicates a different part of studio life.
            if (id === 'star_scandal') {
                const scandals = history.filter(c => c.id === id);
                if (scandals.length >= 3 || scandals.some(c=>c.subject===subject)) continue;
            }
            if (gameState.interactiveCuts) {
                gameState.pendingCrisis = { id, filmId: target?.id, playerId: contracted?.talentId, subject };
            }
            return triggerCrisis(crisis, gameState);
        }
        return null;
    }

    function resume(state) {
        const crisis = CRISIS_SCENARIOS[state.pendingCrisis?.id];
        if (crisis) present(crisis, state);
    }

    /** The story as it happened this time: which scandal it is, and whose name goes in the blanks. */
    function telling(crisis, state) {
        const before = (state.crises || []).filter(c => c.id === crisis.id && c.resolved).length;
        const { photo, title, text } = (before && crisis.again?.[before - 1]) || crisis;
        const name = state.pendingCrisis?.subject || 'your star';
        const fill = words => words.replace(/\{(star|title)\}/g, () => name).replace(/^./, first => first.toUpperCase());
        return { photo, title, text: fill(text), fill };
    }

    function triggerCrisis(crisis, gameState) {
        const { title } = telling(crisis, gameState);
        const subject = gameState.pendingCrisis?.subject;
        present(crisis, gameState);
        window.HollywoodMogul.addAlert({ type: 'warning', message: title + (subject ? ' · ' + subject : ''), priority: 'high' });
        (gameState.crises ||= []).push({
            id: crisis.id,
            year: gameState.gameYear,
            month: gameState.currentDate.getMonth() + 1,
            title,
            subject,
            artist: crisis.id === 'star_scandal' ? gameState.activeFilms[0]?.leadActors?.[0]?.talentId : undefined,
            week: gameState.gameWeek,
            resolved: false
        });
        return crisis;
    }

    /** What a choice does, in words. Integrity counts only in the assignment that is about it. */
    function terms({ effects, terms: own = [] }, state, fill) {
        const percent = n => Math.round((n || 0) * 100);
        const film = state.activeFilms.concat(state.completedFilms).find(f => f.id === state.pendingCrisis?.filmId);
        return [
            ...window.Slip.terms({ cost: effects.cash < 0 ? -effects.cash : 0 }),
            ...own.map(([words, side]) => [fill(words), side]),
            ...window.Slip.terms({ quality: effects.quality, reputation: effects.reputation }),
            ...(effects.boxOffice && film ? [[(effects.boxOffice > 0 ? '+' : '−') + Math.abs(percent(effects.boxOffice)) + '% draw' + (film.phase === 'COMPLETED' ? '' : ' on ' + film.title), effects.boxOffice]] : []),
            ...(effects.slate ? [[(effects.slate > 0 ? '+' : '−') + Math.abs(percent(effects.slate)) + '% draw on every picture you haven’t opened', effects.slate]] : []),
            ...(effects.integrity && state.scenario?.victoryConditions?.integrityScore ? [[(effects.integrity > 0 ? '+' : '−') + Math.abs(effects.integrity) + ' integrity', effects.integrity]] : [])
        ];
    }

    function present(crisis, state) {
        if (!state.interactiveCuts) return;
        const { photo, title, text, fill } = telling(crisis, state);
        const subject = state.pendingCrisis?.subject;
        window.Slip.show({
            photo, title, text, slug: state.studioName + '  ·  ' + window.Slip.dated(state.currentDate),
            kicker: 'For your eyes' + (subject ? '  ·  ' + subject : ''),
            choices: crisis.choices.map(choice => ({
                say: fill(choice.say), terms: terms(choice, state, fill), cost: Math.max(0, -(choice.effects.cash || 0))
            }))
        }, index => handleCrisisChoice(crisis.id, index));
    }

    /** Takes your answer once. Returns how it went. */
    function handleCrisisChoice(crisisId, choiceIndex) {
        const gameState = window.HollywoodMogul.getGameState();
        const crisis = CRISIS_SCENARIOS[crisisId];
        if (gameState.interactiveCuts && gameState.pendingCrisis?.id !== crisisId) return null;
        const choice = crisis.choices[choiceIndex];
        if (!choice || (choice.effects.cash < 0 && gameState.cash < -choice.effects.cash)) return null;

        const { fill } = telling(crisis, gameState), outcome = fill(choice.after);
        applyChoiceEffects(choice, gameState);
        delete gameState.pendingCrisis;

        const record = gameState.crises.find(c => c.id === crisisId && !c.resolved);
        if (record) Object.assign(record, { resolved: true, choice: choice.id, say: fill(choice.say), outcome });
        window.HollywoodMogul.addAlert({ type: 'info', message: outcome, priority: 'high' });
        window.EventBus?.emit('state:changed', gameState);
        if (window.SaveLoadSystem?.isIronmanMode?.()) window.SaveLoadSystem.ironmanSave(gameState);
        return { text: outcome };
    }

    /**
     * Apply crisis choice effects to game state
     */
    function applyChoiceEffects(choice, gameState) {
        const effects = choice.effects;

        // Cash effects
        const pending = gameState.pendingCrisis || {};
        const target = gameState.activeFilms.concat(gameState.completedFilms).find(f => f.id === pending.filmId);
        if (effects.cash) {
            if (effects.cash < 0 && target && window.ProductionSystem?.chargeExtra) {
                window.ProductionSystem.chargeExtra(target, -effects.cash, choice.memo, gameState);
            } else {
                gameState.cash += effects.cash;
                if (effects.cash < 0) gameState.totalExpenses -= effects.cash;
                window.FinancialSystem?.addTransaction?.(effects.cash, choice.memo);
                window.EventBus?.emit('financial:updated', { cash: gameState.cash, change: effects.cash });
            }
        }
        if (effects.integrity) {
            gameState.integrityScore = Math.max(0, Math.min(100, (gameState.integrityScore ?? 75) + effects.integrity));
        }
        if (effects.equityLoss) gameState.equityLoss = effects.equityLoss;

        // Reputation effects
        if (effects.reputation) {
            gameState.reputation = Math.max(0, Math.min(100, gameState.reputation + effects.reputation));
        }

        // Monthly burn effects
        if (pending.id === 'rival_studio_bid') {
            const player = gameState.contractPlayers.find(c => c.talentId === pending.playerId);
            if (player && choice.id === 'let_them_go') {
                gameState.contractPlayers.splice(gameState.contractPlayers.indexOf(player), 1);
            } else if (player) {
                player.weeklyRate += effects.monthlyBurn / 4;
                if (effects.contractLength) player.monthsRemaining += 12;
            }
        } else if (effects.monthlyBurn) {
            gameState.crisisOverhead = (gameState.crisisOverhead || 0) + effects.monthlyBurn;
        }
        window.HollywoodMogul.calculateMonthlyBurn?.();

        // What the theater chains hear about you reaches every picture still to open.
        if (effects.slate) {
            for (const film of gameState.activeFilms.concat(gameState.completedFilms.filter(f => !f.distribution && !f.distributionStrategy))) {
                film.boxOfficeMultiplier = (film.boxOfficeMultiplier || 1) * (1 + effects.slate);
            }
        }

        // Long-term effects
        if (choice.longTermEffect) {
            if (!gameState.longTermEffects) {
                gameState.longTermEffects = [];
            }
            gameState.longTermEffects.push(choice.longTermEffect);
        }

        if (effects.loan) {
            const { amount, interest, term } = effects.loan;
            gameState.finances.loans.push({
                id: 'emergency_' + gameState.gameWeek, type: 'EMERGENCY', lender: 'Emergency lender',
                originalAmount: amount, remainingBalance: amount, fixedFee: Math.round(amount * interest),
                termMonths: term, paymentsRemaining: term, interestRate: 0, totalInterestPaid: 0,
                monthlyPrincipal: Math.floor(amount / term), monthlyInterest: Math.floor(amount * interest / term),
                originationDate: new Date(gameState.currentDate)
            });
        }
        if (effects.productionDelay) {
            for (const film of gameState.activeFilms) {
                film.delayWeeks = (film.delayWeeks || 0) + effects.productionDelay;
                film.onSchedule = false;
            }
        }
        if (target) {
            if (pending.id === 'controversial_film') target.hadControversy = true;
            if (effects.boxOffice) target.boxOfficeMultiplier = (target.boxOfficeMultiplier || 1) * (1 + effects.boxOffice);
            if (effects.quality) target.finalQuality = Math.max(0, Math.min(100, (target.finalQuality ?? 50) + effects.quality));
        }
    }

    return { checkForCrisis, resume, handleCrisisChoice, telling, terms, CRISIS_SCENARIOS };
})();
