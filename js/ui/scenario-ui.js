/**
 * HOLLYWOOD MOGUL - SCENARIO UI HELPERS
 * Display scenario information and victory progress
 */

window.ScenarioUI = (function() {
    'use strict';

    /**
     * Add scenario indicator to the UI
     */
    function addScenarioIndicator() {
        const gameState = window.HollywoodMogul.getGameState();

        if (!gameState.scenario) {
            return; // No scenario active
        }

        // Check if indicator already exists
        let indicator = document.getElementById('scenario-indicator');

        if (!indicator) {
            // Create indicator
            indicator = document.createElement('div');
            indicator.id = 'scenario-indicator';
            indicator.className = 'scenario-indicator';
            document.body.appendChild(indicator);
        }

        updateScenarioIndicator();
    }

    /**
     * Update scenario indicator
     */
    function updateScenarioIndicator() {
        const gameState = window.HollywoodMogul.getGameState();
        const indicator = document.getElementById('scenario-indicator');

        if (!indicator || !gameState.scenario) {
            return;
        }

        const scenario = gameState.scenario;
        const difficultyClass = window.ScenarioSystem.getDifficultyClass(scenario.difficulty);
        const difficultyText = window.ScenarioSystem.getDifficultyDisplay(scenario.difficulty);

        indicator.innerHTML = `
            <div class="scenario-name">${scenario.name}</div>
            <div class="scenario-difficulty difficulty-badge ${difficultyClass}">
                ${difficultyText}
            </div>
            <div class="scenario-objective">
                ${scenario.victoryConditions.description}
            </div>
        `;

        // Make it clickable to show full details
        indicator.style.cursor = 'pointer';
        indicator.onclick = showScenarioProgress;
    }

    /**
     * Show detailed scenario progress modal
     */
    function showScenarioProgress() {
        const state = window.HollywoodMogul.getGameState();
        const progress = window.ScenarioSystem.getVictoryProgress(state);
        if (!progress) return;
        const scenario = state.scenario;
        const labels = {
            cash: 'Cash on hand', reputation: 'Reputation', films: 'Completed pictures',
            debtFree: 'Estate debt remaining', integrityScore: 'Integrity', oscarWins: 'Studio Oscars',
            directorFilms: 'Directed by Orson Wexler', patrioticFilms: 'War pictures', peacetime: 'Year'
        };
        const panel = document.createElement('section');
        panel.className = 'career-slip';
        function line(tag, value) {
            const node = document.createElement(tag);
            node.textContent = value;
            panel.appendChild(node);
            return node;
        }
        line('small', state.scenarioVictoryAchieved ? 'Assignment completed' : 'Studio assignment');
        line('h2', scenario.name);
        line('p', scenario.victoryConditions.description);
        for (const [key, row] of Object.entries(progress)) {
            if (!scenario.victoryConditions[key]) continue;
            const format = n => key === 'peacetime' ? String(n) :
                (key === 'cash' || key === 'debtFree' ? '$' : '') + Math.round(n).toLocaleString();
            const metric = line('div', labels[key]);
            const value = document.createElement('b');
            value.textContent = (row.met ? '✓ ' : '') + format(row.current) +
                (key === 'debtFree' ? '' : ' / ' + format(row.required));
            metric.append(value);
        }
        for (const rule of scenario.specialRules || []) line('p', rule);
        line('button', 'Back to the studio').onclick = () => window.HollywoodMogul.closeModal();
        window.HollywoodMogul.showModal(panel);
    }

    /**
     * Check and display victory notification
     */
    function checkVictoryConditions() {
        const gameState = window.HollywoodMogul.getGameState();

        if (!gameState.scenario || gameState.scenarioVictoryAchieved) {
            return;
        }

        if (window.ScenarioSystem && window.ScenarioSystem.checkVictoryConditions) {
            const victoryAchieved = window.ScenarioSystem.checkVictoryConditions(gameState);

            if (victoryAchieved) {
                gameState.scenarioVictoryAchieved = true;
                showVictoryNotification();
            }
        }
    }

    /**
     * Show scenario victory notification
     */
    function showVictoryNotification() {
        const gameState = window.HollywoodMogul.getGameState();

        if (!gameState.scenario) {
            return;
        }

        if (window.HollywoodMogul && window.HollywoodMogul.addAlert) {
            window.HollywoodMogul.addAlert({
                type: 'success',
                icon: '🏆',
                message: `SCENARIO VICTORY! You've completed "${gameState.scenario.name}"!`,
                priority: 'critical'
            });
        }

        // Keep time-sensitive decisions on top. The desk and the
        // assignment page both retain the completed objective.
        window.HollywoodMogul?.addEvent?.({
            type: 'achievement', title: 'Studio assignment completed',
            message: gameState.scenario.name + ' • Your studio can continue through 1949.'
        });
    }

    /**
     * Initialize scenario UI
     */
    function init() {
        addScenarioIndicator();
    }

    /**
     * Public API
     */
    return {
        init,
        addScenarioIndicator,
        updateScenarioIndicator,
        showScenarioProgress,
        checkVictoryConditions,
        showVictoryNotification
    };
})();
