#!/usr/bin/env python3
"""«Кыргызстанга 1 жыл жамгыр жаабаса эмне болот?» — 60s 1080x1920 infographic short (timeline from VO)."""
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
WATER = (60, 170, 255)
ORANGE = (255, 140, 30)


def vo_dur(i):
    f = os.path.join(ROOT, "vo", f"vo{i}.mp3")
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True).stdout)


DURS = [vo_dur(i) for i in range(1, 8)]
LEAD = 0.3
_pad = (DUR - sum(DURS) - LEAD * 7 - 1.8) / 6
STARTS, _t = [], 0.0
for _i, _d in enumerate(DURS):
    STARTS.append(_t)
    _t += _d + LEAD + (_pad if _i < 6 else 0)

# label, month index (for 12-dot progress), water % at end, dryness 0..1 at end
SC = [("", 0, 100, 0.1), ("1-АЙ", 1, 85, 0.3), ("3-АЙ", 3, 62, 0.5), ("6-АЙ", 6, 40, 0.7),
      ("9-АЙ", 9, 20, 0.9), ("12-АЙ", 12, 6, 1.0), ("БИРОК...", 0, 100, 0.0)]


# ------------------------------------------------------------ background (sky + mountains + ground, by dryness)
def make_bg(dry):
    g = np.linspace(0, 1, H)[:, None]
    top = np.array([30, 90, 160]) * (1 - dry) + np.array([120, 40, 20]) * dry
    mid = np.array([120, 190, 230]) * (1 - dry) + np.array([255, 150, 60]) * dry
    arr = (top * (1 - g) + mid * g)[:, None, :].repeat(W, 1)
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    r = random.Random(4)
    pts, x = [(0, 1500)], -30
    while x < W + 60:
        pts.append((x, 1330 - r.uniform(30, 230)))
        x += r.uniform(90, 170)
    pts.append((W, 1500))
    mcol = tuple(int(v) for v in (np.array([70, 100, 130]) * (1 - dry) + np.array([150, 80, 50]) * dry))
    d.polygon(pts, fill=mcol + (255,))
    snow = 1 - dry
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        if py < 1200 and snow > 0.15:
            s = 50 * snow
            d.polygon([(px - s, py + s * 1.1), (px, py), (px + s, py + s * 1.1)], fill=(240, 245, 255, int(255 * snow)))
    gcol = tuple(int(v) for v in (np.array([60, 140, 60]) * (1 - dry) + np.array([190, 120, 60]) * dry))
    d.rectangle([0, 1480, W, H], fill=gcol + (255,))
    if dry > 0.35:  # cracked earth
        cr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cd = ImageDraw.Draw(cr)
        rr = random.Random(9)
        for _ in range(int(70 * dry)):
            x, y = rr.uniform(0, W), rr.uniform(1490, H)
            p = [(x, y)]
            for _ in range(5):
                x += rr.uniform(-60, 60)
                y += rr.uniform(-30, 30)
                p.append((x, max(1485, y)))
            cd.line(p, fill=(90, 45, 20, int(220 * dry)), width=3)
        im.alpha_composite(cr)
    return im


@lru_cache(None)
def bg_cached(q):
    return make_bg(q / 20)


def background(dry):
    return bg_cached(int(round(dry * 20))).copy()


