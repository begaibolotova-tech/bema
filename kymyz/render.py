#!/usr/bin/env python3
"""«Бир жума кымыз гана ичсең эмне болот?» — 60s 1080x1920 infographic short (timeline from real VO)."""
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
MILK = (250, 246, 232)
WOOD = (150, 82, 40)
GOLD = (255, 190, 60)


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

# label, litres drunk at end of scene
SC = [("", 0), ("1-КҮН", 4), ("2-КҮН", 8), ("3-КҮН", 12), ("5-КҮН", 20), ("ТАРЫХ", 24), ("ЖЫЙЫНТЫК", 28)]


# ------------------------------------------------------------ drawings
def base_frame():
    """Jailoo at dusk: deep teal sky, layered mountains, green hills."""
    g = np.linspace(0, 1, H)[:, None]
    top, mid = np.array([10, 40, 70]), np.array([40, 95, 120])
    arr = (top * (1 - g) + mid * g)[:, None, :].repeat(W, 1)
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    r = random.Random(3)
    # sun glow
    sg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sg).ellipse([700, 1150, 1150, 1550], fill=(255, 200, 120, 90))
    im.alpha_composite(sg.filter(ImageFilter.GaussianBlur(120)))
    # mountain layers
    for layer, (base_y, amp, col) in enumerate(((1380, 330, (78, 112, 148)), (1480, 220, (40, 68, 96)), (1580, 140, (24, 78, 52)))):
        pts = [(0, H)]
        x = -40
        y = base_y
        while x < W + 80:
            pts.append((x, y))
            x += r.uniform(60, 140)
            y = base_y - r.uniform(0, amp) if layer < 2 else base_y - abs(math.sin(x / 210)) * amp
        pts.append((W, H))
        d.polygon(pts, fill=col + (255,))
        if layer == 0:  # snow caps
            for i in range(1, len(pts) - 1):
                px, py = pts[i]
                if py < base_y - amp * 0.62:
                    d.polygon([(px - 34, py + 40), (px, py), (px + 34, py + 40)], fill=(235, 240, 250, 230))
    # foreground meadow
    d.rectangle([0, 1640, W, H], fill=(18, 60, 40, 255))
    return im


def kese(size, level=1.0, t=0.0, bubbles=True):
    """Wooden bowl with Kyrgyz horn ornament, filled with frothy kymyz up to `level` (0..1)."""
    ss = 2
    S = size * ss
    im = Image.new("RGBA", (S, int(S * 0.72)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    w, h = im.size
    rim_y = h * 0.28
    rx = w * 0.46
    ry = h * 0.11
    cx = w / 2
    # bowl body (half ellipse below the rim)
    body = [(cx + rx * math.cos(a), rim_y + h * 0.62 * math.sin(a)) for a in np.linspace(0, math.pi, 60)]
    d.polygon(body, fill=WOOD + (255,))
    # body shading
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(cx + rx * 0.2 + rx * 0.8 * math.cos(a), rim_y + h * 0.6 * math.sin(a)) for a in np.linspace(0, math.pi / 2, 30)] + [(cx + rx * 0.2, rim_y)],
                               fill=(60, 25, 10, 110))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(S * 0.02)))
    d = ImageDraw.Draw(im)
    # ornament band: horn spirals ("кочкор мүйүз")
    band_y = rim_y + h * 0.17
    for k in range(-3, 4):
        x0 = cx + k * rx * 0.27
        sc = S * 0.03 * (1 - abs(k) * 0.08)
        for sgn in (-1, 1):
            pts = []
            for a in np.linspace(0, 2.6 * math.pi, 40):
                rr = sc * (1 - a / (3 * math.pi))
                pts.append((x0 + sgn * (sc * 0.9 + rr * math.cos(a)) , band_y - rr * math.sin(a)))
            d.line(pts, fill=GOLD + (255,), width=max(2, int(S * 0.008)))
    d.line([(cx - rx * 0.93, band_y + S * 0.045), (cx + rx * 0.93, band_y + S * 0.045)], fill=GOLD + (220,), width=int(S * 0.006))
    # rim (back half), liquid, rim (front)
    d.ellipse([cx - rx, rim_y - ry, cx + rx, rim_y + ry], fill=(95, 48, 22, 255))
    lv = max(0.0, min(1.0, level))
    if lv > 0.02:
        lrx, lry = rx * (0.80 + 0.14 * lv), ry * (0.80 + 0.14 * lv)
        ly = rim_y + (1 - lv) * h * 0.25
        d.ellipse([cx - lrx, ly - lry, cx + lrx, ly + lry], fill=MILK + (255,))
        d.ellipse([cx - lrx * 0.75, ly - lry * 0.6, cx + lrx * 0.3, ly + lry * 0.2], fill=(255, 255, 250, 160))
        if bubbles:
            r = random.Random(2)
            for i in range(26):
                a = r.uniform(0, 2 * math.pi)
                dd = r.uniform(0, 0.85)
                bx = cx + math.cos(a) * lrx * dd
                by = ly + math.sin(a) * lry * dd
                br = S * r.uniform(0.006, 0.016) * (0.7 + 0.3 * math.sin(t * 4 + i))
                d.ellipse([bx - br, by - br, bx + br, by + br], outline=(215, 205, 180, 230), width=max(1, int(S * 0.003)))
    d.ellipse([cx - rx, rim_y - ry, cx + rx, rim_y + ry], outline=(70, 34, 14, 255), width=int(S * 0.016))
    return im.resize((size, int(size * 0.72)), Image.LANCZOS)


