#!/usr/bin/env python3
"""WOW cover + link-sticker Story for the silence video."""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

import render as V

R = V.R
W, H = V.W, V.H


def glow_lips(im, cy, size):
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse([W / 2 - size * 0.6, cy - size * 0.4, W / 2 + size * 0.6, cy + size * 0.4], fill=(255, 40, 100, 140))
    im.alpha_composite(g.filter(ImageFilter.GaussianBlur(110)))
    lp = V.lips(size, 0.82)
    sh = Image.new("RGBA", lp.size, (0, 0, 0, 0))
    sh.putalpha(lp.getchannel("A").filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * 0.6)))
    im.alpha_composite(sh, (int(W / 2 - lp.width / 2) + 10, int(cy - lp.height / 2) + 26))
    im.alpha_composite(lp, (int(W / 2 - lp.width / 2), int(cy - lp.height / 2)))


# ---------- cover
im = V.base_frame()
for (x, y, txt, rot) in ((190, 860, "БЛА-БЛА", 8), (890, 850, "АЛО?", -10), (200, 1230, "...", -6), (880, 1230, "?!", 10)):
    b = V.bubble(240, 110, txt, size=40).rotate(rot, expand=True, resample=Image.BICUBIC)
    d = ImageDraw.Draw(b)
    d.line([(30, 20), (b.width - 30, b.height - 50)], fill=(255, 50, 80, 255), width=10)
    im.alpha_composite(b, (int(x - b.width / 2), int(y - b.height / 2)))
glow_lips(im, 1040, 860)
pl = V.pill("5 840 000 СӨЗ АЙТЫЛБАЙТ", (200, 20, 60))
im.alpha_composite(pl, ((W - pl.width) // 2, 300))
R.headline(im, "БИР ЖЫЛ", 470, 150, V.PINK, (200, 0, 80))
R.headline(im, "СҮЙЛӨБӨЙ", 610, 140, (255, 255, 255))
R.headline(im, "ЖАШАСАҢ?", 740, 120, V.YEL, (255, 120, 0))
R.headline(im, "ЭМНЕ БОЛОТ?", 1365, 120, V.YEL, (255, 120, 0))
R.pop_layer(im, R.stat_card("44 ЖЫЛ ҮНСҮЗ", "ЖАШАГАН АДАМ БАР", V.GREEN, w=680, h=140, icon="🤐"), W / 2, 1510, 1)
out = im.convert("RGB")
out.save(os.path.join(V.ROOT, "COVER_unsuz_1080x1920.jpg"), quality=95)
out.crop((0, 285, 1080, 1635)).save(os.path.join(V.ROOT, "COVER_unsuz_grid_1080x1350.jpg"), quality=95)

# ---------- link story (curiosity gap)
im = V.base_frame()
glow_lips(im, 640, 560)
nb = V.pill("БУЛ ЧЫНДЫК", (200, 20, 60))
R.pop_layer(im, R.emoji("😱", 76), (W - nb.width) / 2 - 20, 345, 1)
im.alpha_composite(nb, ((W - nb.width) // 2, 300))
R.headline(im, "1 ЖЫЛ СҮЙЛӨБӨСӨҢ,", 470, 84, (255, 255, 255))
R.headline(im, "6-АЙДА", 805, 120, V.YEL, (200, 60, 0))
R.headline(im, "ЭМНЕ БОЛОТ?", 925, 96, (255, 255, 255), (120, 0, 60))


def row(y, month, txt, locked, col):
    lay = Image.new("RGBA", (940, 130), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.rounded_rectangle([10, 10, 930, 120], radius=34, fill=(22, 14, 34, 235), outline=col + (255,), width=5)
    R.text(ld, (110, 65), month, R.font(R.F_BLACK, 44), fill=col)
    body = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    R.text(ImageDraw.Draw(body), (215, 65), txt, R.font(R.F_BLACK, 40), fill=(255, 255, 255), anchor="lm")
    if locked:
        body = body.filter(ImageFilter.GaussianBlur(5.5))
    lay.alpha_composite(body)
    if locked:
        e = R.emoji("🔒", 64)
        lay.alpha_composite(e, (860 - e.width // 2, 65 - e.height // 2))
    im.alpha_composite(lay, ((W - 940) // 2, int(y - 65)))


row(1050, "1-КҮН", "Апаң коркуп кетет...", False, (255, 140, 180))
row(1180, "1-АЙ", "Мээде жаңы клеткалар", True, V.CYAN)
row(1310, "6-АЙ", "15 тамекидей зыян", True, V.YEL)
by = 1500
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
R.text(d, (W / 2, 1405), "ЖООБУ ВИДЕОДО", R.font(R.F_XB, 36), fill=(255, 235, 200), stroke=4)
im.convert("RGB").save(os.path.join(V.ROOT, "STORY_LINK_unsuz_1080x1920.jpg"), quality=95)
print("ok")
