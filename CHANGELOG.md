# Changelog

## Unreleased

### On screen
- **The lot.** The studio is a living 3D place behind every page, drawn from
  the books. Stages appear when you buy them and burn a red lamp when they
  shoot. The hills fill up from 1933 to 1949, and the billboard carries
  whatever you have in theaters.
- **One-sheets.** 155 painted posters, one for every script you can be offered,
  lettered in period type from the title, cast and genre.
- **Faces.** 130 portraits, with a casting note on everyone.
- **Trailers.** Each picture gets one, cut from its own genre, star, copy and
  preview card, and run at the Palace. Color stock if you paid for it.
- **Pinnacle News.** A monthly reel of your books and the other lots. The
  yearbook runs one for every finished year.
- **Occasions.** Opening night, the Academy's evening, the four turning points
  of the period and the last screen each have a painted scene.
- **The cutting room.** Every ending is a choice between trims of film, with a
  preview card back from a real town.
- Fifty production events, seven crises and twenty-five set scenes arrive as a
  press photograph and a short story, with what each choice will do.

### Sound
- An original score for a period band, thirty-three effects, and music cut to
  the trailers. Mute and the three volume controls now act on whatever is
  playing. Before this they never reached the score.

### At the desk
- One production board shows your pictures and the rival openings on the same
  calendar, beside the week's *Coast Record*.
- 119 dated dispatches replace the old event windows. Rivals have 283 titles
  and a trade wire of their own.
- Phones, tablets and short windows have layouts of their own.

### Fixed
- The arrival of television multiplied everyone's ticket sales by 1.85. It now
  takes 15 percent off. The 1946 boom multiplied them by 2.25. It now adds 25
  percent.
- Seven production events could never fire.
- Recasting changes the name on the poster, replacing a director changes who
  directs, and calling off a picture ends it.
- Several choices that used to be free now cost what they say. Opening without
  a seal takes 25 percent off the draw. Keeping an accused writer takes 10.
- A news item no longer moves the dice for everything after it.
- Replacing or deleting a saved studio is asked in the game's own window. The
  browser's box is refused inside an embedded page, and the save was then
  dropped without a word. A browser that won't store anything is reported on
  the title page.
- "King Kong's Wrath" is now "The Great Ape", and the logline of "The Mark of
  the Fox" no longer says Zorro. The roster is filed under the invented names.
  Until now each entry still carried the name of the star behind it, and notes
  on that star's real career. Those are in docs/FICTIONALIZATION-MAP.md now.
- Eleven news items corrected against sources, among them the age of the Code,
  Sergeant York's company at his premiere, the number of set decorators and
  the length of "The Lost Weekend". docs/NEWS-SOURCES.md sets every dated line
  beside its source and marks the sixteen details that have none.

### Removed
- Six scripts the page never loaded, about 6,700 lines of unused style and
  about fifty functions with no caller.
- The eighteen shared lobby illustrations, now that each picture has its own.
- The `audio/` folder, four notes about a synthesized score that is gone.

## v3.0.0 — "The Golden Age" (2026-07)

The commercial release build. Highlights of the 2.x → 3.0 program
(full engineering record: docs/AUDIT-REPORT.md → docs/ROADMAP.md):

- **Scope**: the campaign is now the deep 1933–1949 arc, ending in a
  scored, epilogue-driven finale at January 1950.
- **The game is winnable, dangerous, and tuned** — a permanent economy
  simulation gates every balance change (passivity dies, skilled play
  compounds, no dominant strategy, no early money-cap).
- **History has teeth**: 151 historical events all carry mechanical
  consequences (genre currents, cost climates, the Paramount Decree,
  a real pre-Code window, HUAC choices with lasting fallout).
- **All studio personnel and film titles are fictional** era-authentic
  creations; the history is real (docs/FICTIONALIZATION-MAP.md).
- **Sound**: a generative period score with era transitions, plus full
  action SFX; volume/mute honored.
- **Replayability**: per-run script markets, shifting talent debuts,
  7 scenarios, conduct-aware endings, obtainable achievements.
- **Presentation**: title screen, studio naming, pinned action bar,
  animated money HUD, fully offline (self-hosted fonts).
- **Stability**: unified simulation pipeline, save format v3 with
  migration from v2, receivership instead of instant bankruptcy,
  global error boundary with copyable bug reports.
