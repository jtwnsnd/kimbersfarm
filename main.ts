// Kimber vs. the Dust Baron: drill through real soil layers.

namespace SpriteKind {
    export const Barn = SpriteKind.create()
    export const Helper = SpriteKind.create()
    export const MenuItem = SpriteKind.create()
}

// =========================================================
//  THINGS TO TRY CHANGING
// =========================================================
let DRIVE_SPEED = 65
let FLY_SPEED = 80
let GRAVITY = 320
let START_TANK = 1000
let TANK_STEP = 500
let START_HOPPER = 8
let HOPPER_STEP = 6
// The first row of soil, and the first row of each layer below it.
// One tile is 2 inches of soil.
let GROUND_ROW = 4
let CLAY_ROW = 14
let STONY_ROW = 28
let ROCK_ROW = 43

// These lists go together: number 0 is topsoil, 1 is sand, and so on
let SOIL_WORK = [18, 18, 66, 40, 76, 180, 24, 44, 44, 52, 70]
let SOIL_NAMES = ["A: dark topsoil, full of life", "E: pale and leached", "B: sticky clay subsoil", "Grey with rust spots: soggy!", "C: stony parent material", "R: solid bedrock", "Compost! That's nitrogen", "Potash! That's potassium", "Lime! It raises soil pH", "Rock phosphate!", "A geode! Fancy."]
let SOIL_VALUES = [0, 0, 0, 0, 0, 0, 10, 20, 25, 40, 90]
let BIT_NAMES = ["IRON", "STEEL", "CARBIDE", "DIAMOND"]
let soilTiles = [assets.tile`topsoil`, assets.tile`sand`, assets.tile`clay`, assets.tile`gley`, assets.tile`stony`, assets.tile`rock`, assets.tile`compost`, assets.tile`potash`, assets.tile`lime`, assets.tile`phosphate`, assets.tile`geode`]

let playing = false
let vibrationOn = true
let motor: DigitalInOutPin = null
let buzzUntil = 0
let frame = 0
let money = 0
let haul = 0
let haulValue = 0
let bitLevel = 0
let tankLevel = 0
let hopperLevel = 0
let fuel = 1000
let atBarn = false
let towPending = false
let shopPending = false
let pausePending = false
let hintReadyAt = 0
let facingRight = true
// what the drill is working on: 0 nothing, 1 down, 2 left, 3 right, 4 up
let digDirection = 0
let digColumn = -1
let digRow = -1
let digSoil = 0
let digProgress = 0
let rig: Sprite = null
let rigLook: Sprite = null
let talker: Sprite = null
let barn: Sprite = null
let logo: Sprite = null
let subtitle: Sprite = null
let hud: Sprite = null
let hudPicture: Image = null
let rigPictures: Image[] = []

