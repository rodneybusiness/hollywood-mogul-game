/**
 * Which sound goes with what. Everything here follows a real game event or a
 * real click, and none of it knows how a sound is made.
 */
window.AudioIntegration = (() => {
    'use strict';
    const play = (name, volume) => window.AudioSystem.playSFX(name, volume);
    const refresh = () => window.AudioSystem.updateMusicForGameState(window.HollywoodMogul?.getGameState?.());
    let rung = 0, off = [];

    /** One bell for a week's takings, however many cheques there were. */
    function money({ change } = {}) {
        if (!(change >= 10000 || change <= -25000) || performance.now() - rung < 900) return;
        rung = performance.now();
        play(change > 0 ? 'money_positive' : 'money_negative', .8);
    }
    const EVENTS = {
        'game:started': () => { window.AudioSystem.stopMusic(900); play('fanfare'); setTimeout(refresh, 4600); },
        'game:loaded': refresh,
        'era:changed': refresh,
        'time:advanced': () => { play('clock_tick', .7); refresh(); },
        'month:processed': () => play('calendar_flip', .8),
        'financial:updated': money,
        'financial:receivership': () => play('alert_critical'),
        'film:greenlit': () => play('greenlight'),
        'film:readyForDistribution': () => play('phone_ring', .7),
        'achievement:unlocked': () => play('achievement', .8),
        'game:ended': ({ type } = {}) => window.AudioSystem.playMusic(type === 'survived' ? 'success' : 'crisis', 900)
    };
    /** Drawers for the departments, Bakelite for everything else. */
    function click(e) {
        const button = e.target.closest?.('button');
        if (!button || button.id === 'audio-mute-toggle') return;
        if (button.closest('#game-navigation')) play('navigation', .8);
        else play('button_click', .55);
    }

    function init() {
        if (off.length || !window.AudioSystem) return;
        window.AudioSystem.init();
        off = Object.entries(EVENTS).map(([event, act]) => window.EventBus.on(event, act));
        document.addEventListener('click', click);
    }
    function destroy() {
        off.splice(0).forEach(stop => stop?.());
        document.removeEventListener('click', click);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
    return { init, destroy };
})();
