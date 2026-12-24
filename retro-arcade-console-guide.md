# Building a MakeCode Arcade game for the ELECFREAKS Retro Arcade

Everything learned while getting Piper Quest onto the console: the size limit, a settings menu
(sound, brightness, vibration, reset progress), vibration on hits, and how to build and flash.
The code below is ready to copy into a new project's `main.ts`.

---

## 1. The console at a glance

| Thing | Value |
|---|---|
| MakeCode hardware setting | `hw---stm32f401` (the "F4" board in the Download dialog) |
| UF2 family ID | `0x57755a57` (STM32F401) |
| Room for your game | **about 45 KB**. The chip has ~280 KB, and MakeCode's engine takes ~240 KB of it |
| Screen | 160 x 120, 16 colours |
| Extras | speaker, vibration motor (pin set in the bootloader as `PIN_VIBRATION`) |

The browser simulator has no size limit. A game can run fine in the browser and still be too big for
the console. MakeCode's **Download** says "... bytes too big" when it doesn't fit.

---

## 2. Fitting in 45 KB

What cost the most in Piper Quest:

- **Full-screen pictures**: about 10 KB each. Use a plain `scene.setBackgroundColor()` with a few
  scattered decoration tiles instead.
- **Stored pictures**: a 16x16 sprite is about 140 bytes. Make variants in code instead of storing
  copies: `img.flipX()` for a left-facing sprite, `img.replace(fromColour, toColour)` for a recolour,
  and draw simple things (gauges, bars) with `fillRect`.
- **Extensions**: these add up fast. Piper Quest dropped the animation and particle-effect extensions
  (one `game.onUpdateInterval(150, ...)` timer flips sprite frames instead). The **controller**
  extension, which only adds the vibrate block, costs **about 3 KB** (see section 5).
- **Map size and long dialogue strings**.
- **Repeated code**: a helper function called nine times is much smaller than nine copies of a loop.
- **Menus**: speech bubbles (`sprite.sayText`) with `> this <` marking the choice cost almost nothing,
  compared with menu extensions or drawn menu pictures.

Keep a full-size version on another git branch (Piper Quest has `full-edition`) if you want the
browser version to keep everything.

### Checking the size from the command line

Copy `tools/check_size.js` and `tools/check_blocks.js` from the Piper Quest repo into the new
project's `tools/` folder. The project needs a `package.json` like this, plus `npm install`:

```json
{ "dependencies": { "pxt-arcade": "^4.2.1" } }
```

Add `node_modules/`, `pxt_modules/`, `built/`, `.pxt/`, `package.json` and `package-lock.json` to
`.gitignore`, so MakeCode doesn't see them when it imports from GitHub.

```
node tools/check_size.js     # builds for the console chip, prints room left and the biggest pieces
node tools/check_blocks.js   # checks main.ts still converts to Blocks; lists the grey blocks
```

- `check_size.js` downloads the console package the first time (`pxt install --hw stm32f401`) and
  puts `pxt.json` back afterwards. It writes the full size report to `built/sizes.txt`.
- **If you add a dependency to `pxt.json`, install it before measuring.** `check_size.js` only
  installs when the console package is missing:
  ```
  node -e "const p=require('path');require(p.resolve('node_modules/pxt-core/built/pxt.js')).mainCli(p.resolve('node_modules/pxt-arcade'),['install','--hw','stm32f401'])"
  ```
  This rewrites `pxt.json`, so back it up first and restore it afterwards.
- Leave some room: Piper Quest launched with about 5 KB free and ended with 1.2 KB.
- An almost empty project (just the code in section 7) shows about 89 KB free. That number shrinks
  quickly, because each engine feature you use (tilemaps, physics, effects) brings its own code with
  it. Measure early and often rather than trusting the starting number.

---

## 3. The built-in menu is gone once you use the MENU button

As soon as the game has `controller.menu.onEvent(...)`, MakeCode's own system menu (which holds
**volume** and **brightness**) no longer opens. Your game has to offer those itself, or there is
no way to change them on the console. (Piper Quest's first console build had no working sound
control because of this.)

The good news: MakeCode's system menu saves them under **`#volume`** (0-255) and
**`#brightness`** (10-100) and **loads both automatically at start-up**, even when your game replaces
the menu. Save under those same names and you never need loading code.

---

## 4. Saved data (`settings`)

