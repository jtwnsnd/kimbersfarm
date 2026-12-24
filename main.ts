// Kimber vs. the Dust Baron: drill through real soil layers, win soil judging
// contests, and take back the world's topsoil.

namespace SpriteKind {
    export const Barn = SpriteKind.create()
    export const Helper = SpriteKind.create()
    export const MenuItem = SpriteKind.create()
    export const DustBall = SpriteKind.create()
    export const Vacuum = SpriteKind.create()
}

// =========================================================
//  THINGS TO TRY CHANGING
// =========================================================
let DRIVE_SPEED = 65
let FLY_SPEED = 80
let GRAVITY = 320
let START_TANK = 700
let TANK_STEP = 300
let START_HOPPER = 8
let HOPPER_STEP = 6
let FULL_HEARTS = 3
let BIT_PRICE = 120
let TANK_PRICE = 90
let HOPPER_PRICE = 75
// how long dug clay takes to swell shut, in milliseconds
let SWELL_TIME = 20000
let CONTEST_SECONDS = 20
// how often each rival gets a question right, out of 100
let RIVAL_SKILL = [50, 60, 70]
let VACUUM_HEALTH = 6
// The Dust Storm: its speed, how much faster each layer makes it, seconds between
// surges, and how long a streak of finds lasts
let STORM_START = 8
let STORM_GAIN = 2
let SURGE_SECONDS = 20
let STREAK_SECONDS = 4
// The first row of soil and of bedrock. One tile is 2 inches of soil.
let GROUND_ROW = 4
let ROCK_ROW = 43

// These lists go together: number 0 is topsoil, 1 is sand, and so on
let SOIL_WORK = [18, 18, 66, 40, 76, 180, 24, 44, 44, 52, 70, 14, 40, 20, 20]
let SOIL_NAMES = ["A: dark topsoil, full of life", "E: pale and washed out", "B: sticky clay subsoil", "Gray with rust spots: soggy!", "C: barely changed, stony", "R: solid bedrock", "Humus! It's rich in nitrogen", "Feldspar! It holds potassium", "Lime! It raises soil pH", "Rock phosphate! Phosphorus", "A geode! Fancy.", "O: rotting needles and leaves", "B: rusty with iron and humus", "A field note!", "A fuel can!"]
let SOIL_VALUES = [0, 0, 0, 0, 0, 0, 10, 20, 25, 40, 90, 0, 0, 0, 0]
let soilTiles = [assets.tile`topsoil`, assets.tile`sand`, assets.tile`clay`, assets.tile`gley`, assets.tile`stony`, assets.tile`rock`, assets.tile`humus`, assets.tile`feldspar`, assets.tile`lime`, assets.tile`phosphate`, assets.tile`geode`, assets.tile`litter`, assets.tile`rusty`, assets.tile`note`, assets.tile`fuelCan`]

// Each site has 4 layers above the bedrock: which soil, and its first row
let SITE_NAMES = ["1 PRAIRIE", "2 PINE WOODS", "3 CLAY FLATS", "4 THE LAIR"]
let SITE_SOILS = [0, 2, 4, 4, 11, 1, 12, 4, 0, 2, 2, 4, 0, 1, 2, 4]
let SITE_ROWS = [5, 14, 28, 36, 5, 7, 20, 30, 5, 9, 20, 37, 5, 10, 19, 29]
let NOTE_ROWS = [10, 23, 36]
let BIT_NAMES = ["IRON", "STEEL", "CARBIDE", "DIAMOND"]

// Three field notes for each site
let NOTES = ["Gritty means sand. Smooth like flour means silt. A long ribbon means clay.", "Grass roots built this thick, dark, fertile topsoil. Soil like this is a Mollisol.", "B horizons catch clay from above. Shiny clay films are the proof.", "The pale E horizon lost its clay, iron and humus to the layers below.", "Acid, coarse soil under pines, with a pale E over a rusty B: that's a Spodosol.", "Loose sand has no structure at all. It's called single grain, and water runs right through.", "Vertisols are full of clay that swells when wet and cracks wide open when dry.", "Gray soil sat in water until its iron was stripped out. Rusty spots are where iron piled up.", "Little letters matter. t: clay buildup. g: gleyed. p: plowed.", "BARON'S MEMO: Topsoil stolen: all of it. Regrets: none.", "BARON'S MEMO: Whoever keeps leaving worms in my office, STOP.", "BARON'S MEMO: If a redhead with a drill shows up, I am not home."]

// Contest questions, 8 for each site. The first answer is the right one;
// the game shuffles them. Answers have to be 12 letters or fewer.
let CLUES = ["Gritty. Falls apart. Won't even stay in a ball.", "Very gritty, with a weak ribbon shorter than 1 inch.", "Very smooth, like flour. Ribbon breaks before 1 inch.", "Dark and crumbly, right up at the surface.", "Shiny clay films. Clay moved in from above.", "Thick, dark, fertile soil. It formed under grass.", "Bright red-brown subsoil. No gray anywhere.", "Deep, nearly level, few limits. What land class?", "Rotting needles and leaves, on top of everything.", "Pale. Its clay, iron and humus washed out.", "Acid soil under pines. Pale E over a rusty B.", "Makes a weak ball, but no ribbon at all.", "Loose sand. Every grain is on its own. Structure?", "This acid soil needs a higher pH. Add what?", "Water drains through this one the fastest.", "Iron and humus washed down and piled up here.", "Ribbon goes past 2 inches. Not gritty or smooth.", "Ribbon is 1 to 2 inches. Not gritty or smooth.", "Cracks wide open when dry. Swells when wet.", "Gray subsoil with rusty spots. How wet is it?", "What does the g in Bg mean?", "What does the t in Bt mean?", "Nearly level, but too wet to farm or drain.", "What does the p in Ap mean?"]
let ANSWERS = ["SAND", "LOAM", "CLAY", "SANDY LOAM", "SILT LOAM", "CLAY", "SILT LOAM", "SANDY LOAM", "CLAY", "A HORIZON", "E HORIZON", "C HORIZON", "B HORIZON", "O HORIZON", "R LAYER", "MOLLISOL", "SPODOSOL", "VERTISOL", "WELL DRAINED", "OFTEN SOAKED", "ALWAYS WET", "CLASS 1", "CLASS 5", "CLASS 8", "O HORIZON", "B HORIZON", "C HORIZON", "E HORIZON", "A HORIZON", "O HORIZON", "SPODOSOL", "MOLLISOL", "VERTISOL", "LOAMY SAND", "CLAY LOAM", "SILTY CLAY", "SINGLE GRAIN", "BLOCKY", "GRANULAR", "LIME", "SULFUR", "SAND", "SAND", "SILT", "CLAY", "B HORIZON", "E HORIZON", "O HORIZON", "CLAY", "LOAM", "SANDY LOAM", "CLAY LOAM", "LOAM", "CLAY", "VERTISOL", "MOLLISOL", "SPODOSOL", "OFTEN SOAKED", "WELL DRAINED", "ALWAYS DRY", "GLEYED", "GRAVEL", "GRANULAR", "CLAY BUILDUP", "TILLED", "TOPSOIL", "CLASS 5", "CLASS 1", "CLASS 8", "PLOWED", "PALE", "POROUS"]
let RIVALS = ["TILLY", "SANDY", "CLAY"]
let BRAGS = ["TILLY: I've judged dirt since I was two. Mostly by eating it.", "SANDY: I have a ribbon for winning ribbons. You should see my wall.", "CLAY: My parents named me after a soil separate. This is destiny."]
let DEFEATS = ["TILLY: Impossible! I alphabetized my shovels for this!", "SANDY: Beaten? Me? I need to go lie down in some loam.", "CLAY: I'm changing my name to Silt."]
let VACUUM_OUCH = ["COUGH!", "HACK!", "WHEEZE!", "KAFF!"]

let playing = false
// RESET GAME was picked in the settings
let resetDone = false
// which soil recipe the map uses (see SITE_SOILS)
let recipe = 1
// "site", "boss" or "storm"
let mode = "site"
let site = 1
// saved progress
let siteReached = 1
let noteCount = 0
let beaten = 0
let best = 0
let money = 0
let bitLevel = 0
let tankLevel = 0
let hopperLevel = 0