// Everything Kimber has earned goes back to the start
function resetProgress () {
    money = 0
    bitLevel = 0
    tankLevel = 0
    hopperLevel = 0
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
    waitForRelease()
    let items: Sprite[] = []
    for (let index = 0; index <= options.length - 1; index++) {
        let item = sprites.create(image.create(1, 1), SpriteKind.MenuItem)
        item.setFlag(SpriteFlag.RelativeToCamera, true)
        item.z = 60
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

// SOUND, BRIGHTNESS, VIBRATION and RESET PROGRESS. UP/DOWN picks
// a line, LEFT/RIGHT changes it, A or B goes back.
// #volume and #brightness are MakeCode's own names: it loads them again at start-up.
function settingsMenu (top: number) {
    waitForRelease()
    let items2: Sprite[] = []
    for (let index3 = 0; index3 <= 3; index3++) {
        let item2 = sprites.create(image.create(1, 1), SpriteKind.MenuItem)
        item2.setFlag(SpriteFlag.RelativeToCamera, true)
        item2.z = 60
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
    showRig(false)
    tiles.setCurrentTilemap(tilemap`menu`)
    scene.centerCameraAt(80, 60)
    showTitle(true)
    let picking = true
    while (picking) {
        let choice = chooseOption(["DIG", "SETTINGS"], 66)
        if (choice == 1) {
            settingsMenu(56)
        } else if (choice == 0) {
            picking = false
            showTitle(false)
            startSite()
        }
    }
}

function showTitle (on: boolean) {
    logo.setFlag(SpriteFlag.Invisible, !(on))
    subtitle.setFlag(SpriteFlag.Invisible, !(on))
}

function showRig (on: boolean) {
    rig.ay = 0
    rig.setVelocity(0, 0)
    rigLook.setFlag(SpriteFlag.Invisible, !(on))
    barn.setFlag(SpriteFlag.Invisible, !(on))
    hud.setFlag(SpriteFlag.Invisible, !(on))
}

// MENU pauses (this replaces MakeCode's built-in menu)
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    if (playing) {
        pausePending = true
    }
})

function pauseMenu () {
    freezePlay()
    let choice2 = chooseOption(["RESUME", "SETTINGS", "NEW DIG SITE", "MAIN MENU"], 46)
    while (choice2 == 1) {
        settingsMenu(46)
        choice2 = chooseOption(["RESUME", "SETTINGS", "NEW DIG SITE", "MAIN MENU"], 46)
    }
    if (choice2 == 2) {
        startSite()
    } else if (choice2 == 3) {
        mainMenu()
    } else {
        resumePlay()
    }
}

function freezePlay () {
    playing = false
    digDirection = 0
    talker.sayText("")
    rig.ay = 0
    rig.setVelocity(0, 0)
}

function resumePlay () {
    waitForRelease()
    rig.ay = GRAVITY
    playing = true
}

// =========================================================
//  THE DIG SITE
// =========================================================
function startSite () {
    freezePlay()
    tiles.setCurrentTilemap(tilemap`site`)
    paintSoil()
    haul = 0
    haulValue = 0
    atBarn = false
    park(104)
    showRig(true)
    scene.cameraFollowSprite(rig)
    resumePlay()
    talker.sayText("Hold DOWN to dig!", 2500, false)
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
    let wobble = 0
    for (let column = 0; column <= 23; column++) {
        wobble = Math.constrain(wobble + randint(-1, 1), -2, 2)
        for (let row = GROUND_ROW + 1; row <= 47; row++) {
            let soil = pickSoil(row, row + wobble)
            if (soil > 0) {
                tiles.setTileAt(tiles.getTileLocation(column, row), soilTiles[soil])
            }
        }
    }
}

// Which soil goes in this row? Now and then it's a find instead.
function pickSoil (row: number, layerRow: number): number {
    let soil2 = 0
    let luck = randint(0, 99)
    if (row >= ROCK_ROW) {
        soil2 = 5
        if (luck < 14) {
            soil2 = 10
        }
    } else if (layerRow >= STONY_ROW) {
        soil2 = 4
        if (luck < 3) {
            soil2 = 10
        } else if (luck < 9) {
            soil2 = 9
        } else if (luck < 13) {
            soil2 = 8
        }
    } else if (layerRow >= CLAY_ROW) {
        soil2 = 2
        if (luck < 7) {
            soil2 = 7
        } else if (luck < 10) {
            soil2 = 8
        } else if (luck < 18 && layerRow > CLAY_ROW + 7) {
            soil2 = 3
        }
    } else if (luck < 9) {
        soil2 = 6
    }
    return soil2
}

// The number of the soil at a spot (see the lists at the top)
function soilAt (spot: tiles.Location): number {
    let found = 0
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
    }
})

function updateRig () {
    let column2 = Math.floor(rig.x / 16)
    let row2 = Math.floor(rig.y / 16)
    // Work out what the rig touches from its position. MakeCode's isHittingTile
    // flickers from one frame to the next, which kept starting the digging over.
    let grounded = rig.bottom >= row2 * 16 + 15
    let burn = 0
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
        towPending = true
        freezePlay()
    }
    updateBarn()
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
        if (row3 == GROUND_ROW && column3 >= 1 && column3 <= 4) {
            digDirection = 0
            hint("Not under the barn!")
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
    tiles.setTileAt(spot3, assets.tile`dug`)
    tiles.setWallAt(spot3, false)
    digColumn = -1
    if (SOIL_VALUES[digSoil] > 0) {
        if (haul < hopperSize()) {
            haul += 1
            haulValue += SOIL_VALUES[digSoil]
            talker.sayText(SOIL_NAMES[digSoil], 1500, false)
            music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
            shake(60)
        } else {
            hint("Hopper's full! It got away.")
        }
    } else {
        music.play(music.tonePlayable(110, 40), music.PlaybackMode.InBackground)
        if (digSoil == 3) {
            // waterlogged soil bogs down the engine
            fuel = Math.max(0, fuel - 60)
            hint("Yuck, soggy! That cost fuel.")
        }
    }
}

// Say something, but not over and over
function hint (line: string) {
    if (game.runtime() > hintReadyAt) {
        hintReadyAt = game.runtime() + 2500
        talker.sayText(line, 2000, false)
    }
}

// The soil probe: what is under the rig?
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (playing) {
        if (atBarn) {
            shopPending = true
        } else {
            let below = tiles.getTileLocation(Math.floor(rig.x / 16), Math.floor(rig.y / 16) + 1)
            if (tiles.tileAtLocationIsWall(below)) {
                talker.sayText(SOIL_NAMES[soilAt(below)], 2500, false)
            }
        }
    }
})