# ------------------------------------------------------------ widgets
def drop(level, size=170, col=WATER):
    """Water-drop gauge filled to level (0..1)."""
    ss = 2
    S = size * ss
    im = Image.new("RGBA", (S, int(S * 1.3)), (0, 0, 0, 0))
    w, h = im.size
    cx, cy, r = w / 2, h * 0.64, w * 0.42
    shape = [(cx, h * 0.04)] + [(cx + r * math.cos(a), cy + r * math.sin(a)) for a in np.linspace(-0.25 * math.pi, 1.25 * math.pi, 60)]
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).polygon(shape, fill=255)
    fill = Image.new("RGBA", im.size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fill)
    fd.rectangle([0, 0, w, h], fill=(30, 40, 60, 200))
    top = h * 0.04 + (cy + r - h * 0.04) * (1 - level)
    fd.rectangle([0, top, w, h], fill=col + (255,))
    fill.putalpha(m)
    im.alpha_composite(fill)
    ImageDraw.Draw(im).polygon(shape, outline=(255, 255, 255, 255), width=int(S * 0.03))
    text(ImageDraw.Draw(im), (cx, cy), f"{int(round(level * 100))}%", font(R.F_BLACK, int(S * 0.2)), stroke=int(S * 0.02))
    return im.resize((size, int(size * 1.3)), Image.LANCZOS)


def pill(label, col=(200, 90, 20)):
    f = font(R.F_BLACK, 54)
    tw = ImageDraw.Draw(Image.new("RGBA", (1, 1))).textlength(label, font=f)
    lay = Image.new("RGBA", (int(tw) + 100, 96), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, lay.width - 1, 95], radius=48, fill=col + (245,))
    text(d, (lay.width / 2, 48), label, f)
    return lay


def months(im, m, a=1.0):
    d = ImageDraw.Draw(im)
    for i in range(12):
        x = W / 2 - 5.5 * 60 + i * 60
        col = (255, 90, 40, int(255 * a)) if i < m else (255, 255, 255, int(110 * a))
        d.ellipse([x - 12, 315 - 12, x + 12, 315 + 12], fill=col)


def sun(im, x, y, r, t, heat=1.0):
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(g)
    gd.ellipse([x - r * 2.6, y - r * 2.6, x + r * 2.6, y + r * 2.6], fill=(255, 200, 80, int(110 * heat)))
    im.alpha_composite(g.filter(ImageFilter.GaussianBlur(r)))
    d = ImageDraw.Draw(im)
    for k in range(12):
        a = k / 12 * 2 * math.pi + t * 0.3
        d.line([(x + math.cos(a) * r * 1.25, y + math.sin(a) * r * 1.25), (x + math.cos(a) * r * 1.7, y + math.sin(a) * r * 1.7)],
               fill=(255, 230, 120, 255), width=10)
    d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 220, 90, 255))


def dust(im, t, amount):
    if amount <= 0:
        return
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    r = random.Random(2)
    for i in range(int(160 * amount)):
        x0, y0, sp = r.uniform(0, W), r.uniform(900, 1800), r.uniform(60, 220)
        x = (x0 + t * sp) % (W + 100) - 50
        y = y0 + 15 * math.sin(t * 1.5 + i)
        s = r.uniform(2, 5)
        d.ellipse([x - s, y - s, x + s, y + s], fill=(230, 190, 140, int(r.uniform(50, 140) * amount)))
    im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(1.2)))


def rain(im, t, amount):
    d = ImageDraw.Draw(im)
    r = random.Random(1)
    for i in range(int(220 * amount)):
        x0, ph, sp = r.uniform(0, W + 200), r.uniform(0, 1), r.uniform(1.4, 2.2)
        y = ((ph + t * sp) % 1.0) * (H + 100) - 50
        x = x0 - (y / H) * 160
        d.line([(x, y), (x - 10, y + 40)], fill=(200, 230, 255, 170), width=3)


def dim(im, a):
    im.alpha_composite(Image.new("RGBA", (W, H), (10, 10, 20, int(255 * a))))