let vibrationOn = true
let motor: DigitalInOutPin = null
let buzzUntil = 0
let frame = 0
let haul = 0
let haulValue = 0
let hearts = 3
let maxHearts = 3
let fuel = 700
let safeUntil = 0
let clodReadyAt = 0
let atBarn = false
// things for the forever loop to open
let endPending = false
let shopPending = false
let pausePending = false
let notePending = false
let lairPending = false
let winPending = false
let clearedPending = false
let hintReadyAt = 0
let facingRight = true
// what the drill is working on: 0 nothing, 1 down, 2 left, 3 right, 4 up
let digDirection = 0
let digColumn = -1
let digRow = -1
let digSoil = 0
let digProgress = 0
// where this site's notes are buried
let noteColumns: number[] = []
let noteRows: number[] = []
// sand that is about to fall
let fallColumns: number[] = []
let fallRows: number[] = []
let fallTimes: number[] = []
// dug clay that will swell shut
let swellColumns: number[] = []
let swellRows: number[] = []
let swellTimes: number[] = []
// the Dust Storm
let stratum = 0
let stormBottom = 0
let stormSpeed = 0
let stormPoints = 0
// counts down in 50 ms steps to the next surge, then below 0 while it lasts
let surgeSteps = 0
let streak = 0
let streakUntil = 0
// rows of solid rock, and the first of the 2 columns of the gap in each
let ledgeRows: number[] = []
let ledgeGaps: number[] = []
// Kimber's story gear is kept here while she's out in the storm
let keptBit = 0
let keptTank = 0
// the Dust Devil
let vacuum: Sprite = null
let vacuumHealth = 0
let pulling = false
let nextPhaseAt = 0
let nextSpitAt = 0
let vacuumSafeUntil = 0

let rig: Sprite = null
let rigLook: Sprite = null
let talker: Sprite = null
let portrait: Sprite = null
let stormLook: Sprite = null
let barn: Sprite = null
let logo: Sprite = null
let subtitle: Sprite = null
let hud: Sprite = null
let hudPicture: Image = null
let rigPictures: Image[] = []
let molePictures: Image[] = []
let rivalPictures: Image[] = []

// Set at the start of the functions that use them. They live up here because Blocks
// drops a "let x = 0" inside a function, and the old value would carry over.
let items: Sprite[] = []
let items2: Sprite[] = []
let selected2 = 0
let done = false
let step = 0
let names: string[] = []
let wobble = 0
let found = 0
let burn = 0
let words = ""
let smell = ""
let cursor = 0
let judging = false
let myScore = 0
let rivalScore = 0
let pose = 0

// =========================================================
//  SAVING
// =========================================================
function readSaved (name: string, start: number): number {
    let value = start
    if (settings.exists(name)) {
        value = settings.readNumber(name)
    }
    return value
}

function loadProgress () {
    siteReached = readSaved("site", 1)
    noteCount = readSaved("notes", 0)
    beaten = readSaved("beaten", 0)
    best = readSaved("stormBest", 0)
    money = readSaved("money", 0)
    bitLevel = readSaved("bit", 0)
    tankLevel = readSaved("tank", 0)
    hopperLevel = readSaved("hopper", 0)
}

function saveProgress () {
    settings.writeNumber("site", siteReached)
    settings.writeNumber("notes", noteCount)
    settings.writeNumber("beaten", beaten)
    settings.writeNumber("stormBest", best)
    settings.writeNumber("money", money)
    settings.writeNumber("bit", bitLevel)
    settings.writeNumber("tank", tankLevel)
    settings.writeNumber("hopper", hopperLevel)
}

// Everything Kimber has earned goes back to the start
function resetProgress () {
    siteReached = 1
    noteCount = 0
    beaten = 0
    best = 0
    money = 0
    bitLevel = 0
    tankLevel = 0
    hopperLevel = 0
    keptBit = 0
    keptTank = 0
    saveProgress()
    // the game in progress is over: RESUME would keep the old dig site
    resetDone = true
}

// =========================================================
//  VIBRATION
// =========================================================
// Uses the motor pin the console reports (PIN_VIBRATION).
// It is null when there is no motor, e.g. in the simulator.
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

// Every buzz in the game goes through here, so VIBRATION OFF stops them all
function shake (ms: number) {
    if (vibrationOn) {
        buzz(ms)
    }
}

function stopBuzz () {
    if (buzzUntil > 0 && game.runtime() >= buzzUntil) {
        motorOff()
    }
}

function motorOff () {
    if (motor) {
        motor.digitalWrite(false)
    }
    buzzUntil = 0
}

// =========================================================
//  MUSIC
// =========================================================
// A quick tune played over the music
function jingle (tune: string, tempo: number) {
    music.play(music.stringPlayable(tune, tempo), music.PlaybackMode.InBackground)
}

// A song that repeats until the next one starts
function playSong (tune: string, tempo: number) {
    music.stopAllSounds()
    music.play(music.stringPlayable(tune, tempo), music.PlaybackMode.LoopingInBackground)
}

// =========================================================
//  MENUS
// =========================================================
// Wait until every button is let go, so one press only counts once
function waitForRelease () {
    while (controller.A.isPressed() || controller.B.isPressed() || controller.up.isPressed() || controller.down.isPressed() || controller.left.isPressed() || controller.right.isPressed() || controller.menu.isPressed()) {
        pause(20)
    }
}

// Speech-bubble list. Returns the number picked (0 = first), or -1 for B.
function chooseOption (options: string[], top: number): number {
    return chooseFrom(options, top, 0, 0)
}