- `settings.writeNumber / readNumber / exists / remove` survive power-off.
- **Saved data is wiped when a game with a different name runs.** The scope is
  `control.programName()`. Flashing another game and then yours again is a manual "reset everything".
  Keys starting with `#` (volume, brightness) are system keys and survive.
- The best score from `info` / `game.gameOver` is stored under **`"high-score"`**. Remove it with
  `settings.remove("high-score")`.
- `settings` has no Blocks, so it shows as grey JavaScript blocks in the Blocks editor. Expected.

---

## 5. Vibration

The motor's pin is set in the bootloader as `PIN_VIBRATION`. The official way is the **controller**
extension's `controller.vibrate(ms)` block. It does exactly this inside:

```ts
vibrationPin = pins.pinByCfg(DAL.CFG_PIN_VIBRATION);
vibrationPin.digitalWrite(true)   // ...and false again when the time is up
```

**If you have room (about 3 KB):** add `"controller": "*"` to `dependencies` in `pxt.json` and use
`controller.vibrate(250)`. It's a proper block and nothing else is needed.

**If you don't have room:** do the same thing yourself (code in section 7). This costs almost nothing.
It reads the same bootloader pin, so it's not a hard-coded pin number.
- `pins.pinByCfg` returns `null` when a board has no motor (and in the simulator), so always check
  `if (motor)` before using it.
- Something has to switch it off: Piper Quest uses its existing 150 ms timer.
- **Switch the motor off before every `game.gameOver(...)`.** The game-over screen stops your
  timers, so a motor that was on keeps running.

---

## 6. Blocks rules (if a kid will open it in Blocks)

