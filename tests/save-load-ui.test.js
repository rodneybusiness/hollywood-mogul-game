/**
 * Every question about a saved studio is asked in the game's own window.
 * A page inside a sandboxed frame is refused the browser's confirm(), which
 * used to read as "no" and leave the save unwritten without a word.
 */
const fs = require('fs');
const path = require('path');

const page = new DOMParser().parseFromString(
    fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), 'text/html');

describe('Questions about saved studios', () => {
    let state, storage, original;
    const q = selector => document.querySelector(selector);
    const asking = () => !q('#save-question').classList.contains('hidden');
    const answer = async id => { q(id).click(); await null; await null; };
    const slot = n => window.SaveLoadSystem.getSaveSlotInfo()[n - 1];

    beforeEach(() => {
        jest.resetModules();
        storage = {};
        original = window.localStorage;
        Object.defineProperty(window, 'localStorage', { configurable: true, writable: true, value: {
            getItem: key => storage[key] ?? null,
            setItem: (key, value) => { storage[key] = String(value); },
            removeItem: key => { delete storage[key]; }
        } });
        document.body.append(...['save-load-modal', 'save-question'].map(id => page.getElementById(id)?.cloneNode(true) || ''));
        window.confirm = jest.fn(() => { throw new Error('The browser was asked'); });
        state = global.testUtils.createMockGameState({ studioName: 'Paragon Pictures' });
        window.HollywoodMogul = { getGameState: () => state, addAlert: jest.fn() };
        window.DashboardUI = { showNotification: jest.fn() };
        require('../js/core/constants.js');
        require('../js/core/save-load.js');
        require('../js/ui/save-load-ui.js');
        window.SaveLoadUI.init();
        window.SaveLoadSystem.saveGame(1, state);
        state.studioName = 'Regent Pictures';
        window.SaveLoadUI.showSaveModal('save');
    });

    afterEach(() => {
        window.SaveLoadSystem.stopAutoSave();
        Object.defineProperty(window, 'localStorage', { value: original, writable: true, configurable: true });
        delete window.HollywoodMogul;
        delete window.DashboardUI;
        delete window.confirm;
    });

    test('an empty slot is filled without a question', async () => {
        await answer('#save-slots-container [data-slot="2"]');
        expect(asking()).toBe(false);
        expect(slot(2).studioName).toBe('Regent Pictures');
    });

    test('saving over a studio names it and waits for an answer', async () => {
        await answer('#save-slots-container [data-slot="1"]');
        expect(asking()).toBe(true);
        expect(q('#save-question-text').textContent).toContain('Paragon Pictures');
        await answer('#save-question-no');
        expect(asking()).toBe(false);
        expect(slot(1).studioName).toBe('Paragon Pictures');

        await answer('#save-slots-container [data-slot="1"]');
        await answer('#save-question-yes');
        expect(slot(1).studioName).toBe('Regent Pictures');
        expect(window.confirm).not.toHaveBeenCalled();
    });

    test('Escape answers no and leaves the saved games open', async () => {
        await answer('#save-slots-container [data-slot="1"]');
        q('#save-question').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await null;
        expect(asking()).toBe(false);
        expect(q('#save-load-modal').classList.contains('hidden')).toBe(false);
        expect(slot(1).studioName).toBe('Paragon Pictures');
    });

    test('deleting one studio', async () => {
        window.SaveLoadUI.showSaveModal('load');
        await answer('#load-slots-container .slot-delete');
        await answer('#save-question-no');
        expect(slot(1).exists).toBe(true);
        await answer('#load-slots-container .slot-delete');
        await answer('#save-question-yes');
        expect(slot(1).exists).toBe(false);
    });

    test('Ironman goes back to off when the answer is no', async () => {
        const toggle = q('#ironman-mode-toggle');
        await answer('#ironman-mode-toggle');
        expect(asking()).toBe(true);
        await answer('#save-question-no');
        expect(toggle.checked).toBe(false);
        expect(window.SaveLoadSystem.isIronmanMode()).toBe(false);
        await answer('#ironman-mode-toggle');
        await answer('#save-question-yes');
        expect(toggle.checked).toBe(true);
        expect(window.SaveLoadSystem.isIronmanMode()).toBe(true);
    });

    test('clearing everything asks once', async () => {
        await answer('#btn-clear-all-saves');
        await answer('#save-question-no');
        expect(slot(1).exists).toBe(true);
        await answer('#btn-clear-all-saves');
        await answer('#save-question-yes');
        expect(asking()).toBe(false);
        expect(slot(1).exists).toBe(false);
    });

    test('importing over a studio can be called off', async () => {
        const input = q('#import-file-input'), read = jest.spyOn(window.SaveLoadSystem, 'importSave');
        Object.defineProperty(input, 'files', { value: [new Blob(['{}'])] });
        input.dispatchEvent(new Event('change'));
        expect(asking()).toBe(true);
        await answer('#save-question-no');
        expect(read).not.toHaveBeenCalled();
    });

    test('a browser that refuses storage is reported in plain words', () => {
        Object.defineProperty(window, 'localStorage', { configurable: true, get() {
            throw new DOMException("Failed to read the 'localStorage' property from 'Window'", 'SecurityError');
        } });
        const told = () => window.DashboardUI.showNotification.mock.calls.map(call => call.join(' ')).join('\n');
        expect(window.SaveLoadSystem.checkStorageAvailability().available).toBe(false);
        expect(window.SaveLoadSystem.saveGame(2, state)).toMatchObject({ success: false, message: 'This browser won’t keep saves for this page.' });
        window.DashboardUI.showNotification.mockClear();
        expect(window.SaveLoadSystem.autoSave(state)).toBe(false);
        expect(told()).toMatch(/failed/i);
        expect(told()).not.toMatch(/localStorage/);
    });
});