// The same, but it can start on another line, and it can have a time limit
// in seconds (0 = none). Returns -3 when time runs out.
function chooseFrom (options: string[], top: number, start: number, seconds: number): number {
    waitForRelease()
    items = []
    for (let index = 0; index <= options.length - 1; index++) {
        let item = sprites.create(image.create(1, 1), SpriteKind.MenuItem)
        item.setFlag(SpriteFlag.RelativeToCamera, true)
        item.z = 60
        item.setPosition(80, top + index * 14)
        items.push(item)
    }
    let selected = start
    let choice = -2
    let moved = true
    let startedAt = game.runtime()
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
        if (seconds > 0) {
            // the gauge along the top shrinks as time runs out
            let left = seconds * 1000 - (game.runtime() - startedAt)
            hudPicture.fillRect(0, 8, 160, 2, 15)
            hudPicture.fillRect(0, 8, Math.max(0, left * 160 / (seconds * 1000)), 2, 10)
            if (left <= 0) {
                choice = -3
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

// SOUND, BRIGHTNESS, VIBRATION and RESET PROGRESS. UP/DOWN picks
// a line, LEFT/RIGHT changes it, A or B goes back.
// #volume and #brightness are MakeCode's own names: it loads them again at start-up.
function settingsMenu (top: number) {
    waitForRelease()
    items2 = []
    for (let index3 = 0; index3 <= 3; index3++) {
        let item2 = sprites.create(image.create(1, 1), SpriteKind.MenuItem)
        item2.setFlag(SpriteFlag.RelativeToCamera, true)
        item2.z = 60
        item2.setPosition(80, top + index3 * 14)
        items2.push(item2)
    }
    let soundLevel = Math.round(music.volume() / 32)
    let lightLevel = Math.round(screen.brightness() / 10)
    selected2 = 0
    done = false
    let changed = true
    while (!(done)) {
        if (changed) {
            changed = false
            let lines = ["SOUND " + soundLevel + "/8", "LIGHT " + lightLevel + "/10", "VIBRATION OFF", "RESET GAME"]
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
        step = 0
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
    leaveStorm()
    storyScreen()
    showTitle(true)
    playSong("C5 - G4 - C5 E5 D5 - B4 - G4 - B4 D5 C5 - ", 150)
    let picking = true
    while (picking) {
        let stormLabel = "LOCKED"
        if (beaten == 1) {
            stormLabel = "DUST STORM"
        }
        let choice3 = chooseOption(["DIG", stormLabel, "SETTINGS"], 62)
        if (choice3 == 2) {
            settingsMenu(56)
            resetDone = false
        } else if (choice3 == 1) {
            if (beaten == 1) {
                picking = false
                showTitle(false)
                startStorm()
            } else {
                music.play(music.melodyPlayable(music.buzzer), music.PlaybackMode.InBackground)
                talker.sayText("Beat the Baron first!", 2000, false)
            }
        } else if (choice3 == 0) {
            let picked = chooseSite()
            if (picked > 0) {
                picking = false
                showTitle(false)
                site = picked
                if (siteReached == 1 && noteCount == 0 && money == 0) {
                    playIntro()
                }
                startSite(true)
            }
        }
    }
}

// Returns the site number, or 0 for "go back"
function chooseSite (): number {
    let picked2 = 1
    if (siteReached > 1) {
        names = []
        for (let index6 = 0; index6 <= siteReached - 1; index6++) {
            names.push(SITE_NAMES[index6])
        }
        picked2 = chooseFrom(names, 58, siteReached - 1, 0) + 1
    }
    return picked2
}

function showTitle (on: boolean) {
    logo.setFlag(SpriteFlag.Invisible, !(on))
    subtitle.setFlag(SpriteFlag.Invisible, !(on))
}

function showRig (on: boolean) {
    rigLook.setFlag(SpriteFlag.Invisible, !(on))
    hud.setFlag(SpriteFlag.Invisible, !(on))
    barn.setFlag(SpriteFlag.Invisible, !(on && mode == "site"))
    stormLook.setFlag(SpriteFlag.Invisible, !(on && mode == "storm"))
}

// MENU pauses (this replaces MakeCode's built-in menu)
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    if (playing) {
        pausePending = true
    }
})

function pauseMenu () {
    freezePlay()
    resetDone = false
    let choice2 = chooseOption(["RESUME", "SETTINGS", "START OVER", "MAIN MENU"], 46)
    while (choice2 == 1 && !(resetDone)) {
        settingsMenu(46)
        if (!(resetDone)) {
            choice2 = chooseOption(["RESUME", "SETTINGS", "START OVER", "MAIN MENU"], 46)
        }
    }
    if (choice2 == 3 || resetDone) {
        resetDone = false
        mainMenu()
    } else if (choice2 == 2) {
        if (mode == "storm") {
            startStorm()
        } else if (mode == "boss") {
            startBoss()
        } else {
            startSite(false)
        }
    } else {
        resumePlay()
    }
}

// Stop everything while a menu or a story box is open
function freezePlay () {
    playing = false
    digDirection = 0
    talker.sayText("")
    rig.ay = 0
    rig.setVelocity(0, 0)
    sprites.destroyAllSpritesOfKind(SpriteKind.Projectile)
    sprites.destroyAllSpritesOfKind(SpriteKind.DustBall)
    for (let mole of sprites.allOfKind(SpriteKind.Enemy)) {
        mole.vx = 0
        mole.vy = 0
    }
    if (mode == "boss" && vacuum) {
        vacuum.vy = 0
    }
}

function resumePlay () {
    waitForRelease()
    rig.ay = GRAVITY
    for (let mole2 of sprites.allOfKind(SpriteKind.Enemy)) {
        mole2.vx = moleSpeed()
        if (Math.percentChance(50)) {
            mole2.vx = 0 - moleSpeed()
        }
    }
    if (mode == "boss" && vacuum) {
        vacuum.vy = 25
    }
    safeUntil = game.runtime() + 1000
    // presses from before the menu opened don't count
    shopPending = false
    pausePending = false
    playing = true
}

// =========================================================
//  STORY
// =========================================================
// An empty stage for the menu, the story and the contests
function storyScreen () {
    freezePlay()
    clearThings()
    showRig(false)
    scene.setBackgroundColor(3)
    tiles.setCurrentTilemap(tilemap`menu`)
    scene.centerCameraAt(80, 60)
    // the camera moves on the next frame, and a story box would stop it getting there
    pause(60)
}

function clearThings () {
    sprites.destroyAllSpritesOfKind(SpriteKind.Enemy)
    sprites.destroyAllSpritesOfKind(SpriteKind.Vacuum)
    vacuum = null
    fallColumns = []
    fallRows = []
    fallTimes = []
    swellColumns = []
    swellRows = []
    swellTimes = []
    ledgeRows = []
    ledgeGaps = []
}

function say (line: string) {
    game.showLongText(line, DialogLayout.Bottom)
}

// Speech that stays until it's replaced. It needs a (long) time limit: without one,
// MakeCode applies the time limit of the line before and hides this one at once.
function sayUntilCleared (line: string) {
    talker.sayText(line, 3600000, false)
}

// Somebody talks, with their picture above the words
function speak (picture: Image, line: string) {
    portrait.setImage(picture)
    portrait.setFlag(SpriteFlag.Invisible, false)
    say(line)
    portrait.setFlag(SpriteFlag.Invisible, true)
}

function playIntro () {
    storyScreen()
    speak(rigPictures[0], "The day Kimber was born, thunder said \"excuse me.\"")
    speak(rigPictures[0], "When she was four she dug a hole so good that geologists came to look at it.")
    speak(assets.image`baron`, "BARON: I am the DUST BARON! I have stolen the world's topsoil!")
    speak(assets.image`doug`, "DOUG: It can take 500 years to make one inch of that stuff!")
    speak(assets.image`baron`, "BARON: And I took it all in one weekend. I didn't even stretch first.")
    speak(rigPictures[0], "KIMBER: Doug. Start the drill.")
    speak(assets.image`doug`, "DOUG: I'm a worm. I have no hands. But emotionally, it's started.")
}

function siteIntro () {
    storyScreen()
    game.splash("SITE " + SITE_NAMES[site - 1])
    if (site == 1) {
        speak(assets.image`doug`, "DOUG: Dig up field notes, then win the soil judging contest at the barn. That's how we find the Baron.")
        speak(assets.image`doug`, "DOUG: Press A underground and I'll sniff out the next note. B throws a clod at moles.")
        speak(assets.image`doug`, "DOUG: Gray soil means water. It'll bog us down, so dig around it.")
    } else if (site == 2) {
        speak(assets.image`doug`, "DOUG: Pine woods. See that pale layer? It's loose sand, and it caves in if you dig under it.")
        speak(rigPictures[0], "KIMBER: Then it had better not get in my way.")
    } else if (site == 3) {
        speak(assets.image`doug`, "DOUG: This clay swells. Your tunnel will squeeze shut behind you!")
        speak(rigPictures[0], "KIMBER: I've had tighter jeans.")
    } else {
        speak(assets.image`baron`, "BARON: You'll never reach me! I'm under solid bedrock!")
        speak(rigPictures[0], "KIMBER: I brought a drill, Baron. It's kind of my whole thing.")
        speak(assets.image`doug`, "DOUG: No contest here. Get a DIAMOND bit and dig to the very bottom!")
    }
}

function playEnding () {
    storyScreen()
    jingle("G4 C5 E5 G5 - E5 G5 C6 C6 ", 300)
    speak(assets.image`baron`, "BARON: My beautiful dirt! It's going everywhere!")
    speak(rigPictures[0], "KIMBER: It's not dirt, Baron. It's SOIL.")
    speak(assets.image`doug`, "DOUG: All the topsoil went back where it belongs. The corn cried a little.")
    speak(assets.image`baron`, "The Baron was sentenced to make one new inch himself. He'll be done in about 500 years.")
    speak(rigPictures[0], "Kimber was home in time to do her chores.")
    speak(assets.image`doug`, "DOUG: Uh, Kimber? All that loose dust is making a STORM. Look in the main menu!")
}

// =========================================================
//  THE DIG SITE
// =========================================================
function startSite (withIntro: boolean) {
    mode = "site"
    recipe = site
    if (withIntro) {
        siteIntro()
    }
    freezePlay()
    clearThings()
    scene.setBackgroundColor(3)
    tiles.setCurrentTilemap(tilemap`site`)
    paintSoil()
    buryNotes()
    spawnMoles(2 + site)
    haul = 0
    haulValue = 0
    hearts = FULL_HEARTS
    maxHearts = FULL_HEARTS
    atBarn = false
    park(104)
    showRig(true)
    scene.cameraFollowSprite(rig)
    playSiteMusic()
    resumePlay()
    talker.sayText("Hold DOWN to dig!", 2500, false)
}

function playSiteMusic () {
    if (site == 1) {
        playSong("G4 B4 D5 B4 C5 E5 D5 - G4 B4 D5 G5 E5 D5 B4 - ", 120)
    } else if (site == 2) {
        playSong("E4 - G4 A4 B4 - A4 G4 E4 - D4 E4 G4 - E4 - ", 105)
    } else if (site == 3) {
        playSong("A4 A4 C5 D5 E5 - D5 C5 A4 A4 G4 A4 C5 - A4 - ", 115)
    } else {
        playSong("D4 - D4 F4 A4 - G#4 - F4 - D4 F4 E4 - C#4 - ", 110)
    }
}

// Fill the tank and park
function park (x: number) {
    fuel = tankSize()
    digColumn = -1
    rig.setPosition(x, GROUND_ROW * 16 - 8)
}

// Paint the layers onto the blank map. The edges between layers wander up
// and down a little, like they do in a real soil pit.
function paintSoil () {
    wobble = 0
    let firstRow = GROUND_ROW + 1
    if (mode == "storm") {
        firstRow = GROUND_ROW
    }
    for (let column = 0; column <= 23; column++) {
        wobble = Math.constrain(wobble + randint(-1, 1), -2, 2)
        for (let row = firstRow; row <= 47; row++) {
            tiles.setTileAt(tiles.getTileLocation(column, row), soilTiles[pickSoil(row, row + wobble)])
        }
    }
}

// Rock shelves across the whole map, each with a gap well to the side of the last one,
// so nobody can dig straight down through a storm layer
function buildLedges () {
    let ledges = Math.min(5, 1 + stratum)
    let gap = Math.floor(rig.x / 16)
    for (let index13 = 1; index13 <= ledges; index13++) {
        let ledgeRow = GROUND_ROW + Math.round(index13 * 42 / (ledges + 1))
        let shift = randint(5, 9)
        if (Math.percentChance(50)) {
            shift = 0 - shift
        }
        if (gap + shift < 1 || gap + shift > 21) {
            shift = 0 - shift
        }
        gap += shift
        for (let column9 = 0; column9 <= 23; column9++) {
            if (column9 != gap && column9 != gap + 1) {
                tiles.setTileAt(tiles.getTileLocation(column9, ledgeRow), assets.tile`rock`)
            }
        }
        ledgeRows.push(ledgeRow)
        ledgeGaps.push(gap)
    }
}

// Which way to the gap in the next ledge down?
function gapLine (): string {
    let hereColumn = Math.floor(rig.x / 16)
    let hereRow = Math.floor(rig.y / 16)
    let gapWords = "No more rock. DIG!"
    for (let index14 = ledgeRows.length - 1; index14 >= 0; index14--) {
        if (ledgeRows[index14] > hereRow) {
            gapWords = "Gap: right below!"
            if (hereColumn < ledgeGaps[index14]) {
                gapWords = "Gap: " + (ledgeGaps[index14] - hereColumn) + " right"
            } else if (hereColumn > ledgeGaps[index14] + 1) {
                gapWords = "Gap: " + (hereColumn - ledgeGaps[index14] - 1) + " left"
            }
        }
    }
    return gapWords
}

// Which soil goes in this row? Now and then it's a find instead.
function pickSoil (row: number, layerRow: number): number {
    let soil2 = SITE_SOILS[(recipe - 1) * 4]
    for (let index7 = 1; index7 <= 3; index7++) {
        if (layerRow >= SITE_ROWS[(recipe - 1) * 4 + index7]) {
            soil2 = SITE_SOILS[(recipe - 1) * 4 + index7]
        }
    }
    if (mode == "site" && row >= ROCK_ROW) {
        soil2 = 5
    }
    let luck = randint(0, 99)
    if (mode == "storm" && Math.percentChance(4)) {
        soil2 = 14
    } else if (soil2 == 0 || soil2 == 11) {
        if (luck < 9) {
            soil2 = 6
        }
    } else if (soil2 == 1) {
        // washed-out sand doesn't hold much
        if (luck < 4) {
            soil2 = 7
        }
    } else if (soil2 == 2) {
        if (luck < 7) {
            soil2 = 7
        } else if (luck < 10) {
            soil2 = 8
        } else if (luck < 18 && layerRow > 20) {
            soil2 = 3
        }
    } else if (soil2 == 12) {
        if (luck < 6) {
            soil2 = 7
        } else if (luck < 10) {
            soil2 = 9
        }
    } else if (soil2 == 4) {
        if (luck < 3) {
            soil2 = 10
        } else if (luck < 9) {
            soil2 = 9
        } else if (luck < 13 && recipe != 2) {
            soil2 = 8
        }
    } else if (luck < 14) {
        soil2 = 10
    }
    return soil2
}

// How many of this site's notes have been found? Finished sites count as all 3.
function notesHere (): number {
    let found2 = noteCount
    if (site < siteReached) {
        found2 = 3
    }
    return found2
}

function buryNotes () {
    noteColumns = []
    noteRows = []
    for (let index8 = notesHere(); index8 <= 2; index8++) {
        let noteColumn = randint(6, 22)
        let noteRow = NOTE_ROWS[index8] + randint(-2, 2)
        noteColumns.push(noteColumn)
        noteRows.push(noteRow)
        tiles.setTileAt(tiles.getTileLocation(noteColumn, noteRow), assets.tile`note`)
    }
}

// The number of the soil at a spot (see the lists at the top)
function soilAt (spot: tiles.Location): number {
    found = 0
    for (let index5 = 0; index5 <= soilTiles.length - 1; index5++) {
        if (tiles.tileAtLocationEquals(spot, soilTiles[index5])) {
            found = index5
        }
    }
    return found
}

function tankSize (): number {
    return START_TANK + tankLevel * TANK_STEP
}

function hopperSize (): number {
    return START_HOPPER + hopperLevel * HOPPER_STEP
}

// =========================================================
//  DRIVING AND DIGGING
// =========================================================
game.onUpdateInterval(50, function () {
    if (playing) {
        updateRig()
        if (mode == "boss") {
            updateVacuum()
        } else if (mode == "storm") {
            updateStorm()
        }
    }
})

function updateRig () {
    let column2 = Math.floor(rig.x / 16)
    let row2 = Math.floor(rig.y / 16)
    // Work out what the rig touches from its position. MakeCode's isHittingTile
    // flickers from one frame to the next, which kept starting the digging over.
    let grounded = rig.bottom >= row2 * 16 + 15
    burn = 0
    digDirection = 0
    rig.vx = 0
    if (controller.left.isPressed()) {
        facingRight = false
        rig.vx = 0 - DRIVE_SPEED
        burn = 1
        if (grounded && rig.left <= column2 * 16 + 1) {
            digDirection = 2
        }
    } else if (controller.right.isPressed()) {
        facingRight = true
        rig.vx = DRIVE_SPEED
        burn = 1
        if (grounded && rig.right >= column2 * 16 + 15) {
            digDirection = 3
        }
    }
    if (controller.up.isPressed()) {
        if (rig.y > 24) {
            rig.vy = 0 - FLY_SPEED
        } else {
            // don't fly up behind the gauges
            rig.vy = 0
        }
        burn = 2
        digDirection = 0
        if (row2 > GROUND_ROW && rig.top <= row2 * 16 + 1) {
            digDirection = 4
        }
    } else if (controller.down.isPressed() && grounded) {
        digDirection = 1
    }
    rig.vy = Math.min(rig.vy, 170)
    if (mode == "boss") {
        // nothing to dig in the lair, and the fight doesn't burn fuel
        digDirection = 0
        if (pulling) {
            rig.vx += 45
        }
    } else {
        if (digDirection == 1 || digDirection == 4) {
            // line up with the tunnel
            rig.vx = 0
            rig.x += (column2 * 16 + 8 - rig.x) / 2
        }
        if (digDirection == 1) {
            dig(column2, row2 + 1)
        } else if (digDirection == 2) {
            dig(column2 - 1, row2)
        } else if (digDirection == 3) {
            dig(column2 + 1, row2)
        } else if (digDirection == 4) {
            dig(column2, row2 - 1)
        } else {
            digColumn = -1
        }
        // sitting on the grass is free, so nobody gets stuck up there
        if (row2 >= GROUND_ROW) {
            fuel = Math.max(0, fuel - burn)
        }
        if (fuel == 0) {
            endPending = true
            freezePlay()
        } else if (row2 >= 46) {
            // the very bottom
            if (mode == "storm") {
                clearedPending = true
                freezePlay()
            } else if (site == 4) {
                lairPending = true
                freezePlay()
            }
        }
    }
    if (mode == "site") {
        updateBarn()
    }
}

// Work on one tile. Tough soil takes longer, and digging up is slower.
function dig (column3: number, row3: number) {
    let spot2 = tiles.getTileLocation(column3, row3)
    let inside = column3 >= 0 && column3 <= 23 && row3 <= 47
    if (inside && tiles.tileAtLocationIsWall(spot2)) {
        if (column3 != digColumn || row3 != digRow) {
            digColumn = column3
            digRow = row3
            digSoil = soilAt(spot2)
            digProgress = 0
        }
        if (mode == "site" && row3 == GROUND_ROW && column3 >= 1 && column3 <= 4) {
            digDirection = 0
            hint("Not under the barn!")
        } else if (digSoil == 5 && mode == "storm") {
            if (digDirection == 1) {
                hint("Rock! " + gapLine())
            } else {
                hint("Solid rock!")
            }
            digDirection = 0
        } else if (digSoil == 5 && bitLevel < 3) {
            digDirection = 0
            hint("Bedrock! I need a DIAMOND bit.")
        } else {
            let power = 4 + bitLevel * 2
            if (digDirection == 4) {
                power = power / 2
            }
            fuel = Math.max(0, fuel - 1)
            digProgress += power
            if (digProgress >= SOIL_WORK[digSoil]) {
                breakSoil(spot2)
            }
        }
    }
}

function breakSoil (spot3: tiles.Location) {
    openTile(spot3)
    if (mode == "storm") {
        // time to get clear, because the ledges force her sideways under the sand
        loosenSand(digColumn, digRow - 1, 1500)
    } else {
        loosenSand(digColumn, digRow - 1, 700)
    }
    if (digSoil == 2 && recipe >= 3 && Math.percentChance(50)) {
        swellColumns.push(digColumn)
        swellRows.push(digRow)
        swellTimes.push(game.runtime() + SWELL_TIME)
    }
    if (digSoil == 13) {
        foundNote()
    } else if (digSoil == 14) {
        fuel = Math.min(tankSize(), fuel + 250)
        talker.sayText("Fuel!", 1000, false)
        music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
    } else if (SOIL_VALUES[digSoil] > 0) {
        collect()
    } else {
        music.play(music.tonePlayable(110, 40), music.PlaybackMode.InBackground)
        if (digSoil == 3) {
            // waterlogged soil bogs down the engine
            fuel = Math.max(0, fuel - 60)
            hint("Yuck, soggy! That cost fuel.")
        }
    }
    digColumn = -1
}

function openTile (spot4: tiles.Location) {
    tiles.setTileAt(spot4, assets.tile`dug`)
    tiles.setWallAt(spot4, false)
}

function collect () {
    if (mode == "storm") {
        // finds in quick succession are worth more and more
        if (game.runtime() < streakUntil) {
            streak = Math.min(5, streak + 1)
        } else {
            streak = 1
        }
        streakUntil = game.runtime() + STREAK_SECONDS * 1000
        stormPoints += SOIL_VALUES[digSoil] * streak
        let points = "+" + SOIL_VALUES[digSoil]
        if (streak > 1) {
            points = points + " x" + streak
        }
        talker.sayText(points, 800, false)
        music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
        shake(60)
    } else if (haul < hopperSize()) {
        haul += 1
        haulValue += SOIL_VALUES[digSoil]
        talker.sayText(SOIL_NAMES[digSoil], 1500, false)
        music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
        shake(60)
    } else {
        hint("Hopper's full! It got away.")
    }
}

function foundNote () {
    for (let index9 = noteRows.length - 1; index9 >= 0; index9--) {
        if (noteRows[index9] == digRow && noteColumns[index9] == digColumn) {
            noteRows.removeAt(index9)
            noteColumns.removeAt(index9)
        }
    }
    noteCount += 1
    saveProgress()
    shake(150)
    notePending = true
    freezePlay()
}

// Say something, but not over and over
function hint (line: string) {
    if (game.runtime() > hintReadyAt) {
        hintReadyAt = game.runtime() + 2500
        talker.sayText(line, 2000, false)
    }
}

// At the barn, A opens the shop. Underground, Doug names the soil below and
// sniffs out the next note.
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (playing && mode == "site") {
        if (atBarn) {
            shopPending = true
        } else {
            let below = tiles.getTileLocation(Math.floor(rig.x / 16), Math.floor(rig.y / 16) + 1)
            words = ""
            if (tiles.tileAtLocationIsWall(below)) {
                words = SOIL_NAMES[soilAt(below)] + ". "
            }
            talker.sayText(words + sniffNote(), 3000, false)
        }
    } else if (playing && mode == "storm") {
        talker.sayText(gapLine(), 2000, false)
    }
})

function sniffNote (): string {
    smell = ""
    if (noteRows.length > 0) {
        let across = noteColumns[0] - Math.floor(rig.x / 16)
        let deeper = noteRows[0] - Math.floor(rig.y / 16)
        smell = "NOTE:"
        if (deeper > 0) {
            smell = smell + " " + deeper + " down"
        } else if (deeper < 0) {
            smell = smell + " " + (0 - deeper) + " up"
        }
        if (across > 0) {
            smell = smell + " " + across + " right"
        } else if (across < 0) {
            smell = smell + " " + (0 - across) + " left"
        }
    }
    return smell
}

controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (playing && game.runtime() > clodReadyAt) {
        clodReadyAt = game.runtime() + 350
        let clodSpeed = 130
        if (!(facingRight)) {
            clodSpeed = -130
        }
        let clod = sprites.createProjectileFromSprite(assets.image`clod`, rig, clodSpeed, 0)
        clod.setFlag(SpriteFlag.GhostThroughWalls, true)
        clod.lifespan = 900
        music.play(music.tonePlayable(220, 30), music.PlaybackMode.InBackground)
    }
})

