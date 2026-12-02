#!/usr/bin/env python3
"""«Бир жыл сүйлөбөй жашасаң эмне болот?» — 60s 1080x1920 infographic short (timeline from VO)."""
import importlib.util
import json
import math
import os
import random
import subprocess
import sys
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
PINK = (255, 90, 130)
LIP = (220, 40, 70)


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

# label, unsaid words at end of scene
SC = [("", 0), ("1-КҮН", 16000), ("1-ЖУМА", 112000), ("1-АЙ", 480000), ("6-АЙ", 2920000), ("1-ЖЫЛ", 5840000),
      ("ТАРЫХ", 5840000)]


def fmt(n):
    return f"{int(n):,}".replace(",", " ")


def base_frame():
    g = np.linspace(0, 1, H)[:, None]
    top, bot = np.array([16, 22, 44]), np.array([6, 8, 18])
    arr = (top * (1 - g) + bot * g)[:, None, :].repeat(W, 1)
    im = Image.fromarray(arr.astype(np.uint8)).convert("RGBA")
    gl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gl)
    gd.ellipse([-200, 300, 600, 1100], fill=(120, 40, 160, 70))
    gd.ellipse([500, 900, 1300, 1700], fill=(20, 110, 160, 70))
    im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(160)))
    # faint floating letters (silenced words)
    letters = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(letters)
    r = random.Random(3)
    for _ in range(70):
        ch = r.choice("АБВГДЕЖЗИЙКЛМНҢОӨПРСТУҮФХЧШЫЭЮЯ")
        d.text((r.uniform(0, W), r.uniform(0, H)), ch, font=font(R.F_BLACK, int(r.uniform(28, 90))),
               fill=(255, 255, 255, int(r.uniform(10, 26))))
    im.alpha_composite(letters)
    return im


def lips(size, zip_p=1.0, smile=0.0):
    """Vector lips with a zipper closed up to zip_p (0..1)."""
    ss = 2
    w, h = size * ss, int(size * 0.5) * ss
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, cy = w / 2, h / 2
    n = 60
    xs = np.linspace(-1, 1, n)
    top = [(cx + x * w * 0.46, cy - h * 0.34 * (1 - x * x) ** 0.7 + h * 0.08 * math.exp(-(x * 6) ** 2) - smile * h * 0.1 * x * x) for x in xs]
    mid = [(cx + x * w * 0.46, cy + h * 0.02 - smile * h * 0.12 * x * x) for x in xs]
    bot = [(cx + x * w * 0.46, cy + h * 0.38 * (1 - x * x) ** 0.8 - smile * h * 0.1 * x * x) for x in xs]
    d.polygon(top + mid[::-1], fill=(200, 30, 60, 255))
    d.polygon(mid + bot[::-1], fill=LIP + (255,))
    d.polygon([(cx + x * w * 0.3, cy + h * 0.12 + h * 0.12 * (1 - x * x)) for x in np.linspace(-1, 1, 30)] +
              [(cx + x * w * 0.3, cy + h * 0.12) for x in np.linspace(1, -1, 30)], fill=(255, 140, 160, 120))
    # zipper teeth
    k = int(n * zip_p)
    tw = w * 0.92 / n
    for i in range(k):
        x, y = mid[i]
        d.rectangle([x - tw * 0.35, y - h * 0.045 * (1 if i % 2 else 0.2), x + tw * 0.35, y + h * 0.045 * (0.2 if i % 2 else 1)],
                    fill=(210, 210, 220, 255))
    d.line(mid[:max(k, 1)], fill=(150, 150, 160, 255), width=max(2, int(ss * 3)))
    if 0 < zip_p:
        px, py = mid[min(k, n - 1)]
        d.rounded_rectangle([px - w * 0.02, py - h * 0.05, px + w * 0.05, py + h * 0.05], radius=ss * 4, fill=(225, 225, 235, 255))
        d.rounded_rectangle([px + w * 0.03, py - h * 0.03, px + w * 0.12, py + h * 0.22], radius=ss * 8, fill=(200, 200, 210, 255),
                            outline=(120, 120, 130, 255), width=ss * 2)
    return im.resize((size, int(size * 0.5)), Image.LANCZOS)


