# Art and sound

How the pictures and the music were made, how to change them, and what to declare when the game goes on sale. The credits that ship with the game are in [assets/CREDITS.txt](../assets/CREDITS.txt).

## What ships

| | Where | Files | Size |
|---|---|---:|---:|
| One-sheets | `assets/images/posters` | 155 | 7.7 MB |
| Press photographs | `assets/images/press` | 83 | 2.7 MB |
| Portraits, trailer and newsreel footage, scene paintings, billboards | `assets/art` | 28 | 10.3 MB |
| Music and effects | `assets/audio` | 25 | 7.8 MB |
| Typefaces | `assets/fonts` | 19 | 0.5 MB |

The title page needs 2.6 MB. Everything else loads the first time a scene asks for it.

The files in `assets/art` and `assets/audio` are scripts, each holding a pack of pictures or a record as text. That is deliberate. A browser won't hand a page opened from disk the pixels of an image or the bytes of a sound file, and this game has to run from a double-click. `js/gfx/art-bank.js` loads a pack when something calls `ArtBank.need('reel-noir')`.

## Pictures

Every picture except the front of the Palace came from Z-Image Turbo, an open image model under the Apache License 2.0, at eight steps with a fixed seed. [art-prompts.jsonl](art-prompts.jsonl) holds the prompts in the order they were sent, 792 in all, including the ones whose results were thrown away. The generator behind `assets/images/palace.webp` was not recorded when that painting joined the repository. Establish it before a legal review. The blackout version, `scene-palace-dimout`, was made from the same painting.

To add a one-sheet:

1. Generate a square painting with no lettering. The poster prompts in the log are the house style. Keep people adult, clothed and unlike anyone famous.
2. Save it as `MASTERS/posters/<title-slug>.webp`. The slug is the film's title in lower case with hyphens, as `OneSheet.painting` works it out.
3. Run `python3 scripts/pack-art.py MASTERS posters`. It needs Pillow and numpy. It rewrites every poster in the folder, the billboard pack and the ink colors in `js/data/sheet-inks.js`, so keep all the masters together.

The game sets the lettering itself, in period type, from the film's title, cast and genre (`js/ui/one-sheet.js`). `pack-art.py` also packs portraits, footage, newsreels, press photographs and scenes. `--depth` takes a folder of grey depth maps, which give the camera moves their parallax. Any depth estimator will do. These came from MiDaS.

## Sound

The score is original. `scripts/sound/tunes.py` spells the melodies out note by note, `band.py` arranges and performs them, `foley.py` makes the effects and `record.py` presses everything as MP3. None of the four ships with the game.

```sh
apt install fluidsynth musescore-general-soundfont ffmpeg
pip install numpy scipy
python3 scripts/sound/record.py                # everything, about two minutes
python3 scripts/sound/record.py menu house     # just those two
```

`js/systems/audio.js` decides what plays when. A change of era changes the records on the office radio.

## When the game goes on sale

The pictures, the score, the code and much of the writing were made with generative AI. Both stores ask.

- **itch.io**: answer yes in the AI Disclosure section of the project's edit page, and say so in the description as well. The [quality guidelines](https://itch.io/docs/creators/quality-guidelines) ask for both.
- **Steam**: the content survey counts art and sound made during development as pre-generated content, and much of the answer appears on the store page. [Valve reworded the form in January 2026](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/) to cover what players see and hear. The game generates nothing while it runs.

Read the current wording on both forms before you submit. Ask counsel how far copyright protects generated art, since that affects what you can stop others from copying.
