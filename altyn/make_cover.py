#!/usr/bin/env python3
"""WOW cover: gold raining on night Bishkek, a giant glowing 1 kg bar, gold-gradient title."""
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import render as V

R = V.R
W, H = V.W, V.H
im = V.base_frame()
V.gold_rain(im, 1.7, 1.0, 0.9)

# golden light rays behind the bar
cx, cy = W / 2, 960
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ang = np.arctan2(yy - cy, xx - cx)
rr = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
rays = ((np.sin(ang * 16) > 0.2) * np.clip(1 - rr / 760, 0, 1) * 110).astype(np.uint8)
ray = Image.new("RGBA", (W, H), (255, 200, 60, 0))
ray.putalpha(Image.fromarray(rays).filter(ImageFilter.GaussianBlur(6)))
im.alpha_composite(ray)
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(glow).ellipse([cx - 420, cy - 300, cx + 420, cy + 300], fill=(255, 190, 40, 170))
im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(110)))

bar = V.gold_bar(820).rotate(-8, resample=Image.BICUBIC, expand=True)
sh = Image.new("RGBA", bar.size, (0, 0, 0, 0))
sh.putalpha(bar.getchannel("A").filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * 0.6)))
im.alpha_composite(sh, (int(cx - bar.width / 2) + 14, int(cy - bar.height / 2) + 34))
im.alpha_composite(bar, (int(cx - bar.width / 2), int(cy - bar.height / 2)))
d = ImageDraw.Draw(im)
for (x, y, s) in ((250, 770, 34), (840, 820, 44), (720, 1170, 28), (330, 1130, 24), (900, 1070, 20)):
    V.sparkle(d, x, y, s)


def gold_title(s, y, size):
    f = R.font(R.F_BLACK, size)
    lay = Image.new("RGBA", (W, int(size * 1.8)), (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((W / 2, size * 0.9), s, font=f, anchor="mm", fill=(255, 255, 255))
    a = lay.getchannel("A")
    g = np.linspace(0, 1, lay.height)[:, None, None].repeat(W, 1)
    col = np.array(V.GOLD_L) * (1 - g) + np.array((230, 140, 10)) * g
    grad = Image.fromarray(col.astype(np.uint8)).convert("RGBA")
    grad.putalpha(a)
    out = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    ImageDraw.Draw(out).text((W / 2, size * 0.9), s, font=f, anchor="mm", fill=(60, 25, 0), stroke_width=10, stroke_fill=(60, 25, 0))
    gl = Image.new("RGBA", lay.size, (255, 150, 0, 0))
    gl.putalpha(a.filter(ImageFilter.GaussianBlur(22)))
    out = Image.alpha_composite(gl, out)
    out.alpha_composite(grad)
    im.alpha_composite(out, (0, int(y - size * 0.9)))


pl = V.pill("АР БИРИҢЕ 1 КГ = $117 000", (200, 20, 30))
im.alpha_composite(pl, ((W - pl.width) // 2, 300))
gold_title("БИШКЕККЕ", 470, 160)
R.headline(im, "АЛТЫН ЖААСА?", 615, 120, (255, 255, 255))
R.headline(im, "ЭМНЕ БОЛОТ?", 1340, 124, V.YEL, (255, 120, 0))
R.pop_layer(im, R.stat_card("$163 МЛРД", "ИДП × 7", V.GREEN, w=420, h=150, icon="💰"), 300, 1500, 1)
R.pop_layer(im, R.stat_card("1 400 Т", "АЛТЫН", V.GOLD, w=380, h=150, icon="🏆"), 800, 1500, 1)

out = im.convert("RGB")
out.save(os.path.join(V.ROOT, "COVER_altyn_1080x1920.jpg"), quality=95)
out.crop((0, 285, 1080, 1635)).save(os.path.join(V.ROOT, "COVER_altyn_grid_1080x1350.jpg"), quality=95)
print("ok")
