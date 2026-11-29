#!/usr/bin/env python3
"""Kyrgyz captions for the kymyz short, timed to the real voiceover (via render.timeline)."""
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
Y, C, G, Rr, R0 = r"{\c&H00D4FF&}", r"{\c&HFFD640&}", r"{\c&H82E63C&}", r"{\c&H4646FF&}", r"{\c&HFFFFFF&}"

# per scene: caption chunks (shown in order, timed proportionally to their length)
SCENES = [
    [None, f"ЖООБУ СЕНИ {Y}КҮЛДҮРӨТ{R0} ЖАНА {Y}ТАҢ КАЛТЫРАТ.{R0}"],
    [f"{Y}1-КҮН.{R0} КУРСАГЫҢ {Y}ЫРДАЙ{R0} БАШТАЙТ!", f"АНТКЕНИ БИР КЕСЕ КЫМЫЗДА", f"{G}МИЛЛИАРДДАГАН ПАЙДАЛУУ БАКТЕРИЯ{R0} БАР —",
     "АЛАР ИЧЕГИҢДИ ИРЕТКЕ КЕЛТИРЕТ."],
    [f"{Y}2-КҮН.{R0} ТОЮШ ҮЧҮН КҮНҮНӨ", f"{Y}≈4 ЛИТР{R0} КЫМЫЗ ИЧИШИҢ КЕРЕК.", f"КЫМЫЗДА {Y}1–2,5% СПИРТ{R0} БАР —",
     f"БУЛ {Y}2–3 БӨТӨЛКӨ ПИВОГО{R0} ТЕТЕ.", f"{Rr}РУЛГА ОТУРБА!{R0}"],
    [f"{Y}3-КҮН.{R0} ЖАКШЫ КАБАР:", f"{G}1 ЛИТР КЫМЫЗДА{R0} КҮНҮМДҮК", f"КЕРЕКТҮҮ {G}С ВИТАМИНИ{R0} БАР.",
     f"ДЕНЕҢ ЖЕҢИЛДЕП, {Y}ЭНЕРГИЯ{R0} КОШУЛАТ."],
    [f"{Y}5-КҮН.{R0} БИРОК {Rr}НАН, ЭТ, ЖАШЫЛЧА ЖОК —{R0}", f"КЛЕТЧАТКА МЕНЕН ТЕМИР {Rr}ЖЕТИШПЕЙТ.{R0}",
     f"ТҮШҮҢӨ {Y}БЕШБАРМАК{R0} КИРЕ БАШТАЙТ!"],
    [f"ТАРЫХТА КЫМЫЗ {C}ДАРЫ{R0} БОЛГОН.", f"{C}ЛЕВ ТОЛСТОЙ{R0} КЫМЫЗ ИЧКЕНИ ТАЛААГА БАРЫП,", "ДЕН СООЛУГУ ОҢОЛГОНУН АЙТКАН.",
     f"КЫМЫЗ САНАТОРИЙЛЕРИНДЕ {Y}ЖҮЗДӨГӨН БЭЭ{R0} КАРМАЛГАН."],
    [f"ЖЫЙЫНТЫК: КЫМЫЗ — {G}СУПЕР ИЧИМДИК,{R0}", f"БИРОК {Rr}ЖАЛГЫЗ ЭМЕС.{R0}", f"КҮНҮНӨ {G}1–2 КЕСЕ{R0} ЖАНА КАДИМКИ ТАМАК —",
     f"{G}ЭҢ ТУУРАСЫ.{R0}", f"СЕН КҮНҮНӨ {Y}КАНЧА КЕСЕ{R0} ИЧЕСИҢ?", f"{Y}КОММЕНТАРИЙГЕ{R0} ЖАЗ!"],
]
HOOK_LEAD = "ЭГЕР БИР ЖУМА БОЮ ТАМАК ЖЕБЕЙ, КЫМЫЗ ГАНА ИЧСЕҢ ЭМНЕ БОЛОТ?"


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