// =========================================================
//  DANGERS
// =========================================================
function hurt (line: string) {
    if (playing && game.runtime() > safeUntil) {
        safeUntil = game.runtime() + 1500
        hearts += -1
        scene.cameraShake(4, 300)
        shake(250)
        talker.sayText(line, 1500, false)
        music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
        if (hearts <= 0) {
            endPending = true
            freezePlay()
        }
    }
}

function moleSpeed (): number {
    let speed = 14 + 4 * recipe
    if (mode == "storm") {
        speed = Math.min(40, 14 + 4 * stratum)
    }
    return speed
}

// It drops away and is gone
function knockOut (mole4: Sprite) {
    mole4.setKind(SpriteKind.Helper)
    mole4.setFlag(SpriteFlag.Ghost, true)
    mole4.setVelocity(0, 60)
    mole4.lifespan = 600
}

// In the storm, moles that get close come after Kimber
function huntRig (mole5: Sprite) {
    let toX = rig.x - mole5.x
    let toY = rig.y - mole5.y
    mole5.vy = 0
    if (Math.abs(toX) < 70 && Math.abs(toY) < 70) {
        if (Math.abs(toX) > 4) {
            mole5.vx = moleSpeed() * Math.sign(toX)
        }
        if (Math.abs(toY) > 4) {
            mole5.vy = moleSpeed() * Math.sign(toY)
        }
    }
}