def pill(label, col=(150, 60, 200)):
    f = font(R.F_BLACK, 54)
    tw = ImageDraw.Draw(Image.new("RGBA", (1, 1))).textlength(label, font=f)
    lay = Image.new("RGBA", (int(tw) + 100, 96), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, lay.width - 1, 95], radius=48, fill=col + (245,))
    text(d, (lay.width / 2, 48), label, f)
    return lay


def counter(im, val, y=380):
    d = ImageDraw.Draw(im)
    text(d, (W / 2, y), fmt(val), font(R.F_BLACK, 120), fill=WHITE, stroke=8, sfill=(0, 0, 0))
    text(d, (W / 2, y + 85), "АЙТЫЛБАГАН СӨЗ", font(R.F_XB, 40), fill=(200, 190, 240), stroke=4, sfill=(0, 0, 0))


def bubble(w, h, txt, col=(255, 255, 255), tc=(20, 20, 30), size=52, tail_left=True):
    lay = Image.new("RGBA", (w + 20, h + 60), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([10, 10, 10 + w, 10 + h], radius=min(60, h // 2), fill=col + (245,))
    tx = 70 if tail_left else w - 70
    d.polygon([(tx, 10 + h - 4), (tx + (40 if tail_left else -40), 10 + h - 4), (tx - (10 if tail_left else -10), h + 55)], fill=col + (245,))
    text(d, (10 + w / 2, 10 + h / 2), txt, font(R.F_BLACK, size), fill=tc)
    return lay


def scene(t):
    im = BASE.copy()
    s = max(i for i in range(7) if STARTS[i] <= t)
    u = t - STARTS[s]
    sd = (STARTS[s + 1] if s < 6 else DUR) - STARTS[s]
    d = ImageDraw.Draw(im)
    label, v_end = SC[s]
    v_prev = SC[s - 1][1] if s > 0 else 0
    k = ease(u / max(sd - 0.5, 1))

    if s == 0:  # HOOK: speech bubble gets zipped
        R.headline(im, "БИР ЖЫЛ", 330, 150, PINK, (200, 0, 80), ease(t / 0.35))
        R.headline(im, "СҮЙЛӨБӨЙ", 470, 140, WHITE, None, ease((t - 0.2) / 0.35))
        R.headline(im, "ЖАШАСАҢ?", 600, 120, YEL, (255, 120, 0), ease((t - 0.4) / 0.35))
        b = bubble(700, 260, "БЛА-БЛА-БЛА...", size=70)
        R.pop_layer(im, b, W / 2, 880, ease((t - 0.2) / 0.4) * (1 - ease((t - 1.6) / 0.4)))
        lp = lips(760, ease((t - 2.0) / 1.0))
        R.pop_layer(im, lp, W / 2, 1150, ease((t - 1.8) / 0.4))
        return im

    R.pop_layer(im, pill(label, (30, 150, 90) if s == 6 else (150, 60, 200)), W / 2, 210, ease(u / 0.3))
    counter(im, v_prev + (v_end - v_prev) * k)

    if s == 1:  # 16 000 words -> 0, worried mom
        a = ease((u - 0.3) / 0.4)
        R.card(im, (60, 560, 1020, 820), a, PINK)
        text(d, (540, 615), "ОРТО ЭСЕП МЕНЕН КҮНҮНӨ", font(R.F_XB, 40), fill=(220, 220, 240, int(255 * a)))
        n = 16000 * (1 - ease((u - 2.6) / 1.0)) if u > 2.6 else 16000 * ease((u - 0.5) / 1.4)
        text(d, (540, 720), f"{fmt(n)} СӨЗ", font(R.F_BLACK, 96), fill=(PINK if u > 2.6 else WHITE) + (int(255 * a),), stroke=6,
             sfill=(0, 0, 0, int(255 * a)))
        if u > 4.0:
            R.pop_layer(im, emoji("👩", 190), 250, 1080, ease((u - 4.0) / 0.4))
            R.pop_layer(im, bubble(560, 150, "ООРУП КАЛДЫҢБЫ?!", size=48, tail_left=True), 650, 960, ease((u - 4.3) / 0.4))
        R.source(im, "Mehl ж.б., Science 2007 (~16 000 сөз/күн)")
    elif s == 2:  # gestures
        items = [("👋", 0.2), ("👀", 0.6), ("😊", 1.0), ("🤌", 1.4)]
        for i, (ch, st) in enumerate(items):
            lay = Image.new("RGBA", (230, 230), (0, 0, 0, 0))
            ld = ImageDraw.Draw(lay)
            ld.rounded_rectangle([10, 10, 220, 220], radius=40, fill=(20, 24, 48, 235), outline=GREEN + (235,), width=5)
            e = emoji(ch, 130)
            lay.alpha_composite(e, (115 - e.width // 2, 115 - e.height // 2))
            R.pop_layer(im, lay, 160 + i * 253, 680, ease((u - st) / 0.4))
        if u > 2.6:
            a = ease((u - 2.6) / 0.4)
            R.card(im, (60, 860, 1020, 1160), a, YEL)
            R.pop_layer(im, emoji("🚕", 130), 190, 1010, a)
            for j, ch in enumerate(("👉", "👆", "👈")):
                R.pop_layer(im, emoji(ch, 90), 420 + j * 130, 1010 + 10 * math.sin(u * 6 + j), ease((u - 3.0 - j * 0.25) / 0.3))
            text(d, (880, 1010), "?!", font(R.F_BLACK, 90), fill=YEL + (int(255 * a),))
        if u > 4.6:
            R.pop_layer(im, R.stat_card("ЖАҢСОО", "ЖАҢЫ «ТИЛ» БАШТАЛАТ", GREEN, icon="🙌"), W / 2, 1300, ease((u - 4.6) / 0.45))
    elif s == 3:  # good side + mouse study
        R.pop_layer(im, R.stat_card("КӨБҮРӨӨК УГАСЫҢ", "ОЙЛОНУП, ТЫНЧЫП КАЛАСЫҢ", GREEN, icon="👂"), W / 2, 680, ease((u - 0.3) / 0.45))
        if u > 3.2:
            a = ease((u - 3.2) / 0.4)
            R.card(im, (60, 860, 1020, 1240), a, CYAN)
            R.pop_layer(im, emoji("🐭", 140), 190, 1000, a)
            text(d, (330, 950), "2 СААТ ТЫНЧТЫК / КҮН", font(R.F_BLACK, 42), fill=WHITE + (int(255 * a),), anchor="lm")
            text(d, (330, 1010), "→ МЭЭДЕ ЖАҢЫ КЛЕТКАЛАР", font(R.F_BLACK, 42), fill=CYAN + (int(255 * a),), anchor="lm")
            for j in range(8):  # sparkling new neurons
                ph = (u * 0.6 + j / 8) % 1
                x, y = 380 + j * 75, 1150 - 30 * math.sin(ph * math.pi)
                R.pop_layer(im, emoji("✨", 46), x, y, ease((u - 3.6 - j * 0.1) / 0.3))
        R.source(im, "Kirste ж.б., 2013 — чычкандарда, гиппокамп")
    elif s == 4:  # isolation ≈ 15 cigarettes
        R.pop_layer(im, emoji("🧍", 200), 300, 760, ease((u - 0.2) / 0.4))
        R.pop_layer(im, emoji("👨‍👩‍👧‍👦", 200), 780, 760, ease((u - 0.5) / 0.4) * (1 - 0.7 * ease((u - 1.6) / 1.0)))
        if u > 1.4:
            d.line([(450, 760), (630, 760)], fill=RED + (int(255 * ease((u - 1.4) / 0.4)),), width=8)
            text(d, (540, 700), "✕", font(R.F_BLACK, 70), fill=RED + (int(255 * ease((u - 1.4) / 0.4)),))
        if u > 3.4:
            a = ease((u - 3.4) / 0.4)
            R.card(im, (60, 940, 1020, 1300), a, RED)
            text(d, (540, 990), "БАЙЛАНЫШ АЗАЙСА — ЗЫЯНЫ", font(R.F_BLACK, 40), fill=WHITE + (int(255 * a),))
            nn = int(15 * ease((u - 3.8) / 1.6))
            for j in range(nn):
                x = 110 + (j % 8) * 115
                y = 1080 + (j // 8) * 95
                im.alpha_composite(emoji("🚬", 70), (int(x - 35), int(y - 35)))
            text(d, (900, 1225), "≈15/КҮН", font(R.F_BLACK, 52), fill=RED + (int(255 * a),), stroke=5, sfill=(0, 0, 0, int(255 * a)))
        R.source(im, "Holt-Lunstad ж.б., 2010 — социалдык байланыштар жана өмүр")
    elif s == 5:  # one year: weak voice
        a = ease((u - 0.3) / 0.4)
        R.card(im, (60, 560, 1020, 900), a, PINK)
        text(d, (540, 610), "ҮН ТОЛКУНУ", font(R.F_BLACK, 42), fill=WHITE + (int(255 * a),))
        amp = 8 + 90 * ease((u - 2.6) / 2.5)
        pts = [(110 + i * 4, 760 + math.sin(i * 0.25 + u * 6) * amp * math.sin(i / 215 * math.pi) +
                (random.Random(i).uniform(-6, 6) if u < 4 else 0)) for i in range(216)]
        d.line(pts, fill=PINK + (int(255 * a),), width=6)
        text(d, (540, 870), "БИРИНЧИ СӨЗ — КАРЛЫККАН..." if u < 4 else "АКЫРЫНДАП КАЙТАТ", font(R.F_XB, 34),
             fill=(230, 220, 240, int(255 * a)))
        R.pop_layer(im, lips(560, 1 - ease((u - 1.6) / 1.0), smile=ease((u - 2.6) / 0.8)), W / 2, 1120, ease((u - 0.8) / 0.4))
        if u > 5.0:
            R.pop_layer(im, R.stat_card("5,84 МЛН", "СӨЗ АЙТЫЛБАЙ КАЛДЫ", YEL, icon="💬"), W / 2, 1320, ease((u - 5.0) / 0.45))
    elif s == 6:  # Meher Baba + CTA
        a = ease((u - 0.2) / 0.4)
        R.card(im, (60, 560, 1020, 1090), a, GREEN)
        text(d, (540, 615), "МЕХЕР БАБА", font(R.F_BLACK, 56), fill=WHITE + (int(255 * a),))
        text(d, (540, 680), "44 ЖЫЛ ҮНСҮЗ (1925–1969)", font(R.F_BLACK, 44), fill=GREEN + (int(255 * a),))
        letters = "АБВГДЕЖЗИЙКЛМНҢОӨПРСТУҮФХЧШЫЭЮЯ"
        shown = int(len(letters) * ease((u - 0.8) / 2.5))
        for i, ch in enumerate(letters[:shown]):
            x = 135 + (i % 11) * 81
            y = 770 + (i // 11) * 90
            hl = (i == int(u * 4) % max(shown, 1))
            d.rounded_rectangle([x - 32, y - 36, x + 32, y + 36], radius=10,
                                fill=(YEL if hl else (240, 236, 220)) + (int(255 * a),))
            text(d, (x, y), ch, font(R.F_BLACK, 40), fill=(30, 30, 30, int(255 * a)))
        text(d, (540, 1050), "ТАМГА ТАКТАСЫ МЕНЕН «СҮЙЛӨГӨН»", font(R.F_XB, 34), fill=(220, 230, 240, int(255 * a)))
        if u > 5.6:
            R.headline(im, "СЕН 1 КҮН", 1210, 76, YEL, (255, 120, 0), ease((u - 5.6) / 0.35))
            R.headline(im, "ЧЫДАЙ АЛАСЫҢБЫ?", 1300, 76, YEL, (255, 120, 0), ease((u - 5.8) / 0.35))
            R.pop_layer(im, emoji("👇", 86), W / 2, 1405 + 14 * abs(math.sin(u * 5)), ease((u - 6.0) / 0.3))
        R.source(im, "Булак: Meher Mount; Wikipedia")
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