# ------------------------------------------------------------ scenes
def scene(t):
    s = max(i for i in range(7) if STARTS[i] <= t)
    u = t - STARTS[s]
    sd = (STARTS[s + 1] if s < 6 else DUR) - STARTS[s]
    label, mon, w_end, dry_end = SC[s]
    w_prev, dry_prev = (SC[s - 1][2], SC[s - 1][3]) if 0 < s < 6 else (100, 0.1 if s == 0 else 1.0)
    k = ease(u / max(sd - 0.5, 1))
    if s == 6:
        dry = 1.0 - ease((u - 0.5) / 2.5)
    else:
        dry = dry_prev + (dry_end - dry_prev) * k
    im = background(dry)

    if s == 0:  # HOOK
        sun(im, 820, 760, 90, t, 0.8 + 0.2 * math.sin(t * 3))
        dust(im, t, 0.4)
        R.headline(im, "КЫРГЫЗСТАНГА", 330, 100, WHITE, (0, 0, 0), ease(t / 0.35))
        R.headline(im, "1 ЖЫЛ ЖАМГЫР", 460, 108, WATER, (0, 90, 200), ease((t - 0.2) / 0.35))
        R.headline(im, "ЖААБАСА?", 590, 120, ORANGE, (200, 60, 0), ease((t - 0.4) / 0.35))
        c = Image.new("RGBA", (260, 260), (0, 0, 0, 0))
        e = emoji("🌧️", 200)
        c.alpha_composite(e, (130 - e.width // 2, 130 - e.height // 2))
        cd = ImageDraw.Draw(c)
        cd.ellipse([10, 10, 250, 250], outline=(255, 50, 50, 255), width=16)
        cd.line([(50, 50), (210, 210)], fill=(255, 50, 50, 255), width=16)
        R.pop_layer(im, c, 300, 900, ease((t - 0.8) / 0.4))
        return im

    dim(im, 0.15)
    water = (w_prev + (w_end - w_prev) * k) / 100 if s < 6 else 0.06 + 0.94 * ease((u - 0.5) / 2.5)
    R.pop_layer(im, pill(label, (40, 140, 80) if s == 6 else (200, 70, 20)), W / 2, 220, ease(u / 0.3))
    if s < 6:
        months(im, mon, ease(u / 0.3))
    R.pop_layer(im, drop(water, 86), 1010, 215, 1)
    d = ImageDraw.Draw(im)
    text(d, (950, 222), "СУУ", font(R.F_BLACK, 30), fill=WHITE, stroke=4, anchor="rm")

    if s == 1:  # rainfall calendar all zero
        sun(im, 160, 470, 60, t, 0.7)
        a = ease((u - 0.3) / 0.4)
        R.card(im, (60, 600, 1020, 1000), a, WATER)
        text(d, (540, 650), "ЖААН-ЧАЧЫН, ММ", font(R.F_BLACK, 44), fill=WHITE + (int(255 * a),))
        normal = [26, 33, 54, 75, 60, 33, 16, 12, 17, 43, 41, 30]
        for i in range(12):
            x = 120 + i * 72
            hn = normal[i] * 3 * ease((u - 0.5) / 1.0) * (1 - ease((u - 2.4) / 1.2))
            d.rounded_rectangle([x, 940 - hn, x + 46, 940], radius=8, fill=WATER + (int(255 * a),))
            text(d, (x + 23, 965), "ЯФМАМИИАСОНД"[i], font(R.F_XB, 26), fill=(230, 230, 240, int(255 * a)))
        if u > 3.0:
            text(d, (540, 820), "0 ММ", font(R.F_BLACK, 120), fill=RED + (int(255 * ease((u - 3.0) / 0.3)),), stroke=8)
        R.pop_layer(im, R.stat_card("≈ 450 ММ / ЖЫЛ", "БИШКЕКТЕ АДАТТА ЖААЙТ", WATER, icon="🌧️"), W / 2, 1150,
                    ease((u - 1.4) / 0.45))
        dust(im, t, 0.5)
        R.source(im, "Бишкек, 1991–2020 нормасы ≈ 456 мм (Wikipedia/WMO)")
    elif s == 2:  # farmers
        for i in range(7):
            x = 140 + i * 133
            wilt = ease((u - 0.4 - i * 0.15) / 2.2)
            e = emoji("🌾", 110).copy()
            arr = np.asarray(e).astype(np.float32)
            arr[..., :3] = arr[..., :3] * (1 - wilt * 0.6) + np.array([150, 100, 50]) * wilt * 0.6
            e = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).rotate(-35 * wilt, resample=Image.BICUBIC, expand=True)
            im.alpha_composite(e, (int(x - e.width / 2), int(700 - e.height / 2 + 30 * wilt)))
        R.pop_layer(im, R.stat_card("≈ 1 МЛН ГА", "СУГАТ ЖЕР КУРГАЙТ", ORANGE, icon="🚜"), W / 2, 920, ease((u - 1.6) / 0.45))
        R.pop_layer(im, R.stat_card("АР 3-ЖУМУШЧУ", "АЙЫЛ ЧАРБАСЫНДА ИШТЕЙТ", RED, icon="👨‍🌾"), W / 2, 1150, ease((u - 3.4) / 0.45))
        R.source(im, "CIA Factbook (сугат жер); Дүйнөлүк банк (айыл чарбасында ~30% иштейт)")
    elif s == 3:  # glaciers shrinking
        a = ease((u - 0.3) / 0.4)
        mx, my = W / 2, 980
        d.polygon([(mx - 360, my + 120), (mx, my - 320), (mx + 360, my + 120)], fill=(110, 120, 150, int(255 * a)))
        cap = 1 - 0.4 * ease((u - 1.5) / 3.0)
        hcap = 230 * cap
        d.polygon([(mx - hcap * 360 / 440, my - 320 + hcap), (mx, my - 320), (mx + hcap * 360 / 440, my - 320 + hcap),
                   (mx + hcap * 0.3, my - 320 + hcap * 0.8), (mx, my - 320 + hcap * 1.05), (mx - hcap * 0.3, my - 320 + hcap * 0.85)],
                  fill=(240, 248, 255, int(255 * a)))
        for i in range(5):  # meltwater trickles
            ph = (u * 0.8 + i * 0.2) % 1.0
            x = mx - 120 + i * 60
            y = my - 320 + hcap + ph * 300
            d.ellipse([x - 7, y - 10, x + 7, y + 10], fill=WATER + (int(200 * (1 - ph) * a),))
        R.pop_layer(im, R.stat_card("≈ 4%", "ӨЛКӨНҮ МӨҢГҮ КАПТАЙТ", CYAN, icon="🏔️"), W / 2, 450, ease((u - 0.8) / 0.45))
        R.pop_layer(im, R.stat_card("−16–17%", "МӨҢГҮЛӨР КИЧИРЕЙДИ", RED, icon="📉"), W / 2, 1210, ease((u - 3.6) / 0.45))
        R.source(im, "FAO AQUASTAT (≈4%); 24.kg, 2026 (мөңгү аянты −16–17%)")
    elif s == 4:  # power: 90% hydro, Toktogul
        lit = 1 - ease((u - 0.6) / 1.2) if u < 3.5 else 0.0
        flick = lit * (0.6 + 0.4 * abs(math.sin(u * 23))) if 0.6 < u < 1.8 else lit
        if flick > 0.05:
            gl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(gl).ellipse([200, 350, 600, 750], fill=(255, 230, 120, int(180 * flick)))
            im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(60)))
        R.pop_layer(im, emoji("💡", 200), 400, 550, 1)
        if flick < 0.5:
            dim(im, 0.35 * (1 - flick))
            d = ImageDraw.Draw(im)
        R.pop_layer(im, R.stat_card("≈ 90%", "ЭЛЕКТР СУУДАН", YEL, w=540, h=170, icon="⚡"), 760, 560, ease((u - 0.9) / 0.45))
        a = ease((u - 3.0) / 0.4)
        if a > 0:  # Toktogul reservoir gauge
            R.card(im, (60, 800, 1020, 1290), a, WATER)
            text(d, (540, 850), "ТОКТОГУЛ СУУ САКТАГЫЧЫ", font(R.F_BLACK, 42), fill=WHITE + (int(255 * a),))
            text(d, (540, 900), "ӨЛКӨНҮН ЭЛЕКТРИНИН ≈40%", font(R.F_XB, 34), fill=YEL + (int(255 * a),))
            x0, x1, y0, y1 = 140, 940, 950, 1250
            d.rectangle([x0, y0, x1, y1], outline=(220, 230, 255, int(255 * a)), width=5)
            lvl = 19.5 - 15.5 * ease((u - 3.4) / 3.5)
            yl = y1 - (y1 - y0) * lvl / 19.5
            d.rectangle([x0 + 5, yl, x1 - 5, y1 - 5], fill=WATER + (int(230 * a),))
            yd = y1 - (y1 - y0) * 5.5 / 19.5
            for xx in range(x0, x1, 30):
                d.line([(xx, yd), (xx + 16, yd)], fill=RED + (int(255 * a),), width=5)
            text(d, (x1 - 20, yd - 22), "ӨЛҮК КӨЛӨМ 5,5", font(R.F_XB, 28), fill=RED + (int(255 * a),), anchor="rm")
            text(d, (x0 + 20, yl - 24 if yl - 24 > y0 + 10 else yl + 24), f"{lvl:.1f} МЛРД М³", font(R.F_BLACK, 34),
                 fill=WHITE + (int(255 * a),), anchor="lm", stroke=4, sfill=(0, 0, 0, int(255 * a)))
        R.source(im, "IEA (≈90% гидро); Токтогул: 19,5 млрд м³, ≈40% электр")
    elif s == 5:  # prices, cattle
        for i, ch in enumerate(("🍞", "🥩", "🥕")):
            x = 230 + i * 310
            hgt = 60 + 260 * ease((u - 0.4 - i * 0.3) / 2.0)
            a = ease((u - 0.3) / 0.4)
            d.rounded_rectangle([x - 60, 860 - hgt, x + 60, 860], radius=16, fill=RED + (int(255 * a),))
            R.pop_layer(im, emoji(ch, 100), x, 800 - hgt, a)
            text(d, (x, 900), "↑", font(R.F_BLACK, 56), fill=RED + (int(255 * a),), stroke=5)
        R.pop_layer(im, R.stat_card("ЖАЙЫТТА ЧӨП ЖОК", "МАЛ АЧКА КАЛАТ", ORANGE, icon="🐄"), W / 2, 1060, ease((u - 2.8) / 0.45))
        if u > 5.2:
            R.pop_layer(im, R.stat_card("БАКТЫГА ЖАРАША", "ТОЛУК КУРГАКЧЫЛЫК БОЛБОЙТ", GREEN, icon="😮‍💨"), W / 2, 1260,
                        ease((u - 5.2) / 0.45))
        dust(im, t, 0.8)
    elif s == 6:  # rain returns + tips + CTA
        rain(im, t, ease((u - 0.2) / 1.0))
        R.pop_layer(im, R.stat_card("КУРГАКЧЫЛЫК КҮЧӨӨДӨ", "СУУ — ЭҢ ЧОҢ БАЙЛЫГЫБЫЗ", WATER, icon="💧"), W / 2, 560,
                    ease((u - 0.6) / 0.45))
        for i, ch in enumerate(("🚿", "🚰", "🌱")):
            R.pop_layer(im, emoji(ch, 120), 260 + i * 280, 820, ease((u - 2.0 - i * 0.3) / 0.35))
        if u > 3.8:
            R.headline(im, "СЕН СУУНУ КАНТИП", 1080, 72, YEL, (0, 60, 160), ease((u - 3.8) / 0.35))
            R.headline(im, "ҮНӨМДӨЙСҮҢ?", 1170, 84, YEL, (0, 60, 160), ease((u - 4.0) / 0.35))
            R.pop_layer(im, emoji("👇", 90), W / 2, 1290 + 14 * abs(math.sin(u * 5)), ease((u - 4.2) / 0.3))
    return im


def render_chunk(args):
    i0, i1, idx = args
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
