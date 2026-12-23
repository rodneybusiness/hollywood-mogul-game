# Hollywood Mogul · Studio Edition

*A record of the first Studio Edition build. The art, sound, news and event writing have been replaced since. See the [changelog](../CHANGELOG.md).*

## What should the player remember?

The director she kept hiring. The picture the preview audience misunderstood. The second week in the theaters when she bet her payroll on more prints. Which of those bets changed the studio she ran in 1949?

## Diagnosis at 5213f38

I played and inspected the public main build, traced its browser entry points, then ran its simulated strategies. A direct visit to the dashboard's Scripts route threw because ScriptLibrary.getAvailableScripts didn't exist. Other clicks used a second renderer. The tutorial asked for 13 steps and described play through 2010. The production model supports 1933–49. The menu expected a save-slot API the game didn't supply. The studio helper exported a different name from the one the dashboard called. Trophy display and talent functions in the dashboard were empty. The menu and all four corners of the dashboard asked for attention before a player had made a picture.

Three baseline seeds per strategy gave three bankruptcies for inaction, three for random play, three survivors for cautious play, two for prestige, and three for an exploit strategy. Every survivor produced exactly 98 films. Prestige survivors ended with $24.3–25.7M. The cautious ones had $13.0–13.8M. The exploit finished with $375–453K cash, on borrowed money. Small sample. These are scripted runs, with timers disabled and no judgment about writing, taste or pacing. The economic model already distinguished some strategies. It was possible to run the harness without ever encountering the broken Scripts button.

## Plan in priority order

1. Make every route into play work. Open a studio in one form, use the real calendar, fund a picture from a single market and resume the exact studio. Keep old saves readable. Never silently skip a required decision.
2. Make the film the unit of play. Compare story, time and cash at risk. Price the people and production approach before committing. Put an actual scene in front of the player. Keep a record of the choice.
3. Give money a dramatic clock. A screening can cost the studio the time or cash needed to open. Separate ticket sales, rentals, sale proceeds and profit. Let a small release earn an expansion. Make payroll and debt visible between receipts.
4. Give a studio a memory. Keep posters, decisions, careers, awards and results discoverable. A hit can produce a sequel, a regular collaborator or the wrong lesson for the next season. Revisit each picture.
5. Replace click-through instruction with guidance at the decision. Respect small screens, keyboard play, reduced motion and offline use. Give the desk, shooting script, theater and trade paper different visual roles.
6. Challenge the result with a fresh browser, device-sized layouts, an unattended multi-strategy matrix, saved careers and players making decisions through the UI. Preserve the previous solvency tests. Count test runs separately from human play.

## Human test still needed

Give five first-time players the game with a blank profile. Observe their first unassisted release, then ask each to reconstruct an outcome and predict how a different release would have changed it. Ask them the next day which film they remember and what they would do differently. If fewer than four can explain a real tradeoff, revise that choice before adding more content. Compare voluntary second-film starts, time spent waiting and decision recall against the old build. “100×” is a creative ambition. There is no measured multiplier for fun.

## Implemented in this build

- The office owns navigation, script holds, the work queue, credit terms and picture history. The title has seven starting positions, an optional replay number and a real career saved in the cutting room. Art includes a premiere scene and eighteen reusable lobby illustrations.
- Each script can be priced before commitment. The estimate includes the shoot, booked artists, Production Code revisions, overhead, loan payments and a limited opening. Shoot duration responds to the script, plan and facilities. House talent learns from finished work. Paid and contracted players have distinct cost profiles.
- There are 25 on-set problems, 148 title-specific preview scenes with 337 choices, 12 reusable scenes with 28 choices, and eight director projects with 16 more choices. The 41 retakes are included. A director whose cut you back can send a script for six monthly deliveries. A studio override can save two weeks. It costs seven reputation points and a year without that director.
- Booking estimates use a distribution of press and audience responses. Release dates, season, rivals, screenings, cast, technology, expansion and financing terms affect actual results. A closed theatrical run compares an alternative release with the same underlying reactions. Ticket sales and receipts are distinct. A final December booking cannot count a January rental.
- The office, historical archive, newspaper, awards and retrospective use the player’s films. Studio results can be revisited by year, artist and ballot. Informational news no longer interrupts every fast-forward. Required choices still interrupt. A save carries the unresolved decisions and random streams.
- The default source entry and the single-file export use the same script order. The export needs no network. Prior audits in this repository refer to earlier builds. Local save storage can vary by browser and file path. Export a backup before moving files.

## Observed results

The release candidate passed 356 automated tests in 18 suites. Each of seven scenarios could start, navigate all eight departments and sign its first production in offline Chromium. Screen widths ranged from 320 to 1360 pixels. The cutting-room opening restored the same July 16 date in Los Angeles, New York and Tokyo time zones. The tests include slot migration, replay, a title shortcut that does not consume a manual slot, and saved blocking decisions.

The standalone HTML was played through Chromium with a scripted policy and replay number 19330923. The policy fills two production slots when its cash cushion allows, chooses by quality minus cost divided by 6,500, alternates edit choices, and favors limited openings. It uses default casts and the first enabled incident response. Three end-to-end runs produced these results.

| Shooting policy | Films finished | Oscars | Cash in January 1950 | Closed runs at a loss |
|---|---:|---:|---:|---:|
| Quickie | 104 | 13 | $7,051,676 | 4 of 103 |
| Studio | 94 | 16 | $4,549,362 | 8 of 94 |
| Rehearsals | 86 | 26 | $1,731,340 | 11 of 86 |

The number of shootings approved and cuts made can exceed the number finished when time runs out. Opening dates, production demands and projects diverge after each decision. This is one matched starting condition. It cannot establish an optimal policy.

Separate headless simulations used five seeds per strategy. Cautious play survived 5/5 and prestige play 4/5. Random action, inaction and the exploit survived 0/5 each. All 25 reported zero harness errors. These runs deliberately omit the manual editing and on-set decision paths.

### Matched opening check

Run `python3 scripts/compare-cuts.py --file dist/Mogul.html` after the offline build. The script reloads the same in-game save for each of six branches. Limited runs stay at 100 theaters.

| Ending | Release week | Limited net | Wide net | Sale net |
|---|---:|---:|---:|---:|
| Inez Stone | 37 | $73,420 | $109,149 | −$17,951 |
| Max Nye | 35 | $56,064 | $100,197 | −$24,251 |

The earlier wide release led in projected net by $573. It ultimately earned $8,952 less on the film but held $11,048 more cash at its own earlier closing. The later date crossed a $20,000 payroll. Comparing the two cash balances at the same calendar date could reverse that difference. This is a live trade between timing, craft and a working relationship.

[Run records](STUDIO-RESULTS.json) include all campaigns and six preview branches. The browser tests use Playwright, DOM actions and state reads. Human play, native Safari, physical phones and historical market calibration remain unverified. The longest scripted runs still require many interventions. Observe boredom and second-picture starts before expanding the era.