// Moles swim straight through the soil
function spawnMoles (count: number) {
    for (let index10 = 0; index10 <= count - 1; index10++) {
        let newMole = sprites.create(molePictures[0], SpriteKind.Enemy)
        newMole.setFlag(SpriteFlag.GhostThroughWalls, true)
        newMole.setPosition(randint(20, 360), randint(9, 42) * 16 + 9)
    }
}

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, otherSprite) {
    hurt("Ow! MOLE!")
    if (mode == "storm") {
        knockOut(otherSprite)
    }
})

sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (sprite, otherSprite) {
    sprites.destroy(sprite)
    knockOut(otherSprite)
    music.play(music.melodyPlayable(music.thump), music.PlaybackMode.InBackground)
})

// Sand with nothing under it falls after a moment
function loosenSand (column4: number, row4: number, wait: number) {
    let spot5 = tiles.getTileLocation(column4, row4)
    if (row4 > GROUND_ROW && tiles.tileAtLocationIsWall(spot5) && soilAt(spot5) == 1) {
        fallColumns.push(column4)
        fallRows.push(row4)
        fallTimes.push(game.runtime() + wait)
        if (wait > 500) {
            hint("Loose sand! Look out!")
        }
    }
}

function rigNear (column5: number, row5: number, distance: number): boolean {
    return Math.abs(rig.x - (column5 * 16 + 8)) < distance && Math.abs(rig.y - (row5 * 16 + 8)) < distance
}

