#!/usr/bin/env python3
"""«Бишкекке алтын жааса эмне болот?» — 60s 1080x1920 infographic short (timeline from real VO)."""
import importlib.util
import json
import math
import os
import random
import subprocess
import sys
from functools import lru_cache
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("ik_render", os.path.join(ROOT, "..", "issykkul", "render.py"))
R = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(R)

OUT = os.path.join(ROOT, "build")
W, H, FPS, DUR = 1080, 1920, 30, 60.0
ease, back, font, emoji, text = R.ease, R.back, R.font, R.emoji, R.text
CYAN, YEL, RED, WHITE = R.CYAN, R.YEL, R.RED, R.WHITE
GREEN = (60, 220, 120)
GOLD = (255, 196, 40)
GOLD_L = (255, 232, 140)
GOLD_D = (170, 105, 10)


def vo_dur(i):
    f = os.path.join(ROOT, "vo", f"vo{i}.mp3")
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True).stdout)


DURS = [vo_dur(i) for i in range(1, 8)]
LEAD = 0.3
_pad = (DUR - sum(DURS) - LEAD * 7 - 1.6) / 6
STARTS, _t = [], 0.0
for _i, _d in enumerate(DURS):
    STARTS.append(_t)
    _t += _d + LEAD + (_pad if _i < 6 else 0)

LABELS = ["", "1 КИЛОГРАММ", "БИШКЕК", "КУМТОР", "ЭКОНОМИКА", "ШААР", "КЫЗЫК ФАКТ"]


# ------------------------------------------------------------ drawing helpers
def grad_poly(size, poly, c0, c1, vertical=True):
    """polygon filled with a linear gradient (top->bottom or left->right)."""
    w, h = size
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    if vertical:
        g = np.linspace(0, 1, h)[:, None, None].repeat(w, 1)
    else:
        g = np.linspace(0, 1, w)[None, :, None].repeat(h, 0)
    arr = np.array(c0) * (1 - g) + np.array(c1) * g
    im = Image.fromarray(arr.astype(np.uint8)).convert("RGBA")
    im.putalpha(m)
    return im


@lru_cache(None)
def gold_bar(w, stamp=True):
    """Shiny 1 kg gold bar seen slightly from above."""
    ss = 2
    W2, H2 = w * ss, int(w * 0.62) * ss
    im = Image.new("RGBA", (W2, H2), (0, 0, 0, 0))
    top = [(0.17 * W2, 0.06 * H2), (0.83 * W2, 0.06 * H2), (0.93 * W2, 0.52 * H2), (0.07 * W2, 0.52 * H2)]
    front = [(0.07 * W2, 0.52 * H2), (0.93 * W2, 0.52 * H2), (0.99 * W2, 0.92 * H2), (0.01 * W2, 0.92 * H2)]
    im.alpha_composite(grad_poly((W2, H2), front, (230, 160, 30), (140, 80, 5)))
    im.alpha_composite(grad_poly((W2, H2), top, (255, 240, 170), (235, 170, 40)))
    # shine stripe
    sh = Image.new("RGBA", (W2, H2), (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(0.30 * W2, 0.06 * H2), (0.42 * W2, 0.06 * H2), (0.30 * W2, 0.52 * H2), (0.18 * W2, 0.52 * H2)],
                               fill=(255, 255, 255, 120))
    sh = sh.filter(ImageFilter.GaussianBlur(W2 * 0.01))
    m = Image.new("L", (W2, H2), 0)
    ImageDraw.Draw(m).polygon(top, fill=255)
    sh.putalpha(Image.fromarray(np.minimum(np.asarray(sh.getchannel("A")), np.asarray(m))))
    im.alpha_composite(sh)
    d = ImageDraw.Draw(im)
    d.polygon(top, outline=(255, 250, 210, 255), width=max(2, int(W2 * 0.006)))
    d.line([front[0], front[1]], fill=(255, 245, 190, 255), width=max(2, int(W2 * 0.006)))
    if stamp:
        cx = W2 / 2
        text(d, (cx, 0.22 * H2), "1 KG", font(R.F_BLACK, int(W2 * 0.10)), fill=(170, 105, 15))
        text(d, (cx, 0.38 * H2), "999.9 FINE GOLD", font(R.F_XB, int(W2 * 0.045)), fill=(170, 105, 15))
    return im.resize((w, int(w * 0.62)), Image.LANCZOS)