def pill(label, col=(220, 120, 20)):
    f = font(R.F_BLACK, 54)
    tw = ImageDraw.Draw(Image.new("RGBA", (1, 1))).textlength(label, font=f)
    lay = Image.new("RGBA", (int(tw) + 100, 96), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, lay.width - 1, 95], radius=48, fill=col + (245,))
    text(d, (lay.width / 2, 48), label, f)
    return lay


def litres(im, val, y):
    d = ImageDraw.Draw(im)
    s = f"{val:.0f} Л"
    text(d, (W / 2 + 60, y), s, font(R.F_BLACK, 130), fill=MILK, stroke=8, sfill=(0, 0, 0))
    text(d, (W / 2 + 60, y + 88), "КЫМЫЗ ИЧИЛДИ", font(R.F_XB, 38), fill=(220, 235, 240))
    small = kese(170, 0.9, 0, False)
    im.alpha_composite(small, (int(W / 2 - 330), int(y - 60)))


def crossed_card(ch, lbl, col=RED, size=280):
    lay = Image.new("RGBA", (size + 20, size + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([10, 10, 10 + size, 10 + size], radius=40, fill=(10, 30, 40, 235), outline=col + (235,), width=5)
    e = emoji(ch, 130)
    lay.alpha_composite(e, (10 + (size - e.width) // 2, 40))
    d.line([(50, 50), (size - 30, 190)], fill=(255, 50, 50, 230), width=12)
    text(d, (10 + size / 2, size - 30), lbl, font(R.F_BLACK, 40), fill=WHITE)
    return lay


# ------------------------------------------------------------ scenes
def scene(t):
    im = BASE.copy()
    s = max(i for i in range(7) if STARTS[i] <= t)
    u = t - STARTS[s]
    sd = (STARTS[s + 1] if s < 6 else DUR) - STARTS[s]
    d = ImageDraw.Draw(im)
    label, l_end = SC[s]
    l_prev = SC[s - 1][1] if s > 0 else 0
    k = ease(u / max(sd - 0.5, 1))

    if s == 0:  # HOOK: bowl fills up, horse gallops
        R.headline(im, "БИР ЖУМА", 320, 140, MILK, (255, 170, 60), ease(t / 0.35))
        R.headline(im, "КЫМЫЗ ГАНА", 460, 130, GOLD, (255, 120, 0), ease((t - 0.2) / 0.35))
        R.headline(im, "ИЧСЕҢ ЭМНЕ БОЛОТ?", 590, 84, WHITE, None, ease((t - 0.4) / 0.35))
        b = kese(820, ease((t - 0.4) / 3.0), t)
        R.pop_layer(im, b, W / 2, 1020, ease(t / 0.45))
        # pouring stream
        if 0.4 < t < 3.6:
            d.rounded_rectangle([W / 2 - 14, 640, W / 2 + 14, 1000 - 200 * ease((t - 0.4) / 3.0)], radius=12, fill=MILK + (235,))
        hx = -150 + (t / sd) * (W + 300)
        R.pop_layer(im, emoji("🐎", 150), hx, 1530 + 10 * abs(math.sin(t * 9)), 1)
        return im

    pc = {5: (130, 80, 200), 6: (30, 150, 80)}.get(s, (220, 110, 20))
    R.pop_layer(im, pill(label, pc), W / 2, 205, ease(u / 0.3))
    litres(im, l_prev + (l_end - l_prev) * k, 380)

    if s == 1:  # gurgling stomach + billions of bacteria
        R.pop_layer(im, emoji("😖", 190), 300, 760, ease((u - 0.3) / 0.4))
        for i, w in enumerate(("БУЛК!", "ГУРР...", "БУЛК!")):
            a = ease((u - 0.8 - i * 0.6) / 0.3) * (0.6 + 0.4 * math.sin(u * 6 + i))
            R.label_tag(im, w, (620 + i * 110, 700 + i * 70 + 8 * math.sin(u * 8 + i)), YEL, max(0, a), 50)
        a2 = ease((u - 2.6) / 0.45)
        if a2 > 0:
            R.pop_layer(im, R.stat_card("МИЛЛИАРДДАР", "ПАЙДАЛУУ БАКТЕРИЯ 1 КЕСЕДЕ", GREEN, icon="🦠"), W / 2, 1180, a2)
        R.source(im, "Кымызда 10⁷–10⁹ сүт кычкыл бактериясы / мл (Frontiers in Nutrition, 2023)")
    elif s == 2:  # 4 litres a day, alcohol
        for i in range(4):  # 4 one-litre bottles filling
            f = ease((u - 0.3 - i * 0.45) / 0.5)
            x = 210 + i * 220
            d.rounded_rectangle([x - 60, 640, x + 60, 900], radius=26, outline=WHITE + (230,), width=6)
            d.rounded_rectangle([x - 24, 600, x + 24, 645], radius=8, outline=WHITE + (230,), width=5)
            if f > 0:
                d.rounded_rectangle([x - 52, 892 - 244 * f, x + 52, 892], radius=20, fill=MILK + (255,))
            text(d, (x, 940), "1 Л", font(R.F_BLACK, 40), fill=WHITE)
        a = ease((u - 2.4) / 0.45)
        if a > 0:
            R.card(im, (60, 1010, 1020, 1240), a, GOLD)
            text(d, (540, 1055), "СПИРТ: 1–2,5%", font(R.F_BLACK, 46), fill=GOLD + (int(255 * a),))
            text(d, (330, 1160), "4 Л КЫМЫЗ", font(R.F_BLACK, 48), fill=WHITE + (int(255 * a),))
            text(d, (590, 1160), "≈", font(R.F_BLACK, 80), fill=GOLD + (int(255 * a),))
            for j in range(3):
                R.pop_layer(im, emoji("🍺", 70), 720 + j * 80, 1160, ease((u - 3.0 - j * 0.2) / 0.3))
        a3 = ease((u - 5.6) / 0.4)
        if a3 > 0:
            R.pop_layer(im, R.stat_card("РУЛГА ОТУРБА!", "БАЛДАРГА ДА БОЛБОЙТ", RED, icon="🚫"), W / 2, 1370, a3)
        R.source(im, "Спирт: 0,7–2,5% (encyclopedia.pub); ~48 ккал/100 мл")
    elif s == 3:  # vitamin C
        R.pop_layer(im, emoji("🍊", 170), 270, 760, ease((u - 0.3) / 0.4))
        R.pop_layer(im, kese(330, 0.9, u), 780, 770, ease((u - 0.6) / 0.4))
        text(d, (530, 770), "VS", font(R.F_BLACK, 70), fill=GOLD + (int(255 * ease((u - 0.8) / 0.3)),), stroke=6)
        a = ease((u - 2.0) / 0.4)
        if a > 0:
            R.card(im, (60, 960, 1020, 1160), a, GREEN)
            text(d, (540, 1005), "1 Л КЫМЫЗ = С ВИТАМИНИ", font(R.F_BLACK, 44), fill=WHITE + (int(255 * a),))
            fr = ease((u - 2.3) / 1.5)
            d.rounded_rectangle([110, 1060, 970, 1120], radius=30, fill=(40, 70, 80, int(255 * a)))
            d.rounded_rectangle([110, 1060, 110 + 860 * fr, 1120], radius=30, fill=GREEN + (int(255 * a),))
            text(d, (540, 1090), f"{int(100 * fr)}% КҮНДҮК НОРМА", font(R.F_BLACK, 34), fill=(10, 30, 20, int(255 * a)))
        if u > 4.0:
            R.pop_layer(im, R.stat_card("ЭНЕРГИЯ +", "ДЕНЕ ЖЕҢИЛДЕЙТ", YEL, icon="⚡"), W / 2, 1330, ease((u - 4.0) / 0.4))
        R.source(im, "С витамини: 8–11 мг/100 мл (Монголия кымызы изилдөөсү)")
    elif s == 4:  # missing nutrients + dreaming of beshbarmak
        for i, (ch, lbl) in enumerate((("🍞", "НАН"), ("🥩", "ЭТ"), ("🥕", "ЖАШЫЛЧА"))):
            R.pop_layer(im, crossed_card(ch, lbl), 200 + i * 340, 760, ease((u - 0.3 - i * 0.4) / 0.4))
        a = ease((u - 2.6) / 0.45)
        if a > 0:
            R.pop_layer(im, R.stat_card("КЛЕТЧАТКА ↓ ТЕМИР ↓", "ЖЕТИШПЕЙТ", RED, icon="⚠️"), W / 2, 1050, a)
        a2 = ease((u - 4.2) / 0.5)
        if a2 > 0:  # dream bubble
            bub = Image.new("RGBA", (760, 300), (0, 0, 0, 0))
            bd = ImageDraw.Draw(bub)
            bd.ellipse([0, 0, 760, 260], fill=(255, 255, 255, 240))
            bd.ellipse([80, 250, 120, 290], fill=(255, 255, 255, 240))
            e = emoji("🍲", 130)
            bub.alpha_composite(e, (70, 60))
            text(bd, (470, 115), "БЕШБАРМАК...", font(R.F_BLACK, 62), fill=(120, 60, 20))
            text(bd, (470, 180), "😋".replace("😋", "ТҮШҮМӨ КИРДИ"), font(R.F_XB, 34), fill=(120, 90, 70))
            R.pop_layer(im, bub, W / 2, 1300 + 10 * math.sin(u * 3), a2)
    elif s == 5:  # history: kymyz cure
        a = ease((u - 0.3) / 0.4)
        R.card(im, (60, 610, 1020, 900), a, (170, 130, 255))
        R.pop_layer(im, emoji("📜", 110), 170, 700, a)
        text(d, (250, 680), "XIX КЫЛЫМ", font(R.F_BLACK, 52), fill=WHITE + (int(255 * a),), anchor="lm")
        text(d, (250, 740), "КЫМЫЗ МЕНЕН ДАРЫЛОО", font(R.F_XB, 38), fill=GOLD + (int(255 * a),), anchor="lm")
        text(d, (540, 840), "Лев Толстой да кымыз ичкени барган", font(R.F_SB, 34), fill=(225, 225, 245, int(255 * a)))
        n = int(12 * ease((u - 2.5) / 2.5))
        for i in range(n):
            x = 110 + (i % 6) * 172
            y = 1000 + (i // 6) * 120
            im.alpha_composite(emoji("🐎", 96), (int(x - 48), int(y - 48)))
        if u > 3.0:
            R.label_tag(im, "ЖҮЗДӨГӨН БЭЭ — БИР САНАТОРИЙДЕ", (W / 2, 1270), GOLD, ease((u - 3.0) / 0.4), 42)
        R.source(im, "Булак: Harvard «Imperiia» долбоору — kumiss cures")
    elif s == 6:  # conclusion + CTA
        R.pop_layer(im, R.stat_card("28 ЛИТР", "БИР ЖУМАДА — ӨТӨ КӨП!", GOLD, icon="😳"), W / 2, 700, ease((u - 0.3) / 0.45))
        R.pop_layer(im, R.stat_card("1–2 КЕСЕ / КҮН", "+ КАДИМКИ ТАМАК = ЭҢ ТУУРА", GREEN, icon="✅"), W / 2, 930,
                    ease((u - 1.6) / 0.45))
        if u > 5.6:
            R.headline(im, "СЕН КҮНҮНӨ", 1150, 76, YEL, (255, 120, 0), ease((u - 5.6) / 0.35))
            R.headline(im, "КАНЧА КЕСЕ ИЧЕСИҢ?", 1245, 76, YEL, (255, 120, 0), ease((u - 5.8) / 0.35))
            R.pop_layer(im, emoji("👇", 90), W / 2, 1360 + 14 * abs(math.sin(u * 5)), ease((u - 6.0) / 0.3))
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
