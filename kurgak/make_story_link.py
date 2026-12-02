#!/usr/bin/env python3
"""Story built to get link-sticker taps: curiosity gap (locked, blurred answers) + glowing button.
Safe zone y 270..1580. The link sticker goes on the glowing button."""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

import render as V
import make_cover as C  # noqa: F401  (reuses scorched background helpers; also re-saves cover/story)

R = V.R
W, H = V.W, V.H

im = C.scorched(700)
dim = Image.new("RGBA", (W, H), (20, 6, 0, 120))
im.alpha_composite(dim)
d = ImageDraw.Draw(im)

# hook
pl = V.pill("БУЛ ЧЫНДЫК", (200, 20, 30))
R.pop_layer(im, R.emoji("😱", 76), (W - pl.width) / 2 - 20, 345, 1)
im.alpha_composite(pl, ((W - pl.width) // 2, 300))
R.headline(im, "ЖАМГЫР ТОКТОСО,", 460, 88, (255, 255, 255))
R.headline(im, "9-АЙДА", 575, 130, V.YEL, (200, 60, 0))
R.headline(im, "ЭМНЕ БОЛОТ?", 700, 104, (255, 255, 255), (120, 30, 0))


def row(y, month, txt, locked, col):
    lay = Image.new("RGBA", (940, 150), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.rounded_rectangle([10, 10, 930, 140], radius=34, fill=(25, 12, 8, 235), outline=col + (255,), width=5)
    R.text(ld, (110, 75), month, R.font(R.F_BLACK, 46), fill=col)
    body = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    R.text(ImageDraw.Draw(body), (210, 75), txt, R.font(R.F_BLACK, 42), fill=(255, 255, 255), anchor="lm")
    if locked:
        body = body.filter(ImageFilter.GaussianBlur(5.5))
    lay.alpha_composite(body)
    if locked:
        e = R.emoji("🔒", 70)
        lay.alpha_composite(e, (850 - e.width // 2, 75 - e.height // 2))
    im.alpha_composite(lay, ((W - 940) // 2, int(y - 75)))


row(860, "1-АЙ", "Эч ким байкабайт...", False, (120, 200, 255))
row(1015, "6-АЙ", "Мөңгүлөр гана сактайт", True, (150, 230, 255))
row(1170, "9-АЙ", "Жарык өчөт — 90% суудан", True, V.YEL)
row(1325, "12-АЙ", "Баалар асманга чыгат", True, V.RED)

# glowing button (put the Instagram LINK sticker right here)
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
R.text(d, (W / 2, 1405 + 0), "ЖООБУ ВИДЕОДО 👇".replace(" 👇", ""), R.font(R.F_XB, 36), fill=(255, 235, 200), stroke=4)

out = im.convert("RGB")
out.save(os.path.join(V.ROOT, "STORY_LINK_kurgak_1080x1920.jpg"), quality=95)
print("ok")
