#!/usr/bin/env python3
"""WOW cover + link-sticker Story for the horse video."""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

import render as V

R = V.R
W, H = V.W, V.H


def hero(im, cy, size):
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse([W / 2 - size * 0.55, cy - size * 0.55, W / 2 + size * 0.55, cy + size * 0.55], fill=(255, 200, 90, 120))
    im.alpha_composite(g.filter(ImageFilter.GaussianBlur(90)))
    R.pop_layer(im, V.vision(size, 1.0), W / 2, cy, 1)
    R.pop_layer(im, R.emoji("🐴", int(size * 0.42)), W / 2, cy + 10, 1)
    R.label_tag(im, "350°", (W / 2 + size * 0.52, cy + size * 0.05), V.CYAN, 1, 64)


# ---------- cover
im = V.background(2.0)
hero(im, 1010, 640)
f = R.font(R.F_BLACK, 50)
tw = int(ImageDraw.Draw(Image.new("RGBA", (1, 1))).textlength("ТИК ТУРУП УКТАЙСЫҢ", font=f)) + 90
lay = Image.new("RGBA", (tw, 92), (0, 0, 0, 0))
ImageDraw.Draw(lay).rounded_rectangle([0, 0, tw - 1, 91], radius=46, fill=(200, 20, 30, 245))
R.text(ImageDraw.Draw(lay), (tw / 2, 46), "ТИК ТУРУП УКТАЙСЫҢ", f)
im.alpha_composite(lay, ((W - tw) // 2, 300))
R.headline(im, "1 КҮН", 460, 140, V.YEL, (200, 90, 0))
R.headline(im, "ЖЫЛКЫ БОЛУП", 590, 120, (255, 255, 255))
R.headline(im, "КАЛСАҢ?", 710, 120, V.YEL, (200, 90, 0))
R.headline(im, "ЭМНЕ БОЛОТ?", 1395, 120, (255, 255, 255), (200, 90, 0))
R.pop_layer(im, V.chip("🤢", "КУСАЛБАЙСЫҢ", V.RED, 430), 285, 1530, 1)
R.pop_layer(im, V.chip("🌾", "10 КГ ЧӨП", V.HAY, 400), 800, 1530, 1)
out = im.convert("RGB")
out.save(os.path.join(V.ROOT, "COVER_jylky_1080x1920.jpg"), quality=95)
out.crop((0, 285, 1080, 1635)).save(os.path.join(V.ROOT, "COVER_jylky_grid_1080x1350.jpg"), quality=95)

# ---------- link story
im = V.background(2.6)
hero(im, 700, 460)
lay = Image.new("RGBA", (520, 92), (0, 0, 0, 0))
ImageDraw.Draw(lay).rounded_rectangle([0, 0, 519, 92 - 1], radius=46, fill=(200, 20, 30, 245))
R.text(ImageDraw.Draw(lay), (260, 46), "БУЛ ЧЫНДЫК", R.font(R.F_BLACK, 52))
R.pop_layer(im, R.emoji("😱", 76), (W - 520) / 2 - 20, 345, 1)
im.alpha_composite(lay, ((W - 520) // 2, 300))
R.headline(im, "ЖЫЛКЫ БОЛСОҢ, ТҮНКҮ", 450, 64, (255, 255, 255))
R.headline(im, "23:00ДӨ ЭМНЕ БОЛОТ?", 940, 80, V.YEL, (200, 90, 0))


def row(y, tm, txt, locked, col):
    l2 = Image.new("RGBA", (940, 120), (0, 0, 0, 0))
    ld = ImageDraw.Draw(l2)
    ld.rounded_rectangle([10, 10, 930, 110], radius=34, fill=(16, 20, 40, 235), outline=col + (255,), width=5)
    R.text(ld, (110, 60), tm, R.font(R.F_BLACK, 42), fill=col)
    body = Image.new("RGBA", l2.size, (0, 0, 0, 0))
    R.text(ImageDraw.Draw(body), (215, 60), txt, R.font(R.F_BLACK, 38), fill=(255, 255, 255), anchor="lm")
    if locked:
        body = body.filter(ImageFilter.GaussianBlur(5.5))
    l2.alpha_composite(body)
    if locked:
        e = R.emoji("🔒", 60)
        l2.alpha_composite(e, (860 - e.width // 2, 60 - e.height // 2))
    im.alpha_composite(l2, ((W - 940) // 2, int(y - 60)))


row(1060, "07:00", "350° көрөсүң!", False, V.CYAN)
row(1180, "13:00", "Кусалбайсың", True, V.GREEN)
row(1300, "23:00", "Тик туруп уктайсың", True, V.YEL)
by = 1490
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(glow).rounded_rectangle([170, by - 70, 910, by + 70], radius=70, fill=(255, 210, 0, 200))
im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(28)))
d = ImageDraw.Draw(im)
d.rounded_rectangle([190, by - 62, 890, by + 62], radius=62, fill=(255, 214, 0, 255), outline=(255, 255, 255, 255), width=6)
R.text(d, (W / 2 + 10, by), "▶  ВИДЕОНУ КӨР", R.font(R.F_BLACK, 62), fill=(40, 20, 0))
for x, flip in ((110, False), (970, True)):
    e = R.emoji("👉", 86)
    if flip:
        e = e.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(e, (int(x - e.width / 2), int(by - e.height / 2)))
R.text(d, (W / 2, 1395), "ЖООБУ ВИДЕОДО", R.font(R.F_XB, 36), fill=(255, 235, 200), stroke=4)
im.convert("RGB").save(os.path.join(V.ROOT, "STORY_LINK_jylky_1080x1920.jpg"), quality=95)
print("ok")
