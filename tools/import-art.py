"""Copies the pictures this game uses from the Qal'a Defense repository and measures them.
Usage: python3 -I tools/import-art.py ../qala-defense/public/assets
Each picture is cut to its figure; src/content/art.json says where the feet are, so nobody floats."""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def frames(path, n):
    im = Image.open(os.path.join(SRC, path)).convert("RGBA"); w = im.width // n
    return [im.crop((i * w, 0, i * w + w, im.height)) for i in range(n)]
UNITS = {"trader": "units/caravan/caravan", "cook": "units/chef/chef", "elephant": "units/clock/clock", "camel": "units/camel/camel",
         "u_slinger": "units/stone/stone", "u_blade": "units/sword/sword", "u_tortoise": "units/tortoise/tortoise", "u_falconer": "units/falcon/falcon", "u_golem": "units/golem/golem", "u_crossbow": "units/xbow/xbow", "u_tiger": "units/tiger/tiger", "u_lion": "units/lion/lion"}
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
# Heads of the heroes, cut out so that every helmet fits on them. Armor and body are layers of their own (src/render/armor.ts).
HEADS = {"wanderer": ("units/wanderer/wanderer_tf", [(150, 10), (370, 10), (370, 75), (330, 84), (312, 98), (307, 110), (299, 119), (288, 125), (277, 122), (266, 116), (256, 111), (232, 111), (212, 112), (199, 124), (184, 125), (165, 110)]),
         "archer": ("units/storm/storm", [(222, 15), (350, 15), (350, 125), (330, 138), (316, 141), (306, 137), (298, 129), (284, 133), (268, 130), (262, 127), (246, 136), (236, 126), (222, 126), (209, 119), (206, 110), (208, 100), (211, 90), (216, 78), (222, 66), (227, 55), (220, 42)]),
         "breaker": ("units/breaker/breaker", [(285, 25), (377, 25), (377, 100), (369, 102), (368, 114), (360, 126), (346, 134), (332, 131), (318, 123), (308, 113), (299, 110), (296, 95), (299, 80), (306, 68), (285, 60)]),
         "guide": ("units/falcon/falcon", [(190, 60), (300, 60), (300, 112), (286, 122), (285, 138), (276, 143), (262, 144), (250, 143), (240, 139), (231, 137), (224, 139), (223, 158), (210, 166), (190, 158)]),
         "assassin": ("units/keeper/keeper", [(204, 0), (340, 0), (340, 95), (315, 108), (297, 114), (291, 126), (282, 131), (268, 130), (256, 127), (243, 124), (232, 126), (220, 120), (210, 110), (201, 104), (194, 96), (188, 80), (192, 58)])}
for key, (path, line) in HEADS.items():
    pic = frames(path + ".webp", 1)[0]
    # no eyes on anyone: the little line on this cheek is painted over
    if key == "guide": ImageDraw.Draw(pic).ellipse((260, 121, 281, 132), fill=pic.getpixel((258, 128)))
    mask = Image.new("L", (pic.width * 4, pic.height * 4))
    ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in line], fill=255)
    pic.putalpha(ImageChops.multiply(pic.getchannel("A"), mask.resize(pic.size, Image.LANCZOS))); b = pic.getbbox()
    pic.crop(b).save(os.path.join(OUT, f"public/art/head-{key}.webp"), quality=95, method=6)
    art["head-" + key] = {"n": 1, "w": b[2] - b[0], "h": b[3] - b[1], "ax": b[0], "ay": b[1], "tall": b[3] - b[1]}
for i in (0, 1, 2, 3, 4): Image.open(os.path.join(SRC, f"env/sky{i}.webp")).convert("RGB").resize((640, 640)).save(os.path.join(OUT, f"public/art/sky{i}.webp"), quality=80)
json.dump(art, open(os.path.join(OUT, "src/content/art.json"), "w"), indent=1)
