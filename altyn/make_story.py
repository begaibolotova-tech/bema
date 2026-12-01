#!/usr/bin/env python3
"""Instagram Story teaser (1080x1920) for the gold video.
Safe zone: nothing important above y=270 or below y=1580 (Instagram UI)."""
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import render as V

R = V.R
W, H = V.W, V.H
im = V.base_frame()
V.gold_rain(im, 2.3, 1.0, 0.85)

# soft gold glow
cx, cy = W / 2, 845
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ang = np.arctan2(yy - cy, xx - cx)
rr = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
rays = ((np.sin(ang * 18) > 0.25) * np.clip(1 - rr / 650, 0, 1) * 95).astype(np.uint8)
ray = Image.new("RGBA", (W, H), (255, 200, 60, 0))
ray.putalpha(Image.fromarray(rays).filter(ImageFilter.GaussianBlur(6)))
im.alpha_composite(ray)
g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(g).ellipse([cx - 380, cy - 260, cx + 380, cy + 260], fill=(255, 190, 40, 150))
im.alpha_composite(g.filter(ImageFilter.GaussianBlur(110)))

# "NEW VIDEO" badge
nb = V.pill("🔥 ЖАҢЫ ВИДЕО".replace("🔥 ", ""), (200, 20, 30))
R.pop_layer(im, R.emoji("🔥", 80), W / 2 - nb.width / 2 - 20, 345, 1)
im.alpha_composite(nb, ((W - nb.width) // 2, 300))

R.headline(im, "БИШКЕККЕ", 470, 140, V.GOLD, (255, 140, 0))
R.headline(im, "АЛТЫН ЖААСА?", 600, 108, (255, 255, 255))

bar = V.gold_bar(580).rotate(-8, resample=Image.BICUBIC, expand=True)
sh = Image.new("RGBA", bar.size, (0, 0, 0, 0))
sh.putalpha(bar.getchannel("A").filter(ImageFilter.GaussianBlur(24)).point(lambda v: int(v * 0.6)))
im.alpha_composite(sh, (int(cx - bar.width / 2) + 12, int(cy - bar.height / 2) + 30))
im.alpha_composite(bar, (int(cx - bar.width / 2), int(cy - bar.height / 2)))
d = ImageDraw.Draw(im)
for (x, y, s) in ((310, 710, 30), (790, 750, 40), (750, 990, 24), (330, 970, 20)):
    V.sparkle(d, x, y, s)

# teaser facts
R.pop_layer(im, R.stat_card("1 400 ТОННА", "КУМТОРГО 116 ЖЫЛ КЕРЕК", V.GOLD, w=860, h=150, icon="⛏️"), W / 2, 1100, 1)

# question card — space for Instagram poll / quiz sticker below it
card = Image.new("RGBA", (920, 270), (0, 0, 0, 0))
cd = ImageDraw.Draw(card)
cd.rounded_rectangle([10, 10, 910, 260], radius=44, fill=(255, 255, 255, 245))
R.text(cd, (460, 80), "СЕН 1 КГ АЛТЫНГА", R.font(R.F_BLACK, 56), fill=(30, 20, 10))
R.text(cd, (460, 150), "ЭМНЕ КЫЛАТ ЭЛЕҢ? 🤔".replace(" 🤔", ""), R.font(R.F_BLACK, 56), fill=(200, 120, 0))
R.text(cd, (460, 215), "Жообуңду жаз 👇".replace(" 👇", ""), R.font(R.F_XB, 36), fill=(110, 100, 90))
im.alpha_composite(card, ((W - 920) // 2, 1200))

# call to action, still above the bottom UI zone
R.headline(im, "ТОЛУГУ МЕНЕН — ПРОФИЛДЕ", 1535, 46, V.YEL, (255, 120, 0))

out = im.convert("RGB")
out.save(os.path.join(V.ROOT, "STORY_altyn_1080x1920.jpg"), quality=95)
print("ok")
