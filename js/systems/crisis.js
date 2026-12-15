/**
 * HOLLYWOOD MOGUL - CRISIS MANAGEMENT SYSTEM
 * Major decisions, scandals, HUAC testimony, industry crises
 * Player choices with long-term consequences
 */

window.CrisisSystem = (function() {
    'use strict';

    const roll = () => window.HollywoodMogul?.random?.('crisis') ?? Math.random();

    /**
     * Crisis database - major events requiring player decisions
     */
    const CRISIS_SCENARIOS = {
        // Scandal Crises
        star_scandal: {
            id: 'star_scandal',
            title: 'Star Scandal Erupts',
            description: 'A columnist has a photograph of your lead leaving the wrong house at six in the morning. The last edition goes to press at noon.',
            trigger: {
                probability: 0.08,
                requiresActiveFilm: true,
                minReputation: 0
            },
            choices: [
                {
                    id: 'support_star',
                    text: 'Stand By Your Star',
                    description: 'Take the heat. −8 reputation, −15% draw on this film. +4 chemistry on future bookings.',
                    effects: {
                        reputation: -8,
                        starLoyalty: 20,
                        boxOffice: -0.15,
                        message: 'Your star is grateful, but some audiences are staying away.'
                    }
                },
                {
                    id: 'distance_studio',
                    text: 'Distance the Studio',
                    description: 'Repudiate the star. +3 reputation, −5% draw on this film. −6 chemistry on future bookings.',
                    effects: {
                        reputation: 3,
                        starLoyalty: -30,
                        boxOffice: -0.05,
                        message: 'Reputation protected, but you\'ve made an enemy.'
                    }
                },
                {
                    id: 'hire_pr',
                    text: 'Hire PR Firm ($25,000)',
                    description: 'Bring in professionals. −3% draw on this film.',
                    effects: {
                        cash: -25000,
                        reputation: 0,
                        boxOffice: -0.03,
                        message: 'Crisis expertly managed. Damage minimized.'
                    },
                    requiresCash: 25000
                }
            ]
        },

        // HUAC Crises
        huac_investigation: {
            id: 'huac_investigation',
            title: 'HUAC Calls You to Testify',
            description: 'The House Un-American Activities Committee wants you to testify about Communist influence in your studio.',
            trigger: {
                probability: 0.15,
                requiresHUAC: true,
                years: [1947, 1948, 1949]
            },
            choices: [
                {
                    id: 'cooperate_name_names',
                    text: 'Cooperate - Name Names',
                    description: 'Provide names of suspected Communists. Protect your studio.',
                    effects: {
                        integrity: -35,
                        reputation: -25,
                        huacRisk: -50,
                        blacklistKarma: 30,
                        industryRelations: -20,
                        message: 'You are now a "friendly witness." Many in Hollywood despise you.'
                    },
                    longTermEffect: 'cooperative_witness'
                },
                {
                    id: 'plead_fifth',
                    text: 'Plead the Fifth Amendment',
                    description: 'Refuse to answer on constitutional grounds.',
                    effects: {
                        integrity: 5,
                        reputation: -10,
                        huacRisk: 20,
                        blacklistRisk: 40,
                        message: 'You\'ve invoked your rights, but HUAC is suspicious.'
                    },
                    longTermEffect: 'suspicious_witness'
                },
                {
                    id: 'defiant_stand',
                    text: 'Take a Defiant Stand',
                    description: 'Publicly denounce the hearings as un-American.',
                    effects: {
                        integrity: 20,
                        reputation: 15,
                        huacRisk: 80,
                        blacklistRisk: 90,
                        industryRelations: 10,
                        message: 'You\'re a hero to some, but HUAC will come after you hard.'
                    },
                    longTermEffect: 'blacklisted'
                }
            ]
        },

        huac_employee_accused: {
            id: 'huac_employee_accused',
            title: 'Your Employee Accused of Communism',
            description: 'A talented writer/director on your payroll has been named as a Communist sympathizer.',
            trigger: {
                probability: 0.20,
                requiresHUAC: true,
                years: [1947, 1948, 1949]
            },
            choices: [
                {
                    id: 'fire_immediately',
                    text: 'Fire Them Immediately',
                    description: 'Cut ties to protect the studio from investigation.',
                    effects: {
                        integrity: -30,
                        reputation: -5,
                        huacRisk: -20,
                        talentPool: -10,
                        message: 'You\'ve fired an innocent person to save yourself.'
                    }
                },
                {
                    id: 'defend_employee',
                    text: 'Defend Your Employee',
                    description: 'Stand up for them. Refuse to participate in witch hunts.',
                    effects: {
                        integrity: 15,
                        reputation: 12,
                        huacRisk: 35,
                        talentLoyalty: 25,
                        message: 'Talent respects your integrity, but HUAC is watching.'
                    },
                    longTermEffect: 'huac_target'
                },
                {
                    id: 'quiet_dismissal',
                    text: 'Quiet Dismissal',
                    description: 'Let them go quietly. Don\'t make waves.',
                    effects: {
                        integrity: -10,
                        reputation: -2,
                        huacRisk: -10,
                        message: 'Cowardly, but pragmatic.'
                    }
                }
            ]
        },

        // Financial Crises
        near_bankruptcy: {
            id: 'near_bankruptcy',
            title: 'Studio on Brink of Bankruptcy',
            description: 'Your cash reserves are critically low. Creditors are circling.',
            trigger: {
                probability: 1.0,
                cashThreshold: 10000
            },
            choices: [
                {
                    id: 'emergency_loan',
                    text: 'Take Emergency Loan (40% interest)',
                    description: 'Get $50,000 now. Pay back $70,000 over the next twelve months.',
                    effects: {
                        cash: 50000,
                        loan: { amount: 50000, interest: 0.40, term: 12 },
                        message: 'You\'re drowning in debt, but still in business.'
                    }
                },
                {
                    id: 'sell_assets',
                    text: 'Sell Studio Assets',
                    description: 'Receive $75,000 now. Rental costs rise $5,000 a month. Lose 10 reputation.',
                    effects: {
                        cash: 75000,
                        monthlyBurn: 5000, // Higher operating costs
                        reputation: -10,
                        message: 'Quick cash, but you\'ve gutted the studio.'
                    }
                },
                {
                    id: 'find_investor',
                    text: 'Find Silent Partner',
                    description: 'Receive $100,000 now. Your partner gets 30% of your final legacy score.',
                    effects: {
                        cash: 100000,
                        equityLoss: 30,
                        message: 'Saved, but you no longer fully own your studio.'
                    },
                    longTermEffect: 'partnership'
                },
                {
                    id: 'hold_on',
                    text: 'Decline all offers',
                    description: 'Keep control. If you go into the red, the bank gives you eight weeks to recover.',
                    effects: { message: 'You sent the financiers home. These offers will not return.' }
                }
            ]
        },

        // Industry Crises
        union_strike: {
            id: 'union_strike',
            title: 'Studio Workers Go on Strike',
            description: 'Crew members are striking for better wages and working conditions.',
            trigger: {
                probability: 0.10,
                requiresActiveFilm: true,
                years: [1945, 1946, 1947] // Post-war labor unrest
            },
            choices: [
                {
                    id: 'meet_demands',
                    text: 'Meet Their Demands',
                    description: 'Raise monthly pay by $8,000. Gain 8 reputation.',
                    effects: {
                        monthlyBurn: 8000,
                        reputation: 8,
                        laborRelations: 30,
                        message: 'Workers return immediately. Morale is high.'
                    }
                },
                {
                    id: 'hire_scabs',
                    text: 'Hire Replacement Workers',
                    description: 'Delay active shoots four weeks. Lose 15 reputation.',
                    effects: {
                        reputation: -15,
                        laborRelations: -50,
                        productionDelay: 4,
                        message: 'Strike broken, but you\'ve made permanent enemies.'
                    }
                },
                {
                    id: 'negotiate',
                    text: 'Negotiate Compromise',
                    description: 'Raise pay by $4,000 a month. Delay shoots two weeks. Gain 2 reputation.',
                    effects: {
                        monthlyBurn: 4000,
                        reputation: 2,
                        productionDelay: 2,
                        message: 'Reasonable compromise reached.'
                    }
                }
            ]
        },

        // Moral Crises
        controversial_film: {
            id: 'controversial_film',
            title: 'Your Film Sparks Controversy',
            description: 'A completed film is drawing condemnation from religious groups and politicians.',
            trigger: {
                probability: 0.12,
                requiresCompletedFilm: true
            },
            choices: [
                {
                    id: 'defend_film',
                    text: 'Defend Artistic Freedom',
                    description: 'Refuse to cave to pressure. Release as planned.',
                    effects: {
                        reputation: 10,
                        boxOffice: -0.20,
                        controversy: 50,
                        message: 'Free speech victory, but boycotts will hurt revenue.'
                    }
                },
                {
                    id: 'cut_scenes',
                    text: 'Cut Controversial Scenes',
                    description: 'Edit the film to appease critics.',
                    effects: {
                        reputation: -8,
                        quality: -15,
                        boxOffice: 0.05,
                        message: 'Film neutered, but it will get wider distribution.'
                    }
                },
                {
                    id: 'cancel_release',
                    text: 'Buy Ads in the Sunday Papers',
                    description: 'Spend $25,000 defending the picture in print.',
                    effects: {
                        reputation: 2,
                        cash: -25000,
                        message: 'The Sunday editorial page now belongs to your studio.'
                    }
                }
            ]
        },

        // Competition Crises
        rival_studio_bid: {
            id: 'rival_studio_bid',
            title: 'Rival Studio Tries to Poach Your Star',
            description: 'A rival has sent your contract player an offer by messenger. The messenger is still in the lobby.',
            trigger: {
                probability: 0.08,
                minReputation: 40
            },
            choices: [
                {
                    id: 'match_offer',
                    text: 'Match Their Offer',
                    description: 'Raise pay by $750 a week for the rest of the contract.',
                    effects: {
                        monthlyBurn: 3000,
                        starLoyalty: 15,
                        message: 'Star stays, but your payroll just exploded.'
                    }
                },
                {
                    id: 'let_them_go',
                    text: 'Let Them Go',
                    description: 'Release them from contract. Find someone cheaper.',
                    effects: {
                        reputation: -5,
                        boxOffice: -0.10,
                        message: 'You\'ve lost a valuable asset to a rival.'
                    }
                },
                {
                    id: 'long_term_deal',
                    text: 'Offer Long-Term Deal',
                    description: 'Raise pay by $375 a week. Extend the contract for twelve months.',
                    effects: {
                        monthlyBurn: 1500,
                        starLoyalty: 20,
                        contractLength: 5,
                        message: 'The contract is extended by a year.'
                    }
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

            const target = id === 'controversial_film' ? waiting : active[0];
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
        if (crisis) showCrisisModal(crisis, state);
    }

    /**
     * Trigger a crisis
     */
    function triggerCrisis(crisis, gameState) {
        // Show crisis modal
        showCrisisModal(crisis, gameState);

        // Add alert
        window.HollywoodMogul.addAlert({
            type: 'warning',
            icon: '⚠️',
            message: `CRISIS: ${crisis.title}`,
            priority: 'high'
        });

        // Record in game state
        if (!gameState.crises) {
            gameState.crises = [];
        }
        gameState.crises.push({
            id: crisis.id,
            year: gameState.gameYear,
            month: gameState.currentDate.getMonth() + 1,
            title: crisis.title,
            subject: gameState.pendingCrisis?.subject,
            artist: crisis.id === 'star_scandal' ? gameState.activeFilms[0]?.leadActors?.[0]?.talentId : undefined,
            week: gameState.gameWeek,
            resolved: false
        });

        return crisis;
    }

    /**
     * Show crisis modal with choices
     */
    function showCrisisModal(crisis, state) {
        if (!state.interactiveCuts) return;
        const slip = document.createElement('section');
        slip.className = 'career-slip';
        const subject = state.pendingCrisis?.subject;
        slip.innerHTML = `<small>Private memorandum</small>
            <h2>${crisis.title}</h2><p>${crisis.description}</p>`;
        if (crisis.id === 'star_scandal') {
            const index = (state.crises || []).filter(c=>c.id===crisis.id && c.resolved).length;
            const copy = [
                crisis.description,
                'Your lead was caught borrowing a studio car to drive picketers to the front gate. The picture in the paper is excellent. It even got your name on the door.',
                'A fan magazine has found the person who answers your star’s love letters. She is eighty, lives in Pomona and is marrying one of the fans on Saturday.'
            ];
            slip.querySelector('p').textContent = copy[index] || copy[0];
        }
        if (subject) slip.querySelector('small').textContent += '  /  ' + subject;
        const buttons = crisis.choices.map((choice, i) => {
            const button = document.createElement('button');
            const impact = choice.effects.integrity;
            button.innerHTML = `<b>${choice.text}</b><span>${choice.description}${
                impact ? ' Integrity ' + (impact > 0 ? '+' : '') + impact + '.' : ''}</span>`;
            button.addEventListener('click', () => handleCrisisChoice(crisis.id, i));
            slip.append(button);
            return button;
        });
        window.HollywoodMogul.showModal(slip, {
            required: true,
            onShow() {
                crisis.choices.forEach((choice, i) => {
                    buttons[i].disabled = !!choice.requiresCash && state.cash < choice.requiresCash;
                });
            }
        });
    }

    /**
     * Handle player's crisis choice
     */
    function handleCrisisChoice(crisisId, choiceIndex) {
        const gameState = window.HollywoodMogul.getGameState();
        const crisis = CRISIS_SCENARIOS[crisisId];
        if (gameState.interactiveCuts && gameState.pendingCrisis?.id !== crisisId) return;
        const choice = crisis.choices[choiceIndex];

        if (!choice) {
            console.error('Invalid choice index');
            return;
        }

        // Check cash requirement
        if (choice.requiresCash && gameState.cash < choice.requiresCash) {
            window.HollywoodMogul.addAlert({
                type: 'warning',
                icon: '💰',
                message: 'Insufficient funds for this option',
                priority: 'medium'
            });
            return;
        }

        // Apply choice effects
        applyChoiceEffects(choice, gameState);
        delete gameState.pendingCrisis;

        // Mark crisis as resolved
        const crisisRecord = gameState.crises.find(c => c.id === crisisId && !c.resolved);
        if (crisisRecord) {
            crisisRecord.resolved = true;
            crisisRecord.choice = choice.id;
        }

        // Show result message
        window.HollywoodMogul.addAlert({
            type: 'info',
            icon: '✓',
            message: choice.effects.message,
            priority: 'high'
        });

        // Close modal
        window.HollywoodMogul.closeModal();

        // Update UI
        window.EventBus?.emit('state:changed', gameState);
        if (window.SaveLoadSystem?.isIronmanMode?.()) window.SaveLoadSystem.ironmanSave(gameState);
        if (window.Integration && window.Integration.syncAllToUI) {
            window.Integration.syncAllToUI();
        }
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
                window.ProductionSystem.chargeExtra(target, -effects.cash, choice.text, gameState);
            } else {
                gameState.cash += effects.cash;
                if (effects.cash < 0) gameState.totalExpenses -= effects.cash;
                window.FinancialSystem?.addTransaction?.(effects.cash, choice.text);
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

        // HUAC risk effects
        if (effects.huacRisk) {
            gameState.huacRisk = (gameState.huacRisk || 0) + effects.huacRisk;
        }

        // Blacklist risk effects
        if (effects.blacklistRisk) {
            gameState.blacklistRisk = (gameState.blacklistRisk || 0) + effects.blacklistRisk;
        }

        // Naming-names karma and industry standing (audit HIST-009 — these
        // keys were authored but silently dropped)
        if (effects.blacklistKarma) {
            gameState.blacklistKarma = (gameState.blacklistKarma || 0) + effects.blacklistKarma;
        }
        if (effects.industryRelations) {
            gameState.industryRelations = Math.max(0, Math.min(100,
                (gameState.industryRelations || 50) + effects.industryRelations));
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

    /**
     * Get crisis history
     */
    function getCrisisHistory(gameState) {
        return gameState.crises || [];
    }

    /**
     * Check if player has specific long-term effect
     */
    function hasLongTermEffect(gameState, effect) {
        return (gameState.longTermEffects || []).includes(effect);
    }

    // Public API
    return {
        checkForCrisis,
        resume,
        handleCrisisChoice,
        getCrisisHistory,
        hasLongTermEffect,
        CRISIS_SCENARIOS
    };
})();