function updateDangers () {
    for (let index11 = fallTimes.length - 1; index11 >= 0; index11--) {
        if (game.runtime() > fallTimes[index11]) {
            let column6 = fallColumns.removeAt(index11)
            let row6 = fallRows.removeAt(index11)
            fallTimes.removeAt(index11)
            dropSand(column6, row6)
        }
    }
    // the oldest dug clay swells first, but never on top of Kimber
    if (swellTimes.length > 0 && game.runtime() > swellTimes[0]) {
        let column7 = swellColumns.shift()
        let row7 = swellRows.shift()
        swellTimes.shift()
        let spot6 = tiles.getTileLocation(column7, row7)
        if (rigNear(column7, row7, 26)) {
            swellColumns.push(column7)
            swellRows.push(row7)
            swellTimes.push(game.runtime() + 3000)
        } else if (!(tiles.tileAtLocationIsWall(spot6))) {
            tiles.setTileAt(spot6, assets.tile`clay`)
            tiles.setWallAt(spot6, true)
        }
    }
    for (let mole3 of sprites.allOfKind(SpriteKind.Enemy)) {
        if (mole3.x < 12) {
            mole3.vx = moleSpeed()
        } else if (mole3.x > 372) {
            mole3.vx = 0 - moleSpeed()
        }
        if (mode == "storm") {
            huntRig(mole3)
        }
        if (mole3.vx < 0) {
            mole3.setImage(molePictures[1])
        } else {
            mole3.setImage(molePictures[0])
        }
    }
}

// Move one block of sand down a row
function dropSand (column8: number, row8: number) {
    let from = tiles.getTileLocation(column8, row8)
    let to = tiles.getTileLocation(column8, row8 + 1)
    if (row8 < 47 && tiles.tileAtLocationIsWall(from) && !(tiles.tileAtLocationIsWall(to))) {
        openTile(from)
        if (rigNear(column8, row8 + 1, 14)) {
            hurt("Oof! Cave-in!")
        } else {
            tiles.setTileAt(to, assets.tile`sand`)
            tiles.setWallAt(to, true)
            // in the storm it settles, or it would chase her down every gap
            if (mode != "storm") {
                loosenSand(column8, row8 + 1, 100)
            }
        }
        if (Math.percentChance(40)) {
            loosenSand(column8, row8 - 1, 300)
        }
    }
}

// =========================================================
//  THE BARN
// =========================================================
// Pulling up to the barn fills the tank, patches up the rig and sells the haul
function updateBarn () {
    let near = Math.abs(rig.x - barn.x) < 24 && rig.y < GROUND_ROW * 16
    if (near && !(atBarn)) {
        fuel = tankSize()
        hearts = FULL_HEARTS
        if (haul > 0) {
            money += haulValue
            saveProgress()
            talker.sayText("Sold for $" + haulValue + "! Press A for the barn.", 2500, false)
            music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
            haul = 0
            haulValue = 0
        } else {
            talker.sayText("All fixed up. Press A for the barn.", 2000, false)
        }
    }
    atBarn = near
}

// Each site only sells gear up to its own number
function upgradeLine (name: string, level: number, price: number): string {
    let line2 = name + " $" + price
    if (level >= 3) {
        line2 = name + " MAX"
    } else if (level >= site) {
        line2 = name + " LATER"
    }
    return line2
}

// Each upgrade costs more than the one before
function shop () {
    freezePlay()
    let shopping = true
    cursor = 0
    judging = false
    while (shopping) {
        let levels = [bitLevel, tankLevel, hopperLevel]
        let prices = [BIT_PRICE * (bitLevel + 1) * (bitLevel + 1), TANK_PRICE * (tankLevel + 1) * (tankLevel + 1), HOPPER_PRICE * (hopperLevel + 1) * (hopperLevel + 1)]
        let nextBit = BIT_NAMES[Math.min(3, bitLevel + 1)]
        let pick = chooseFrom([upgradeLine(nextBit, bitLevel, prices[0]), upgradeLine("TANK", tankLevel, prices[1]), upgradeLine("HOPPER", hopperLevel, prices[2]), "CONTEST", "BACK TO WORK"], 32, cursor, 0)
        cursor = Math.max(0, pick)
        talker.sayText("")
        if (pick == 4 || pick == -1) {
            shopping = false
        } else if (pick == 3) {
            if (site == 4) {
                sayUntilCleared("No contest here. Dig to the bottom!")
            } else if (notesHere() == 0) {
                sayUntilCleared("Dig up a field note first!")
            } else {
                shopping = false
                judging = true
            }
        } else if (levels[pick] < Math.min(3, site) && money >= prices[pick]) {
            money += 0 - prices[pick]
            if (pick == 0) {
                bitLevel += 1
            } else if (pick == 1) {
                tankLevel += 1
                fuel = tankSize()
            } else {
                hopperLevel += 1
            }
            saveProgress()
            drawHud()
            music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
        } else {
            if (levels[pick] >= Math.min(3, site)) {
                sayUntilCleared("Not sold here. Try the next site.")
            } else {
                sayUntilCleared("Not enough money!")
            }
            music.play(music.melodyPlayable(music.buzzer), music.PlaybackMode.InBackground)
        }
    }
    if (judging) {
        contest()
    } else {
        resumePlay()
    }
}

// =========================================================
//  SOIL JUDGING
// =========================================================
function contest () {
    storyScreen()
    hud.setFlag(SpriteFlag.Invisible, false)
    let rivalName = RIVALS[site - 1]
    myScore = 0
    rivalScore = 0
    let notesLeft = notesHere()
    playSong("C5 E5 G5 E5 C5 E5 G5 E5 B4 D5 G5 D5 B4 D5 G5 D5 ", 160)
    drawContest(rivalName, myScore, rivalScore)
    speak(rivalPictures[site - 1], BRAGS[site - 1])
    say("5 rounds, " + CONTEST_SECONDS + " seconds each. USE A NOTE rules out a wrong answer.")
    let first = randint(0, 7)
    for (let turn = 0; turn <= 4; turn++) {
        // steps of 3 through 8 questions never repeat one
        let question = (site - 1) * 8 + (first + turn * 3) % 8
        let options2 = [ANSWERS[question * 3], ANSWERS[question * 3 + 1], ANSWERS[question * 3 + 2]]
        let right = randint(0, 2)
        options2[0] = options2[right]
        options2[right] = ANSWERS[question * 3]
        if (notesLeft > 0) {
            options2.push("USE A NOTE")
        }
        drawContest(rivalName, myScore, rivalScore)
        sayUntilCleared(CLUES[question])
        let answer = chooseFrom(options2, 28, 0, CONTEST_SECONDS)
        if (answer == 3) {
            // cross out a wrong answer, and no more notes this round
            notesLeft += -1
            options2.pop()
            let wrong = (right + 1) % 3
            options2.removeAt(wrong)
            right = options2.indexOf(ANSWERS[question * 3])
            answer = chooseFrom(options2, 28, 0, CONTEST_SECONDS)
        }
        let result = "NOPE! It's "
        if (answer == right) {
            myScore += 1
            result = "RIGHT! It's "
            music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
            shake(80)
        } else {
            music.play(music.melodyPlayable(music.buzzer), music.PlaybackMode.InBackground)
        }
        result = result + ANSWERS[question * 3] + ". "
        if (Math.percentChance(RIVAL_SKILL[site - 1])) {
            rivalScore += 1
            result = result + rivalName + " got it."
        } else {
            result = result + rivalName + " missed it."
        }
        talker.sayText("")
        drawContest(rivalName, myScore, rivalScore)
        speak(rivalPictures[site - 1], result)
    }
    endContest(myScore, rivalScore)
}

function drawContest (rivalName: string, mine: number, theirs: number) {
    hudPicture.fill(15)
    hudPicture.print("KIMBER " + mine, 4, 0, 12)
    hudPicture.print(rivalName + " " + theirs, 104, 0, 3)
}

