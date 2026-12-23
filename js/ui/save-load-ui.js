/**
 * HOLLYWOOD MOGUL - SAVE/LOAD UI INTEGRATION
 * Handles the save/load modal and all related UI interactions
 */

window.SaveLoadUI = (function() {
    'use strict';

    let previousFocus = null;
    let askedFrom = null;
    let settle = null;

    function escape(value) {
        const field = document.createElement('span');
        field.textContent = String(value ?? '');
        return field.innerHTML;
    }


    /**
     * Initialize save/load system
     */
    function init() {
        // Initialize SaveLoadSystem
        if (window.SaveLoadSystem && window.SaveLoadSystem.init) {
            window.SaveLoadSystem.init();
        }

        // Bind save/load button events
        const saveBtn = document.getElementById('save-game');
        const loadBtn = document.getElementById('load-game');

        if (saveBtn) {
            saveBtn.addEventListener('click', () => showSaveModal('save'));
        }

        if (loadBtn) {
            loadBtn.addEventListener('click', () => showSaveModal('load'));
        }

        // Bind modal controls
        bindSaveModalControls();

        // The five-minute timer is too long for a short session. Preserve
        // changed studios when leaving the page, including pending decisions.
        let changed = false;
        let opening = false;
        ['game:started', 'game:loaded'].forEach(name => window.EventBus?.on(name, () => {
            changed = false;
            opening = true;
        }));
        // Loading renders the desk once without changing the studio. Later
        // decisions (e.g. a free final cut) also need to survive a refresh.
        window.EventBus?.on('state:changed', () => {
            if (!opening) changed = true;
            opening = false;
        });
        ['time:advanced', 'financial:updated', 'film:released', 'film:greenlit'].forEach(name =>
            window.EventBus?.on(name, () => { changed = true; }));
        function checkpoint() {
            const state = window.HollywoodMogul?.getGameState();
            if (changed && state?.gameStarted && !state.gameEnded && window.SaveLoadSystem?.autoSave(state)) {
                changed = false;
            }
        }
        window.addEventListener('pagehide', checkpoint);
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') checkpoint();
        });

        // Start auto-save
        if (window.SaveLoadSystem && window.SaveLoadSystem.startAutoSave) {
            window.SaveLoadSystem.startAutoSave();
        }

    }

    /**
     * Show save/load modal
     */
    function showSaveModal(initialTab = 'save') {
        const modal = document.getElementById('save-load-modal');
        if (!modal) return;
        const state = window.HollywoodMogul?.getGameState();
        const canSave = state?.gameStarted && !state.gameEnded;
        const saveTab = modal.querySelector('[data-tab="save"]');
        if (saveTab) saveTab.hidden = !canSave;
        const toggle = document.getElementById('ironman-mode-toggle');
        if (toggle) {
            toggle.checked = window.SaveLoadSystem.isIronmanMode();
            toggle.disabled = !canSave;
        }
        if (modal.classList.contains('hidden')) previousFocus = document.activeElement;
        switchSaveTab(!canSave && initialTab === 'save' ? 'load' : initialTab);
        updateStorageInfo();
        modal.classList.remove('hidden');
        modal.querySelector('.save-tab.active')?.focus();
        modal.querySelector('.modal-content')?.scrollTo?.(0, 0);
    }

    /**
     * Close save/load modal
     */
    function closeSaveModal() {
        const modal = document.getElementById('save-load-modal');
        if (modal && !modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
            answer(false);
            if (document.querySelector('#main-menu')) {
                // Importing or deleting a slot can change the Continue target.
                window.MainMenu.show();
            } else if (previousFocus?.isConnected) {
                previousFocus.focus?.({ preventScroll: true });
            }
            previousFocus = null;
        }
    }

    /**
     * Bind save modal controls
     */
    function bindSaveModalControls() {
        // Close button
        const closeBtn = document.getElementById('close-save-modal');
        document.getElementById('ironman-mode-toggle')?.setAttribute('aria-label', 'Ironman mode');
        if (closeBtn) {
            closeBtn.setAttribute('aria-label', 'Close saved games');
            closeBtn.addEventListener('click', closeSaveModal);
        }

        const overlay = document.getElementById('save-load-modal');
        overlay?.addEventListener('click', event => {
            if (event.target === overlay) closeSaveModal();
        });
        overlay?.addEventListener('keydown', event => {
            if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.save-slot[tabindex]')) {
                event.preventDefault();
                event.stopPropagation();
                event.target.click();
            }
        });
        document.getElementById('save-question')?.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                answer(false);
            }
        });
        document.getElementById('save-question-yes')?.addEventListener('click', () => answer(true));
        document.getElementById('save-question-no')?.addEventListener('click', () => answer(false));

        // Tab buttons
        const tabButtons = document.querySelectorAll('.save-tab');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                switchSaveTab(tab);
            });
        });

        // Quick save button
        const quickSaveBtn = document.getElementById('btn-quick-save');
        if (quickSaveBtn) {
            quickSaveBtn.addEventListener('click', handleQuickSave);
        }

        // Quick load button
        const quickLoadBtn = document.getElementById('btn-quick-load');
        if (quickLoadBtn) {
            quickLoadBtn.addEventListener('click', handleQuickLoad);
        }

        // Export button
        const exportBtn = document.getElementById('btn-export-save');
        if (exportBtn) {
            exportBtn.addEventListener('click', handleExportSave);
        }

        // Import button
        const importBtn = document.getElementById('btn-import-save');
        if (importBtn) {
            importBtn.addEventListener('click', () => {
                const fileInput = document.getElementById('import-file-input');
                if (fileInput) fileInput.click();
            });
        }

        // Import file input
        const fileInput = document.getElementById('import-file-input');
        if (fileInput) {
            fileInput.addEventListener('change', handleImportSave);
        }

        // Ironman toggle
        const ironmanToggle = document.getElementById('ironman-mode-toggle');
        if (ironmanToggle) {
            ironmanToggle.addEventListener('change', handleIronmanToggle);
            // Set initial state
            ironmanToggle.checked = window.SaveLoadSystem ? window.SaveLoadSystem.isIronmanMode() : false;
        }

        // Clear all saves button
        const clearAllBtn = document.getElementById('btn-clear-all-saves');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', handleClearAllSaves);
        }
    }

    /**
     * Switch between save/load tabs
     */
    function switchSaveTab(tabName) {
        const title = document.getElementById('save-load-title');
        if (title) title.textContent = { save: 'SAVE GAME', load: 'LOAD GAME', manage: 'MANAGE SAVES' }[tabName];
        if (tabName === 'manage') updateStorageInfo();
        // Update tab buttons
        const tabButtons = document.querySelectorAll('.save-tab');
        tabButtons.forEach(btn => {
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update tab content
        const tabContents = document.querySelectorAll('.tab-content');
        tabContents.forEach(content => {
            content.classList.remove('active');
        });

        const activeContent = document.getElementById(tabName + '-tab-content');
        if (activeContent) {
            activeContent.classList.add('active');
        }

        // Refresh slot displays when switching tabs
        if (tabName === 'save' || tabName === 'load') {
            populateSaveSlots();
        }
    }

    /**
     * Populate save slots
     */
    function populateSaveSlots() {
        if (!window.SaveLoadSystem) return;

        const saveContainer = document.getElementById('save-slots-container');
        const loadContainer = document.getElementById('load-slots-container');
        const autoSaveContainer = document.getElementById('autosave-slot');

        const slots = window.SaveLoadSystem.getSaveSlotInfo();

        // Populate save slots
        if (saveContainer) {
            saveContainer.closest('.option-section')?.toggleAttribute('hidden', window.SaveLoadSystem.isIronmanMode());
            saveContainer.innerHTML = slots.map(slot => createSaveSlotHTML(slot, 'save')).join('');
            // Bind click events
            saveContainer.querySelectorAll('.save-slot').forEach((el, idx) => {
                el.addEventListener('click', () => handleSaveToSlot(idx + 1));
            });
        }

        // Populate load slots
        if (loadContainer) {
            loadContainer.innerHTML = slots.map(slot => createSaveSlotHTML(slot, 'load')).join('');
            // Bind click and delete events
            loadContainer.querySelectorAll('.save-slot').forEach((el, idx) => {
                if (slots[idx].exists) {
                    el.addEventListener('click', () => handleLoadFromSlot(idx + 1));
                    const deleteBtn = el.querySelector('.slot-delete');
                    if (deleteBtn) {
                        deleteBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            handleDeleteSave(idx + 1);
                        });
                    }
                }
            });
        }

        if (autoSaveContainer) {
            const special = window.SaveLoadSystem.getSavedStudios().filter(s => typeof s.slot === 'string');
            autoSaveContainer.className = 'slots-container';
            autoSaveContainer.innerHTML = special.map(descriptor => createSaveSlotHTML({
                ...descriptor, exists: true, name: descriptor.studioName,
                slot: descriptor.slot === 'ironman' ? 'Ironman' : 'Auto'
            }, 'autosave')).join('') || '<p class="empty-slot-text">No automatic save yet</p>';
            autoSaveContainer.querySelectorAll('.save-slot').forEach((el, i) => {
                el.addEventListener('click', () => handleLoadAutoSave(special[i].slot));
            });
        }
    }

    /**
     * Create save slot HTML
     */
    function createSaveSlotHTML(slot, slotType) {
        if (!slot.exists) {
            const control = slotType === 'save' ? ' role="button" tabindex="0"' : '';
            return '<div class="save-slot empty"' + control + ' data-slot="' + slot.slot + '">' +
                '<div class="slot-header">' +
                '<span class="slot-number">SLOT ' + slot.slot + '</span>' +
                '</div>' +
                '<div class="empty-slot-text">' + (slotType === 'save' ? 'Save here' : 'Empty') + '</div>' +
                '</div>';
        }

        const deleteBtn = slotType === 'load' ? '<button class="slot-delete" title="Delete Save">×</button>' : '';
        const slotLabel = typeof slot.slot === 'number' ? 'SLOT ' + slot.slot : slot.slot;

        return '<div class="save-slot" tabindex="0" role="button" data-slot="' + slot.slot + '">' +
            '<div class="slot-header">' +
            '<span class="slot-number">' + slotLabel + '</span>' +
            deleteBtn +
            '</div>' +
            '<div class="slot-name">' + escape(slot.name || slot.studioName || 'Unnamed Save') + '</div>' +
            '<div class="slot-info">' +
            '<div><strong>Date:</strong> ' + escape(slot.gameDate || slot.year || 'N/A') + '</div>' +
            '<div><strong>Cash:</strong> $' + Number(slot.cash || 0).toLocaleString() + '</div>' +
            '<div><strong>Films:</strong> ' + Number(slot.filmsProduced || 0) + '</div>' +
            '</div>' +
            '<div class="slot-date">' + (slot.date ? new Date(slot.date).toLocaleString() : 'N/A') + '</div>' +
            '</div>';
    }

    /**
     * Handle quick save
     */
    function handleQuickSave() {
        if (!window.HollywoodMogul || !window.SaveLoadSystem) return;

        const gameState = window.HollywoodMogul.getGameState();
        const result = window.SaveLoadSystem.quickSave(gameState);

        if (result.success) {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Quick Save', result.message, 'success');
            }
            populateSaveSlots();
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Save Failed', result.message, 'error');
            }
        }
    }

    /**
     * Handle quick load
     */
    function handleQuickLoad() {
        if (!window.SaveLoadSystem) return;

        const result = window.SaveLoadSystem.quickLoad();

        if (result.success) {
            applyLoadedGameState(result.gameState);
            closeSaveModal();
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Quick Load', result.message, 'success');
            }
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Load Failed', result.message, 'error');
            }
        }
    }

    /**
     * Handle save to slot
     */
    async function handleSaveToSlot(slotNumber) {
        if (!window.HollywoodMogul || !window.SaveLoadSystem) return;

        const gameState = window.HollywoodMogul.getGameState();
        if (!gameState.gameStarted || gameState.gameEnded || window.SaveLoadSystem.isIronmanMode()) return;
        if (!await mayReplace(slotNumber)) return;
        const result = window.SaveLoadSystem.saveGame(slotNumber, gameState);

        if (result.success) {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Game Saved', 'Saved to slot ' + slotNumber, 'success');
            }
            populateSaveSlots();
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Save Failed', result.message, 'error');
            }
        }
    }

    /**
     * Handle load from slot
     */
    function handleLoadFromSlot(slotNumber) {
        if (!window.SaveLoadSystem) return;

        const result = window.SaveLoadSystem.loadGame(slotNumber);

        if (result.success) {
            applyLoadedGameState(result.gameState);
            closeSaveModal();
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Game Loaded', 'Loaded from slot ' + slotNumber, 'success');
            }

            if (result.recovered) {
                if (window.DashboardUI && window.DashboardUI.showNotification) {
                    window.DashboardUI.showNotification('Save Recovered', 'Save was corrupted but recovered from backup', 'warning');
                }
            }
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Load Failed', result.message, 'error');
            }
        }
    }

    /**
     * Ask in the game's own window. A page in a sandboxed frame is refused
     * the browser's confirm(), and that reads as "no".
     */
    function ask(title, text, yes) {
        const modal = document.getElementById('save-question');
        document.getElementById('save-question-title').textContent = title;
        document.getElementById('save-question-text').textContent = text;
        document.getElementById('save-question-yes').textContent = yes;
        askedFrom = document.activeElement;
        modal.classList.remove('hidden');
        document.getElementById('save-question-no').focus();
        return new Promise(resolve => { settle = resolve; });
    }

    function answer(agreed) {
        if (!settle) return;
        document.getElementById('save-question').classList.add('hidden');
        if (askedFrom?.isConnected) askedFrom.focus({ preventScroll: true });
        settle(agreed);
        askedFrom = settle = null;
    }

    async function mayReplace(slot) {
        const existing = window.SaveLoadSystem.getSaveSlotInfo()[slot - 1];
        return !existing?.exists || ask('Replace this studio?',
            '“' + existing.name + '” is in slot ' + slot + '. Saving here writes over it.', 'Replace it');
    }

    /**
     * Handle load auto-save
     */
    function handleLoadAutoSave(slot) {
        if (!window.SaveLoadSystem) return;

        const result = slot === 'ironman' ? window.SaveLoadSystem.loadIronmanSave() :
            window.SaveLoadSystem.loadAutoSave();

        if (result.success) {
            applyLoadedGameState(result.gameState);
            closeSaveModal();
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Auto-Save Loaded', 'Game restored from auto-save', 'success');
            }
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Load Failed', result.message, 'error');
            }
        }
    }

    /**
     * Apply loaded game state
     */
    function applyLoadedGameState(gameState) {
        if (!window.HollywoodMogul || !gameState) return;

        // Update global game state (CODE-008: replace, don't merge —
        // stale keys from the current session are deleted while the live
        // object's identity is preserved for systems holding references)
        window.SaveLoadSystem.applyLoadedState(gameState);


    }

    /**
     * Handle export save
     */
    function handleExportSave() {
        if (!window.SaveLoadSystem) return;

        const slotSelect = document.getElementById('export-slot-select');
        const slotNumber = parseInt(slotSelect.value);

        const result = window.SaveLoadSystem.exportSave(slotNumber);

        if (result.success) {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Export Successful', result.message, 'success');
            }
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Export Failed', result.message, 'error');
            }
        }
    }

    /**
     * Handle import save
     */
    async function handleImportSave(event) {
        if (!window.SaveLoadSystem) return;

        const input = event.target;
        const file = input.files[0];
        if (!file) return;

        const slotSelect = document.getElementById('import-slot-select');
        const targetSlot = parseInt(slotSelect.value);

        if (!await mayReplace(targetSlot)) {
            input.value = '';
            return;
        }

        window.SaveLoadSystem.importSave(file, targetSlot).then(result => {
            if (result.success) {
                if (window.DashboardUI && window.DashboardUI.showNotification) {
                    window.DashboardUI.showNotification('Import Successful', result.message, 'success');
                }
                populateSaveSlots();
                updateStorageInfo();
            } else {
                if (window.DashboardUI && window.DashboardUI.showNotification) {
                    window.DashboardUI.showNotification('Import Failed', result.message, 'error');
                }
            }

            // Reset file input
            input.value = '';
        });
    }

    /**
     * Handle Ironman mode toggle
     */
    async function handleIronmanToggle(event) {
        if (!window.SaveLoadSystem) return;

        const toggle = event.target;

        if (toggle.checked) {
            if (await ask('Play in Ironman?',
                'One automatic save, written every time the calendar moves. It replaces any earlier Ironman studio.', 'Turn it on')) {
                const result = window.SaveLoadSystem.enableIronmanMode();
                if (result.success) {
                    const write = window.SaveLoadSystem.ironmanSave(window.HollywoodMogul.getGameState());
                    if (!write.success) {
                        window.SaveLoadSystem.disableIronmanMode();
                        toggle.checked = false;
                        window.DashboardUI?.showNotification?.('Save failed', write.message, 'error');
                        return;
                    }
                    if (window.DashboardUI && window.DashboardUI.showNotification) {
                        window.DashboardUI.showNotification('Ironman Mode', 'Ironman mode enabled', 'warning');
                    }
                }
            } else {
                toggle.checked = false;
            }
        } else {
            const result = window.SaveLoadSystem.disableIronmanMode();
            if (result.success) {
                if (window.DashboardUI && window.DashboardUI.showNotification) {
                    window.DashboardUI.showNotification('Ironman Mode', 'Ironman mode disabled', 'info');
                }
            }
        }
    }

    /**
     * Handle delete save
     */
    async function handleDeleteSave(slotNumber) {
        if (!window.SaveLoadSystem) return;
        const { name } = window.SaveLoadSystem.getSaveSlotInfo()[slotNumber - 1];
        if (!await ask('Delete this studio?', '“' + name + '” in slot ' + slotNumber + '. This can’t be undone.', 'Delete it')) return;

        const result = window.SaveLoadSystem.deleteSave(slotNumber);

        if (result.success) {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Save Deleted', result.message, 'info');
            }
            populateSaveSlots();
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Delete Failed', result.message, 'error');
            }
        }
    }

    /**
     * Handle clear all saves
     */
    async function handleClearAllSaves() {
        if (!window.SaveLoadSystem || !await ask('Delete every studio?',
            'All five slots, the automatic saves and their backups. This can’t be undone.', 'Delete them all')) return;

        const result = window.SaveLoadSystem.clearAllSaves();

        if (result.success) {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('All Saves Cleared', result.message, 'warning');
            }
            populateSaveSlots();
            updateStorageInfo();
        } else {
            if (window.DashboardUI && window.DashboardUI.showNotification) {
                window.DashboardUI.showNotification('Clear Failed', result.message, 'error');
            }
        }
    }

    /**
     * Update storage info
     */
    function updateStorageInfo() {
        if (!window.SaveLoadSystem) return;

        const storageInfo = window.SaveLoadSystem.checkStorageAvailability();
        const storageBar = document.querySelector('.storage-fill');
        const storageText = document.querySelector('.storage-text');

        if (!storageBar || !storageText) return;

        if (storageInfo.available) {
            const percentUsed = storageInfo.percentUsed;
            storageBar.style.width = percentUsed + '%';
            storageText.textContent = 'About ' + Math.round(storageInfo.usedSpace / 1024) + ' KB saved in this browser';
        } else {
            storageText.textContent = 'Storage unavailable: ' + storageInfo.error;
        }
    }

    /**
     * Public API
     */
    return {
        init: init,
        showSaveModal: showSaveModal,
        showLoadModal: () => showSaveModal('load'),
        closeSaveModal: closeSaveModal
    };
})();
