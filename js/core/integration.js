/**
 * HOLLYWOOD MOGUL - INTEGRATION LAYER
 * Wires all game systems together. Handles orchestration that doesn't
 * belong in any single system: script greenlighting, distribution,
 * loans, and system initialization.
 *
 * Phase 2 refactor:
 * - Removed duplicate UI rendering (game-state.js owns its DOM elements)
 * - Removed duplicate event processing (game-state.js dispatches to systems)
 * - Removed 5-second polling timer (EventBus replaces it)
 * - Removed duplicate event listeners (game-state.js binds them)
 * - Consolidated era classification to use TimeSystem
 */

window.Integration = (function() {
    'use strict';

    var isInitialized = false;
    var boundDelegationHandler = null;
    var pendingIntegrationGreenlight = null; // {scriptId, evaluation}

    // ================================================================
    // INITIALIZATION
    // ================================================================

    function init() {
        if (isInitialized) {
            console.warn('Integration already initialized');
            return;
        }


        initializeSystems();
        wireEventDelegation();
        subscribeToEvents();

        isInitialized = true;
    }

    /**
     * Initialize all optional game systems in correct order.
     */
    function initializeSystems() {
        var systems = [
            { name: 'LotStage', ref: window.LotStage },
            { name: 'DashboardUI', ref: window.DashboardUI },
            { name: 'TimelineUI', ref: window.TimelineUI },
            { name: 'HollywoodMogul', ref: window.HollywoodMogul },
            { name: 'RivalStudios', ref: window.RivalStudios, needsState: true },
            { name: 'DashboardRivalExtensions', ref: window.DashboardRivalExtensions },
            { name: 'SaveLoadUI', ref: window.SaveLoadUI },
            { name: 'KeyboardShortcuts', ref: window.KeyboardShortcuts },
            { name: 'ScenarioUI', ref: window.ScenarioUI }
        ];

        systems.forEach(function(sys) {
            if (sys.ref && typeof sys.ref.init === 'function') {
                try {
                    if (sys.needsState && window.HollywoodMogul) {
                        sys.ref.init(window.HollywoodMogul.getGameState());
                    } else {
                        sys.ref.init();
                    }
                } catch (error) {
                    console.error('Failed to initialize ' + sys.name, error);
                }
            }
        });
    }

    // ================================================================
    // EVENT DELEGATION
    // Uses document-level event delegation for dynamically created buttons.
    // Static buttons are handled by game-state.js.
    // ================================================================

    function wireEventDelegation() {
        // Remove previous listener to prevent accumulation
        if (boundDelegationHandler) {
            document.removeEventListener('click', boundDelegationHandler);
        }

        boundDelegationHandler = function(e) {
            // Greenlight script buttons
            var button = e.target.closest('.greenlight-btn[data-script-id]');
            if (button && !button.disabled) {
                if (window.Packaging?.open) window.Packaging.open(button.dataset.scriptId);
                else handleScriptGreenlight(button.dataset.scriptId);
            }

            // Distribution and loan clicks are owned by DashboardUI
            // (one owner per verb — CODE-015; both firing double-handled
            // every distribute/loan click).
        };

        document.addEventListener('click', boundDelegationHandler);
    }

    // ================================================================
    // EVENTBUS SUBSCRIPTIONS
    // React to state changes without polling or duplicating rendering.
    // ================================================================

    function subscribeToEvents() {
        if (!window.EventBus) return;

        // MPAA rating selected → complete pending integration greenlight
        window.EventBus.on('censorship:ratingSelected', function(data) {
            if (pendingIntegrationGreenlight) {
                pendingIntegrationGreenlight.mpaaRating = data.ratingKey;
                completeIntegrationGreenlight();
            }
        });

        // After time advances, handle integration-specific updates
        window.EventBus.on('time:advanced', function(data) {
            var gameState = window.HollywoodMogul.getGameState();

            // Ironman auto-save
            if (window.SaveLoadSystem && window.SaveLoadSystem.isIronmanMode) {
                if (window.SaveLoadSystem.isIronmanMode()) {
                    window.SaveLoadSystem.ironmanSave(gameState);
                }
            }
        });

        // After monthly processing, handle integration-specific monthly tasks
        window.EventBus.on('month:processed', function(data) {
            var gameState = window.HollywoodMogul.getGameState();

            // Monthly loan/investment processing. The exported name is
            // processMonthlyFinances — the old processMonthlyLoans guard
            // never matched anything, so loans were interest-free for the
            // whole game (audit ECON-004/CODE-002).
            if (window.FinancialSystem && window.FinancialSystem.processMonthlyFinances) {
                window.FinancialSystem.processMonthlyFinances(gameState);
            }

            // Scenario victory checks
            if (window.ScenarioUI && window.ScenarioUI.checkVictoryConditions) {
                window.ScenarioUI.checkVictoryConditions(gameState);
            }
        });

        // Update era display when time changes
        window.EventBus.on('state:changed', function(gameState) {
            updateEraDisplay(gameState);
        });

        window.EventBus.on('era:changed', postNewPrices);

        // The desk presents ready films and the monthly newspaper on demand.
        // Both can coincide with an urgent production choice or a new era.
        window.EventBus.on('game:loaded', function() { pendingIntegrationGreenlight = null; });
        window.EventBus.on('game:started', function() { pendingIntegrationGreenlight = null; });
    }

    /**
     * Prices go up in the January an era turns. The turning point itself had
     * its own evening (js/ui/turning-points.js); this is the bill for it.
     */
    function postNewPrices(data) {
        var now = window.GameConstants.getEraScalingForYear(data.year), was = window.GameConstants.getEraScalingForYear(data.year - 1);
        var rise = function(key) { return '+' + Math.round((now[key] / was[key] - 1) * 100) + '%'; };
        window.HollywoodMogul.addAlert({
            type: 'info',
            message: 'New Year, new prices',
            detail: 'Ticket prices ' + rise('inflationMult') + ' · Overhead ' + rise('monthlyBurnMult') + ' · Prints and advertising ' + rise('marketingMult'),
            priority: 'high'
        });
    }

    // ================================================================
    // ERA DISPLAY (uses TimeSystem as single source of truth)
    // ================================================================

    function updateEraDisplay(gameState) {
        var eraElement = document.getElementById('current-era');
        if (!eraElement) return;

        if (window.TimeSystem && window.TimeSystem.getCurrentPeriod) {
            var year = gameState.currentDate ? gameState.currentDate.getFullYear() : gameState.gameYear;
            var era = window.TimeSystem.getCurrentPeriod(year);
            if (era) {
                eraElement.textContent = era.name;
                eraElement.className = 'era-indicator era-' + era.key.toLowerCase();
            }
        }
    }

    // ================================================================
    // ORCHESTRATION: SCRIPT GREENLIGHTING
    // ================================================================

    function handleScriptGreenlight(scriptId) {
        var gameState = window.HollywoodMogul.getGameState();
        var script = gameState.availableScripts.find(function(s) { return s.id === scriptId; });

        if (!script) {
            console.error('Script not found:', scriptId);
            return;
        }

        var minBudget = script.budget && script.budget.min ? script.budget.min : (script.budget || 50000);
        if (gameState.cash < minBudget) {
            window.HollywoodMogul.addAlert({
                type: 'warning',
                icon: '\u26A0\uFE0F',
                message: 'Insufficient funds for "' + script.title + '". Need $' + minBudget.toLocaleString() + '.',
                priority: 'high'
            });
            return;
        }

        // Route through censorship / MPAA evaluation
        if (window.CensorshipSystem) {
            var evaluation = window.CensorshipSystem.evaluateScript(script, gameState);

            if (evaluation.regulationType === 'none') {
                executeIntegrationGreenlight(scriptId);
                return;
            }

            pendingIntegrationGreenlight = { scriptId: scriptId, evaluation: evaluation };

            window.CensorshipSystem.showPCAEvaluationModal(
                script, evaluation,
                'Integration.completeIntegrationGreenlight()',
                'HollywoodMogul.closeModal()'
            );
        } else {
            executeIntegrationGreenlight(scriptId);
        }
    }

    function executeIntegrationGreenlight(scriptId) {
        if (window.ProductionSystem && window.ProductionSystem.greenlightScript) {
            var result = window.ProductionSystem.greenlightScript(scriptId);

            if (result && result.success) {
                window.HollywoodMogul.addAlert({
                    type: 'success',
                    icon: '\uD83C\uDFAC',
                    message: 'Production begins on "' + result.film.title + '"!',
                    priority: 'high'
                });
            } else {
                window.HollywoodMogul.addAlert({
                    type: 'warning',
                    icon: '\u26A0\uFE0F',
                    message: (result && result.message) || 'Could not greenlight script.',
                    priority: 'high'
                });
            }

            window.HollywoodMogul.closeModal();

            // Ironman auto-save
            var gameState = window.HollywoodMogul.getGameState();
            if (window.SaveLoadSystem && window.SaveLoadSystem.isIronmanMode) {
                if (window.SaveLoadSystem.isIronmanMode()) {
                    window.SaveLoadSystem.ironmanSave(gameState);
                }
            }
        }
    }

    function completeIntegrationGreenlight() {
        if (!pendingIntegrationGreenlight) return;

        var scriptId = pendingIntegrationGreenlight.scriptId;
        var evaluation = pendingIntegrationGreenlight.evaluation;
        var mpaaRating = pendingIntegrationGreenlight.mpaaRating || null;
        pendingIntegrationGreenlight = null;

        if (window.ProductionSystem && window.ProductionSystem.greenlightScript) {
            var result = window.ProductionSystem.greenlightScript(scriptId);

            if (result && result.success) {
                // Apply Hays Code penalties
                if (evaluation.regulationType !== 'mpaa' && evaluation.regulationType !== 'none'
                    && evaluation.violations && evaluation.violations.length > 0) {
                    window.CensorshipSystem.applyPCAPenalties(result.film, evaluation.violations);
                }

                // Apply MPAA rating to newly created film
                if (evaluation.regulationType === 'mpaa' && mpaaRating) {
                    window.CensorshipSystem.applyMPAARating(result.film, mpaaRating);
                }

                window.HollywoodMogul.addAlert({
                    type: 'success',
                    icon: '\uD83C\uDFAC',
                    message: 'Production begins on "' + result.film.title + '"!',
                    priority: 'high'
                });

                // Ironman auto-save (gameState was undeclared here — a
                // ReferenceError under 'use strict' the moment the greenlight
                // path started working; audit CODE-013)
                if (window.SaveLoadSystem && window.SaveLoadSystem.isIronmanMode) {
                    if (window.SaveLoadSystem.isIronmanMode()) {
                        window.SaveLoadSystem.ironmanSave(window.HollywoodMogul.getGameState());
                    }
                }
            } else {
                window.HollywoodMogul.addAlert({
                    type: 'warning',
                    icon: '\u26A0\uFE0F',
                    message: (result && result.message) || 'Could not greenlight script.',
                    priority: 'high'
                });
            }
        }

        window.HollywoodMogul.closeModal();
    }

    // ================================================================
    // ORCHESTRATION: DISTRIBUTION
    // ================================================================

    // ================================================================
    // ORCHESTRATION: LOANS
    // ================================================================

    function handleLoan(loanType, amount) {
        if (window.FinancialSystem && window.FinancialSystem.takeLoan) {
            var result = window.FinancialSystem.takeLoan(loanType, amount);

            if (result && result.success) {
                window.HollywoodMogul.addAlert({
                    type: 'info',
                    icon: '\uD83D\uDCB0',
                    message: 'Loan approved: $' + amount.toLocaleString(),
                    priority: 'medium'
                });
            } else {
                window.HollywoodMogul.addAlert({
                    type: 'warning',
                    icon: '\u26A0\uFE0F',
                    message: (result && result.message) || 'Loan application denied',
                    priority: 'medium'
                });
            }
        }
    }

    // ================================================================
    // HELPERS
    // ================================================================

    function formatProductionPhase(phase) {
        if (!phase) return 'In Production';

        var normalized = phase.toString().toLowerCase();
        var mapping = {
            'development': 'Development',
            'pre_production': 'Pre-Production',
            'preproduction': 'Pre-Production',
            'principal_photography': 'Principal Photography',
            'shooting': 'Principal Photography',
            'post_production': 'Post-Production',
            'distribution_prep': 'Distribution Prep',
            'post_production_complete': 'Ready for Release',
            'completed': 'Completed',
            'in_theaters': 'In Theaters'
        };

        return mapping[normalized] || phase;
    }

    // ================================================================
    // PUBLIC API
    // ================================================================

    return {
        init: init,
        handleScriptGreenlight: handleScriptGreenlight,
        completeIntegrationGreenlight: completeIntegrationGreenlight,
        handleLoan: handleLoan,
        formatProductionPhase: formatProductionPhase
    };
})();

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(function() { window.Integration.init(); }, 100);
    });
} else {
    setTimeout(function() { window.Integration.init(); }, 100);
}