function endContest (mine: number, theirs: number) {
    let won = mine >= theirs && mine > 0
    if (won) {
        music.stopAllSounds()
        jingle("C5 E5 G5 C6 - G5 C6 - ", 300)
        if (mine == theirs) {
            say("A tie! The judges' rule book says ties go to the redhead.")
        } else {
            say("KIMBER WINS, " + mine + " to " + theirs + "!")
        }
        speak(rivalPictures[site - 1], DEFEATS[site - 1])
        if (site == siteReached) {
            siteReached += 1
            noteCount = 0
            saveProgress()
        }
        site += 1
    } else {
        say("" + mine + " to " + theirs + ". Not this time.")
        speak(assets.image`doug`, "DOUG: No hard feelings, just hard clay. Find more notes and try again!")
    }
    startSite(won)
}

// =========================================================
//  THE DUST DEVIL
// =========================================================
function startBoss () {
    freezePlay()
    clearThings()
    mode = "boss"
    scene.setBackgroundColor(5)
    tiles.setCurrentTilemap(tilemap`arena`)
    scene.centerCameraAt(80, 60)
    hearts = FULL_HEARTS
    maxHearts = FULL_HEARTS
    rig.setPosition(24, 88)
    facingRight = true
    vacuum = sprites.create(assets.image`vacuum`, SpriteKind.Vacuum)
    vacuum.setFlag(SpriteFlag.GhostThroughWalls, true)
    vacuum.setPosition(138, 56)
    vacuumHealth = VACUUM_HEALTH
    pulling = false
    nextPhaseAt = game.runtime() + 5000
    nextSpitAt = game.runtime() + 2000
    vacuumSafeUntil = 0
    showRig(true)
    playSong("D5 D5 A5 D5 C5 C5 A5 C5 A#4 A#4 G5 A#4 A4 C5 D5 E5 ", 175)
    resumePlay()
    nextPhaseAt = game.runtime() + 4000
    nextSpitAt = game.runtime() + 1500
}

function updateVacuum () {
    let damage = VACUUM_HEALTH - vacuumHealth
    let hover = 22 + damage * 4
    if (vacuum.y < 34) {
        vacuum.vy = hover
    } else if (vacuum.y > 80) {
        vacuum.vy = 0 - hover
    }
    if (game.runtime() > nextPhaseAt) {
        pulling = !(pulling)
        if (pulling) {
            nextPhaseAt = game.runtime() + 2500
            vacuum.sayText("SLUUURP!", 2300, false)
            music.play(music.melodyPlayable(music.siren), music.PlaybackMode.InBackground)
        } else {
            nextPhaseAt = game.runtime() + 4000
        }
    }
    if (!(pulling) && game.runtime() > nextSpitAt) {
        nextSpitAt = game.runtime() + 1500 - damage * 110
        let tx = rig.x - vacuum.x
        let ty = rig.y - vacuum.y
        let length = Math.max(1, Math.sqrt(tx * tx + ty * ty))
        let speed = 55 + damage * 6
        let ball = sprites.createProjectileFromSprite(assets.image`dustBall`, vacuum, tx / length * speed, ty / length * speed)
        ball.setKind(SpriteKind.DustBall)
        ball.setFlag(SpriteFlag.GhostThroughWalls, true)
        ball.lifespan = 3500
    }
}

sprites.onOverlap(SpriteKind.Player, SpriteKind.DustBall, function (sprite, otherSprite) {
    sprites.destroy(otherSprite)
    hurt("PTOO! Dust!")
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Vacuum, function (sprite, otherSprite) {
    hurt("It's got my boot!")
    // spat back out
    if (playing) {
        rig.x = Math.max(12, rig.x - 50)
    }
})

sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Vacuum, function (sprite, otherSprite) {
    sprites.destroy(sprite)
    if (pulling) {
        hint("It just eats them! Wait for it to stop.")
    } else if (playing && game.runtime() > vacuumSafeUntil) {
        vacuumSafeUntil = game.runtime() + 500
        vacuumHealth += -1
        shake(100)
        music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
        otherSprite.sayText(VACUUM_OUCH[vacuumHealth % 4], 600, false)
        if (vacuumHealth <= 0) {
            winPending = true
            freezePlay()
        }
    }
})

// =========================================================
//  DUST STORM
// =========================================================
// Endless mode: dig down through one random map after another while the storm
// closes in from above. Gear starts from scratch every time.
function startStorm () {
    leaveStorm()
    storyScreen()
    mode = "storm"
    keptBit = bitLevel
    keptTank = tankLevel
    bitLevel = 0
    // the way around the rock takes more fuel than the starter tank holds
    tankLevel = 1
    stratum = 0
    stormPoints = 0
    hearts = FULL_HEARTS
    maxHearts = FULL_HEARTS
    stormSpeed = STORM_START
    streakUntil = 0
    game.splash("DUST STORM", "Best score: " + best)
    playSong("A4 C5 E5 C5 A4 C5 E5 C5 G4 B4 E5 B4 G4 B4 E5 B4 ", 165)
    nextStratum()
}

// Give Kimber her story gear back
function leaveStorm () {
    if (mode == "storm") {
        bitLevel = keptBit
        tankLevel = keptTank
        mode = "site"
    }
}

function nextStratum () {
    freezePlay()
    clearThings()
    stratum += 1
    recipe = randint(1, 4)
    scene.setBackgroundColor(15)
    tiles.setCurrentTilemap(tilemap`site`)
    rig.setPosition(randint(4, 19) * 16 + 8, 40)
    paintSoil()
    buildLedges()
    spawnMoles(Math.min(6, stratum))
    fuel = tankSize()
    digColumn = -1
    surgeSteps = SURGE_SECONDS * 20
    stormBottom = -70
    showRig(true)
    scene.cameraFollowSprite(rig)
    resumePlay()
    talker.sayText("DIG!", 1500, false)
}

function updateStorm () {
    stormBottom += stormSpeed / 20
    if (stratum > 1) {
        updateSurge()
    }
    // the storm never drops far behind
    stormBottom = Math.max(stormBottom, rig.y - 130)
    if (rig.y - 6 < stormBottom) {
        hurt("The storm! DIG!")
        stormBottom += -24
        // one bite is enough
        if (surgeSteps < 0) {
            surgeSteps = SURGE_SECONDS * 20
        }
    }
}

// Now and then the storm rushes down, with a 2 second warning. It never trails by more
// than 130 pixels, so a good lead always survives the 90 it gains.
function updateSurge () {
    surgeSteps += -1
    if (surgeSteps == 40) {
        talker.sayText("SURGE COMING!", 2000, false)
        scene.cameraShake(3, 600)
        shake(200)
        music.play(music.melodyPlayable(music.wawawawaa), music.PlaybackMode.InBackground)
    } else if (surgeSteps < 0) {
        stormBottom += 2.25
        if (surgeSteps <= -40) {
            surgeSteps = SURGE_SECONDS * 20
        }
    }
}

function stormScore (): number {
    return (stratum - 1) * 84 + depth() + stormPoints
}

function depth (): number {
    return Math.max(0, Math.floor(rig.y / 16) - GROUND_ROW + 1) * 2
}

function stratumCleared () {
    jingle("C5 E5 G5 C6 ", 300)
    let prize = -1
    let bitOption = "BETTER BIT"
    if (bitLevel >= 3) {
        bitOption = "100 POINTS"
    }
    while (prize < 0) {
        sayUntilCleared("LAYER " + stratum + " CLEARED! Pick one:")
        prize = chooseOption([bitOption, "BIGGER TANK", "EXTRA HEART"], 34)
    }
    if (prize == 0 && bitLevel >= 3) {
        stormPoints += 100
    } else if (prize == 0) {
        bitLevel += 1
    } else if (prize == 1) {
        tankLevel += 1
    } else {
        maxHearts = Math.min(5, maxHearts + 1)
    }
    // every cleared layer patches up the rig
    hearts = maxHearts
    stormSpeed += STORM_GAIN
    nextStratum()
}

function stormOver () {
    let score = stormScore()
    let reason = "The storm got the rig. Kimber got a sunburn and a great story."
    if (fuel == 0) {
        reason = "Out of fuel! Kimber walked home. The storm was too scared to follow."
    }
    leaveStorm()
    storyScreen()
    speak(rigPictures[0], reason)
    if (score > best) {
        best = score
        saveProgress()
        jingle("C5 E5 G5 C6 - G5 C6 - ", 300)
        game.splash("NEW BEST: " + score, "Layer " + stratum)
    } else {
        game.splash("SCORE: " + score, "Best: " + best)
    }
    mainMenu()
}

