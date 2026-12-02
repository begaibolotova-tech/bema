#!/usr/bin/env python3
"""«1 күн жылкы болуп калсаң эмне болот?» — 60s 1080x1920 infographic short (timeline from VO)."""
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
HAY = (235, 190, 80)
WATER = (70, 170, 255)


def vo_dur(i):
    f = os.path.join(ROOT, "vo", f"vo{i}.mp3")
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True).stdout)


DURS = [vo_dur(i) for i in range(1, 8)]
LEAD = 0.3
_pad = (DUR - sum(DURS) - LEAD * 7 - 2.0) / 6
STARTS, _t = [], 0.0
for _i, _d in enumerate(DURS):
    STARTS.append(_t)
    _t += _d + LEAD + (_pad if _i < 6 else 0)

# clock label and time-of-day value (0 dawn .. 1 noon .. 2 sunset .. 3 night)
SC = [("", 0.2), ("07:00", 0.3), ("09:00", 0.8), ("13:00", 1.0), ("18:00", 2.0), ("23:00", 3.0), ("", 1.0)]

SKY = {  # time-of-day -> (top, bottom) colours
    0.0: ((40, 40, 90), (250, 150, 110)),
    1.0: ((40, 120, 210), (150, 210, 245)),
    2.0: ((70, 40, 110), (255, 140, 70)),
    3.0: ((6, 8, 26), (20, 30, 70)),
}


def sky_cols(tod):
    k0 = min(int(math.floor(tod)), 2)
    f = tod - k0
    a, b = SKY[float(k0)], SKY[float(k0 + 1)]
    return [tuple(np.array(a[i]) * (1 - f) + np.array(b[i]) * f) for i in range(2)]


@lru_cache(None)
def bg(q):
    tod = q / 10
    top, bot = sky_cols(tod)
    g = np.linspace(0, 1, H)[:, None]
    arr = (np.array(top) * (1 - g) + np.array(bot) * g)[:, None, :].repeat(W, 1)
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    night = max(0.0, tod - 2.0)
    if night > 0:
        r = random.Random(5)
        st = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sd = ImageDraw.Draw(st)
        for _ in range(200):
            x, y, s = r.uniform(0, W), r.uniform(0, 1200), r.uniform(0.7, 2.2)
            sd.ellipse([x - s, y - s, x + s, y + s], fill=(255, 255, 255, int(r.uniform(60, 200) * night)))
        im.alpha_composite(st)
        sd = ImageDraw.Draw(im)
        sd.ellipse([780, 330, 900, 450], fill=(250, 245, 220, int(255 * night)))
    dark = min(1.0, max(0.0, tod - 1.6) / 1.4)
    r = random.Random(7)
    for layer, (base_y, amp, col) in enumerate(((1380, 300, (90, 110, 150)), (1480, 200, (60, 90, 110)), (1590, 120, (50, 110, 60)))):
        pts, x = [(0, H)], -40
        while x < W + 80:
            pts.append((x, base_y - (r.uniform(0, amp) if layer < 2 else abs(math.sin(x / 230)) * amp)))
            x += r.uniform(70, 150)
        pts.append((W, H))
        c = tuple(int(v * (1 - 0.65 * dark)) for v in col)
        d.polygon(pts, fill=c + (255,))
    d.rectangle([0, 1660, W, H], fill=tuple(int(v * (1 - 0.65 * dark)) for v in (36, 90, 44)) + (255,))
    return im


def background(tod):
    return bg(int(round(tod * 10))).copy()


