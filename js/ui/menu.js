/* The studio gate. One route into a new career, independent of the save picker. */
window.MainMenu = (function () {
    'use strict';
    let overlay, pendingName;
    const money = n => '$' + n.toLocaleString('en-US');
    function sanitizeName(raw) {
        return String(raw || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0,28) || 'Mogul Pictures';
    }
    function hide() {
        overlay?.remove();
        overlay = null;
        document.getElementById('game-container')?.removeAttribute('inert');
        window.LotStage?.gate(false);
    }
    function show() {
        overlay?.remove();
        document.getElementById('game-container')?.setAttribute('inert','');
        overlay = document.createElement('div');
        overlay.id = 'main-menu';
        overlay.setAttribute('role','dialog');
        overlay.setAttribute('aria-label','Hollywood Mogul');
        document.body.append(overlay);
        const last = SaveLoadSystem.getLatestSave();
        overlay.innerHTML = `<div class="gate">
            <div class="o-kicker">A Hollywood story</div>
            <h1>MOGUL</h1>
            <div class="gate-dates">1933 <i>✦</i> 1949</div>
            <p>Run a movie studio through the Golden Age of Hollywood.</p>
            ${last ? '<button class="o-btn" id="resume-studio">Continue <small></small></button>' : ''}
            <button class="o-btn" id="new-studio">New studio <span>→</span></button>
            <button id="gate-preview">Start in the cutting room <span>→</span></button>
            <div class="gate-links"><button id="gate-load">Load game</button><button id="gate-audio"></button><button id="gate-about">Credits</button></div>
            <div id="gate-notice" role="status"></div>
        </div><div class="gate-mark">Studio Edition</div>`;
        const q = key => overlay.querySelector('#gate-' + key);
        if (last) {
            const go = overlay.querySelector('#resume-studio');
            go.querySelector('small').textContent = [last.studioName, last.year].filter(Boolean).join(' · ');
            go.onclick = () => {
                const result = SaveLoadSystem.loadLatest();
                if (result.success) SaveLoadSystem.applyLoadedState(result.gameState);
                else q('notice').textContent = result.message || 'Use Load game to select a different save.';
            };
        }
        overlay.querySelector('#new-studio').onclick = naming;
        q('preview').onclick = () => {
            let studio;
            try {
                studio = SaveLoadSystem.restoreGameState(window.PreviewSave);
                if (!Screening.pending(studio).length) throw new Error('Missing picture');
            } catch {
                q('notice').textContent = 'Could not open the preview. Start a new studio or load a saved game.';
                return;
            }
            if (SaveLoadSystem.isIronmanMode()) SaveLoadSystem.disableIronmanMode();
            SaveLoadSystem.applyLoadedState(studio);
            Screening.open(Screening.pending()[0].id);
        };
        q('load').onclick = () => SaveLoadUI.showLoadModal();
        const audioLabel = () => q('audio').textContent = AudioSystem.isMuted() ? 'Sound off' : 'Sound on';
        audioLabel();
        q('audio').onclick = () => { AudioSystem.toggleMute(); audioLabel(); };
        const note = q('notice');
        if (!SaveLoadSystem.checkStorageAvailability().available) note.textContent = 'This browser won’t keep saves for this page. You can play, but closing the tab closes the studio.';
        q('about').onclick = () => {
            note.textContent = /^Hollywood/.test(note.textContent) ? '' : 'Hollywood Mogul  ·  rodneybusiness  ·  Studio Edition. Fictional players and pictures in a historical setting. Original generated art. An original score for sampled period instruments. Saves live in this browser.';
        };
        window.LotStage?.gate(true);
        window.AudioSystem?.playMenuMusic?.();
        overlay.querySelector('button').focus({preventScroll:true});
    }
    function naming() {
        const list = ScenarioSystem.getAllScenarios();
        overlay.innerHTML = `<form class="gate gate-form">
            <div class="o-kicker">Hollywood, California</div>
            <h2>Found a studio</h2>
            <label for="studio-name-input">Name on the gate</label>
            <input id="studio-name-input" maxlength="28" autocomplete="off" value="Mogul Pictures">
            <label for="career">Starting position</label>
            <select id="career">${list.map(x=>`<option value="${x.id}">${x.startYear} · ${x.name}</option>`).join('')}</select>
            <div id="career-preview" aria-live="polite"></div>
            <details class="gate-seed"><summary>Replay a start</summary>
                <label for="replay-number">Replay number · optional</label>
                <input id="replay-number" inputmode="numeric" pattern="[0-9]{1,9}" maxlength="9" placeholder="Random" autocomplete="off">
                <p>Use the same starting position and number to try a different strategy on the same opening slate.</p>
            </details>
            <button class="o-btn" type="submit" id="found-studio">Open the gates <span>→</span></button>
            <button type="button" id="gate-back">← Back</button>
        </form>`;
        const input = overlay.querySelector('input'), select = overlay.querySelector('select');
        window.LotStage?.gate(true, true);
        input.oninput = () => window.LotStage?.name(sanitizeName(input.value));
        input.oninput();
        const update = () => {
            const item = ScenarioSystem.getScenarioById(select.value), s = item.initialState;
            overlay.querySelector('#career-preview').innerHTML = `<b>${money(s.cash)} cash · ${s.reputation} reputation${s.debt?' · '+money(s.debt)+' debt':''}</b>
                <p>${item.shortDescription}.</p><small>${ScenarioSystem.getDifficultyDisplay(item.difficulty)} &nbsp; / &nbsp; Play through 1949</small>`;
        };
        select.onchange = update;
        update();
        overlay.querySelector('#gate-back').onclick = show;
        overlay.querySelector('form').onsubmit = event => {
            event.preventDefault();
            pendingName = sanitizeName(input.value);
            const seed = overlay.querySelector('#replay-number').value;
            HollywoodMogul.startNewGameWithScenario(select.value, seed ? Number(seed) : undefined);
        };
        overlay.querySelector('#replay-number').oninvalid = e => e.target.parentElement.open = true;
        input.focus({preventScroll:true});
        input.select();
    }
    window.EventBus?.on('game:started', () => {
        hide();
        if (!pendingName) return;
        HollywoodMogul.getGameState().studioName = pendingName;
        pendingName = null;
    });
    function replay(s) {
        show();
        naming();
        const select = overlay.querySelector('#career');
        select.value = s.scenario?.id || 'classic_start';
        select.onchange();
        const input = overlay.querySelector('#studio-name-input');
        input.value = s.studioName;
        input.oninput();
        overlay.querySelector('#replay-number').value = s.runSeed ?? '';
        overlay.querySelector('.gate-seed').open = true;
    }
    return { show, hide, sanitizeName, replay };
})();
