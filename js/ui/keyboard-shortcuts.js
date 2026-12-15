/**
 * HOLLYWOOD MOGUL - KEYBOARD SHORTCUTS
 * Handles keyboard shortcuts for the game
 */

window.KeyboardShortcuts = (function() {
    'use strict';

    var isInitialized = false;

    function init() {
        if (isInitialized) return;
        document.addEventListener('keydown', handleKeyDown);
        isInitialized = true;
    }

    /**
     * Clean up keyboard shortcuts
     */
    function destroy() {
        document.removeEventListener('keydown', handleKeyDown);
        isInitialized = false;
    }

    /**
     * Handle keydown events
     */
    function handleKeyDown(event) {
        if (event.defaultPrevented || document.querySelector('dialog[open]')) return;
        if (event.key === 'Escape') {
            if (document.querySelector('#save-load-modal:not(.hidden)')) {
                window.SaveLoadUI?.closeSaveModal();
                event.preventDefault();
            } else if (document.querySelector('#main-menu form')) {
                window.MainMenu.show();
            }
            return;
        }
        if (event.target.closest?.('select,input,textarea,[contenteditable=true]') ||
            document.querySelector('#main-menu,.modal-overlay:not(.hidden),#game-over-screen:not(.hidden)')) return;
        if (event.code === 'Space' && !event.target.closest?.('button,a') && !event.repeat) {
            event.preventDefault();
            window.HollywoodMogul.advanceTime('week');
            return;
        }
        if (event.key === '?' && !event.repeat) {
            window.DashboardUI.showGuide();
            return;
        }
        // Ctrl+S: Quick Save
        if (event.ctrlKey && event.key === 's') {
            event.preventDefault();
            handleQuickSave();
            return;
        }

        // Ctrl+L: Quick Load
        if (event.ctrlKey && event.key === 'l') {
            event.preventDefault();
            handleQuickLoad();
            return;
        }

        // Ctrl+Shift+S: Open Save Modal
        if (event.ctrlKey && event.shiftKey && event.key === 'S') {
            event.preventDefault();
            if (window.SaveLoadUI) {
                window.SaveLoadUI.showSaveModal('save');
            }
            return;
        }

        // Ctrl+Shift+L: Open Load Modal
        if (event.ctrlKey && event.shiftKey && event.key === 'L') {
            event.preventDefault();
            if (window.SaveLoadUI) {
                window.SaveLoadUI.showSaveModal('load');
            }
            return;
        }

    }

    /**
     * Handle quick save shortcut
     */
    function handleQuickSave() {
        if (!window.SaveLoadSystem || !window.HollywoodMogul) {
            return;
        }

        const gameState = window.HollywoodMogul.getGameState();

        // If Ironman mode, use Ironman save
        if (window.SaveLoadSystem.isIronmanMode()) {
            const result = window.SaveLoadSystem.ironmanSave(gameState);
            if (result.success && window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Ironman Save', 'Game saved (Ironman mode)', 'success');
            }
        } else {
            const result = window.SaveLoadSystem.quickSave(gameState);
            if (result.success && window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Quick Save', 'Game saved successfully', 'success');
            }
        }
    }

    /**
     * Handle quick load shortcut
     */
    function handleQuickLoad() {
        if (!window.SaveLoadSystem) {
            return;
        }

        // Check if Ironman mode
        if (window.SaveLoadSystem.isIronmanMode()) {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Quick Load Disabled', 'Quick load is disabled in Ironman mode', 'warning');
            }
            return;
        }

        const result = window.SaveLoadSystem.quickLoad();

        if (result.success) {
            // Apply loaded state (CODE-008: replace, don't merge)
            if (window.HollywoodMogul && result.gameState) {
                window.SaveLoadSystem.applyLoadedState(result.gameState);

                // Refresh UI
                if (window.DashboardUI && window.DashboardUI.updateDashboard) {
                    window.DashboardUI.updateDashboard();
                }

                if (window.DashboardUI && window.DashboardUI.showNotification) {
                    window.DashboardUI.showNotification('Quick Load', 'Game loaded successfully', 'success');
                }
            }
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Quick Load Failed', result.message, 'error');
            }
        }
    }

    /**
     * Public API
     */
    return {
        init: init,
        destroy: destroy
    };
})();
