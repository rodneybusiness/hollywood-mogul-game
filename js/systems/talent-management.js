/**
 * A booking is quoted against one particular production. Salaried players
 * also appear in the book, but their wages are already paid by overhead.
 */
window.TalentManagement = (function () {
    'use strict';

    const company = {
        director: [
            ['Ellis May', 'comedy|musical', 'A laugh in the middle of bad news'],
            ['Inez Stone', 'crime|noir', 'Whole scenes played in doorways'],
            ['Sid Roper', 'adventure|western', 'A horizon with trouble on it'],
            ['Lydia Pike', 'drama|romance', 'A close-up held a beat too long'],
            ['Bill Penn', 'horror|thriller', 'A pair of footsteps just out of frame'],
            ['Alma Vale', 'war|drama', 'Small gestures on a very big set']
        ],
        actor: [
            ['Ruth Lake', 'drama|noir', 'Can lie to a whole room except the camera', 'female'],
            ['Teddy Gale', 'comedy|romance', 'A pratfall in a very expensive suit', 'male'],
            ['Max Nye', 'western|crime', 'A soft voice that clears a saloon', 'male'],
            ['Vera King', 'musical|comedy', 'Dances like she has a train to catch', 'female'],
            ['Kit North', 'adventure|war', 'A smile just before a bad decision', 'male'],
            ['Edna Fox', 'thriller|horror', 'Convinces you the family is perfectly normal', 'female']
        ]
    };

    function specialtyMatch(talent, genre) {
        const family = { gangster: 'crime', screwball: 'comedy', melodrama: 'drama', swashbuckler: 'adventure' };
        return (talent.genres || []).includes(family[genre] || genre);
    }

    function busyOn(id, state) {
        return (state.activeFilms || []).find(film => film.director?.talentId === id ||
            (film.leadActors || []).some(a => a.talentId === id));
    }

    function available(type, state) {
        const roster = window.TalentRoster;
        return type === 'actor' ? roster.getAvailableActors(state.gameYear, state)
            : type === 'director' ? roster.getAvailableDirectors(state.gameYear, state) : [];
    }

    function companyTalent(type, state) {
        return (company[type] || []).map(([name, genres, style, gender], index) => {
            const id = 'lot_' + type + '_' + index;
            // An earned reputation follows a player across films and save games.
            const credits = (state.completedFilms || []).filter(f =>
                (type === 'actor' ? f.leadActors?.[0]?.talentId : f.director?.talentId) === id
            );
            const gain = Math.min(12, credits.filter(f => f.finalQuality >= 75).length * 2);
            return {
                id, name, gender, genres: genres.split('|'), style, gain, isHouse: true, weeklyRate: 0,
                credits: credits.length, starPower: type === 'actor' ? 50 + gain : undefined,
                talent: type === 'director' ? 70 + gain : undefined, chemistry: 70 + gain
            };
        });
    }

    function informerPremium(state) {
        return state.longTermEffects?.includes('cooperative_witness') ? 1.25 : 1;
    }

    function salaryFor(person, state) {
        return Math.floor(person.weeklyRate * informerPremium(state));
    }

    function getAvailableTalentForHiring(type, film, state) {
        const list = companyTalent(type, state).concat(available(type, state));
        const contracts = state.contractPlayers || [];
        const legend = contracts.find(c => c.isLegendary);
        if (legend && type === 'director') {
            list.unshift({
                id: legend.id, name: legend.name, talent: legend.quality || 90,
                genres: [legend.specialty || 'drama'], weeklyRate: 0, isLegendary: true,
                style: 'Asks for 30% more to shoot. Adds 20 quality points.'
            });
        }
        const weeks = film.bookingWeeks || Math.ceil((film.shootingDays || 28) / 6) + 4;
        const climate = (state.eventMods?.talentCost || 1) * (state.costMultiplier || 1);
        return list.filter(t => !busyOn(t.id, state) &&
            (type !== 'director' || !window.DirectorsLetters?.unavailable(state, t.id))).map(t => {
            const contract = contracts.find(c => (c.talentId || c.id) === t.id);
            const genreMatch = specialtyMatch(t, film.genre);
            const rate = contract ? 0 : Math.round(salaryFor(t, state) * 1.65 * climate);
            const totalCost = rate * (weeks + (type === 'director' ? 2 : 0));
            const power = t.starPower ?? t.talent;
            const art = type === 'actor' ? (t.chemistry ?? 70) : t.talent;
            const scandal = type === 'actor' && state.crises?.find(c=>c.artist===t.id && c.resolved);
            const loyalty = scandal?.choice === 'support_star' ? 4 : scandal?.choice === 'distance_studio' ? -6 : 0;
            const ability = Math.min(100, art + loyalty + (contract ? 2 : 0) + (genreMatch ? 6 : 0));
            return {
                id: t.id, talentId: t.id, gender: t.gender, type, name: t.name, genres: t.genres, genreMatch,
                isHouse: !!t.isHouse, isLegendary: !!t.isLegendary, isContractPlayer: !!contract,
                totalCost, upfrontCost: totalCost, actualRate: rate, weeklyRate: rate,
                loyalty, power, starPower: power, ability, chemistry: ability, skill: ability,
                style: t.style || t.typeCast || (t.specialties || []).slice(0, 2).join(', '),
                credits: t.credits || 0, gain: t.gain || 0
            };
        }).sort((a, b) =>
            Number(b.isContractPlayer) - Number(a.isContractPlayer) ||
            Number(b.isHouse) - Number(a.isHouse) ||
            Number(b.genreMatch) - Number(a.genreMatch) ||
            b.power - a.power || a.name.localeCompare(b.name)
        );
    }

    function charge(state, amount, memo) {
        state.cash -= amount;
        state.totalExpenses = (state.totalExpenses || 0) + amount;
        if (window.HollywoodMogul?.getGameState() === state) {
            window.FinancialSystem?.addTransaction(-amount, memo);
            window.HollywoodMogul.calculateMonthlyBurn?.();
        }
    }

    function signContract(id, type, years, state) {
        const t = available(type, state).find(p => p.id === id);
        if (!t || ![1, 3].includes(years)) return { success: false, message: 'This deal is unavailable.' };
        if (window.DirectorsLetters?.unavailable(state, id)) return {success:false, message:'The director is sitting out the year.'};
        if (state.contractPlayers.some(c => c.talentId === id) || busyOn(id, state)) {
            return { success: false, message: t.name + ' is already booked.' };
        }
        if (state.gameYear + years - (state.currentDate.getMonth() === 0 ? 1 : 0) > t.availableTo) {
            return { success: false, message: t.name + ' is leaving the business before the term ends.' };
        }
        if (informerPremium(state) > 1 &&
            window.GameRNG?.forKey(state.runSeed, 'refusal:' + id + state.gameYear) < 0.2) {
            return { success: false, message: t.name + ' refuses to work for an informer this year.' };
        }
        const weeklyRate = salaryFor(t, state);
        const signingBonus = weeklyRate * 13;
        if (state.cash < signingBonus) return { success: false, message: 'Insufficient cash for the signing bonus.' };
        const signedDate = { month: state.currentDate.getMonth() + 1, year: state.gameYear };
        const contract = {
            talentId: id, talentType: type, name: t.name, weeklyRate, signingBonus, totalPaid: signingBonus,
            yearsRemaining: years, monthsRemaining: years * 12, totalYears: years, signedDate,
            expiresDate: { month: signedDate.month, year: signedDate.year + years },
            happiness: 75, loyalty: 60, filmsCompleted: 0
        };
        state.contractPlayers.push(contract);
        charge(state, signingBonus, 'Signing bonus · ' + t.name);
        return { success: true, contract, message: t.name + ' joins your company.' };
    }

    function buyout(contract) {
        return Math.ceil(contract.weeklyRate * 2 * (contract.monthsRemaining ?? contract.yearsRemaining * 12));
    }

    function releaseFromContract(id, state) {
        const index = state.contractPlayers.findIndex(c => c.talentId === id && !c.isLegendary);
        if (index < 0 || busyOn(id, state)) return { success: false, message: 'Finish the current picture first.' };
        const person = state.contractPlayers[index];
        const amount = buyout(person);
        if (state.cash < amount) return { success: false, message: 'Insufficient cash for a buyout.' };
        state.contractPlayers.splice(index, 1);
        state.reputation = Math.max(0, state.reputation - 5);
        charge(state, amount, 'Contract buyout · ' + person.name);
        return { success: true, buyoutCost: amount, message: person.name + ' is now a free agent.' };
    }

    // Called after the monthly payroll has been charged in game-state.js.
    // There is one salary debit, even across a calendar year boundary.
    function processMonthlyContracts(state) {
        const contracts = state.contractPlayers || [];
        let expired = 0;
        for (let i = contracts.length - 1; i >= 0; --i) {
            const c = contracts[i];
            if (!c.monthsRemaining && !c.yearsRemaining && !c.contractWeeksRemaining) continue;
            c.monthsRemaining = (c.monthsRemaining ?? (c.yearsRemaining ? c.yearsRemaining * 12 :
                Math.ceil(c.contractWeeksRemaining * 12 / 52))) - 1;
            c.yearsRemaining = Math.ceil(c.monthsRemaining / 12);
            c.totalPaid = (c.totalPaid || 0) + (c.weeklyRate || 0) * 4;
            if (c.monthsRemaining === 0) {
                contracts.splice(i, 1);
                expired++;
                window.HollywoodMogul?.addAlert({ type: 'talent', message: c.name + ' is out of contract.', priority: 'medium' });
            }
        }
        if (expired) window.HollywoodMogul?.calculateMonthlyBurn?.();
        return expired;
    }

    function recordCredits(film, state) {
        for (const person of [film.director, ...(film.leadActors || [])]) {
            if (!person?.isContractPlayer) continue;
            const c = state.contractPlayers.find(x => (x.talentId || x.id) === person.talentId);
            if (c) c.filmsCompleted = (c.filmsCompleted || 0) + 1;
            if (person.isLegendary) state.stats.directorFilms = (state.stats.directorFilms || 0) + 1;
        }
    }

    function getTalentStats(state) {
        const contracts = state.contractPlayers;
        const weeklyContractCosts = contracts.reduce((sum, c) => sum + (c.weeklyRate || 0), 0);
        return {
            totalActors: Object.keys(window.TalentRoster.ACTORS).length,
            totalDirectors: Object.keys(window.TalentRoster.DIRECTORS).length,
            availableActors: available('actor', state).length, availableDirectors: available('director', state).length,
            contractActors: contracts.filter(c => c.talentType === 'actor').length,
            contractDirectors: contracts.filter(c => c.talentType === 'director' || c.isLegendary).length,
            totalContracts: contracts.length, weeklyContractCosts, annualContractCosts: weeklyContractCosts * 48
        };
    }

    // Older callers are routed through the same atomic greenlight transaction.
    function greenlightScriptWithTalent(scriptId, directorId, actorIds, state) {
        if (state !== window.HollywoodMogul.getGameState() || (actorIds || []).length > 1) {
            return { success: false, message: 'Choose one principal actor for this production.' };
        }
        return window.ProductionSystem.greenlightScript(scriptId, { directorId, actorId: actorIds?.[0] });
    }

    return {
        signContract, releaseFromContract, getAvailableTalentForHiring,
        processMonthlyContracts, getTalentStats, greenlightScriptWithTalent, recordCredits,
        buyout, salaryFor, busyOn, available, companyTalent,
        calculateCompatibility: (talent, film) => specialtyMatch(talent, film.genre) ? 80 : 50
    };
})();
