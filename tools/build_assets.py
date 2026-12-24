#!/usr/bin/env python3
"""
Builds the MakeCode Arcade asset files for Kimber vs. the Dust Baron.

  py tools/build_assets.py

Reads   tools/art.txt          (hand-drawn sprites)
        tools/levels/*.txt     (maps drawn with letters)
Draws   soil tiles, finds, the barn and the title with code
Writes  images.g.*, tilemap.g.*, the pxt.json palette, tools/preview/*.png
"""
import base64
import json
import math
import random
import re
import struct
import zlib
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
PREVIEW = TOOLS / "preview"

# The game's palette. Index 0 is always "see-through".
PALETTE_HEX = [
    "#000000",  # 0 transparent
    "#FFF4DC",  # 1 cream
    "#D8442B",  # 2 red
    "#8FCBEA",  # 3 sky
    "#2F5FB3",  # 4 jacket blue
    "#3B2A22",  # 5 dark topsoil
    "#6E4A2E",  # 6 brown
    "#B5532E",  # 7 clay red
    "#D9C7A0",  # 8 pale sand
    "#5FA443",  # 9 green
    "#FFC83D",  # a gold
    "#FFD3AE",  # b skin
    "#E88B3A",  # c orange
    "#9A9A98",  # d grey
    "#6C8088",  # e blue-grey (waterlogged soil)
    "#1D1720",  # f ink
]
PALETTE = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in PALETTE_HEX]
HEX = "0123456789abcdef"
T = 16  # tile size

CLEAR, CREAM, RED, SKY, BLUE, DARK, BROWN, CLAY, SAND, GREEN, \
    GOLD, SKIN, ORANGE, GREY, GLEY, INK = range(16)
BLACK = INK  # the title text outline


# ---------------------------------------------------------------- helpers
def blank(w, h, c=CLEAR):
    return [[c] * w for _ in range(h)]


def size(img):
    return len(img[0]), len(img)


def put(img, x, y, c):
    w, h = size(img)
    if 0 <= x < w and 0 <= y < h:
        img[y][x] = c


def paste(dst, src, ox, oy, scale=1):
    for y, row in enumerate(src):
        for x, c in enumerate(row):
            if c:
                for sy in range(scale):
                    for sx in range(scale):
                        put(dst, ox + x * scale + sx, oy + y * scale + sy, c)


def shrink(img, factor):
    w, h = size(img)
    out = blank(math.ceil(w / factor), math.ceil(h / factor))
    for y in range(0, h, factor):
        for x in range(0, w, factor):
            out[y // factor][x // factor] = img[y][x]
    return out


def disc(img, cx, cy, r, color_fn):
    w, h = size(img)
    for y in range(max(0, int(cy - r - 1)), min(h, int(cy + r + 2))):
        for x in range(max(0, int(cx - r - 1)), min(w, int(cx + r + 2))):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy)
            if d <= r:
                c = color_fn(dx / r, dy / r, d / r)
                if c is not None:
                    img[y][x] = c


