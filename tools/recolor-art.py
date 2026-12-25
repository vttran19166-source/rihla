"""Makes the raiders of core/team.ts out of pictures of the style source: the same drawing with the fruit in another colour. Armor, cloth, leaves and lines stay.
Usage: python3 tools/recolor-art.py   (needs Pillow and numpy; writes public/art and src/content/art.json)"""
import json
from PIL import Image
import numpy as np

# new picture: (from, hues of the fruit in degrees, least saturation, new hue, times saturation, times and plus brightness)
WANTED = {
    "foe_x_lime": ("foe_t1_0a", (24, 70), 0.55, 88, 0.9, 0.88, 0),
    "foe_x_cherry": ("foe_t0_0b", (215, 260), 0.3, 350, 1.45, 1.3, 0.02),
    "foe_x_greentomato": ("foe_t0_0a", (340, 20), 0.35, 82, 0.72, 0.92, 0.03),
    "foe_x_garlic": ("foe_t2_1a", (20, 55), 0.2, 45, 0.16, 0.72, 0.3),
    "foe_x_zucchini": ("foe_t0_1b", (255, 310), 0.3, 112, 0.85, 1.05, 0.05),
    "foe_x_turnip": ("foe_t2_2a", (300, 345), 0.3, 308, 0.34, 0.95, 0.4),
    "foe_x_redonion": ("foe_t2_1a", (20, 55), 0.2, 322, 0.95, 0.78, 0),
    "foe_x_date": ("foe_t0_2b", (25, 55), 0.2, 20, 1.3, 0.56, 0),
}
path = "src/content/art.json"; info = json.load(open(path))
for name, (source, (low, high), least, hue, sat, times, plus) in WANTED.items():
    image = Image.open(f"public/art/{source}.webp").convert("RGBA"); alpha = image.getchannel("A")
    h, s, v = (np.asarray(c).astype(np.float32) for c in image.convert("RGB").convert("HSV").split()); deg = h * 360 / 255; s /= 255; v /= 255
    inside = (deg >= low) & (deg <= high) if low < high else (deg >= low) | (deg <= high)
    fruit = inside & (s > least) & (v > 0.2)
    h2 = np.where(fruit, hue * 255 / 360, h); s2 = np.where(fruit, np.clip(s * sat, 0, 1), s); v2 = np.where(fruit, np.clip(v * times + plus, 0, 1), v)
    out = Image.merge("HSV", [Image.fromarray(np.uint8(x)) for x in (h2, s2 * 255, v2 * 255)]).convert("RGB"); out.putalpha(alpha)
    out.save(f"public/art/{name}.webp", quality=88, method=6); info[name] = info[source]
with open(path, "w") as f: f.write(json.dumps(info, indent=1) + "\n")
