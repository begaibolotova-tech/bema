#!/usr/bin/env python3
"""WOW cover: golden sunburst, giant overflowing kese with kymyz splash, bold title."""
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import render as V

R = V.R
W, H = V.W, V.H

# ---------- sunburst background
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
cx, cy = W / 2, 1000
rr = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / 1100
ang = np.arctan2(yy - cy, xx - cx)
rays = (np.sin(ang * 14) > 0).astype(np.float32) * 0.10
inner, outer = np.array([255, 205, 90]), np.array([200, 70, 20])
k = np.clip(rr, 0, 1)[..., None]
arr = inner * (1 - k) + outer * k
arr = arr * (1 + rays[..., None] * (1 - k))
im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")

# mountains silhouette
d = ImageDraw.Draw(im)
r = random.Random(8)
pts, x = [(0, H)], -30
while x < W + 60:
    pts.append((x, 1540 - r.uniform(0, 260)))
    x += r.uniform(70, 150)
pts.append((W, H))
d.polygon(pts, fill=(120, 45, 20, 255))
d.rectangle([0, 1640, W, H], fill=(90, 32, 14, 255))

# ---------- giant kese with overflow + splash
bowl = V.kese(1000, 1.0, 1.3)
bx, by = (W - bowl.width) // 2, 1080 - bowl.height // 2
sh = Image.new("RGBA", bowl.size, (0, 0, 0, 0))
sh.putalpha(bowl.getchannel("A").filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * 0.55)))
im.alpha_composite(sh, (bx + 10, by + 40))
im.alpha_composite(bowl, (bx, by))
spl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(spl)
rim_y = by + bowl.height * 0.28
rx, ry = bowl.width * 0.46, bowl.height * 0.11
# foam mound overflowing the rim
for i in range(70):
    fx = cx + r.uniform(-0.92, 0.92) * rx
    top = rim_y - 95 * math.sqrt(max(0, 1 - ((fx - cx) / rx) ** 2))
    fy = r.uniform(top, rim_y + ry * 0.5)
    fs = r.uniform(26, 58)
    sd.ellipse([fx - fs, fy - fs, fx + fs, fy + fs], fill=V.MILK + (255,))
# drips running over the front rim and down the bowl
for xx0 in (190, 300, 420, 560, 700, 820, 900):
    w = r.uniform(26, 42)
    edge = rim_y + ry * math.sqrt(max(0, 1 - ((xx0 - cx) / rx) ** 2))
    ln = r.uniform(70, 200)
    sd.rounded_rectangle([xx0 - w / 2, edge - 30, xx0 + w / 2, edge + ln], radius=w / 2, fill=V.MILK + (255,))
    sd.ellipse([xx0 - w * 0.7, edge + ln - w * 0.6, xx0 + w * 0.7, edge + ln + w * 0.8], fill=V.MILK + (255,))
# flying droplets
for i in range(16):
    a = math.pi + (i + 0.5) / 16 * math.pi
    dist = r.uniform(300, 470)
    px = cx + math.cos(a) * dist * 1.15
    py = rim_y - 60 + math.sin(a) * dist * 0.45
    s2 = r.uniform(10, 26)
    sd.ellipse([px - s2, py - s2, px + s2, py + s2], fill=V.MILK + (255,))
# foam highlights
hl = ImageDraw.Draw(spl)
for i in range(30):
    fx = cx + r.uniform(-0.8, 0.8) * rx
    fy = rim_y - r.uniform(0, 70) * math.sqrt(max(0, 1 - ((fx - cx) / rx) ** 2))
    hs = r.uniform(6, 14)
    hl.ellipse([fx - hs, fy - hs, fx + hs * 0.4, fy + hs * 0.2], fill=(255, 255, 255, 255))
shade = spl.copy()
shade.putalpha(spl.getchannel("A").filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * 0.35)))
im.alpha_composite(Image.merge("RGBA", (*Image.new("RGB", (W, H), (120, 80, 40)).split(), shade.getchannel("A"))), (6, 10))
im.alpha_composite(spl)

R.pop_layer(im, R.emoji("🐎", 170), 150, 1460, 1)
R.pop_layer(im, R.emoji("🤯", 150), 930, 1420, 1)

# ---------- title
pl = V.pill("28 ЛИТР — 7 КҮНДӨ", (200, 20, 30))
im.alpha_composite(pl, ((W - pl.width) // 2, 300))
R.headline(im, "БИР ЖУМА", 470, 150, (255, 255, 255), (120, 40, 0))
R.headline(im, "КЫМЫЗ ГАНА", 615, 140, V.MILK, (120, 40, 0))
R.headline(im, "ИЧСЕҢ ЭМНЕ БОЛОТ?", 1555, 92, (255, 225, 60), (90, 20, 0))

out = im.convert("RGB")
out.save(os.path.join(V.ROOT, "COVER_kymyz_1080x1920.jpg"), quality=95)
out.crop((0, 285, 1080, 1635)).save(os.path.join(V.ROOT, "COVER_kymyz_grid_1080x1350.jpg"), quality=95)
print("ok")
