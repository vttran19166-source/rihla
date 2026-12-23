"""Copies the pictures this game uses from the Qal'a Defense repository and measures them.
Usage: python3 -I tools/import-art.py ../qala-defense/public/assets
Each picture is cut to its figure; src/content/art.json says where the feet are, so nobody floats."""
import json, os, sys
from PIL import Image
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def frames(path, n):
    im = Image.open(os.path.join(SRC, path)).convert("RGBA"); w = im.width // n
    return [im.crop((i * w, 0, i * w + w, im.height)) for i in range(n)]
UNITS = {"wanderer": "units/wanderer/wanderer_tf", "archer": "units/storm/storm", "breaker": "units/breaker/breaker", "trader": "units/caravan/caravan", "cook": "units/chef/chef", "elephant": "units/clock/clock", "camel": "units/camel/camel"}
BOSSES = {f"boss{i}": f"enemies/boss{i}" for i in range(5)} | {"boulder": "enemies/boss_stone"}
FOES = [f[:-5] for f in sorted(os.listdir(os.path.join(SRC, "enemies"))) if f.startswith("foe_")]
art = {}
def strip(key, pics, feet, limit):
    """All poses side by side in equal cells, feet on the same line."""
    boxes = [p.getbbox() for p in pics]
    x0, y0, x1, y1 = min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)
    w, h, k = x1 - x0, y1 - y0, min(1, limit / (y1 - y0))
    cw, ch = round(w * k), round(h * k)
    sheet = Image.new("RGBA", (cw * len(pics), ch))
    for i, p in enumerate(pics): sheet.paste(p.crop((x0, y0, x1, y1)).resize((cw, ch), Image.LANCZOS), (i * cw, 0))
    sheet.save(os.path.join(OUT, "public/art", key + ".webp"), quality=90, method=6)
    b = boxes[0]
    art[key] = {"n": len(pics), "w": cw, "h": ch, "ax": round((pics[0].width / 2 - x0) / w if feet else ((b[0] + b[2]) / 2 - x0) / w, 4), "ay": round((pics[0].height * 0.82 - y0) / h if feet else 1, 4), "tall": round((b[3] - b[1]) * k)}
for key, p in (UNITS | BOSSES).items(): strip(key, frames(p + ".webp", 1) + frames(p + "_act.webp", 3), True, 300)
for f in FOES: strip(f, frames(f"enemies/{f}.webp", 1), False, 230)
for k in ("armory", "gate", "team"): strip("hub-" + k, frames(f"ui/hub-{k}.webp", 1), False, 460)
for i in (0, 1, 2, 3, 4): Image.open(os.path.join(SRC, f"env/sky{i}.webp")).convert("RGB").resize((640, 640)).save(os.path.join(OUT, f"public/art/sky{i}.webp"), quality=80)
json.dump(art, open(os.path.join(OUT, "src/content/art.json"), "w"), indent=1)