Code that stays convertible to Blocks:
- No early `return` inside event handlers; no ternaries (`a ? b : c`); no classes.
- Write `0 - x` instead of `-x` for variables.
- Loop variables need unique names across the file (`index`, `index2`, `index3`...).
- Use `sprite.tilemapLocation().getNeighboringLocation(dir)` and `tiles.tileAtLocationIsWall`.
  (`tiles.locationInDirection` and `sprites.setDataNumber` don't exist.)
- `settings.*`, `screen.setBrightness`, `screen.brightness`, `music.volume()` and `pins.*` have no
  Blocks and show up grey. Keep them inside a few small, well-commented functions.
- Run `node tools/check_blocks.js` and read the list of grey blocks after every change.

---

## 7. Drop-in code: settings menu + vibration

Paste this into a new `main.ts`. It gives:

- A reusable `chooseOption` speech-bubble menu (UP/DOWN, A picks, B goes back = -1).
- `settingsMenu`: **SOUND** 0-8, **BRIGHTNESS** 1-10, **VIBRATION** on/off, **RESET PROGRESS** (asks
  first). UP/DOWN picks a line, LEFT/RIGHT changes it, A or B goes back. The selected line is marked
  `< like this >` to hint that left/right changes it.
- A pause menu on MENU with RESUME / SETTINGS / RESTART / MAIN MENU.
- `buzz(ms)` for vibration, called from `hurtPlayer()`.

Replace `unlockedLevel`, `startGame()`, `mainMenu()` and `hurtPlayer()` with your game's own.
This exact code builds for the console and converts to Blocks, with 18 grey blocks (all `settings`,
brightness, volume and pin lines).

```ts
namespace SpriteKind {
    export const MenuItem = SpriteKind.create()
}

let playing = false
let unlockedLevel = 1
let vibrationOn = true
let motor: DigitalInOutPin = null
let buzzUntil = 0
let safeUntil = 0
let player: Sprite = null

// ---------- saving ----------
function loadProgress () {
    if (settings.exists("unlocked")) {
        unlockedLevel = settings.readNumber("unlocked")
    }
}

function saveProgress () {
    settings.writeNumber("unlocked", unlockedLevel)
}

// Lock the levels again and forget the best score
function resetProgress () {
    unlockedLevel = 1
    saveProgress()
    settings.remove("high-score")
}

// ---------- vibration ----------
// Uses the motor pin the bootloader reports (PIN_VIBRATION).
// null when there is no motor, e.g. in the simulator.
function loadVibration () {
    motor = pins.pinByCfg(DAL.CFG_PIN_VIBRATION)
    if (settings.exists("vibrate")) {
        vibrationOn = settings.readNumber("vibrate") == 1
    }
}

// Shake the console for about ms milliseconds
function buzz (ms: number) {
    if (motor) {
        motor.digitalWrite(true)
        buzzUntil = game.runtime() + ms
    }
}

// Called by the timer below: switch off once time is up
function stopBuzz () {
    if (buzzUntil > 0 && game.runtime() >= buzzUntil) {
        motorOff()
    }
}

// The game over screen stops timers: call this before game.gameOver
function motorOff () {
    if (motor) {
        motor.digitalWrite(false)
    }
    buzzUntil = 0
}

game.onUpdateInterval(150, function () {
    stopBuzz()
})

// ---------- menus ----------
// Wait until every button is let go, so one press only counts once
function waitForRelease () {
    while (controller.A.isPressed() || controller.B.isPressed() || controller.up.isPressed() || controller.down.isPressed() || controller.left.isPressed() || controller.right.isPressed() || controller.menu.isPressed()) {
        pause(20)
    }
}

// Speech-bubble list. Returns the number picked (0 = first), or -1 for B.
function chooseOption (options: string[], top: number): number {
    waitForRelease()
    let items: Sprite[] = []
    for (let index = 0; index <= options.length - 1; index++) {
        let item = sprites.create(image.create(1, 1), SpriteKind.MenuItem)
        item.setFlag(SpriteFlag.RelativeToCamera, true)
        item.setPosition(80, top + index * 14)
        items.push(item)
    }
    let selected = 0
    let choice = -2
    let moved = true
    while (choice == -2) {
        if (moved) {
            moved = false
            for (let index2 = 0; index2 <= options.length - 1; index2++) {
                if (index2 == selected) {
                    items[index2].sayText("> " + options[index2] + " <")
                } else {
                    items[index2].sayText(options[index2])
                }
            }
        }
        if (controller.up.isPressed() && selected > 0) {
            selected += -1
            moved = true
            waitForRelease()
        } else if (controller.down.isPressed() && selected < options.length - 1) {
            selected += 1
            moved = true
            waitForRelease()
        } else if (controller.A.isPressed()) {
            choice = selected
            waitForRelease()
        } else if (controller.B.isPressed()) {
            choice = -1
            waitForRelease()
        }
        pause(20)
    }
    sprites.destroyAllSpritesOfKind(SpriteKind.MenuItem)
    return choice
}

// SOUND, BRIGHTNESS, VIBRATION, RESET PROGRESS.
// #volume and #brightness are MakeCode's own names: it reloads them at start-up.
function settingsMenu (top: number) {
    waitForRelease()
    let items2: Sprite[] = []
    for (let index3 = 0; index3 <= 3; index3++) {
        let item2 = sprites.create(image.create(1, 1), SpriteKind.MenuItem)
        item2.setFlag(SpriteFlag.RelativeToCamera, true)
        item2.setPosition(80, top + index3 * 14)
        items2.push(item2)
    }
    let soundLevel = Math.round(music.volume() / 32)
    let lightLevel = Math.round(screen.brightness() / 10)
    let selected2 = 0
    let done = false
    let changed = true
    while (!(done)) {
        if (changed) {
            changed = false
            let lines = ["SOUND " + soundLevel + "/8", "BRIGHTNESS " + lightLevel + "/10", "VIBRATION OFF", "RESET PROGRESS"]
            if (vibrationOn) {
                lines[2] = "VIBRATION ON"
            }
            for (let index4 = 0; index4 <= 3; index4++) {
                if (index4 == selected2) {
                    items2[index4].sayText("< " + lines[index4] + " >")
                } else {
                    items2[index4].sayText(lines[index4])
                }
            }
        }
        let step = 0
        if (controller.left.isPressed()) {
            step = -1
        } else if (controller.right.isPressed()) {
            step = 1
        }
        if (controller.up.isPressed() && selected2 > 0) {
            selected2 += -1
            changed = true
            waitForRelease()
        } else if (controller.down.isPressed() && selected2 < 3) {
            selected2 += 1
            changed = true
            waitForRelease()
        } else if (step != 0 && selected2 < 3) {
            changed = true
            if (selected2 == 0) {
                soundLevel = Math.constrain(soundLevel + step, 0, 8)
                music.setVolume(soundLevel * 32)
                settings.writeNumber("#volume", music.volume())
                music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
            } else if (selected2 == 1) {
                // never 0, so the screen can't go black
                lightLevel = Math.constrain(lightLevel + step, 1, 10)
                screen.setBrightness(lightLevel * 10)
                settings.writeNumber("#brightness", lightLevel * 10)
            } else {
                vibrationOn = !(vibrationOn)
                if (vibrationOn) {
                    settings.writeNumber("vibrate", 1)
                    buzz(150)
                } else {
                    settings.writeNumber("vibrate", 0)
                }
            }
            waitForRelease()
        } else if (controller.A.isPressed() && selected2 == 3) {
            done = true
            sprites.destroyAllSpritesOfKind(SpriteKind.MenuItem)
            if (chooseOption(["NO, KEEP IT", "YES, RESET"], top) == 1) {
                resetProgress()
                music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground)
            }
        } else if (controller.A.isPressed() || controller.B.isPressed()) {
            done = true
            waitForRelease()
        }
        pause(20)
    }
    sprites.destroyAllSpritesOfKind(SpriteKind.MenuItem)
}

function mainMenu () {
    playing = false
    let picking = true
    while (picking) {
        let choice = chooseOption(["PLAY", "SETTINGS"], 62)
        if (choice == 1) {
            settingsMenu(62)
        } else if (choice == 0) {
            picking = false
            startGame()
        }
    }
}

// MENU pauses (this replaces MakeCode's built-in menu)
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    if (playing) {
        pauseMenu()
    }
})

function pauseMenu () {
    playing = false
    // freeze your game here (stop sprites, controller.moveSprite(player, 0, 0) ...)
    let choice2 = chooseOption(["RESUME", "SETTINGS", "RESTART", "MAIN MENU"], 46)
    while (choice2 == 1) {
        settingsMenu(46)
        choice2 = chooseOption(["RESUME", "SETTINGS", "RESTART", "MAIN MENU"], 46)
    }
    if (choice2 == 2) {
        startGame()
    } else if (choice2 == 3) {
        mainMenu()
    } else {
        playing = true
        // unfreeze your game here
    }
}

// ---------- your game ----------
function startGame () {
    playing = true
    // set up the level here
}

// Call this whenever the player gets hit
function hurtPlayer () {
    if (playing && game.runtime() > safeUntil) {
        safeUntil = game.runtime() + 1500
        info.changeLifeBy(-1)
        scene.cameraShake(4, 300)
        if (vibrationOn) {
            buzz(250)
        }
        music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground)
    }
}

info.onLifeZero(function () {
    motorOff()
    game.gameOver(false)
})

// ---------- start-up ----------
loadProgress()
loadVibration()
mainMenu()
```

Menu layout notes: rows are 14 px apart; with 4 rows start at y = 46 to 62 so they fit on the 120 px
screen. `chooseOption` destroys every `MenuItem` sprite when it finishes, so if a menu opens another
menu (like the reset confirmation), clear the first menu and don't draw it again afterwards.

---

## 8. Getting the game onto the console

**From MakeCode (arcade.makecode.com):**
1. Import the GitHub repo, or open the existing project and **pull** the latest from GitHub.
   **Gotcha:** MakeCode keeps its own copy of an imported project. If you push to GitHub and then
   click Download without pulling, you get the *old* game. (This happened: the console was still
   running the build without SETTINGS, and it looked like the new features were broken.)
2. Click **Download**, pick the Retro Arcade / F4 hardware, and copy the file to the console.

**Straight from the command line (skips MakeCode):**
1. `node tools/check_size.js` also writes the console build to `built/binary.uf2`.
2. Plug the console into USB and put it into download mode (press or double-press reset until a USB
   drive appears).
3. Drag `binary.uf2` onto that drive. The console restarts into the game.

To check a `.uf2` really is a console build, the family ID in each 512-byte block should be
`0x57755a57`.

---

## 9. Troubleshooting checklist

| Symptom | Check |
|---|---|
| New menu items missing on the console | It's running an old build. Pull in MakeCode, or flash `built/binary.uf2` directly |
| No sound | Open SETTINGS: is SOUND 0/8? Press RIGHT and listen for the chime. Without a SETTINGS menu there's no way to change volume (section 3) |
| No vibration | Is VIBRATION ON? Toggling it on should buzz. If it never buzzes, `pins.pinByCfg(DAL.CFG_PIN_VIBRATION)` returned null: try the official `controller.vibrate` block |
| Motor keeps running on game over | `motorOff()` wasn't called before `game.gameOver` |
| "... bytes too big" on Download | Run `check_size.js` and look at the biggest pieces (section 2) |
| Progress won't go away | SETTINGS > RESET PROGRESS, or flash a different game, then this one again |
| Grey blocks in the Blocks editor | Expected for `settings`, brightness and pins; anything else breaks a rule in section 6 |
