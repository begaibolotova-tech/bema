#!/usr/bin/env python3
"""WOW cover + Story for the drought video: scorching sun, cracked earth, an almost empty water drop."""
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import render as V

R = V.R
W, H = V.W, V.H


def scorched(sun_y):
    im = V.make_bg(1.0)
    # giant sun right behind the drop
    V.sun(im, W / 2, sun_y - 40, 250, 0.6, 1.0)
    d = ImageDraw.Draw(im)
    # big cracked-earth foreground (from y=1180)
    g = np.linspace(0, 1, H - 1180)[:, None]
    arr = (np.array([205, 130, 60]) * (1 - g) + np.array([120, 60, 25]) * g)[:, None, :].repeat(W, 1)
    im.paste(Image.fromarray(arr.astype(np.uint8)), (0, 1180))
    r = random.Random(5)
    cr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cr)
    for _ in range(140):  # polygonal crack network
        x, y = r.uniform(0, W), r.uniform(1190, H)
        p = [(x, y)]
        for _ in range(4):
            x += r.uniform(-90, 90)
            y += r.uniform(-40, 40)
            p.append((x, max(1185, y)))
        cd.line(p, fill=(70, 30, 10, 255), width=r.choice([3, 4, 6]))
    im.alpha_composite(cr)
    return im


def empty_drop(size):
    dr = V.drop(0.06, size, V.WATER)
    # crack across the drop
    dd = ImageDraw.Draw(dr)
    w, h = dr.size
    dd.line([(w * 0.62, h * 0.2), (w * 0.52, h * 0.38), (w * 0.64, h * 0.5), (w * 0.5, h * 0.7)], fill=(255, 255, 255, 255),
            width=max(3, size // 60))
    return dr


def build(story=False):
    cy = 1020 if not story else 880
    im = scorched(cy)
    drp = empty_drop(420 if not story else 360)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([W / 2 - 300, 760, W / 2 + 300, 1360], fill=(60, 170, 255, 120))
    im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    im.alpha_composite(drp, (int(W / 2 - drp.width / 2), int(cy - drp.height / 2)))
    d = ImageDraw.Draw(im)
    R.text(d, (W / 2, cy + drp.height / 2 + 50), "0 ММ ЖААН-ЧАЧЫН", R.font(R.F_BLACK, 50), fill=(255, 255, 255), stroke=7)
    if not story:
        pl = V.pill("⚡ ЭЛЕКТРДИН 90% — СУУДАН".replace("⚡ ", ""), (200, 20, 30))
        R.pop_layer(im, R.emoji("⚡", 70), (W - pl.width) / 2 - 10, 348, 1)
        im.alpha_composite(pl, ((W - pl.width) // 2, 300))
        R.headline(im, "КЫРГЫЗСТАНГА", 470, 108, (255, 255, 255))
        R.headline(im, "1 ЖЫЛ ЖАМГЫР", 590, 112, (120, 200, 255), (0, 60, 160))
        R.headline(im, "ЖААБАСА?", 710, 120, V.YEL, (200, 60, 0))
        R.headline(im, "ЭМНЕ БОЛОТ?", 1500, 120, V.YEL, (120, 30, 0))
        out = im.convert("RGB")
        out.save(os.path.join(V.ROOT, "COVER_kurgak_1080x1920.jpg"), quality=95)
        out.crop((0, 285, 1080, 1635)).save(os.path.join(V.ROOT, "COVER_kurgak_grid_1080x1350.jpg"), quality=95)
    else:
        nb = V.pill("ЖАҢЫ ВИДЕО", (200, 20, 30))
        R.pop_layer(im, R.emoji("🔥", 76), (W - nb.width) / 2 - 20, 345, 1)
        im.alpha_composite(nb, ((W - nb.width) // 2, 300))
        R.headline(im, "1 ЖЫЛ ЖАМГЫР", 470, 112, (120, 200, 255), (0, 60, 160))
        R.headline(im, "ЖААБАСА?", 590, 120, V.YEL, (200, 60, 0))
        card = Image.new("RGBA", (920, 250), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle([10, 10, 910, 240], radius=44, fill=(255, 255, 255, 245))
        R.text(cd, (460, 80), "СЕН СУУНУ КАНТИП", R.font(R.F_BLACK, 56), fill=(30, 20, 10))
        R.text(cd, (460, 150), "ҮНӨМДӨЙСҮҢ?", R.font(R.F_BLACK, 60), fill=(20, 110, 200))
        R.text(cd, (460, 210), "Жообуңду жаз", R.font(R.F_XB, 34), fill=(110, 100, 90))
        im.alpha_composite(card, ((W - 920) // 2, 1250))
        R.headline(im, "ТОЛУГУ МЕНЕН — ПРОФИЛДЕ", 1555, 46, V.YEL, (120, 30, 0))
        im.convert("RGB").save(os.path.join(V.ROOT, "STORY_kurgak_1080x1920.jpg"), quality=95)


build(False)
build(True)
print("ok")