FONT = {
    "A": [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "C": [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
    "E": ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    "H": ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "I": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
    "O": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "P": ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    "Q": [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    "R": ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    "S": [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    "T": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    "U": ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
    "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
    "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
    "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
    "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
    "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
    "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
    "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
    "B": ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    "D": ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    "F": ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    "G": [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
    "J": ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
    "K": ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    "L": ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    "M": ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    "N": ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
    "V": ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    "W": ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
    "X": ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    "Y": ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    "Z": ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
    ":": [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
    "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
    " ": ["....."] * 7,
}
SMALL_DIGITS = {
    "2": ["##.", "..#", ".#.", "#..", "###"],
    "4": ["#.#", "#.#", "###", "..#", "..#"],
    "7": ["###", "..#", ".#.", ".#.", ".#."],
}


def text(img, s, y, scale, color_fn, outline=True):
    width = len(s) * 6 * scale - scale
    x0 = (size(img)[0] - width) // 2
    passes = []
    if outline:
        passes += [((dx, dy), None) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
    passes.append(((0, 0), "text"))
    for (ox, oy), kind in passes:
        for i, ch in enumerate(s):
            for gy, row in enumerate(FONT[ch]):
                for gx, px in enumerate(row):
                    if px != "#":
                        continue
                    c = BLACK if kind is None else color_fn(gy)
                    for sy in range(scale):
                        for sx in range(scale):
                            put(img, x0 + (i * 6 + gx) * scale + sx + ox, y + gy * scale + sy + oy, c)


# ---------------------------------------------------------------- hand-drawn art
def load_art():
    art, name, rows = {}, None, []

    def flush():
        if name:
            widths = {len(r) for r in rows}
            if len(widths) != 1:
                raise SystemExit(f"art '{name}': rows have different widths {widths}")
            art[name] = [[0 if ch == "." else int(ch, 16) for ch in r] for r in rows]

    for line in (TOOLS / "art.txt").read_text().splitlines():
        line = line.strip()
        if line.startswith("#"):
            continue
        if line.startswith("@"):
            flush()
            name, rows = line[1:].strip(), []
        elif line:
            rows.append(line)
    flush()
    return art


def bbox(img):
    xs = [x for row in img for x, c in enumerate(row) if c]
    ys = [y for y, row in enumerate(img) for c in row if c]
    return min(xs), min(ys), max(xs), max(ys)



# ---------------------------------------------------------------- tiles
def speckled(name, base, specks):
    rng = random.Random(name)
    img = blank(T, T, base)
    for y in range(T):
        for x in range(T):
            v, acc = rng.random(), 0
            for color, chance in specks:
                acc += chance
                if v < acc:
                    img[y][x] = color
                    break
    return img


def grass():
    img = speckled("topsoil", DARK, [(BROWN, 0.12), (INK, 0.06)])
    for x in range(T):
        for y in range(3 + (x * 7 % 3)):
            img[y][x] = GREEN
    return img


def clay():
    """Blocky subsoil: little cracks between the clumps."""
    img = speckled("clay", CLAY, [(BROWN, 0.1), (ORANGE, 0.05)])
    for i in range(T):
        img[7][i] = BROWN
        img[i][4 if i < 7 else 11] = BROWN
    return img


def gley():
    """Waterlogged: blue-grey with rusty orange mottles."""
    img = speckled("gley", GLEY, [(GREY, 0.12)])
    for x, y in ((3, 4), (10, 2), (12, 9), (5, 11)):
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1), (2, 1)):
            put(img, x + dx, y + dy, ORANGE)
    return img


def stony():
    img = speckled("stony", SAND, [(BROWN, 0.15), (ORANGE, 0.08)])
    for cx, cy, r in ((4, 4, 3), (11, 7, 3.5), (5, 12, 2.5)):
        disc(img, cx, cy, r, lambda dx, dy, d: BROWN if d > 0.8 else GREY)
    return img


def rock():
    img = speckled("rock", GREY, [(GLEY, 0.2), (CREAM, 0.03)])
    for i in range(T):
        img[15][i] = img[5][i] = INK
        img[i][3 if i < 6 else 10] = INK
    return img


def find(body, shine):
    """Something worth digging up: a bright lump in a dark pocket."""
    img = blank(T, T, DARK)
    disc(img, 8, 8, 6, lambda dx, dy, d: INK if d > 0.82 else (shine if dx + dy < -0.3 else body))
    return img


def litter():
    """Rotting needles and leaves."""
    img = speckled("litter", BROWN, [(DARK, 0.2), (ORANGE, 0.12)])
    for x, y in ((2, 3), (9, 1), (5, 8), (11, 7), (1, 12), (8, 13)):
        for i in range(4):
            put(img, x + i, y + i // 2, GREEN)
    return img


def note():
    img = blank(T, T, DARK)
    for y in range(2, 14):
        for x in range(4, 12):
            img[y][x] = CREAM
    for y in (4, 6, 8, 10):
        for x in range(5, 11 if y < 10 else 8):
            img[y][x] = BLUE
    return img


def fuel_can():
    img = blank(T, T, DARK)
    for y in range(4, 14):
        for x in range(4, 12):
            img[y][x] = RED
    for x in range(5, 9):
        img[2][x] = RED
    img[3][5] = img[3][8] = img[3][10] = RED
    for i in range(4):
        img[7 + i][6 + i] = img[7 + i][9 - i] = CREAM
    return img


def vacuum():
    """The Dust Devil: a drum of stolen dirt with angry eyes and a big mouth on the left."""
    img = blank(32, 32)
    disc(img, 19, 16, 13, lambda dx, dy, d: INK if d > 0.9 else (CREAM if dy < -0.55 else (SAND if dy > 0.35 else GREY)))
    disc(img, 5, 18, 5.5, lambda dx, dy, d: INK if d < 0.6 or d > 0.88 else RED)
    for ex in (13, 21):
        for y in range(9, 14):
            for x in range(ex, ex + 5):
                img[y][x] = CREAM
        img[11][ex + 1] = img[12][ex + 1] = img[11][ex] = img[12][ex] = INK
    for i in range(6):
        img[7 + i // 2][12 + i] = INK
        img[9 - i // 2][21 + i] = INK
    for x in range(12, 27):
        img[22][x] = INK
    return img


def geode():
    img = blank(T, T, DARK)
    disc(img, 8, 8, 7, lambda dx, dy, d: GREY if d > 0.75 else (CREAM if d > 0.55 else (SKY if (dx * dy) > 0 else BLUE)))
    return img


def barn():
    img = blank(T, T)
    for y in range(T):
        half = min(8, 2 + y) if y < 6 else 8
        for x in range(8 - half, 8 + half):
            img[y][x] = CREAM if x in (8 - half, 7 + half) else RED
    for y in range(8, T):
        for x in range(4, 12):
            on = x in (4, 11) or y == 8 or x - 4 == y - 8 or 11 - x == y - 8
            img[y][x] = CREAM if on else INK
    return img


def title_logo():
    """Drawn small; the game shows it at double size to save memory."""
    img = blank(38, 10)
    text(img, "KIMBER", 1, 1, lambda gy: ORANGE if gy < 3 else RED)
    return img


def title_sub():
    img = blank(80, 10)
    text(img, "VS DUST BARON", 1, 1, lambda gy: CREAM if gy < 3 else SAND)
    return img


# ---------------------------------------------------------------- encoders
def f4_base64(img):
    """MakeCode's image format: header, then columns of 4-bit pixels."""
    w, h = size(img)
    out = bytearray([0x87, 4, w & 255, w >> 8, h & 255, h >> 8, 0, 0])
    for x in range(w):
        col = bytearray()
        for y in range(0, h, 2):
            lo = img[y][x]
            hi = img[y + 1][x] if y + 1 < h else 0
            col.append(lo | (hi << 4))
        while len(col) % 4:
            col.append(0)
        out += col
    return base64.b64encode(bytes(out)).decode()


def img_literal(img):
    rows = [" ".join("." if c == 0 else HEX[c] for c in row) for row in img]
    return "img`\n" + "\n".join(rows) + "\n`"


def png(path, img, scale=1):
    w, h = size(img)
    raw = bytearray()
    for y in range(h * scale):
        raw.append(0)
        row = img[y // scale]
        for x in range(w * scale):
            c = row[x // scale]
            raw += bytes((60, 56, 80) if c == 0 else PALETTE[c] if c < 16 else (30, 30, 40))

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    path.write_bytes(b"\x89PNG\r\n\x1a\n"
                     + chunk(b"IHDR", struct.pack(">IIBBBBB", w * scale, h * scale, 8, 2, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b""))


# ---------------------------------------------------------------- levels
LEGEND = {".": "transparency16", "#": "topsoil", "g": "grass", "r": "rock"}
WALLS = "#gr"


def parse_level(path):
    theme, rows = None, []
    for line in path.read_text().splitlines():
        if line.startswith("# ") or not line.strip():
            continue
        if line.startswith("theme:"):
            theme = line.split(":", 1)[1].strip()
        else:
            rows.append(line.rstrip())
    widths = {len(r) for r in rows}
    if len(widths) != 1:
        raise SystemExit(f"{path.name}: rows have different widths {sorted(widths)}")
    return theme, rows


def main():
    art = load_art()
    images = dict(art)
    images["barn"] = barn()
    images["vacuum"] = vacuum()
    images["titleLogo"] = title_logo()
    images["titleSub"] = title_sub()

    tiles = {
        "transparency16": blank(T, T),
        "grass": grass(), "dug": speckled("dug", INK, [(DARK, 0.2)]),
        "topsoil": speckled("topsoil", DARK, [(BROWN, 0.12), (INK, 0.06)]),
        "sand": speckled("sand", SAND, [(CREAM, 0.2), (GREY, 0.06)]),
        "clay": clay(), "gley": gley(), "stony": stony(), "rock": rock(),
        "humus": find(GREEN, GOLD), "feldspar": find(ORANGE, SKIN),
        "lime": find(CREAM, SAND), "phosphate": find(GLEY, SKY), "geode": geode(),
        "litter": litter(), "rusty": speckled("rusty", ORANGE, [(BROWN, 0.3), (CLAY, 0.15)]),
        "note": note(), "fuelCan": fuel_can(),
    }

    level_files = sorted((TOOLS / "levels").glob("*.txt"))
    levels = [(p.stem, *parse_level(p)) for p in level_files]

    # ---- palette into pxt.json
    pxt_path = ROOT / "pxt.json"
    cfg = json.loads(pxt_path.read_text())
    cfg["palette"] = PALETTE_HEX
    pxt_path.write_text(json.dumps(cfg, indent=4) + "\n")

    # ---- only keep art the game uses: everything in images.g.ts ends up on the
    # console, used or not, and the Retro Arcade has very little room.
    code = (ROOT / "main.ts").read_text(encoding="utf-8")
    used_images = set(re.findall(r"assets\.image`(\w+)`", code))
    dropped = sorted(n for n in images if n not in used_images)
    all_images = dict(images)
    images = {n: img for n, img in images.items() if n in used_images}
    missing = sorted(used_images - set(images))
    if missing:
        raise SystemExit(f"main.ts uses images that don't exist: {missing}")
    print("left out (not used by main.ts):", ", ".join(dropped) or "nothing")

    # ---- images.g.jres / images.g.ts
    jres = {name: {"data": f4_base64(img), "mimeType": "image/x-mkcd-f4", "displayName": name}
            for name, img in images.items()}
    jres["*"] = {"mimeType": "image/x-mkcd-f4", "dataEncoding": "base64", "namespace": "myImages"}
    (ROOT / "images.g.jres").write_text(json.dumps(jres, indent=4) + "\n")
    cases = "\n".join(f'            case "{n}":return {img_literal(img)};' for n, img in images.items())
    (ROOT / "images.g.ts").write_text(
        "// Auto-generated code. Do not edit.\nnamespace myImages {\n\n"
        '    helpers._registerFactory("image", function(name: string) {\n'
        "        switch(helpers.stringTrim(name)) {\n" + cases + "\n        }\n        return null;\n    })\n\n"
        "}\n// Auto-generated code. Do not edit.\n")

    # ---- work out every map's tiles first
    grids = []
    for lname, theme, rows in levels:
        grids.append((lname, rows, [[LEGEND[ch] for ch in r] for r in rows], SKY))
    used_tiles = {"transparency16"} | set(re.findall(r"assets\.tile`(\w+)`", code))
    for _, _, grid, _ in grids:
        used_tiles |= {n for row in grid for n in row}
    tiles = {n: img for n, img in tiles.items() if n in used_tiles}

    # ---- tilemap.g.jres / tilemap.g.ts
    tile_names = list(tiles)
    tjres, decls, maps = {}, [], []
    for name, img in tiles.items():
        entry = {"data": f4_base64(img), "mimeType": "image/x-mkcd-f4", "tilemapTile": True}
        if name != "transparency16":
            entry["displayName"] = name
        tjres[name] = entry
        decls.append(f"    //% fixedInstance jres blockIdentity=images._tile\n"
                     f"    export const {name} = image.ofBuffer(hex``);")
    PREVIEW.mkdir(exist_ok=True)
    for lname, rows, grid, bg_color in grids:
        # each map only lists the tiles it uses, which keeps the console build small
        level_tiles = ["transparency16"] + [t for t in tile_names if t != "transparency16" and any(t in row for row in grid)]
        cells = [[level_tiles.index(n) for n in row] for row in grid]
        walls = [[2 if ch in WALLS else 0 for ch in r] for r in rows]
        w, h = len(rows[0]), len(rows)
        tm = bytes([w & 255, w >> 8, h & 255, h >> 8] + [c for row in cells for c in row])
        flat = [v for row in walls for v in row]
        wall_bytes = bytearray((len(flat) + 1) // 2)
        for i, v in enumerate(flat):
            wall_bytes[i // 2] |= v << (4 * (i % 2))
        data = bytes([T]) + tm + bytes(wall_bytes)
        tjres[lname] = {
            "id": lname, "mimeType": "application/mkcd-tilemap",
            "data": base64.b64encode(data.hex().encode()).decode(),
            "tileset": [f"myTiles.{t}" for t in level_tiles], "displayName": lname,
        }
        maps.append(f'            case "{lname}":return tiles.createTilemap(hex`{tm.hex()}`, {img_literal(walls)}, '
                    f'[{", ".join("myTiles." + t for t in level_tiles)}], TileScale.Sixteen);')
        canvas = blank(w * T, h * T, bg_color)
        for ty, row in enumerate(grid):
            for tx, tname in enumerate(row):
                paste(canvas, tiles[tname], tx * T, ty * T)
        png(PREVIEW / f"{lname}.png", canvas, 1)
    tjres["*"] = {"mimeType": "image/x-mkcd-f4", "dataEncoding": "base64", "namespace": "myTiles"}
    (ROOT / "tilemap.g.jres").write_text(json.dumps(tjres, indent=4) + "\n")
    tile_cases = "\n".join(f'            case "{n}":return {n};' for n in tiles)
    (ROOT / "tilemap.g.ts").write_text(
        "// Auto-generated code. Do not edit.\nnamespace myTiles {\n"
        + "\n".join(decls) + "\n\n"
        '    helpers._registerFactory("tilemap", function(name: string) {\n'
        "        switch(helpers.stringTrim(name)) {\n" + "\n".join(maps) + "\n        }\n        return null;\n    })\n\n"
        '    helpers._registerFactory("tile", function(name: string) {\n'
        "        switch(helpers.stringTrim(name)) {\n" + tile_cases + "\n        }\n        return null;\n    })\n\n"
        "}\n// Auto-generated code. Do not edit.\n")

    # ---- preview sheets
    def sheet(items, cols, cell, bg=16):
        rows_n = (len(items) + cols - 1) // cols
        s = blank(cols * (cell + 2), rows_n * (cell + 2), bg)
        for i, img in enumerate(items):
            ox, oy = (i % cols) * (cell + 2) + 1, (i // cols) * (cell + 2) + 1
            w, h = size(img)
            for y in range(min(h, cell)):
                for x in range(min(w, cell)):
                    if img[y][x]:
                        s[oy + y][ox + x] = img[y][x]
        return s

    sprites = [img for n, img in all_images.items() if max(size(img)) <= 32]
    png(PREVIEW / "sprites.png", sheet(sprites, 5, 32, GREEN), 6)
    png(PREVIEW / "tiles.png", sheet(list(tiles.values()), 10, 16), 5)
    menu = blank(160, 120, SKY)
    for name in ("titleLogo", "titleSub"):
        img = all_images[name]
        big2 = [[c for c in row for _ in range(2)] for row in img for _ in range(2)]
        paste(menu, big2, 80 - len(big2[0]) // 2, 12 if name == "titleLogo" else 34)
    png(PREVIEW / "menu.png", menu, 3)
    print(f"built {len(images)} images, {len(tiles)} tiles, {len(levels)} levels")


if __name__ == "__main__":
    main()