def clock_pill(label):
    f = font(R.F_BLACK, 58)
    tw = ImageDraw.Draw(Image.new("RGBA", (1, 1))).textlength(label, font=f)
    lay = Image.new("RGBA", (int(tw) + 170, 100), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, lay.width - 1, 99], radius=50, fill=(20, 24, 44, 235), outline=(255, 255, 255, 230), width=4)
    e = emoji("🕒", 60)
    lay.alpha_composite(e, (24, 50 - e.height // 2))
    text(d, (100 + tw / 2, 50), label, f)
    return lay


def vision(size, sweep=1.0):
    """Top-down vision diagram: 350° field, blind spot behind and a small one in front."""
    S = size
    lay = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    c = S / 2
    rr = S * 0.47
    # mono fields (cyan), binocular front (yellow), blind (red)
    start, total = -90 + 5, 350 * sweep  # 0° = up (front); blind wedge at the back (down)
    d.pieslice([c - rr, c - rr, c + rr, c + rr], 90 + 5, 90 + 5 + total, fill=(64, 214, 255, 110))
    d.pieslice([c - rr, c - rr, c + rr, c + rr], -90 - 32, -90 + 32, fill=(255, 212, 0, 120))
    d.pieslice([c - rr, c - rr, c + rr, c + rr], 90 - 5, 90 + 5, fill=(255, 60, 60, 220))
    d.ellipse([c - rr * 0.16, c - rr * 0.28, c + rr * 0.16, c - rr * 0.12], fill=(255, 60, 60, 220))  # front blind zone
    d.ellipse([c - rr, c - rr, c + rr, c + rr], outline=(255, 255, 255, 200), width=4)
    return lay


def hay_bale(w):
    h = int(w * 0.62)
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=w // 8, fill=HAY + (255,), outline=(170, 120, 40, 255), width=4)
    r = random.Random(w)
    for _ in range(26):
        x, y = r.uniform(8, w - 8), r.uniform(8, h - 8)
        d.line([(x, y), (x + r.uniform(-18, 18), y + r.uniform(-6, 6))], fill=(190, 140, 50, 255), width=2)
    for x in (w * 0.3, w * 0.7):
        d.line([(x, 0), (x, h)], fill=(120, 70, 30, 255), width=5)
    return lay


def bucket(w, level):
    h = int(w * 1.0)
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    poly = [(w * 0.08, h * 0.12), (w * 0.92, h * 0.12), (w * 0.8, h * 0.96), (w * 0.2, h * 0.96)]
    d.polygon(poly, fill=(170, 180, 195, 255))
    if level > 0:
        top = h * 0.96 - (h * 0.84) * level
        m = Image.new("L", lay.size, 0)
        ImageDraw.Draw(m).polygon(poly, fill=255)
        wl = Image.new("RGBA", lay.size, (0, 0, 0, 0))
        ImageDraw.Draw(wl).rectangle([0, top, w, h], fill=WATER + (255,))
        wl.putalpha(Image.fromarray(np.minimum(np.asarray(wl.getchannel("A")), np.asarray(m))))
        lay.alpha_composite(wl)
    d.polygon(poly, outline=(90, 100, 120, 255), width=4)
    d.arc([w * 0.1, -h * 0.15, w * 0.9, h * 0.45], 200, 340, fill=(90, 100, 120, 255), width=5)
    return lay


def chip(ch, txt, col, w=440):
    lay = Image.new("RGBA", (w, 120), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, w - 1, 119], radius=40, fill=(16, 20, 40, 230), outline=col + (240,), width=4)
    e = emoji(ch, 74)
    lay.alpha_composite(e, (22, 60 - e.height // 2))
    text(d, (110, 60), txt, font(R.F_BLACK, 32), fill=WHITE, anchor="lm")
    return lay


# ------------------------------------------------------------ scenes
def scene(t):
    s = max(i for i in range(7) if STARTS[i] <= t)
    u = t - STARTS[s]
    sd = (STARTS[s + 1] if s < 6 else DUR) - STARTS[s]
    k = ease(u / max(sd - 0.4, 1))
    if s == 0:
        tod = 0.1 + 0.2 * ease(t / 4)
    elif s < 6:
        tod = SC[s - 1][1] + (SC[s][1] - SC[s - 1][1]) * k
    else:
        tod = 3.0 - 2.0 * ease(u / 2.0)
    im = background(tod)
    d = ImageDraw.Draw(im)

    if s == 0:  # HOOK: you -> horse
        R.headline(im, "1 КҮН", 330, 150, YEL, (200, 90, 0), ease(t / 0.35))
        R.headline(im, "ЖЫЛКЫ БОЛУП", 470, 124, WHITE, None, ease((t - 0.2) / 0.35))
        R.headline(im, "КАЛСАҢ?", 600, 124, YEL, (200, 90, 0), ease((t - 0.4) / 0.35))
        p = ease((t - 0.9) / 0.9)
        R.pop_layer(im, emoji("🧍", 300), W / 2, 1050, 1 - p if p < 1 else 0)
        if p > 0:
            R.pop_layer(im, emoji("🐴", 360), W / 2, 1020, p)
            for j in range(10):
                a = j / 10 * 2 * math.pi + t * 2
                rr = 260 + 40 * math.sin(t * 5 + j)
                R.pop_layer(im, emoji("✨", 50), W / 2 + math.cos(a) * rr, 1020 + math.sin(a) * rr, p)
        return im

    if s < 6:
        R.pop_layer(im, clock_pill(SC[s][0]), W / 2, 215, ease(u / 0.3))

    if s == 1:  # 350° vision
        vz = vision(720, ease((u - 0.3) / 2.2))
        R.pop_layer(im, vz, W / 2, 760, ease(u / 0.4))
        R.pop_layer(im, emoji("🐴", 200), W / 2, 780, ease(u / 0.4))
        R.label_tag(im, "350°", (W / 2 + 250, 560), CYAN, ease((u - 1.6) / 0.4), 72)
        if u > 3.6:
            R.label_tag(im, "КӨРҮНБӨЙТ", (W / 2, 1180), RED, ease((u - 3.6) / 0.3), 48)
            R.label_tag(im, "↑ АРТЫ", (W / 2, 1240), RED, ease((u - 3.6) / 0.3), 34)
        if u > 5.6:
            R.pop_layer(im, R.stat_card("≈ 34 ММ", "ЭҢ ЧОҢ КӨЗДӨРДҮН БИРИ", CYAN, icon="👁️"), W / 2, 1350,
                        ease((u - 5.6) / 0.45))
        R.source(im, "UC Davis; Wikipedia «Equine vision»; Guinness (көз ≈34 мм)")
    elif s == 2:  # food and water
        kg = 10 * ease((u - 0.4) / 2.6)
        for i in range(int(math.ceil(kg / 2.5))):
            hb = hay_bale(200)
            im.alpha_composite(hb, (int(110 + (i % 2) * 220), int(640 - (i // 2) * 120)))
        text(d, (320, 900), f"{kg:.0f} КГ ЧӨП", font(R.F_BLACK, 60), fill=HAY, stroke=6)
        lit = 40 * ease((u - 1.4) / 2.6)
        for i in range(4):
            lv = min(1.0, max(0.0, (lit - i * 10) / 10))
            bk = bucket(150, lv)
            im.alpha_composite(bk, (int(600 + (i % 2) * 170), int(560 + (i // 2) * 170)))
        text(d, (775, 900), f"20–{lit:.0f} Л СУУ" if lit > 20 else f"{lit:.0f} Л СУУ", font(R.F_BLACK, 60), fill=WATER, stroke=6)
        if u > 4.6:
            c = Image.new("RGBA", (260, 260), (0, 0, 0, 0))
            e = emoji("🥪", 170)
            c.alpha_composite(e, (130 - e.width // 2, 130 - e.height // 2))
            cd = ImageDraw.Draw(c)
            cd.ellipse([10, 10, 250, 250], outline=(255, 50, 50, 255), width=14)
            cd.line([(50, 50), (210, 210)], fill=(255, 50, 50, 255), width=14)
            R.pop_layer(im, c, W / 2, 1180, ease((u - 4.6) / 0.35))
        R.source(im, "U. of Minnesota Extension; MSD Veterinary Manual (500 кг жылкы)")
    elif s == 3:  # nose breathing, can't vomit
        R.pop_layer(im, chip("👃", "МУРУН МЕНЕН ГАНА", GREEN, 600), W / 2, 520, ease((u - 0.3) / 0.4))
        R.pop_layer(im, emoji("🐴", 230), 300, 790, ease((u - 0.3) / 0.4))
        for j in range(5):  # airflow into the nose
            ph = (u * 0.9 + j / 5) % 1
            x = 820 - ph * 360
            d.line([(x, 760 + j * 14 - 28), (x + 70, 760 + j * 14 - 28)], fill=(200, 240, 255, int(220 * (1 - ph))), width=6)
        if u > 1.6:
            c = Image.new("RGBA", (200, 200), (0, 0, 0, 0))
            e = emoji("👄", 120)
            c.alpha_composite(e, (100 - e.width // 2, 100 - e.height // 2))
            ImageDraw.Draw(c).line([(25, 25), (175, 175)], fill=(255, 50, 50, 255), width=14)
            R.pop_layer(im, c, 860, 900, ease((u - 1.6) / 0.35))
        if u > 4.0:
            R.pop_layer(im, R.stat_card("КУСАЛБАЙТ!", "ЖЫЛКЫЛАРДЫН ӨЗГӨЧӨЛҮГҮ", RED, icon="🤢"), W / 2, 1180, ease((u - 4.0) / 0.45))
        R.source(im, "PetMD; A-Z Animals — «obligate nasal breathers»")
    elif s == 4:  # reads human faces
        for i, (ch, col, lbl) in enumerate((("😠", RED, "АЧУУ"), ("😊", GREEN, "КУБАНЫЧ"))):
            x = 290 + i * 500
            p = ease((u - 0.3 - i * 0.4) / 0.4)
            R.card(im, (x - 200, 440, x + 200, 860), p, col)
            R.pop_layer(im, emoji(ch, 210), x, 620, p)
            text(d, (x, 810), lbl, font(R.F_BLACK, 46), fill=col + (int(255 * p),))
        R.pop_layer(im, emoji("🐴", 170), W / 2, 1000, ease((u - 1.4) / 0.4))
        if u > 2.4:  # heart-rate line rising for angry face
            a = ease((u - 2.4) / 0.4)
            R.card(im, (60, 1110, 1020, 1400), a, RED)
            text(d, (540, 1155), "ЖҮРӨК СОГУУСУ: АЧУУ ЖҮЗДҮ КӨРГӨНДӨ ↑", font(R.F_BLACK, 34), fill=WHITE + (int(255 * a),))
            g = ease((u - 2.7) / 2.5)
            pts = []
            for i in range(int(200 * g)):
                x = 110 + i * 4.3
                base = 1320 - (i / 200) ** 1.6 * 90
                spike = -60 if i % 25 == 12 else (30 if i % 25 == 14 else 0)
                pts.append((x, base + spike))
            if len(pts) > 1:
                d.line(pts, fill=RED + (int(255 * a),), width=5)
        R.source(im, "Smith ж.б., Biology Letters 2016; Proops ж.б., Current Biology 2018")
    elif s == 5:  # sleeping standing
        R.pop_layer(im, emoji("🐴", 260), 330, 760, ease((u - 0.2) / 0.4))
        for j in range(3):
            ph = (u * 0.5 + j / 3) % 1
            z = emoji("💤", 70).copy()
            z.putalpha(z.getchannel("A").point(lambda v: int(v * (1 - ph))))
            im.alpha_composite(z, (int(440 + ph * 120), int(600 - ph * 160)))
        R.pop_layer(im, chip("🔒", "БУТ «КУЛПУЛАНАТ»", CYAN, 560), 750, 640, ease((u - 1.0) / 0.4))
        R.pop_layer(im, chip("🛏️", "ТҮШ: ЖАТЫП ≥30 МҮН", YEL, 560), 750, 790, ease((u - 3.0) / 0.4))
        if u > 5.4:
            R.pop_layer(im, R.stat_card("3–5 СААТ", "ЖАЛПЫ УЙКУ / КҮНҮНӨ", WHITE, icon="😴"), W / 2, 1180, ease((u - 5.4) / 0.45))
        R.source(im, "PMC (2021) жылкы уйкусу боюнча обзор; Britannica")
    elif s == 6:  # Kyrgyzstan horses + CTA
        a = ease((u - 0.2) / 0.4)
        n = int(553516 * ease((u - 0.4) / 2.4))
        text(d, (W / 2, 330), f"{n:,}".replace(",", " "), font(R.F_BLACK, 130), fill=YEL + (int(255 * a),), stroke=8, sfill=(0, 0, 0, int(255 * a)))
        text(d, (W / 2, 420), "ЖЫЛКЫ — КЫРГЫЗСТАНДА", font(R.F_XB, 42), fill=WHITE + (int(255 * a),), stroke=5, sfill=(0, 0, 0, int(255 * a)))
        for i in range(7):  # galloping herd
            x = ((u * 220 + i * 170) % (W + 300)) - 150
            y = 1180 + (i % 3) * 70 + 10 * abs(math.sin(u * 9 + i))
            im.alpha_composite(emoji("🐎", 130), (int(x), int(y)))
        if u > 2.6:
            R.headline(im, "АТ — ЭР КАНАТЫ!", 640, 96, WHITE, (200, 90, 0), ease((u - 2.6) / 0.35))
        if u > 4.0:
            R.headline(im, "СЕН ЖЫЛКЫ БОЛСОҢ,", 830, 66, YEL, (200, 90, 0), ease((u - 4.0) / 0.35))
            R.headline(im, "ЭМНЕ КЫЛМАКСЫҢ?", 915, 76, YEL, (200, 90, 0), ease((u - 4.2) / 0.35))
            R.pop_layer(im, emoji("👇", 86), W / 2, 1030 + 14 * abs(math.sin(u * 5)), ease((u - 4.4) / 0.3))
        R.source(im, "КР Улуттук статкомитети: 553 516 баш (2024)")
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
