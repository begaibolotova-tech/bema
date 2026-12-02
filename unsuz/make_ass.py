#!/usr/bin/env python3
"""Kyrgyz captions for the drought short, timed to the real voiceover (via render.timeline)."""
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
PK = r"{\c&H8250FF&}"
Y, C, G, Rr, R0 = r"{\c&H00D4FF&}", r"{\c&HFFD640&}", r"{\c&H82E63C&}", r"{\c&H4646FF&}", r"{\c&HFFFFFF&}"

# per scene: caption chunks (shown in order, timed proportionally to their length)
SCENES = [
    [None],
    [f"{Y}1-КҮН{R0} — ЭҢ ООРУ.", f"АДАМ КҮНҮНӨ ОРТО ЭСЕП МЕНЕН", f"{Y}16 000 СӨЗ{R0} АЙТАТ.", f"ЭМИ АЛ — {Rr}НӨЛ!{R0}",
     f"АПАҢ СЕНИ {Rr}ООРУП КАЛДЫ{R0} ДЕП ОЙЛОЙТ."],
    [f"{Y}1-ЖУМА:{R0} КОЛУҢ, КӨЗҮҢ, ЖЫЛМАЮУҢ", f"{G}СҮЙЛӨЙ БАШТАЙТ.{R0}", f"ТАКСИСТКЕ ЖОЛДУ {Y}ЖАҢСАП{R0} ТҮШҮНДҮРҮҮ —",
     f"{Y}ӨЗҮНЧӨ ӨНӨР!{R0}"],
    [f"{Y}1-АЙ:{R0} {G}ЖАКШЫ ЖАГЫ{R0} ЧЫГАТ:", f"КӨБҮРӨӨК {G}УГАСЫҢ,{R0} ОЙЛОНУП КАЛАСЫҢ.", f"ЧЫЧКАНДАРДА {C}2 СААТ ТЫНЧТЫК{R0}",
     f"МЭЭДЕ {C}ЖАҢЫ КЛЕТКАЛАРДЫ{R0} КӨБӨЙТКӨН."],
    [f"{Y}6-АЙ:{R0} БИРОК {Rr}КОРКУНУЧ{R0} БАР:", "АДАМДАР МЕНЕН БАЙЛАНЫШ АЗАЙСА,", "ИЗИЛДӨӨЛӨР БОЮНЧА БУЛ",
     f"{Rr}КҮНҮНӨ 15 ТАМЕКИ{R0} ЧЕККЕНДЕЙ", "ЗЫЯНДУУ БОЛУШУ МҮМКҮН."],
    [f"{Y}1 ЖЫЛ{R0} ӨТТҮ!", f"{Y}5 840 000 СӨЗ{R0} АЙТЫЛБАЙ КАЛДЫ.", f"БИРИНЧИ СӨЗҮҢ {PK}КАРЛЫГЫП{R0} ЧЫГЫШЫ МҮМКҮН —",
     "ҮН ДА МАШЫГУУНУ ТАЛАП КЫЛАТ."],
    [f"ТАРЫХТА {G}МЕХЕР БАБА{R0} АТТУУ АДАМ", f"{Y}44 ЖЫЛ{R0} СҮЙЛӨГӨН ЭМЕС —", f"{C}ТАМГА ТАКТАСЫ{R0} ЖАНА ЖАҢСОО МЕНЕН ГАНА СҮЙЛӨШКӨН.",
     f"СЕН {Y}1 КҮН{R0} ЧЫДАЙ АЛАСЫҢБЫ?", f"{Y}КОММЕНТАРИЙГЕ{R0} ЖАЗ!"],
]
HOOK_LEAD = "ЭГЕР БИР ЖЫЛ БОЮ БИР ООЗ ДА СҮЙЛӨБӨСӨҢ — ЭМНЕ БОЛОТ?"


def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True).stdout)


def ts(t):
    return f"0:{int(t // 60):02d}:{t % 60:05.2f}"


HEAD = r"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Black,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,1,0,1,7,4,5,80,80,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
POP = r"{\pos(540,1555)\fscx82\fscy82\t(0,110,\fscx106\fscy106)\t(110,190,\fscx100\fscy100)}"

if __name__ == "__main__":
    import json
    tl = json.load(open(os.path.join(ROOT, "build", "timeline.json")))
    plain = lambda x: re.sub(r"\{[^}]*\}", "", x)
    ev = []
    for si, chunks in enumerate(SCENES):
        start = tl["starts"][si] + tl["lead"]
        d = dur(os.path.join(ROOT, "vo", f"vo{si + 1}.mp3"))
        lens = [len(HOOK_LEAD) if c is None else len(plain(c)) for c in chunks]
        total = sum(lens)
        t = start
        for c, n in zip(chunks, lens):
            e = t + d * n / total
            if c is not None:
                end = e + (0.35 if c is chunks[-1] else 0)
                if si == 6 and c is chunks[-1]:
                    end = 59.9
                ev.append(f"Dialogue: 0,{ts(t)},{ts(end)},Cap,,0,0,0,,{POP}{c}")
            t = e
    with open(os.path.join(ROOT, "build", "subs.ass"), "w", encoding="utf-8") as f:
        f.write(HEAD + "\n".join(ev) + "\n")
    print(len(ev), "captions")