// =========================================================
//  THE BARN
// =========================================================
// Pulling up to the barn fills the tank and sells the haul
function updateBarn () {
    let near = Math.abs(rig.x - barn.x) < 24 && rig.y < GROUND_ROW * 16
    if (near && !(atBarn)) {
        fuel = tankSize()
        if (haul > 0) {
            money += haulValue
            talker.sayText("Sold for $" + haulValue + "! Press A to shop.", 2500, false)
            music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
            haul = 0
            haulValue = 0
        } else {
            talker.sayText("Tank's full. Press A to shop.", 2000, false)
        }
    }
    atBarn = near
}

function upgradeLine (name: string, level: number, price: number): string {
    let line2 = name + " $" + price
    if (level >= 3) {
        line2 = name + " MAX"
    }
    return line2
}

// Each upgrade costs more than the one before
function shop () {
    freezePlay()
    let shopping = true
    while (shopping) {
        let levels = [bitLevel, tankLevel, hopperLevel]
        let prices = [80 * (bitLevel + 1) * (bitLevel + 1), 60 * (tankLevel + 1) * (tankLevel + 1), 50 * (hopperLevel + 1) * (hopperLevel + 1)]
        let nextBit = BIT_NAMES[Math.min(3, bitLevel + 1)]
        let pick = chooseOption([upgradeLine(nextBit, bitLevel, prices[0]), upgradeLine("TANK", tankLevel, prices[1]), upgradeLine("HOPPER", hopperLevel, prices[2]), "BACK TO WORK"], 46)
        if (pick == 3 || pick == -1) {
            shopping = false
        } else if (levels[pick] < 3 && money >= prices[pick]) {
            money += 0 - prices[pick]
            if (pick == 0) {
                bitLevel += 1
            } else if (pick == 1) {
                tankLevel += 1
                fuel = tankSize()
            } else {
                hopperLevel += 1
            }
            drawHud()
            music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
        } else {
            music.play(music.melodyPlayable(music.buzzer), music.PlaybackMode.InBackground)
        }
    }
    resumePlay()
}

// Menus and story boxes open from this loop, never from a timer or a button event.
// MakeCode saves up presses while a button event is busy, so a shop opened
// from the A event would see the A that closed it and open again, forever.
forever(function () {
    if (towPending) {
        towPending = false
        music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground)
        game.showLongText("Out of fuel! The tow truck takes half your haul. It does not say thank you.", DialogLayout.Bottom)
        haul = Math.floor(haul / 2)
        haulValue = Math.floor(haulValue / 2)
        // to the barn, where the ground can't be dug, so she can't fall back down her shaft
        atBarn = false
        park(56)
        resumePlay()
        shopPending = false
        pausePending = false
    } else if (playing && (pausePending || shopPending)) {
        if (pausePending) {
            pauseMenu()
        } else {
            shop()
        }
        shopPending = false
        pausePending = false
    }
    pause(50)
})

// =========================================================
//  PICTURES
// =========================================================
// Along the top: fuel gauge, hopper, money and depth
function drawHud () {
    let width = Math.round(fuel * 36 / tankSize())
    let colour = 9
    if (width < 9) {
        colour = 2
    } else if (width < 18) {
        colour = 10
    }
    let inches = Math.max(0, Math.floor(rig.y / 16) - GROUND_ROW + 1) * 2
    hudPicture.fill(15)
    hudPicture.fillRect(2, 2, 36, 6, 5)
    hudPicture.fillRect(2, 2, width, 6, colour)
    hudPicture.print(haul + "/" + hopperSize(), 44, 1, 12)
    hudPicture.print("$" + money, 80, 1, 10)
    hudPicture.print(inches + " in", 122, 1, 1)
}

game.onUpdateInterval(150, function () {
    frame += 1
    stopBuzz()
    if (playing) {
        drawHud()
    }
})

// The rig's picture sits on top of its invisible body and rattles while digging
game.onUpdate(function () {
    let pose = 0
    if (digDirection == 1) {
        pose = 2
    } else if (!(facingRight)) {
        pose = 1
    }
    rigLook.setImage(rigPictures[pose])
    rigLook.setPosition(rig.x, rig.y - 1)
    if (playing && digDirection > 0) {
        rigLook.x += frame % 2
    }
})

// =========================================================
//  START-UP
// =========================================================
scene.setBackgroundColor(3)
let leftRig = assets.image`rigSide`.clone()
leftRig.flipX()
rigPictures = [assets.image`rigSide`, leftRig, assets.image`rigDown`]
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
mainMenu()
