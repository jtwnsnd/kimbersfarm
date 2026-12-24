# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Kimber vs. the Dust Baron**: a digging game with soil judging contests, a boss and an endless mode, for a
player who knows real soil science. The README has the rules. **Every soil fact in `NOTES`, `CLUES`,
`ANSWERS` and `SOIL_NAMES` was checked against USDA or university sources. Check any new one before adding it.**

`retro-arcade-console-guide.md` covers building for the **ELECFREAKS Retro Arcade** console (STM32F401,
MakeCode hardware `hw---stm32f401`, 160x120 screen, 16 colours). **Read it before writing game code.**

## How main.ts is put together

- `playing` gates all gameplay. Menus call `freezePlay()` and then `resumePlay()`.
- `rig` is an invisible 12x14 body that does the collisions. `rigLook` shows her picture, and `talker`
  (fixed near the bottom of the screen) says every line. Text on an invisible sprite doesn't show.
- `updateRig` (50 ms timer) works out contact from the rig's position. Don't use `isHittingTile` for
  this: it flickers between frames and keeps restarting the dig.
- `soilTiles`, `SOIL_WORK`, `SOIL_NAMES` and `SOIL_VALUES` are parallel lists indexed by soil number.
  Finds are tiles too, with a value above 0.
- `mode` is `"site"`, `"boss"` or `"storm"`. `site` is where she is, `siteReached` how far the story got.
- The `site` map is blank walls. `paintSoil()` and `pickSoil()` fill it from `SITE_SOILS` and `SITE_ROWS`,
  4 entries per site, chosen by `recipe` (the site number, or random in the storm).
- `updateDangers` (150 ms timer) handles falling sand, swelling clay and moles from short queues
  (`fallTimes`, `swellTimes`, ...). It never scans the whole map.
- `CLUES` has 8 questions per site. `ANSWERS` has 3 per question, the right one first, 12 letters at most.
- `buildLedges()` lays the storm's rock ledges over the painted soil and keeps their rows and gaps in `ledgeRows`
  and `ledgeGaps`. Each gap is 5 to 9 columns from the last. In the storm no bit breaks rock, sand hangs longer
  and settles after one drop (the ledges force her under it), and `surgeSteps` counts 50 ms steps to the next surge.
- Storm balance was set with an autopilot that finds the gaps and throws clods: about 3 minutes, 4 layers. Holding
  DOWN must die in layer 1 or 2.
- The storm uses its own gear. `leaveStorm()` puts the story gear back, so call it before saving anything.
- Menus and story boxes open only from the `forever` loop, through the `...Pending` flags. Never open one
  from a timer or a button event: MakeCode queues presses while a button event is busy, so the A that closes
  a menu would open it again.
- After moving the camera, wait a frame (`pause`) before opening a story box, or the camera stays put.
- `talker` lines that should stay up go through `sayUntilCleared()`. A plain `sayText(line)` inherits the time
  limit of the line before it and can vanish at once.
- Bubble text wraps at about 16 characters, counting the `> <` markers, so keep menu lines short.

## Sibling projects to copy from

Two finished games for the same console sit next to this folder:

- `../piperquest`: a platformer, the game the guide was written from.
- `../nekoqueenjuniper`: a newer top-down game. Its `CLAUDE.md` records lessons that came after the guide
  (hitboxes, blocking calls in timers, download size). Read it too.

Both have the same layout: `main.ts` and `main.blocks`, generated `images.g.*` and `tilemap.g.*`, and a
`tools/` folder. `check_size.js` and `check_blocks.js` are identical in both and can be copied unchanged.
`tools/build_assets.py` (art and levels from text files) differs per game and needs adapting.

## Commands

```
PUPPETEER_SKIP_DOWNLOAD=1 npm install   # Bash syntax; puppeteer's Chrome download fails and isn't needed
py tools/build_assets.py     # tools/art.txt + tools/levels/*.txt -> images.g.*, tilemap.g.*, palette, tools/preview/*.png
node tools/check_size.js     # console build: room left, biggest pieces -> built/sizes.txt, built/binary.uf2
node tools/check_blocks.js   # checks main.ts still converts to Blocks; lists grey blocks
```

- `built/` must exist before running the check scripts. Don't run them at the same time: both write there.
- Never hand-edit `images.g.*` or `tilemap.g.*`. Rerun `build_assets.py` after changing art, maps or
  tile-drawing code, or after using a new image or tile name in `main.ts`.
- After changing `main.ts`, run `check_blocks.js` and copy `built/main.decompiled.blocks` to `main.blocks`.
- Expected grey blocks: 60 (mostly `settings`, `print` and `fillRect` lines, brightness, volume and the motor pin).
- There are no unit tests or linter. Run both check scripts after every change. They don't play the game: a
  clean conversion doesn't mean the Blocks version behaves like `main.ts`.
- After adding a dependency to `pxt.json`, run the `pxt install --hw stm32f401` one-liner from guide
  section 2 before measuring. It rewrites `pxt.json`, so back that file up and restore it afterwards.
- To flash, put the console in download mode (reset until a USB drive appears) and copy
  `built/binary.uf2` onto it.

## Hard constraints

- **Size budget is about 45 KB.** The browser simulator has no limit, so a game that runs there can
  still not fit. Measure early and often. The big costs are full-screen images (~10 KB each),
  extensions (`controller` alone is ~3 KB), large maps, long strings and repeated code. Make sprite
  variants in code (`flipX`, `replace`) instead of storing them.
- **`check_size.js` is more optimistic than MakeCode's Download.** The live editor built Neko Queen
  Juniper about 18 KB bigger than the local build. Either leave that much room or flash the local
  `built/binary.uf2` instead of using Download.
- **Keep code convertible to Blocks** if it will be opened in the Blocks editor: no early `return` in
  event handlers, no ternaries, no classes, `0 - x` instead of `-x`, and a unique name for every loop
  variable in the file. `settings.*`, brightness, `music.volume()` and `pins.*` always show up grey, so
  keep them in a few small functions.
- **Blocks variables are all shared, and `let x = 0` inside a function is dropped in the conversion** (also
  `false`, `""`, `null` and `[]`), so the old value carries over to the next call. Declare such variables at the
  top of `main.ts` and set them with a plain `x = 0`. `check_blocks.js` fails if one slips in.
- **Blocks ignores capitals in variable names**: `hearts` and `HEARTS` become one variable. Give every variable
  and parameter a name that differs by more than capitals. `check_blocks.js` fails on a clash.
- **`controller.menu.onEvent` disables MakeCode's system menu**, so the game must then offer its own
  volume and brightness controls. Save them as `#volume` (0-255) and `#brightness` (10-100), which
  MakeCode loads at start-up.
- **Saved `settings` are wiped when a game with a different name runs**, except keys starting with `#`.
- **Vibration:** `pins.pinByCfg(DAL.CFG_PIN_VIBRATION)` returns null in the simulator, so null-check it.
  Turn the motor off before every `game.gameOver(...)`, because that screen stops the timers.
- **MakeCode keeps its own copy of an imported project.** After pushing to GitHub, pull in MakeCode
  before clicking Download, or the console gets the old build.
