/**
 * HOLLYWOOD MOGUL - CORE GAME STATE MANAGEMENT
 * Pure state management + public API facade.
 * Game loop logic is coordinated here but will delegate to GameController
 * when available. Emits EventBus events for decoupled UI updates.
 *
 * Phase 2 refactor: removed duplicate constants, added EventBus integration,
 * unified alert/event systems.
 */

window.HollywoodMogul = (function() {
    'use strict';

    // ================================================================
    // GAME STATE
    // ================================================================

    var gameState = {
        currentDate: new Date(1933, 0, 1),
        gameWeek: 1,
        gameYear: 1933,

        cash: 600000,
        monthlyBurn: 20000,
        totalRevenue: 0,
        totalExpenses: 0,

        studioName: 'Mogul Pictures',
        reputation: 50,

        activeFilms: [],
        completedFilms: [],
        contractPlayers: [],
        availableScripts: [],
        currentEvents: [],

        soundStages: 1,
        backlots: { western: false, nyc: false, jungle: false },

        gameStarted: false,
        gameEnded: false,
        endingType: null,

        stats: {
            filmsProduced: 0,
            oscarsWon: 0,
            boxOfficeTotal: 0,
            scandalsHandled: 0,
            yearsSurvived: 0
        },

        events: [],
        scenario: null,

        technologies: [],
        franchises: []
    };

    // ================================================================
    // CONSTANTS (facade over GameConstants for backward compatibility)
    // ================================================================

    function getC() {
        return window.GameConstants || {};
    }

    var GAME_CONSTANTS = {
        get STARTING_CASH() { var F = getC().FINANCIAL; return F ? F.STARTING_CASH : 600000; },
        get BASE_MONTHLY_BURN() { var F = getC().FINANCIAL; return F ? F.BASE_MONTHLY_BURN : 20000; },
        get SOUND_STAGE_COST() { var F = getC().FINANCIAL; return F ? F.SOUND_STAGE_COST : 10000; },
        get OVERHEAD_COST() { var F = getC().FINANCIAL; return F ? F.OVERHEAD_COST : 3000; },
        get CONTRACT_PLAYERS_COST() { var F = getC().FINANCIAL; return F ? F.CONTRACT_PLAYERS_COST : 7000; },
        get WEEKS_PER_MONTH() { var T = getC().TIME; return T ? T.WEEKS_PER_MONTH : 4; },
        get MONTHS_PER_YEAR() { var T = getC().TIME; return T ? T.MONTHS_PER_YEAR : 12; },
        get GAME_END_YEAR() { var T = getC().TIME; return T ? T.GAME_END_YEAR : 2010; },
        get RUNWAY_DANGER_WEEKS() { var F = getC().FINANCIAL; return F ? F.RUNWAY_DANGER_WEEKS : 8; },
        get RUNWAY_WARNING_WEEKS() { var F = getC().FINANCIAL; return F ? F.RUNWAY_WARNING_WEEKS : 16; },
        MIN_REPUTATION: 0,
        MAX_REPUTATION: 100
    };

    // DOM event listener tracking for cleanup
    var domListeners = {};
    var interactiveSession = false;
    var advancing = false;
    var stopReason = null;
    var modalOptions = null;
    var modalQueue = [];
    var returnFocus = null;

    // Keep game rolls independent of decorative animation, audio and UI work.
    // Each stream resumes at the exact draw saved on disk. Headless callers
    // can continue to inject a seeded Math.random in place of browser input.
    function random(stream) {
        if (!gameState.interactiveCuts || !window.GameRNG) return Math.random();
        var draws = gameState.randomDraws || (gameState.randomDraws = {});
        var next = draws[stream] || 0;
        draws[stream] = next + 1;
        return window.GameRNG.forKey(gameState.runSeed, stream + ':' + next);
    }

    function interrupt(reason) {
        if (advancing && !stopReason) stopReason = reason;
    }

    if (window.EventBus) {
        window.EventBus.on('film:readyForDistribution', function() { interrupt('release'); });
        window.EventBus.on('film:boxOffice', function(report) {
            if (report.week === 1) interrupt('opening');
            if (report.complete) interrupt('settlement');
        });
    }

    // ================================================================
    // INITIALIZATION
    // ================================================================

    function init() {
        showLoadingScreen();

        var duration = GAME_CONSTANTS && window.GameConstants && window.GameConstants.TIME
            ? window.GameConstants.TIME.LOADING_SCREEN_DURATION_MS : 400;
        setTimeout(function() {
            initializeEventListeners();
            initializeUI();
            hideLoadingScreen();
            // Boot to the title menu, not straight into a game (SHIP-002)
            if (window.MainMenu && window.MainMenu.show) {
                window.MainMenu.show();
            } else {
                startNewGame();
            }
            emitEvent('game:initialized');
        }, duration);
    }

    function initializeEventListeners() {
        if (interactiveSession) return;
        interactiveSession = true;
        addDOMListener('btn-advance-week', 'click', function() { advanceTime('week'); });
        addDOMListener('btn-advance-month', 'click', function() { advanceTime('month'); });

        var navButtons = document.querySelectorAll('.nav-button');
        navButtons.forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                var target = e.target.closest('.nav-button');
                if (target) switchSection(target.dataset.section);
            });
        });

        addDOMListener('modal-overlay', 'click', function(e) {
            if (e.target.id === 'modal-overlay') dismissModal();
        });

        addDOMListener('btn-new-script', 'click', function() { showScriptLibrary(); });
        addDOMListener('btn-save-game', 'click', saveGame);
        addDOMListener('btn-load-game', 'click', showLoadDialog);
        addDOMListener('btn-replay', 'click', function() {
            hideGameOverScreen();
            window.MainMenu.replay(gameState);
        });
        addDOMListener('btn-restart', 'click', function() {
            hideGameOverScreen();
            if (window.MainMenu) window.MainMenu.show();
            else startNewGame();
        });

        document.addEventListener('keydown', function(e) {
            if (e.defaultPrevented || document.querySelector('dialog[open]')) return;
            if (e.key === 'Tab') containDialogFocus(e);
            if (e.key === 'Escape' && !document.querySelector('#save-load-modal:not(.hidden)')) dismissModal();
        });
    }

    function containDialogFocus(event) {
        var panel = document.querySelector('#delete-confirm-modal:not(.hidden)') ||
            document.querySelector('#save-load-modal:not(.hidden)') ||
            document.querySelector('#modal-overlay:not(.hidden)');
        if (!panel) return;
        var focusable = Array.from(panel.querySelectorAll(
            'button,a[href],input,select,textarea,[tabindex]'
        )).filter(function(node) {
            return node.tabIndex >= 0 && !node.disabled && node.getClientRects().length;
        });
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (!panel.contains(event.target) || event.target === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
        }
    }

    function addDOMListener(elementId, event, handler) {
        var element = document.getElementById(elementId);
        if (element) {
            element.addEventListener(event, handler);
            if (!domListeners[elementId]) domListeners[elementId] = [];
            domListeners[elementId].push({ event: event, handler: handler });
        }
    }

    function initializeUI() {
        updateFinancialDisplay();
        updateDateDisplay();
        updateActiveProductions();
        updateTheaterFilms();
        updateAlerts();
        updateStudioStatus();
    }

    // ================================================================
    // GAME START
    // ================================================================

    function startNewGame() {
        if (window.ScenarioSystem && window.ScenarioSystem.showScenarioSelection) {
            window.ScenarioSystem.showScenarioSelection();
            return;
        }
        startNewGameWithScenario('classic_start');
    }

    function startNewGameWithScenario(scenarioId, seed) {
        scenarioId = scenarioId || 'classic_start';
        resetModalState();
        hideGameOverScreen();
        if (interactiveSession && window.SaveLoadSystem?.isIronmanMode()) window.SaveLoadSystem.disableIronmanMode();

        // NOTE: do NOT EventBus.clear() here. All current subscriptions are
        // made once at init time (Integration, DashboardUI); clearing wiped
        // loan processing, newspaper, scenario victory checks, and ironman
        // saves for the entire game (audit: CODE-002).

        gameState = {
            currentDate: new Date(1933, 0, 1),
            gameWeek: 1,
            gameYear: 1933,
            cash: GAME_CONSTANTS.STARTING_CASH,
            monthlyBurn: GAME_CONSTANTS.BASE_MONTHLY_BURN,
            totalRevenue: 0,
            totalExpenses: 0,
            studioName: 'Mogul Pictures',
            reputation: 50,
            activeFilms: [],
            completedFilms: [],
            contractPlayers: [],
            availableScripts: [],
            currentEvents: [],
            soundStages: 1,
            backlots: { western: false, nyc: false, jungle: false },
            gameStarted: true,
            gameEnded: false,
            endingType: null,
            stats: {
                filmsProduced: 0,
                oscarsWon: 0,
                boxOfficeTotal: 0,
                scandalsHandled: 0,
                yearsSurvived: 0
            },
            events: [],
            scenario: null,
            technologies: [],
            franchises: [],
            // Per-run variety seed (ROADMAP P6.5): drawn from the session
            // RNG stream, so the sim harness stays deterministic per seed
            // while every browser campaign differs.
            runSeed: Number.isInteger(seed) && seed >= 0 && seed < 1e9 ?
                seed : Math.floor(Math.random() * 1e9),
            interactiveCuts: interactiveSession
        };

        if (window.TechnologySystem && window.TechnologySystem.initializeTechnologies) {
            window.TechnologySystem.initializeTechnologies(gameState);
        }
        if (window.FranchiseSystem && window.FranchiseSystem.initializeFranchises) {
            window.FranchiseSystem.initializeFranchises(gameState);
        }

        if (window.ScenarioSystem && window.ScenarioSystem.applyScenario) {
            window.ScenarioSystem.applyScenario(scenarioId, gameState);
        } else if (window.ScriptLibrary && window.ScriptLibrary.generateInitialScripts) {
            gameState.availableScripts = window.ScriptLibrary.generateInitialScripts();
        }

        if (window.StudioLotSystem && window.StudioLotSystem.initializeStudioLot) {
            window.StudioLotSystem.initializeStudioLot(gameState);
        }

        calculateMonthlyBurn();

        // These systems hold per-game state and must be (re)initialized
        // against the NEW state object — Integration.init runs before any
        // game exists, so anything it initialized is stale now (CODE-011).
        if (window.FinancialSystem && window.FinancialSystem.initializeFinancialSystem) {
            window.FinancialSystem.initializeFinancialSystem(gameState);
        }
        if (window.RivalStudios && window.RivalStudios.init) {
            window.RivalStudios.init(gameState);
        }

        if (!gameState.scenario) {
            addAlert({
                type: 'tutorial',
                icon: '\uD83C\uDFAC',
                message: 'Welcome to Mogul Pictures! Review available scripts to begin your Hollywood empire.',
                priority: 'high'
            });
        }

        initializeUI();
        switchSection('dashboard');
        emitEvent('game:started', { scenario: scenarioId });
        emitEvent('state:changed', gameState);
    }

    // ================================================================
    // TIME ADVANCEMENT
    // ================================================================

    function restoreSession() {
        resetModalState();
        hideGameOverScreen();
        window.MainMenu?.hide?.();
        window.SaveLoadUI?.closeSaveModal?.();
        // Older saves predate the screening room, debt ledger and rivals.
        if (interactiveSession) gameState.interactiveCuts = true;
        if (!gameState.finances) window.FinancialSystem?.initializeFinancialSystem?.(gameState);
        window.RivalStudios?.init?.(gameState);
        var logo = document.querySelector('.studio-logo h1');
        if (logo) logo.textContent = gameState.studioName.toUpperCase();
        initializeUI();
        switchSection('dashboard');
        emitEvent('game:loaded', gameState);
        window.DashboardUI?.updateDashboard?.();
        emitEvent('state:changed', gameState);
        if (gameState.gameEnded) showGameOverScreen(gameState.endingType);
        else if (gameState.interactiveCuts) {
            window.ProductionSystem?.restorePendingEvents?.(gameState);
            if (gameState.pendingCrisis) window.CrisisSystem?.resume?.(gameState);
            if (gameState.pendingIncident) window.EventSystem?.resume?.(gameState);
        }
    }

    function pendingCut() {
        return gameState.interactiveCuts && window.Screening?.pending?.(gameState)?.[0];
    }

    function blocked() {
        return gameState.interactiveCuts && (modalQueue.length ||
            document.querySelector('.modal-overlay:not(.hidden), dialog[open], #main-menu'));
    }

    function advanceTime(period) {
        if (gameState.gameEnded || !gameState.gameStarted || advancing || blocked()) return;
        if (!['week', 'month', 'decision'].includes(period)) return;
        var cut = pendingCut();
        if (cut) return window.Screening.open(cut.id);
        var startWeek = gameState.gameWeek;
        var startMonth = gameState.currentDate.getMonth();
        // A long skip on an idle lot should take the player to the next
        // script delivery, never charge three months without a fresh choice.
        var idle = !gameState.activeFilms.length && !gameState.completedFilms.some(function(film) {
            return film.inTheaters;
        });
        var toMonth = period === 'month' || (period === 'decision' && idle);
        var limit = period === 'week' ? 1 : (toMonth ? 5 : 13);
        advancing = true;
        stopReason = null;
        try {
            for (var i = 0; i < limit; i++) {
                advanceWeek();
                checkGameEndConditions();
                if (gameState.gameEnded) break;
                if (gameState.receivership) interrupt('receivership');
                if (pendingCut()) interrupt('screening');
                if (blocked()) interrupt('decision');
                if (stopReason && (gameState.interactiveCuts || period === 'decision' ||
                    stopReason === 'receivership')) break;
                if (toMonth && gameState.currentDate.getMonth() !== startMonth) break;
            }
        } finally {
            advancing = false;
        }

        updateDateDisplay();
        updateFinancialDisplay();
        updateStudioStatus();
        var summary = {
            period: period,
            date: gameState.currentDate,
            week: gameState.gameWeek,
            year: gameState.gameYear,
            elapsed: gameState.gameWeek - startWeek,
            reason: stopReason
        };
        emitEvent('time:advanced', summary);
        emitEvent('state:changed', gameState);

        cut = pendingCut();
        if (cut && !gameState.gameEnded && !blocked()) window.Screening.open(cut.id);
        return summary;
    }

    // ONE tick pipeline. Historically advanceWeek and advanceMonth ran
    // disjoint simulations — weekly play never received new scripts,
    // historical events, or Oscars, and monthly play never advanced
    // production or box office — and weekly play double-billed monthly
    // overhead via the `gameWeek % 4` clause (audit: ECON-002/003,
    // CODE-001). Now the week is the only tick; months are week loops,
    // and month-boundary work fires exactly once per calendar month.
    function advanceWeek() {
        var oldYear = gameState.gameYear;
        var oldMonth = gameState.currentDate.getMonth();

        gameState.gameWeek += 1;
        // Replace the date instead of mutating dates held by earlier transactions.
        gameState.currentDate = new Date(gameState.currentDate);
        gameState.currentDate.setDate(gameState.currentDate.getDate() + 7);
        gameState.gameYear = gameState.currentDate.getFullYear();
        var founding = gameState.scenario?.startDate || new Date(1933, 0, 1);
        gameState.stats.yearsSurvived = Math.max(0, (gameState.currentDate - founding) / 31557600000);
        if (gameState.gameYear >= GAME_CONSTANTS.GAME_END_YEAR) {
            // Close the awards year without charging January overhead or
            // starting a new era outside the playable calendar.
            window.AwardsSystem?.closeFinalSeason?.(gameState);
            if (window.ScenarioSystem?.checkVictoryConditions?.(gameState)) gameState.scenarioVictoryAchieved = true;
            return;
        }
        processInheritedDebt();

        var monthChanged = gameState.gameYear !== oldYear ||
            gameState.currentDate.getMonth() !== oldMonth;
        if (monthChanged) {
            processMonthlyExpenses();
            processMonthlyEvents();
        }

        // Era transition detection (folded from the never-invoked
        // GameController — audit CODE-006; integration.js shows the
        // era-transition modal on this event).
        if (gameState.gameYear !== oldYear) {
            checkEraTransition(oldYear, gameState.gameYear);
        }

        processWeeklyEvents();
    }

    function checkEraTransition(oldYear, newYear) {
        var C = getC();
        if (!C.getEraKeyForYear) return;

        var oldEra = C.getEraKeyForYear(oldYear);
        var newEra = C.getEraKeyForYear(newYear);
        if (oldEra !== newEra) {
            var eraInfo = null;
            if (window.TimeSystem && window.TimeSystem.getCurrentPeriod) {
                eraInfo = window.TimeSystem.getCurrentPeriod(newYear);
            }
            emitEvent('era:changed', {
                oldEra: oldEra,
                newEra: newEra,
                year: newYear,
                eraInfo: eraInfo
            });
        }
    }

    function processInheritedDebt() {
        var schedule = gameState.debtPaymentSchedule;
        if (!schedule || !(gameState.debt > 0) || !(schedule.frequency > 0)) return;
        var elapsed = gameState.gameWeek - 1;
        // Pre-edition saves never collected these instalments. Resume on
        // the next due date instead of billing years of missed payments.
        if (schedule.nextPayment < elapsed) {
            schedule.nextPayment = Math.ceil(elapsed / schedule.frequency) * schedule.frequency;
        }
        if (elapsed !== schedule.nextPayment) return;
        var amount = Math.min(gameState.debt, schedule.amount);
        schedule.nextPayment += schedule.frequency;
        gameState.cash -= amount;
        gameState.debt -= amount;
        window.FinancialSystem?.addTransaction?.(-amount, 'Estate instalment');
        addAlert({
            type: 'financial', priority: 'high',
            message: 'Estate instalment paid. $' + amount.toLocaleString() +
                ' to the bank, $' + gameState.debt.toLocaleString() + ' outstanding.'
        });
        emitEvent('financial:updated', { cash: gameState.cash, change: -amount });
        interrupt('instalment');
    }

    // ================================================================
    // EXPENSE PROCESSING
    // ================================================================

    function processMonthlyExpenses() {
        var monthlyBurn = calculateMonthlyBurn();
        gameState.cash -= monthlyBurn;
        gameState.totalExpenses += monthlyBurn;
        window.FinancialSystem?.addTransaction?.(-monthlyBurn, 'Studio overhead and salaries');
        window.TalentManagement?.processMonthlyContracts?.(gameState);
        calculateMonthlyBurn();

        addAlert({
            type: 'financial',
            icon: '\uD83D\uDCB0',
            message: 'Monthly expenses: -$' + monthlyBurn.toLocaleString(),
            priority: 'medium'
        });

        emitEvent('financial:expenses', { amount: monthlyBurn, cash: gameState.cash });
    }

    function calculateMonthlyBurn() {
        var burn = GAME_CONSTANTS.SOUND_STAGE_COST * gameState.soundStages;
        burn += GAME_CONSTANTS.OVERHEAD_COST;
        burn += GAME_CONSTANTS.CONTRACT_PLAYERS_COST;

        if (gameState.contractPlayers) {
            var salaryBurn = 0;
            for (var i = 0; i < gameState.contractPlayers.length; i++) {
                var p = gameState.contractPlayers[i];
                // Contracts store weeklyRate; the old read of a nonexistent
                // monthlySalary made every signing free after the bonus
                // (audit DESIGN-014).
                salaryBurn += p.monthlySalary || ((p.weeklyRate || 0) * 4);
            }
            // Historical talent-cost climate (P4.1: strikes, war shortage)
            if (gameState.eventMods && gameState.eventMods.talentCost) {
                salaryBurn *= gameState.eventMods.talentCost;
            }
            burn += Math.floor(salaryBurn);
        }

        if (gameState.studioLot && gameState.studioLot.totalMaintenanceCost) {
            burn += gameState.studioLot.totalMaintenanceCost;
        }

        // Technology maintenance costs
        if (window.TechnologySystem && window.TechnologySystem.getTotalMaintenanceCost) {
            burn += window.TechnologySystem.getTotalMaintenanceCost(gameState);
        }

        // Apply era financial scaling (costs rise with inflation over decades)
        var C = getC();
        if (C.getEraScalingForYear) {
            var scaling = C.getEraScalingForYear(gameState.gameYear);
            burn = Math.floor(burn * scaling.monthlyBurnMult);
        }

        burn = Math.round((burn + (gameState.crisisOverhead || 0)) * (gameState.costMultiplier || 1));
        gameState.monthlyBurn = burn;
        return burn;
    }

    // ================================================================
    // EVENT DISPATCHING
    // ================================================================

    function processWeeklyEvents() {
        if (window.ProductionSystem && window.ProductionSystem.processWeeklyProduction) {
            window.ProductionSystem.processWeeklyProduction(gameState);
        }
        if (window.BoxOfficeSystem && window.BoxOfficeSystem.processWeeklyBoxOffice) {
            window.BoxOfficeSystem.processWeeklyBoxOffice(gameState);
        }
        // Systems registered via TimeSystem.addWeeklyCallback (rivals, etc.)
        if (window.TimeSystem && window.TimeSystem.runWeeklyCallbacks) {
            window.TimeSystem.runWeeklyCallbacks(gameState);
        }
        // Crisis + achievement checks each week (folded from the dead
        // GameController/never-called CrisisSystem — CODE-006, DESIGN-016;
        // Phase 3's bankruptcy arc depends on near_bankruptcy firing).
        if (window.CrisisSystem && window.CrisisSystem.checkForCrisis) {
            window.CrisisSystem.checkForCrisis(gameState);
        }
        if (window.AchievementSystem && window.AchievementSystem.checkAchievements) {
            window.AchievementSystem.checkAchievements(gameState);
        }
        if (random('events') < 0.1 && (!gameState.interactiveCuts || !blocked())) {
            if (window.EventSystem && window.EventSystem.generateRandomEvent) {
                window.EventSystem.generateRandomEvent(gameState);
            }
        }

        emitEvent('week:processed', { week: gameState.gameWeek });
    }

    function processMonthlyEvents() {
        if (window.ScriptLibrary && window.ScriptLibrary.generateMonthlyScripts) {
            var newScripts = window.ScriptLibrary.generateMonthlyScripts(gameState);
            if (newScripts && newScripts.length > 0) {
                gameState.availableScripts.push.apply(gameState.availableScripts, newScripts);
            }
        }

        if (window.HistoricalEvents && window.HistoricalEvents.checkForEvents) {
            window.HistoricalEvents.checkForEvents(gameState);
        }

        if (window.AwardsSystem && window.AwardsSystem.shouldTriggerOscars) {
            if (window.AwardsSystem.shouldTriggerOscars(gameState)) {
                window.AwardsSystem.triggerOscarCeremony(gameState);
            }
        }

        // TV competition events (era-gated internally; folded from
        // GameController — CODE-006/DESIGN-011)
        if (window.TVCompetitionSystem && window.TVCompetitionSystem.checkForTvEvents) {
            var tvEvent = window.TVCompetitionSystem.checkForTvEvents(gameState);
            if (tvEvent) {
                addAlert({
                    type: 'warning',
                    icon: '📺',
                    message: tvEvent.message,
                    priority: 'medium'
                });
            }
        }

        emitEvent('month:processed', { date: gameState.currentDate, year: gameState.gameYear });
    }

    // ================================================================
    // GAME END CONDITIONS
    // ================================================================

    // Insolvency is an arc, not a cliff (audit ECON-008/DESIGN-016): going
    // cash-negative opens a receivership window — sell a picture, take a
    // loan, ride out a release — before the banks foreclose.
    var RECEIVERSHIP_WEEKS = 8;

    function checkGameEndConditions() {
        if (gameState.cash < 0) {
            if (!gameState.receivership) {
                gameState.receivership = { weeksRemaining: RECEIVERSHIP_WEEKS };
                addAlert({
                    type: 'financial',
                    icon: '🏦',
                    message: 'RECEIVERSHIP: creditors give you ' + RECEIVERSHIP_WEEKS +
                        ' weeks to return to solvency or the studio is foreclosed.',
                    priority: 'high'
                });
                emitEvent('financial:receivership', { weeksRemaining: RECEIVERSHIP_WEEKS });
            } else {
                gameState.receivership.weeksRemaining -= 1;
                if (gameState.receivership.weeksRemaining <= 0) {
                    endGame('bankruptcy');
                    return;
                }
                addAlert({
                    type: 'warning',
                    icon: '🏦',
                    message: 'Receivership: ' + gameState.receivership.weeksRemaining +
                        ' week(s) to reach positive cash.',
                    priority: 'high'
                });
            }
        } else if (gameState.receivership) {
            gameState.receivership = null;
            addAlert({
                type: 'success',
                icon: '🏦',
                message: 'Solvency restored — the creditors withdraw. That was close.',
                priority: 'high'
            });
        }

        if (gameState.gameYear >= GAME_CONSTANTS.GAME_END_YEAR) {
            endGame('survived');
            return;
        }
        updateFinancialWarnings();
    }

    /**
     * Legacy score for the 1949 epilogue (D1 scope): what did sixteen years
     * of pictures add up to?
     */
    function computeLegacyScore() {
        var s = gameState.stats;
        var score = 0;
        var debt = (gameState.finances?.loans || []).reduce(function(sum, loan) {
            return sum + loan.remainingBalance + Math.max(0, (loan.fixedFee || 0) - (loan.totalInterestPaid || 0));
        }, gameState.debt || 0);
        score += Math.max(0, gameState.cash - debt) / 10000;          // solvency
        score += s.boxOfficeTotal / 50000;                     // audience reach
        score += s.filmsProduced * 20;                         // body of work
        score += s.oscarsWon * 250;                            // acclaim
        score += gameState.reputation * 5;                     // standing
        score = Math.floor(score * (1 - (gameState.equityLoss || 0) / 100));

        var tier;
        if (score >= 4000) tier = 'A Hollywood Legend';
        else if (score >= 2000) tier = 'A Major Studio';
        else if (score >= 900) tier = 'A Respected Independent';
        else if (score >= 300) tier = 'A Working Studio';
        else tier = 'A Footnote in the Trades';

        return { score: score, tier: tier };
    }

    function endGame(endingType) {
        gameState.gameEnded = true;
        gameState.endingType = endingType;
        if (endingType === 'survived') {
            gameState.legacy = computeLegacyScore();
        }
        if (gameState.interactiveCuts && modalOptions) {
            modalQueue.push(function() { showGameOverScreen(endingType); });
        } else {
            showGameOverScreen(endingType);
        }
        emitEvent('game:ended', {
            type: endingType,
            stats: gameState.stats,
            cash: gameState.cash,
            legacy: gameState.legacy || null
        });
    }

    function updateFinancialWarnings() {
        var runway = calculateRunwayWeeks();
        if (gameState.receivership) return;
        if (runway <= GAME_CONSTANTS.RUNWAY_DANGER_WEEKS && runway >= 0) {
            addAlert({
                type: 'danger',
                icon: '\u26A0\uFE0F',
                message: 'CRITICAL: Only ' + runway + ' weeks of cash remaining!',
                priority: 'critical'
            });
        } else if (runway <= GAME_CONSTANTS.RUNWAY_WARNING_WEEKS) {
            addAlert({
                type: 'warning',
                icon: '\uD83D\uDCB8',
                message: 'Cash running low: ' + runway + ' weeks remaining',
                priority: 'high'
            });
        }
    }

    function calculateRunwayWeeks() {
        if (gameState.monthlyBurn <= 0) return 999;
        var weeklyBurn = gameState.monthlyBurn / GAME_CONSTANTS.WEEKS_PER_MONTH;
        return Math.floor(gameState.cash / weeklyBurn);
    }

    // ================================================================
    // UNIFIED NOTIFICATION SYSTEM
    // Combines the old addAlert() and addEvent() into one system.
    // addAlert = urgent UI notifications (displayed in alerts panel)
    // addEvent = historical log entries (displayed in events log)
    // Both now go through the same pipeline and emit bus events.
    // ================================================================

    // Numbered here, away from the dice. A headline must not change what the studio is offered.
    let serial = Date.now();
    function addAlert(alert) {
        alert.id = ++serial;
        alert.timestamp = new Date(gameState.currentDate);

        gameState.currentEvents.push(alert);

        if (gameState.currentEvents.length > 10) {
            gameState.currentEvents = gameState.currentEvents.slice(-10);
        }

        updateAlerts();
        emitEvent('alert:added', alert);
    }

    function addEvent(event) {
        if (!gameState.events) gameState.events = [];
        event.date = new Date(gameState.currentDate);
        event.id = ++serial;
        gameState.events.push(event);

        if (gameState.events.length > 20) {
            gameState.events = gameState.events.slice(-20);
        }

        emitEvent('event:added', event);
    }

    // ================================================================
    // EVENTBUS HELPER
    // ================================================================

    function emitEvent(name, data) {
        if (window.EventBus && window.EventBus.emit) {
            window.EventBus.emit(name, data);
        }
    }

    // ================================================================
    // PUBLIC API
    // ================================================================

    return {
        init: init,
        getGameState: function() { return gameState; },

        advanceTime: advanceTime,
        calculateMonthlyBurn: calculateMonthlyBurn,
        random: random,
        restoreSession: restoreSession,
        getCurrentDate: function() { return gameState.currentDate; },
        formatDate: function(date) { return formatDate(date || gameState.currentDate); },

        getCash: function() { return gameState.cash; },
        addCash: function(amount) {
            gameState.cash += amount;
            gameState.totalRevenue += Math.max(0, amount);
            updateFinancialDisplay();
            emitEvent('financial:updated', { cash: gameState.cash, change: amount });
        },
        spendCash: function(amount) {
            gameState.cash -= amount;
            gameState.totalExpenses += amount;
            updateFinancialDisplay();
            emitEvent('financial:updated', { cash: gameState.cash, change: -amount });
        },
        calculateRunwayWeeks: calculateRunwayWeeks,

        addAlert: addAlert,
        addEvent: addEvent,
        endGame: endGame,
        startNewGame: startNewGame,
        startNewGameWithScenario: startNewGameWithScenario,

        showModal: showModal,
        dismissModal: dismissModal,
        closeModal: closeModal,
        switchSection: switchSection,

        CONSTANTS: GAME_CONSTANTS
    };

    // ================================================================
    // UI RENDERING
    // These functions handle DOM updates for game-state-owned elements.
    // Integration.js and DashboardUI handle their own elements separately.
    // EventBus events allow external modules to react without polling.
    // ================================================================

    function updateDateDisplay() {
        var dateElement = document.getElementById('current-date');
        if (dateElement) {
            dateElement.textContent = formatDate(gameState.currentDate);
        }
    }

    // index.html uses current-cash/monthly-burn/cash-runway; the jsdom test
    // fixtures use the legacy cash-display/burn-display/runway-display ids.
    // The HUD was frozen for the whole game because only the legacy ids were
    // targeted (audit: UX-004).
    function byId(ids) {
        for (var i = 0; i < ids.length; i++) {
            var el = document.getElementById(ids[i]);
            if (el) return el;
        }
        return null;
    }

    function updateFinancialDisplay() {
        var cashElement = byId(['current-cash', 'cash-display']);
        if (cashElement) {
            cashElement.textContent = '$' + gameState.cash.toLocaleString();
            cashElement.className = gameState.cash < 0 ? 'card-value negative' : 'card-value';
        }

        var burnElement = byId(['monthly-burn', 'burn-display']);
        if (burnElement) {
            burnElement.textContent = '-$' + gameState.monthlyBurn.toLocaleString();
        }

        var runwayElement = byId(['cash-runway', 'runway-display']);
        var runwayStatusElement = document.getElementById('runway-status');

        if (runwayElement) {
            var runway = calculateRunwayWeeks();

            if (runway > 100) {
                runwayElement.textContent = '\u221E';
            } else {
                runwayElement.textContent = runway + ' weeks';
            }

            if (runwayStatusElement) {
                if (runway > 100 || runway > GAME_CONSTANTS.RUNWAY_WARNING_WEEKS) {
                    runwayStatusElement.textContent = 'SAFE';
                    runwayStatusElement.className = 'runway-status safe';
                } else if (runway <= GAME_CONSTANTS.RUNWAY_DANGER_WEEKS) {
                    runwayStatusElement.textContent = 'DANGER';
                    runwayStatusElement.className = 'runway-status danger';
                } else {
                    runwayStatusElement.textContent = 'WARNING';
                    runwayStatusElement.className = 'runway-status moderate';
                }
            }
        }
    }

    function updateActiveProductions() {
        var productionsElement = document.getElementById('active-productions');
        if (!productionsElement) return;

        productionsElement.innerHTML = '';

        if (gameState.activeFilms.length === 0) {
            var noProductions = document.createElement('div');
            noProductions.className = 'no-productions';

            var p = document.createElement('p');
            p.textContent = 'No films currently in production';
            noProductions.appendChild(p);

            var btn = document.createElement('button');
            btn.id = 'btn-new-script';
            btn.className = 'action-btn primary';
            btn.textContent = 'REVIEW SCRIPTS';
            btn.addEventListener('click', function() { showScriptLibrary(); });
            noProductions.appendChild(btn);

            productionsElement.appendChild(noProductions);
        } else {
            gameState.activeFilms.forEach(function(film) {
                var item = document.createElement('div');
                item.className = 'production-item';

                var title = document.createElement('h3');
                title.textContent = film.title;
                item.appendChild(title);

                var status = document.createElement('p');
                status.textContent = 'Status: ' + film.status;
                item.appendChild(status);

                var budget = document.createElement('p');
                budget.textContent = 'Budget: $' + (film.budget || 0).toLocaleString();
                item.appendChild(budget);

                productionsElement.appendChild(item);
            });
        }
    }

    function updateTheaterFilms() {
        var theaterElement = document.getElementById('theater-films');
        if (!theaterElement) return;

        theaterElement.innerHTML = '';

        var theaterFilms = gameState.completedFilms.filter(function(film) { return film.inTheaters; });

        if (theaterFilms.length === 0) {
            var noFilms = document.createElement('div');
            noFilms.className = 'no-films';

            var p = document.createElement('p');
            p.textContent = 'No films currently in theaters';
            noFilms.appendChild(p);

            theaterElement.appendChild(noFilms);
        } else {
            theaterFilms.forEach(function(film) {
                var item = document.createElement('div');
                item.className = 'theater-item';

                var title = document.createElement('h3');
                title.textContent = film.title;
                item.appendChild(title);

                var week = document.createElement('p');
                week.textContent = 'Week ' + (film.theaterWeek || 1) + ' in theaters';
                item.appendChild(week);

                var revenue = document.createElement('p');
                revenue.textContent = 'This week: $' + (film.weeklyRevenue || 0).toLocaleString();
                item.appendChild(revenue);

                theaterElement.appendChild(item);
            });
        }
    }

    function updateAlerts() {
        var alertsElement = document.getElementById('game-alerts');
        if (!alertsElement) return;

        alertsElement.innerHTML = '';

        if (gameState.currentEvents.length === 0) {
            var item = document.createElement('div');
            item.className = 'alert-item';

            var icon = document.createElement('div');
            icon.className = 'alert-icon';
            icon.textContent = '\u2705';
            item.appendChild(icon);

            var text = document.createElement('div');
            text.className = 'alert-text';
            text.textContent = 'No urgent matters require attention.';
            item.appendChild(text);

            alertsElement.appendChild(item);
        } else {
            var sortedAlerts = gameState.currentEvents
                .sort(function(a, b) { return getPriorityValue(b.priority) - getPriorityValue(a.priority); })
                .slice(0, 5);

            sortedAlerts.forEach(function(alert) {
                var item = document.createElement('div');
                item.className = 'alert-item ' + (alert.type || '');

                var icon = document.createElement('div');
                icon.className = 'alert-icon';
                icon.textContent = alert.icon || '!';
                item.appendChild(icon);

                var text = document.createElement('div');
                text.className = 'alert-text';
                text.textContent = alert.message || '';
                item.appendChild(text);

                alertsElement.appendChild(item);
            });
        }
    }

    function updateStudioStatus() {
        var repEl = document.getElementById('reputation-display');
        var filmsEl = document.getElementById('films-produced-display');
        var boxOfficeEl = document.getElementById('total-box-office-display');

        if (repEl) repEl.textContent = gameState.reputation ?? 50;
        if (filmsEl) filmsEl.textContent = (gameState.completedFilms || []).length;
        if (boxOfficeEl) {
            var total = gameState.stats ? (gameState.stats.boxOfficeTotal || 0) : 0;
            boxOfficeEl.textContent = '$' + total.toLocaleString();
        }
    }

    function getPriorityValue(priority) {
        var priorities = { critical: 4, high: 3, medium: 2, low: 1 };
        return priorities[priority] || 1;
    }

    // ================================================================
    // UI HELPERS
    // ================================================================

    function formatDate(date) {
        var months = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        return months[date.getMonth()] + ' ' + date.getFullYear();
    }

    function showLoadingScreen() {
        var loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) loadingScreen.style.display = 'flex';
    }

    function hideLoadingScreen() {
        var loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            setTimeout(function() { loadingScreen.style.display = 'none'; }, 500);
        }
    }

    /**
     * Epilogue reels (ROADMAP P6.2): one per ending flavor, colored by how
     * the studio behaved - the HUAC stance, the money, the filmography.
     */
    function buildEpilogue(endingType) {
        var lte = gameState.longTermEffects || [];
        var informer = lte.indexOf('cooperative_witness') !== -1;
        var defiant = lte.indexOf('blacklisted') !== -1;
        var films = gameState.stats.filmsProduced;
        var oscars = gameState.stats.oscarsWon;

        if (endingType === 'bankruptcy') {
            if (gameState.gameYear <= 1935) {
                return 'The trades gave the studio two paragraphs. The Depression gave it none. ' +
                    'The stages were sold to a poverty-row outfit before the paint dried on the gate.';
            }
            if (informer) {
                return 'The creditors took the lot; the town took its revenge. At the auction, ' +
                    'nobody from the old crowd bid, and nobody from the new crowd came.';
            }
            return 'The banks foreclosed in the end, as banks do. But for ' +
                gameState.stats.yearsSurvived.toFixed(0) + ' years the marquee stayed lit, and ' +
                films + ' pictures carry the studio\'s name into the archives.';
        }

        // survived - flavor by legacy tier + conduct
        var tier = gameState.legacy ? gameState.legacy.tier : 'A Working Studio';
        var lines = {
            'A Hollywood Legend': 'Film historians will write that the golden age had five majors and one upstart that outlasted the century. ' +
                (oscars > 0 ? 'The ' + oscars + ' Academy Awards sit in the lobby; the library is priceless.' : 'The library alone is priceless.'),
            'A Major Studio': 'The studio enters the television age with its gates intact, its stars under contract, and its library coveted by every network in New York.',
            'A Respected Independent': 'Never the biggest lot in town - but the pictures were good, the books balanced, and the name above the gate still means something.',
            'A Working Studio': 'The studio survived what broke half the town: the Code, the war, the strikes, the Decree. Survival, in this business, is a genre of victory.',
            'A Footnote in the Trades': 'The studio limps into 1950 - alive, technically. The trades list it under "miscellaneous." There is nowhere to go but up.'
        };
        var base = lines[tier] || lines['A Working Studio'];
        if (informer) base += ' The blacklist years left a stain the publicity department never quite washed out.';
        if (defiant) base += ' And when the committee came, the studio said no - the town remembers that too.';
        return base;
    }

    function showGameOverScreen(endingType) {
        var gameOverScreen = document.getElementById('game-over-screen');
        var titleElement = document.getElementById('game-over-title');
        var messageElement = document.getElementById('game-over-message');
        var statsElement = document.getElementById('final-stats');

        if (!gameOverScreen) return;

        var title, message;
        switch (endingType) {
            case 'bankruptcy':
                title = 'BANKRUPTCY';
                message = 'Your studio has run out of money. The bank has foreclosed on your assets.';
                break;
            case 'survived':
                title = (gameState.legacy && gameState.legacy.tier) ?
                    gameState.legacy.tier.toUpperCase() : 'VICTORY';
                message = 'January 1950. The lots are selling off their theaters. Television sets are going into living rooms. ' +
                    'The lights are still on at ' + gameState.studioName + '.';
                break;
            default:
                title = 'THE END';
                message = 'Your Hollywood journey has come to an end.';
        }

        if (titleElement) titleElement.textContent = title;
        if (messageElement) messageElement.textContent = message;

        if (statsElement) {
            statsElement.innerHTML = '';

            // Epilogue reel (ROADMAP P6.2): what history says about the studio
            var epilogue = buildEpilogue(endingType);
            if (epilogue) {
                var reel = document.createElement('p');
                reel.className = 'epilogue-reel';
                reel.style.cssText = 'font-style:italic;color:#b8ab8c;margin:10px 0 18px;line-height:1.6;';
                reel.textContent = epilogue;
                statsElement.appendChild(reel);
            }

            var header = document.createElement('h3');
            header.textContent = 'The Studio Record';
            statsElement.appendChild(header);

            var films = gameState.completedFilms || [];
            var topFilm = films.reduce(function (best, f) {
                var rev = window.BoxOfficeSystem?.getSettlement?.(f)?.gross ?? f.totalGross ?? 0;
                return (!best || rev > best.rev) ? { title: f.title, rev: rev } : best;
            }, null);

            var statsList = [
                { label: 'Studio', value: gameState.studioName },
                { label: 'Years Survived', value: gameState.stats.yearsSurvived.toFixed(1) },
                { label: 'Films Produced', value: gameState.stats.filmsProduced },
                { label: 'Total Box Office', value: '$' + gameState.stats.boxOfficeTotal.toLocaleString() },
                { label: 'Academy Awards', value: gameState.stats.oscarsWon },
                { label: 'Final Cash', value: '$' + gameState.cash.toLocaleString() }
            ];
            if (topFilm && topFilm.rev > 0) {
                statsList.splice(4, 0, { label: 'Biggest Picture', value: '"' + topFilm.title + '" ($' + topFilm.rev.toLocaleString() + ')' });
            }
            if (gameState.runSeed != null) statsList.push({label:'Replay number', value:String(gameState.runSeed)});
            if (gameState.scenario) statsList.push({ label: gameState.scenario.name, value: gameState.scenarioVictoryAchieved ? 'Assignment complete' : 'Assignment unfinished' });
            if (gameState.equityLoss) statsList.push({ label: 'Silent partner', value: gameState.equityLoss + '% of legacy' });
            if (gameState.legacy) {
                statsList.push({ label: 'Legacy Score', value: gameState.legacy.score.toLocaleString() + ' — ' + gameState.legacy.tier });
            }

            statsList.forEach(function(stat) {
                var p = document.createElement('p');
                p.textContent = stat.label + ': ' + stat.value;
                statsElement.appendChild(p);
            });
        }

        var reelButton = gameOverScreen.querySelector('[data-career-reel]');
        if (reelButton) reelButton.hidden = !window.Newsreel?.can();
        gameOverScreen.classList.remove('hidden');
    }

    function hideGameOverScreen() {
        var gameOverScreen = document.getElementById('game-over-screen');
        if (gameOverScreen) gameOverScreen.classList.add('hidden');
    }

    // A single week can finish a film, trigger a crisis and cross an era
    // boundary. Queue these in simulation order. User-driven drilldowns
    // outside the clock (e.g. loan details) still replace their parent.
    function showModal(content, options) {
        options = options || {};
        var overlay = document.getElementById('modal-overlay');
        var panel = document.getElementById('modal-content');
        if (!overlay || !panel) return;
        if (gameState.interactiveCuts && !options.replace && !overlay.classList.contains('hidden') &&
            (advancing || modalOptions?.required || options.required)) {
            modalQueue.push(function() { showModal(content, options); });
            return;
        }
        if (overlay.classList.contains('hidden')) returnFocus = document.activeElement;
        modalOptions = options;
        if (content && content.nodeType) panel.replaceChildren(content);
        else panel.innerHTML = content;
        overlay.classList.remove('hidden');
        panel.scrollTop = 0;
        overlay.scrollTop = 0;
        if (options.onShow) options.onShow(panel);
        if (gameState.interactiveCuts && !panel.contains(document.activeElement)) {
            var heading = panel.querySelector('h1,h2,h3');
            overlay.setAttribute('aria-label', heading?.textContent.trim() || 'Studio decision');
            var first = panel.querySelector('[autofocus], button:not([disabled]), [tabindex="0"]');
            if (first) first.focus({ preventScroll: true });
        }
        interrupt('decision');
    }

    function dismissModal() {
        if (modalOptions?.required) return;
        var overlay = document.getElementById('modal-overlay');
        if (!overlay || overlay.classList.contains('hidden')) return;
        closeModal();
        if (!gameState.gameStarted || gameState.gameEnded) window.MainMenu?.show?.();
    }

    function resetModalState() {
        modalQueue.length = 0;
        modalOptions = null;
        returnFocus = null;
        document.getElementById('modal-overlay')?.classList.add('hidden');
        document.getElementById('modal-content')?.replaceChildren();
        if (window.EventSystem) window.EventSystem._currentEvent = null;
    }

    function closeModal() {
        var overlay = document.getElementById('modal-overlay');
        if (!overlay || overlay.classList.contains('hidden')) return;
        overlay.classList.add('hidden');
        modalOptions = null;
        if (returnFocus && returnFocus.isConnected) returnFocus.focus?.({ preventScroll: true });
        returnFocus = null;
        if (gameState.interactiveCuts) {
            // Let the originating choice finish updating state before
            // moving focus or rendering the next one.
            var owner = gameState;
            queueMicrotask(function() {
                if (owner !== gameState) return;
                if (modalQueue.length && overlay.classList.contains('hidden')) modalQueue.shift()();
                emitEvent('state:changed', gameState);
            });
        }
    }

    function switchSection(section) {
        document.querySelectorAll('.nav-btn, .nav-button').forEach(function(btn) {
            btn.classList.remove('active');
        });

        var activeBtn = document.querySelector('[data-section="' + section + '"]');
        if (activeBtn) activeBtn.classList.add('active');

        document.querySelectorAll('.game-section').forEach(function(sec) {
            sec.classList.remove('active');
            sec.style.display = 'none';
        });

        var targetSection = document.getElementById(section + '-section');
        if (targetSection) {
            targetSection.classList.add('active');
            targetSection.style.display = 'block';
        }

        if (window.DashboardUI?.showSection) window.DashboardUI.showSection(section);
        else if (section === 'scripts') populateScriptsSection();

        emitEvent('section:changed', { section: section });
    }

    function populateScriptsSection() {
        var scriptsGrid = document.getElementById('available-scripts');
        if (!scriptsGrid) return;

        scriptsGrid.innerHTML = '';

        if (!gameState.availableScripts || gameState.availableScripts.length === 0) {
            var noContent = document.createElement('div');
            noContent.className = 'no-content';
            noContent.textContent = 'No scripts currently available. New scripts arrive monthly.';
            scriptsGrid.appendChild(noContent);
            return;
        }

        gameState.availableScripts.forEach(function(script, index) {
            var card = document.createElement('div');
            card.className = 'script-card';

            var riskClass = (script.censorRisk || 50) > 80 ? 'high-risk' :
                            (script.censorRisk || 50) > 50 ? 'medium-risk' : 'low-risk';

            card.innerHTML =
                '<div class="script-header">' +
                    '<h3 class="script-title">' + escapeHtml(script.title) + '</h3>' +
                    '<span class="script-genre">' + escapeHtml(script.genre || 'Drama') + '</span>' +
                '</div>' +
                '<p class="script-description">' + escapeHtml(script.description || '') + '</p>' +
                '<div class="script-stats">' +
                    '<div class="stat"><span class="stat-label">Budget:</span> $' + (script.budget || 0).toLocaleString() + '</div>' +
                    '<div class="stat"><span class="stat-label">Quality:</span> ' + (script.quality || '?') + '/100</div>' +
                    '<div class="stat"><span class="stat-label">Shooting Days:</span> ' + (script.shootingDays || '?') + '</div>' +
                    '<div class="stat ' + riskClass + '"><span class="stat-label">Censor Risk:</span> ' + (script.censorRisk || '?') + '%</div>' +
                '</div>' +
                (script.historicalNotes ? '<p class="script-notes">' + escapeHtml(script.historicalNotes) + '</p>' : '') +
                '<button class="action-btn primary greenlight-btn" data-script-index="' + index + '">GREENLIGHT</button>';

            var btn = card.querySelector('.greenlight-btn');
            btn.addEventListener('click', function() {
                if (window.Packaging?.open) {
                    window.Packaging.open(script.id);
                } else if (window.ScriptLibrary && window.ScriptLibrary.greenlightScript) {
                    window.ScriptLibrary.greenlightScript(script.id);
                    populateScriptsSection();
                    updateFinancialDisplay();
                    updateActiveProductions();
                } else {
                    showScriptLibrary();
                }
            });

            scriptsGrid.appendChild(card);
        });
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                  .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function showScriptLibrary() {
        if (window.DashboardUI?.showSection) {
            switchSection('scripts');
        } else if (window.ScriptLibrary && window.ScriptLibrary.showScriptSelection) {
            window.ScriptLibrary.showScriptSelection(gameState);
        } else {
            showModalSafe('Script Library', 'Script library not available.');
        }
    }

    function showLoadDialog() {
        if (window.SaveLoadUI && window.SaveLoadUI.showLoadModal) {
            window.SaveLoadUI.showLoadModal();
        } else {
            showModalSafe('Load Game', 'Save/Load system loading...');
        }
    }

    function showModalSafe(title, message) {
        var modalOverlay = document.getElementById('modal-overlay');
        var modalContent = document.getElementById('modal-content');

        if (modalOverlay && modalContent) {
            modalContent.innerHTML = '';

            var h2 = document.createElement('h2');
            h2.textContent = title;
            modalContent.appendChild(h2);

            var p = document.createElement('p');
            p.textContent = message;
            modalContent.appendChild(p);

            var btn = document.createElement('button');
            btn.className = 'action-btn primary';
            btn.textContent = 'Close';
            btn.addEventListener('click', closeModal);
            modalContent.appendChild(btn);

            modalOverlay.classList.remove('hidden');
        }
    }

    function saveGame() {
        if (window.SaveLoadUI && window.SaveLoadUI.showSaveModal) {
            window.SaveLoadUI.showSaveModal();
        } else {
            addAlert({
                type: 'info',
                icon: '\uD83D\uDCBE',
                message: 'Save system loading...',
                priority: 'low'
            });
        }
    }

})();