@lru_cache(None)
def bar_sprite(w, ang):
    return gold_bar(w, False).rotate(ang, resample=Image.BICUBIC, expand=True)


def sparkle(d, x, y, s, a=255):
    d.polygon([(x, y - s), (x + s * 0.22, y - s * 0.22), (x + s, y), (x + s * 0.22, y + s * 0.22), (x, y + s),
               (x - s * 0.22, y + s * 0.22), (x - s, y), (x - s * 0.22, y - s * 0.22)], fill=(255, 250, 220, a))


def base_frame():
    """Night Bishkek: navy sky, snowy Ala-Too range, city skyline with lit windows."""
    g = np.linspace(0, 1, H)[:, None]
    top, bot = np.array([6, 10, 28]), np.array([24, 30, 60])
    arr = (top * (1 - g) + bot * g)[:, None, :].repeat(W, 1)
    im = Image.fromarray(arr.astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    r = random.Random(11)
    for _ in range(180):
        x, y, s = r.uniform(0, W), r.uniform(0, 1200), r.uniform(0.6, 1.8)
        d.ellipse([x - s, y - s, x + s, y + s], fill=(230, 230, 255, int(r.uniform(40, 150))))
    # mountains
    pts, x = [(0, 1700)], -20
    while x < W + 60:
        y = 1380 - r.uniform(40, 240)
        pts.append((x, y))
        x += r.uniform(90, 170)
    pts.append((W, 1700))
    d.polygon(pts, fill=(78, 92, 140, 255))
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        if py < 1250:
            d.polygon([(px - 46, py + 52), (px, py), (px + 46, py + 52), (px + 10, py + 40), (px - 12, py + 46)],
                      fill=(220, 228, 245, 255))
    # skyline
    x = 0
    while x < W:
        bw = r.uniform(60, 130)
        bh = r.uniform(120, 330)
        y0 = 1640 - bh
        d.rectangle([x, y0, x + bw - 6, 1700], fill=(14, 18, 36, 255))
        for wy in np.arange(y0 + 16, 1630, 26):
            for wx in np.arange(x + 10, x + bw - 16, 20):
                if r.random() < 0.45:
                    d.rectangle([wx, wy, wx + 8, wy + 12], fill=(255, 210, 120, int(r.uniform(120, 230))))
        x += bw
    d.rectangle([0, 1690, W, H], fill=(10, 12, 24, 255))
    return im


RAIN = [(random.Random(i).uniform(-50, W + 50), random.Random(i * 7).uniform(0, 1), random.Random(i * 3).uniform(0.6, 1.4),
         random.Random(i * 5).choice([0, 30, 60, 90, 120, 150]), random.Random(i * 9).choice([46, 60, 74])) for i in range(46)]


def gold_rain(im, t, dens=1.0, alpha=1.0):
    d = ImageDraw.Draw(im)
    for i, (x, ph, sp, ang, w) in enumerate(RAIN):
        if i > len(RAIN) * dens:
            break
        y = ((ph + t * 0.32 * sp) % 1.15) * 1900 - 120
        a2 = int((ang + t * 90 * sp) % 180 // 30 * 30)
        spr = bar_sprite(w, a2)
        if alpha < 1:
            spr = spr.copy()
            spr.putalpha(spr.getchannel("A").point(lambda v: int(v * alpha)))
        im.alpha_composite(spr, (int(x - spr.width / 2), int(y - spr.height / 2)))
        if i % 3 == 0:
            sparkle(d, x + 30, y - 20, 10 + 6 * math.sin(t * 8 + i), int(200 * alpha))


def pill(label, col=(200, 130, 10)):
    f = font(R.F_BLACK, 54)
    tw = ImageDraw.Draw(Image.new("RGBA", (1, 1))).textlength(label, font=f)
    lay = Image.new("RGBA", (int(tw) + 100, 96), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, lay.width - 1, 95], radius=48, fill=col + (245,))
    text(d, (lay.width / 2, 48), label, f)
    return lay


def big_num(im, s, y, col=GOLD, size=150, a=1.0, sub=None):
    d = ImageDraw.Draw(im)
    text(d, (W / 2, y), s, font(R.F_BLACK, size), fill=col + (int(255 * a),), stroke=9, sfill=(0, 0, 0, int(255 * a)))
    if sub:
        text(d, (W / 2, y + size * 0.62), sub, font(R.F_XB, 40), fill=(230, 225, 210, int(255 * a)), stroke=4,
             sfill=(0, 0, 0, int(255 * a)))


def dim(im, a=0.55):
    ov = Image.new("RGBA", (W, H), (4, 6, 16, int(255 * a)))
    im.alpha_composite(ov)


def fmt(n):
    return f"{int(n):,}".replace(",", " ")


# ------------------------------------------------------------ scenes
def scene(t):
    im = BASE.copy()
    s = max(i for i in range(7) if STARTS[i] <= t)
    u = t - STARTS[s]
    sd = (STARTS[s + 1] if s < 6 else DUR) - STARTS[s]
    d = ImageDraw.Draw(im)

    if s == 0:
        gold_rain(im, t, min(1.0, 0.2 + t / 2.5))
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(glow).ellipse([100, 220, 980, 760], fill=(0, 0, 0, 150))
        im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(70)))
        R.pop_layer(im, pill("АР БИР АДАМГА 1 КГ", (200, 20, 30)), W / 2, 280, ease((t - 0.6) / 0.35))
        R.headline(im, "БИШКЕККЕ", 420, 150, GOLD, (255, 140, 0), ease(t / 0.35))
        R.headline(im, "АЛТЫН ЖААСА", 560, 120, WHITE, None, ease((t - 0.2) / 0.35))
        R.headline(im, "ЭМНЕ БОЛОТ?", 685, 112, YEL, (255, 120, 0), ease((t - 0.4) / 0.35))
        return im

    gold_rain(im, t, 0.35, 0.35)
    dim(im, 0.5)
    d = ImageDraw.Draw(im)
    R.pop_layer(im, pill(LABELS[s], (200, 20, 30) if s in (4, 5) else (200, 130, 10)), W / 2, 205, ease(u / 0.3))

    if s == 1:  # 1 kg: price + size vs phone
        bar = gold_bar(600)
        R.pop_layer(im, bar, W / 2, 520 + 8 * math.sin(u * 2), ease((u - 0.1) / 0.45))
        for k in range(4):
            sparkle(d, 300 + k * 170, 400 + 40 * math.sin(u * 3 + k), 16 + 8 * math.sin(u * 7 + k))
        usd = 117000 * ease((u - 0.6) / 1.6)
        big_num(im, f"${fmt(usd)}", 850, GOLD, 140, ease((u - 0.5) / 0.3), "≈ 10 000 000+ СОМ" if u > 2.2 else None)
        if u > 3.8:  # size comparison at the same scale (phone 150x70 mm, bar 116x52 mm)
            a = ease((u - 3.8) / 0.4)
            R.card(im, (90, 1080, 990, 1430), a, GOLD)
            k = 1.6
            px, py = 300, 1255
            d.rounded_rectangle([px - 35 * k, py - 75 * k, px + 35 * k, py + 75 * k], radius=22, outline=(220, 225, 240, int(255 * a)), width=6,
                                fill=(20, 26, 46, int(255 * a)))
            text(d, (px, py + 150), "ТЕЛЕФОН", font(R.F_XB, 30), fill=(220, 225, 240, int(255 * a)))
            gb = gold_bar(int(116 * k), False).rotate(90, expand=True)
            gb.putalpha(gb.getchannel("A").point(lambda v: int(v * a)))
            im.alpha_composite(gb, (int(700 - gb.width / 2), int(py - gb.height / 2)))
            text(d, (700, py + 150), "1 КГ АЛТЫН", font(R.F_XB, 30), fill=GOLD + (int(255 * a),))
            text(d, (500, py), ">", font(R.F_BLACK, 90), fill=WHITE + (int(255 * a),))
        R.source(im, "Алтын ≈ $3 630/унция (Kitco, 30.11.2026); 1 кг = 32,15 унция; $1 ≈ 87 сом")
    elif s == 2:  # Bishkek: 1.4 mln people -> 1 400 t; 38% of world mining
        n = int(60 * ease((u - 0.2) / 1.8))
        for i in range(n):
            x = 150 + (i % 12) * 70
            y = 360 + (i // 12) * 70
            im.alpha_composite(emoji("🧍", 52), (int(x - 26), int(y - 26)))
        big_num(im, "1,4 МЛН × 1 КГ", 780, WHITE, 92, ease((u - 1.0) / 0.4))
        big_num(im, f"= {fmt(1400 * ease((u - 1.6) / 1.4))} ТОННА", 900, GOLD, 100, ease((u - 1.6) / 0.4))
        if u > 3.8:  # donut: share of world annual mining (3 672 t)
            a = ease((u - 3.8) / 0.4)
            R.card(im, (90, 1020, 990, 1430), a, GOLD)
            cx, cy, rr = 300, 1225, 140
            d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(60, 66, 90, int(255 * a)))
            frac = 1400 / 3672 * ease((u - 4.0) / 1.2)
            d.pieslice([cx - rr, cy - rr, cx + rr, cy + rr], -90, -90 + 360 * frac, fill=GOLD + (int(255 * a),))
            d.ellipse([cx - rr * 0.55, cy - rr * 0.55, cx + rr * 0.55, cy + rr * 0.55], fill=(14, 20, 40, int(255 * a)))
            text(d, (cx, cy), f"{int(round(100 * frac))}%", font(R.F_BLACK, 52), fill=GOLD + (int(255 * a),))
            text(d, (700, 1170), "ДҮЙНӨДӨ 1 ЖЫЛДА", font(R.F_BLACK, 40), fill=WHITE + (int(255 * a),))
            text(d, (700, 1225), "КАЗЫЛГАН АЛТЫНДЫН", font(R.F_BLACK, 40), fill=WHITE + (int(255 * a),))
            text(d, (700, 1285), "38%Ы!", font(R.F_BLACK, 64), fill=GOLD + (int(255 * a),))
        R.source(im, "Калк: КР Улуттук статкомитети (2026); казуу 3 672 т: World Gold Council (2025)")
    elif s == 3:  # Kumtor: 12 t/yr vs 1 400 t -> 116 years; value vs GDP
        a = ease((u - 0.2) / 0.4)
        R.card(im, (60, 320, 1020, 640), a, GOLD)
        text(d, (110, 390), "КУМТОР / 1 ЖЫЛ", font(R.F_XB, 36), fill=WHITE + (int(255 * a),), anchor="lm")
        d.rounded_rectangle([110, 420, 110 + max(14, 860 * 12 / 1400), 470], radius=12, fill=GOLD + (int(255 * a),))
        text(d, (150, 445), "12 Т", font(R.F_BLACK, 34), fill=WHITE + (int(255 * a),), anchor="lm")
        text(d, (110, 530), "БИШКЕККЕ ЖААГАН АЛТЫН", font(R.F_XB, 36), fill=WHITE + (int(255 * a),), anchor="lm")
        g = ease((u - 1.0) / 1.6)
        d.rounded_rectangle([110, 560, 110 + 860 * g + 10, 610], radius=12, fill=GOLD + (int(255 * a),))
        text(d, (120 + 860 * g, 585), "1 400 Т", font(R.F_BLACK, 34), fill=(60, 30, 0, int(255 * a)), anchor="rm")
        yrs = int(116 * ease((u - 1.8) / 1.8))
        R.pop_layer(im, emoji("⛏️", 120), 250, 820, ease((u - 1.8) / 0.4))
        big_num(im, f"{yrs} ЖЫЛ", 820, GOLD, 150, ease((u - 1.8) / 0.4))
        if u > 4.3:
            R.pop_layer(im, R.stat_card("≈ $163 МЛРД", "КЫРГЫЗСТАНДЫН ИДПСЫ × 7", GREEN, icon="💰"), W / 2, 1250,
                        ease((u - 4.3) / 0.45))
        R.source(im, "Кумтор 2025: 12 081 кг (kumtor.kg); КР ИДП 2025 ≈ $22,6 млрд")
    elif s == 4:  # economy: gold price down, prices up -> inflation
        a = ease((u - 0.2) / 0.4)
        R.card(im, (60, 320, 520, 760), a, RED)
        R.card(im, (560, 320, 1020, 760), a, GREEN)
        text(d, (290, 370), "АЛТЫНДЫН БААСЫ", font(R.F_BLACK, 32), fill=WHITE + (int(255 * a),))
        g = ease((u - 0.7) / 2.0)
        pts = [(100 + i * 4, 450 + (i / 95) ** 1.4 * 230 * 1 + 8 * math.sin(i * 0.7)) for i in range(int(96 * g))]
        if len(pts) > 1:
            d.line(pts, fill=RED + (255,), width=7)
        text(d, (290, 720), "↓ ТҮШӨТ", font(R.F_BLACK, 44), fill=RED + (int(255 * a),))
        text(d, (790, 370), "БАЗАРДАГЫ БААЛАР", font(R.F_BLACK, 32), fill=WHITE + (int(255 * a),))
        for i, ch in enumerate(("🍞", "🥩", "🍉")):
            hgt = 50 + 140 * ease((u - 1.0 - i * 0.3) / 1.8)
            x = 650 + i * 140
            d.rounded_rectangle([x - 40, 680 - hgt, x + 40, 680], radius=12, fill=GREEN + (int(255 * a),))
            R.pop_layer(im, emoji(ch, 60), x, 645 - hgt, a)
        text(d, (790, 720), "↑ ӨСӨТ", font(R.F_BLACK, 44), fill=GREEN + (int(255 * a),))
        if u > 4.6:  # stamp
            p = ease((u - 4.6) / 0.35)
            st = Image.new("RGBA", (820, 220), (0, 0, 0, 0))
            sdr = ImageDraw.Draw(st)
            sdr.rounded_rectangle([10, 10, 810, 210], radius=30, outline=(255, 60, 60, 255), width=14)
            text(sdr, (410, 110), "ИНФЛЯЦИЯ", font(R.F_BLACK, 130), fill=(255, 60, 60))
            st = st.rotate(-8, expand=True, resample=Image.BICUBIC)
            R.pop_layer(im, st, W / 2, 1130, p)
    elif s == 5:  # city: workers quit, flats soar
        for i, (ch, lbl) in enumerate((("🚕", "ТАКСИ"), ("🧑‍🍳", "АШПОЗЧУ"), ("🏪", "ДҮКӨН"))):
            p = ease((u - 0.2 - i * 0.35) / 0.4)
            lay = Image.new("RGBA", (300, 300), (0, 0, 0, 0))
            ld = ImageDraw.Draw(lay)
            ld.rounded_rectangle([10, 10, 290, 290], radius=40, fill=(18, 22, 44, 235), outline=RED + (235,), width=5)
            e = emoji(ch, 130)
            lay.alpha_composite(e, (150 - e.width // 2, 40))
            ld.line([(40, 40), (260, 200)], fill=(255, 50, 50, 230), width=12)
            text(ld, (150, 250), lbl, font(R.F_BLACK, 36), fill=WHITE)
            R.pop_layer(im, lay, 200 + i * 340, 480, p)
        a = ease((u - 2.4) / 0.4)
        if a > 0:
            R.card(im, (60, 700, 1020, 1000), a, GOLD)
            R.pop_layer(im, emoji("🏢", 150), 200, 850, a)
            text(d, (330, 790), "БАТИРДИН БААСЫ", font(R.F_BLACK, 44), fill=WHITE + (int(255 * a),), anchor="lm")
            g = ease((u - 2.8) / 1.6)
            pts = [(340 + i * 6, 940 - (i / 100) ** 2.2 * 110 * g * 1.0) for i in range(int(101 * g))]
            if len(pts) > 1:
                d.line(pts, fill=GREEN + (255,), width=8)
                text(d, (pts[-1][0] + 40, pts[-1][1]), "↑↑", font(R.F_BLACK, 56), fill=GREEN + (255,), anchor="lm")
        if u > 4.8:
            R.pop_layer(im, R.stat_card("АКЧА КӨП — ТОВАР АЗ", "БАЙЛЫК = ӨНДҮРҮШ, АЛТЫН ЭМЕС", RED, icon="⚖️"), W / 2, 1250,
                        ease((u - 4.8) / 0.45))
    elif s == 6:  # the 4.2 m cube + CTA
        a = ease((u - 0.2) / 0.5)
        cx, cy, e = 560, 760, 300  # isometric cube
        top = [(cx, cy - e * 0.5), (cx + e * 0.87, cy), (cx, cy + e * 0.5), (cx - e * 0.87, cy)]
        left = [(cx - e * 0.87, cy), (cx, cy + e * 0.5), (cx, cy + e * 1.5), (cx - e * 0.87, cy + e)]
        right = [(cx, cy + e * 0.5), (cx + e * 0.87, cy), (cx + e * 0.87, cy + e), (cx, cy + e * 1.5)]
        cube = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cube.alpha_composite(grad_poly((W, H), left, (240, 170, 40), (170, 100, 10)))
        cube.alpha_composite(grad_poly((W, H), right, (200, 130, 20), (120, 70, 5)))
        cube.alpha_composite(grad_poly((W, H), top, (255, 240, 170), (240, 190, 70)))
        cd = ImageDraw.Draw(cube)
        for poly in (top, left, right):
            cd.polygon(poly, outline=(255, 245, 200, 255), width=3)
        cube.putalpha(cube.getchannel("A").point(lambda v: int(v * a)))
        sc = 0.6 + 0.4 * back(min(1, u / 0.6))
        cube = cube.resize((int(W * sc), int(H * sc)), Image.BICUBIC)
        im.alpha_composite(cube, (int(cx - cx * sc), int(cy - cy * sc)))
        # person for scale (1.75 m vs 4.17 m edge)
        ph = e * 1.0 * 1.75 / 4.17
        px, py = cx + e * 0.87 + 110, cy + e
        R.pop_layer(im, emoji("🧍", int(ph)), px, py - ph / 2, a)
        text(d, (px, py + 30), "1,75 М", font(R.F_XB, 32), fill=WHITE + (int(255 * a),))
        text(d, (cx - e * 0.87 - 20, cy + e * 0.55), "4,2 М", font(R.F_BLACK, 52), fill=GOLD + (int(255 * a),), anchor="rm",
             stroke=6, sfill=(0, 0, 0, int(255 * a)))
        text(d, (W / 2, 430), "1 400 ТОННА АЛТЫН =", font(R.F_BLACK, 52), fill=WHITE + (int(255 * a),), stroke=6, sfill=(0, 0, 0, int(255 * a)))
        if u > 4.6:
            R.headline(im, "СЕН 1 КГ АЛТЫНГА", 1190, 70, YEL, (255, 120, 0), ease((u - 4.6) / 0.35))
            R.headline(im, "ЭМНЕ КЫЛАТ ЭЛЕҢ?", 1280, 70, YEL, (255, 120, 0), ease((u - 4.8) / 0.35))
            R.pop_layer(im, emoji("👇", 86), W / 2, 1390 + 14 * abs(math.sin(u * 5)), ease((u - 5.0) / 0.3))
        R.source(im, "Алтындын тыгыздыгы 19,3 г/см³ → 1 400 т ≈ 72,5 м³")
    return im


BASE = None


def render_chunk(args):
    i0, i1, idx = args
    global BASE
    BASE = base_frame()
    path = os.path.join(OUT, f"chunk_{idx:02d}.mp4")
    rng = np.random.default_rng(idx)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16",
                          "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    vig = np.clip(1 - 0.35 * np.clip(np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) - 0.6, 0, None), 0.5, 1)[..., None]
    for i in range(i0, i1):
        fr = scene(i / FPS).convert("RGB")
        a = np.asarray(fr, np.float32) * vig
        a += rng.normal(0, 2.0, (H // 4, W // 4, 1)).astype(np.float32).repeat(4, 0).repeat(4, 1)
        p.stdin.write(np.clip(a, 0, 255).astype(np.uint8).tobytes())
    p.stdin.close()
    p.wait()
    return path


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    json.dump({"starts": STARTS, "durs": DURS, "lead": LEAD}, open(os.path.join(OUT, "timeline.json"), "w"))
    if len(sys.argv) > 1 and sys.argv[1] == "still":
        BASE = base_frame()
        for tt in map(float, sys.argv[2:]):
            scene(tt).convert("RGB").save(os.path.join(OUT, f"still_{tt:05.1f}.jpg"), quality=85)
        print("starts", [round(x, 2) for x in STARTS])
        sys.exit()
    n = int(DUR * FPS)
    parts = 8
    jobs = [(n * k // parts, n * (k + 1) // parts, k) for k in range(parts)]
    with Pool(4) as pool:
        for r in pool.imap_unordered(render_chunk, jobs):
            print("done", r, flush=True)
    with open(os.path.join(OUT, "concat.txt"), "w") as f:
        for k in range(parts):
            f.write(f"file 'chunk_{k:02d}.mp4'\n")
