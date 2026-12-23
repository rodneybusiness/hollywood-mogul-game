#!/usr/bin/env python3
"""Repeatable full campaigns via Chromium. Optional dependency: playwright.

The driver reads quotes, then uses the page's own controls to commit choices.
It plays both soundstage slots, the default team, and a limited opening. The
opening hand is fixed across approaches. No career state is injected.
"""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('--file', default='index.html')
cli.add_argument('--exe', default=None)
cli.add_argument('--seed', type=int, default=19330923)
cli.add_argument('--scenario', default='classic_start')
cli.add_argument('--plan', choices=['classic', 'lean', 'atelier', 'all'], default='all')
cli.add_argument('--screenshot-dir', type=Path)
args = cli.parse_args()
plans = [args.plan] if args.plan != 'all' else ['classic', 'lean', 'atelier']

# Each iteration yields for queued modals and office refreshes. Running in
# batches avoids thousands of browser IPC round trips in a single career.
ACT = r"""async plan => {
    const q = t => document.querySelector(t);
    const all = t => Array.from(document.querySelectorAll(t));
    const s = HollywoodMogul.getGameState();
    const log = window.driver ??= {cuts:0, bookings:0, approvals:0, steps:0, clicks:0};
    for (let i = 0; i < 24; i++) {
        const panel = q('.modal-overlay:not(.hidden), dialog[open]');
        let button;
        if (panel?.matches('.stage') && !panel.querySelector('button')) {
            // The curtain is still up while the painting loads.
            if ((log.waited = (log.waited || 0) + 1) > 4000) throw new Error('The stage never opened');
            await new Promise(done => setTimeout(done, 25));
            i--;
            continue;
        }
        if (panel) {
            if (q('[data-approve]')) {
                q('[data-key=approach][data-id=' + plan + ']').click();
                button = q('[data-approve]:enabled');
                log.approvals++;
            } else if (q('[data-take]')) {
                button = all('[data-take]:enabled')[log.cuts % 2] || q('[data-take]:enabled');
                log.cuts++;
            } else if (q('.release-desk')) {
                button = q('[data-release=limited]:enabled') || q('[data-release=wide]:enabled')
                    || q('[data-release=states_rights]:enabled') || q('[data-close]');
                if (button?.hasAttribute('data-release')) log.bookings++;
            } else {
                button = panel.querySelector('button:enabled:not(.modal-close)');
            }
        } else if (s.gameEnded) {
            const rows = s.completedFilms.map(f=>ReleaseDesk.report(f)).filter(r=>r?.complete);
            return {plan, seed:s.runSeed, end:s.endingType, year:s.gameYear, cash:s.cash,
                films:s.stats.filmsProduced, letters:s.completedFilms.filter(f=>f.letter).length,
                promisesKept:s.completedFilms.filter(f=>f.letter?.kept).length, oscars:s.stats.oscarsWon, closed:rows.length,
                losses:rows.filter(r=>r.net<0).length, ...log};
        } else {
            if (s.activeFilms.length < 2 && !s.completedFilms.some(f=>!f.distribution)
                && !Screening.pending(s).length) {
                const rank = offer => offer.quote.quality - offer.quote.cost / 6500;
                const picks = s.availableScripts.filter(x=>x.available!==false && !x.optioned)
                    .map(x=>({ x, quote:ProductionSystem.quotePackage(x.id,{ approach:plan }) }))
                    .filter(({quote:t})=>t.success && t.cashAfter>s.monthlyBurn*4
                        && +s.currentDate + t.weeks * 604800000 < +new Date(1950,0,1))
                    .sort((a,b)=>rank(b)-rank(a));
                if (picks.length) {
                    q('[data-section=scripts]').click();
                    button = all('#scripts-section .greenlight-btn').find(x=>x.dataset.scriptId===picks[0].x.id);
                    if (!button) throw new Error('Offer not in market');
                }
            }
            if (!button) { log.steps++; button = q('#btn-next'); }
        }
        if (!button) throw new Error('No action in ' + panel?.innerText.slice(0,300));
        button.click();
        log.clicks++;
        await Promise.resolve();
        await Promise.resolve();
    }
    return null;
}"""


def play(browser, plan):
    page = browser.new_page(viewport={'width': 1260, 'height': 850})
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('requestfailed', lambda req: errors.append(req.url[:100]))
    page.context.set_offline(True)
    page.goto(Path(args.file).resolve().as_uri())
    page.click('#new-studio')
    page.fill('#studio-name-input', 'Perpetual Pictures')
    page.select_option('#career', args.scenario)
    page.click('.gate-seed summary')
    page.fill('#replay-number', str(args.seed))
    page.click('#found-studio')
    first_deal = page.evaluate("HollywoodMogul.getGameState().availableScripts.map(x=>x.title)")
    for _ in range(150):
        result = page.evaluate(ACT, plan)
        if result:
            break
    if not result:
        raise RuntimeError('Career did not finish within 3,600 steps')
    assert result['seed'] == args.seed and result['cuts'] > 0 and result['bookings'] > 0, result
    page.wait_for_selector('#game-over-screen:not(.hidden)')
    page.locator('#game-over-screen .o-link[data-retrospective]').click()
    page.wait_for_selector('dialog[open]')
    if args.screenshot_dir:
        args.screenshot_dir.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=args.screenshot_dir / (plan + '.jpg'))
    page.keyboard.press('Escape')
    page.click('#btn-replay')
    assert page.input_value('#replay-number') == str(args.seed)
    assert page.input_value('#career') == args.scenario
    page.click('#found-studio')
    assert first_deal == page.evaluate("HollywoodMogul.getGameState().availableScripts.map(x=>x.title)")
    assert not errors, errors
    print(json.dumps(result), flush=True)
    page.close()


with sync_playwright() as playwright:
    engine = playwright.chromium.launch(executable_path=args.exe)
    try:
        for plan in plans:
            play(engine, plan)
    finally:
        engine.close()