// =========================================================
//  WHAT HAPPENS NEXT
// =========================================================
// Out of fuel or out of hearts
function runEnded () {
    music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground)
    if (mode == "storm") {
        stormOver()
    } else if (mode == "boss") {
        say("The Dust Devil spits Kimber out. She tastes like determination. Try again!")
        startBoss()
    } else {
        if (fuel == 0) {
            say("Out of fuel! The tow truck takes half your haul. It does not say thank you.")
        } else {
            say("The rig is wrecked! The tow truck takes half your haul. It hums the whole way.")
        }
        haul = Math.floor(haul / 2)
        haulValue = Math.floor(haulValue / 2)
        hearts = FULL_HEARTS
        // to the barn, where the ground can't be dug, so she can't fall back down her shaft
        atBarn = false
        park(56)
        resumePlay()
    }
}

function readNote () {
    say(NOTES[(site - 1) * 3 + noteCount - 1])
    if (noteCount == 1 && site < 4) {
        speak(assets.image`doug`, "DOUG: A field note! The contest at the barn is open now. More notes will help you there.")
        scene.cameraFollowSprite(rig)
    }
    resumePlay()
}

// Menus and story boxes open from this loop, never from a timer or a button event.
// MakeCode saves up presses while a button event is busy, so a shop opened
// from the A event would see the A that closed it and open again, forever.
forever(function () {
    if (endPending) {
        endPending = false
        runEnded()
    } else if (notePending) {
        notePending = false
        readNote()
    } else if (lairPending) {
        lairPending = false
        storyScreen()
        speak(assets.image`baron`, "BARON: How did you... never mind! Meet my vacuum, the DUST DEVIL!")
        speak(assets.image`doug`, "DOUG: Throw clods with B, but not while it's sucking! Fly with UP!")
        startBoss()
    } else if (winPending) {
        winPending = false
        beaten = 1
        saveProgress()
        shake(700)
        playEnding()
        mainMenu()
    } else if (clearedPending) {
        clearedPending = false
        stratumCleared()
    } else if (playing && pausePending) {
        pauseMenu()
    } else if (playing && shopPending) {
        shop()
    }
    pause(50)
})

// =========================================================
//  PICTURES
// =========================================================
// Along the top: fuel, hearts, then what matters in this mode
function drawHud () {
    let width = Math.round(fuel * 26 / tankSize())
    let colour = 9
    if (width < 7) {
        colour = 2
    } else if (width < 13) {
        colour = 10
    }
    hudPicture.fill(15)
    if (mode == "boss") {
        hudPicture.print("DUST DEVIL", 62, 1, 8)
        hudPicture.fillRect(126, 2, vacuumHealth * 4, 6, 2)
    } else {
        hudPicture.fillRect(2, 2, 26, 6, 5)
        hudPicture.fillRect(2, 2, width, 6, colour)
    }
    let heartsX = 31
    if (mode == "boss") {
        heartsX = 4
    }
    for (let index12 = 0; index12 <= hearts - 1; index12++) {
        hudPicture.fillRect(heartsX + index12 * 6, 3, 4, 4, 2)
    }
    if (mode == "storm") {
        hudPicture.print("LAYER " + stratum, 64, 1, 8)
        hudPicture.print("" + stormScore(), 124, 1, 10)
    } else if (mode == "site") {
        hudPicture.print(haul + "/" + hopperSize(), 51, 1, 12)
        hudPicture.print("$" + money, 86, 1, 10)
        hudPicture.print(depth() + "in", 128, 1, 1)
    }
}

game.onUpdateInterval(150, function () {
    frame += 1
    stopBuzz()
    if (playing) {
        drawHud()
        if (mode != "boss") {
            updateDangers()
        }
    }
})

// The rig's picture sits on top of its invisible body and rattles while digging
game.onUpdate(function () {
    pose = 0
    if (digDirection == 1) {
        pose = 2
    } else if (!(facingRight)) {
        pose = 1
    }
    rigLook.setImage(rigPictures[pose])
    rigLook.setPosition(rig.x, rig.y - 1)
    if (playing) {
        if (digDirection > 0) {
            rigLook.x += frame % 2
        }
        // blink while she's safe after getting hurt
        rigLook.setFlag(SpriteFlag.Invisible, game.runtime() < safeUntil && frame % 2 == 0)
        if (mode == "storm") {
            stormLook.setPosition(scene.cameraProperty(CameraProperty.X), stormBottom - 60)
        }
    }
})

// =========================================================
//  START-UP
// =========================================================
scene.setBackgroundColor(3)
let leftRig = assets.image`rigSide`.clone()
leftRig.flipX()
rigPictures = [assets.image`rigSide`, leftRig, assets.image`rigDown`]
let leftMole = assets.image`mole`.clone()
leftMole.flipX()
molePictures = [assets.image`mole`, leftMole]
// The rivals are one picture in different hair and jacket colours
rivalPictures = [assets.image`rival`]
for (let index13 = 0; index13 <= 1; index13++) {
    let rivalPicture = assets.image`rival`.clone()
    rivalPicture.replace(6, [10, 15][index13])
    rivalPicture.replace(14, [9, 7][index13])
    rivalPictures.push(rivalPicture)
}
barn = sprites.create(assets.image`barn`, SpriteKind.Barn)
barn.setFlag(SpriteFlag.Ghost, true)
barn.scale = 2
barn.setPosition(48, GROUND_ROW * 16 - 16)
// The body never changes size, so it fits tunnels smoothly
let bodyPicture = image.create(12, 14)
bodyPicture.fill(1)
rig = sprites.create(bodyPicture, SpriteKind.Player)
rig.setFlag(SpriteFlag.Invisible, true)
rigLook = sprites.create(rigPictures[0], SpriteKind.Helper)
rigLook.setFlag(SpriteFlag.Ghost, true)
rigLook.z = 10
// The storm is drawn small and shown at double size to save memory
let stormPicture = image.create(80, 60)
stormPicture.fill(8)
for (let index14 = 0; index14 <= 500; index14++) {
    stormPicture.setPixel(randint(0, 79), randint(0, 59), [6, 12, 13][index14 % 3])
}
for (let index15 = 0; index15 <= 79; index15++) {
    let ragged = randint(0, 5)
    stormPicture.fillRect(index15, 60 - ragged, 1, ragged, 0)
}
stormLook = sprites.create(stormPicture, SpriteKind.Helper)
stormLook.setFlag(SpriteFlag.Ghost, true)
stormLook.scale = 2
stormLook.z = 20
// Speech comes from an invisible dot near the bottom of the screen, so it's never cut off
talker = sprites.create(image.create(1, 1), SpriteKind.Helper)
talker.setFlag(SpriteFlag.RelativeToCamera, true)
talker.setFlag(SpriteFlag.Ghost, true)
talker.setPosition(80, 116)
talker.z = 40
hudPicture = image.create(160, 10)
hud = sprites.create(hudPicture, SpriteKind.Helper)
hud.setFlag(SpriteFlag.RelativeToCamera, true)
hud.setFlag(SpriteFlag.Ghost, true)
hud.setPosition(80, 5)
hud.z = 50
portrait = sprites.create(rigPictures[0], SpriteKind.Helper)
portrait.setFlag(SpriteFlag.RelativeToCamera, true)
portrait.setFlag(SpriteFlag.Ghost, true)
portrait.setFlag(SpriteFlag.Invisible, true)
portrait.setPosition(80, 42)
portrait.scale = 3
portrait.z = 45
logo = sprites.create(assets.image`titleLogo`, SpriteKind.Helper)
logo.setFlag(SpriteFlag.RelativeToCamera, true)
logo.setFlag(SpriteFlag.Ghost, true)
logo.setPosition(80, 18)
logo.scale = 2
subtitle = sprites.create(assets.image`titleSub`, SpriteKind.Helper)
subtitle.setFlag(SpriteFlag.RelativeToCamera, true)
subtitle.setFlag(SpriteFlag.Ghost, true)
subtitle.setPosition(80, 38)
loadVibration()
loadProgress()
mainMenu()
