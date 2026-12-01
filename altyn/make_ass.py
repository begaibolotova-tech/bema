#!/usr/bin/env python3
"""Kyrgyz captions for the gold short, timed to the real voiceover (via render.timeline)."""
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
Y, C, G, Rr, R0 = r"{\c&H00D4FF&}", r"{\c&HFFD640&}", r"{\c&H82E63C&}", r"{\c&H4646FF&}", r"{\c&HFFFFFF&}"

# per scene: caption chunks (shown in order, timed proportionally to their length)
SCENES = [
    [None],
    [f"{Y}1 КГ АЛТЫН{R0} АЗЫР ≈ {Y}117 000 ДОЛЛАР.{R0}", f"БУЛ {Y}10 МИЛЛИОН СОМДОН{R0} АШЫК!", f"БИРОК КӨЛӨМҮ {C}ТЕЛЕФОНУҢДАН{R0} ДА КИЧИНЕ."],
    [f"БИШКЕКТЕ {C}1,4 МИЛЛИОНГО{R0} ЖАКЫН АДАМ ЖАШАЙТ.", f"ДЕМЕК, {Y}1 400 ТОННА{R0} АЛТЫН ТҮШӨТ —",
     f"ДҮЙНӨДӨ 1 ЖЫЛДА КАЗЫЛГАН АЛТЫНДЫН", f"{Y}ҮЧТӨН БИРИНЕН АШЫГЫ!{R0}"],
    [f"САЛЫШТЫР: {C}КУМТОР{R0} 1 ЖЫЛДА {Y}12 ТОННА{R0} КАЗАТ.", "УШУНЧА АЛТЫНДЫ КАЗЫШ ҮЧҮН", f"АГА {Y}116 ЖЫЛ{R0} КЕРЕК БОЛОТ!"],
    [f"БААРЫ БИРДЕЙ {Y}БАЙЫГАНДА{R0} ЭМНЕ БОЛОТ?", f"БААРЫ АЛТЫН САТАТ — {Rr}АЛТЫНДЫН БААСЫ ТҮШӨТ,{R0}",
     f"АЛ ЭМИ БАЗАРДА {G}БААЛАР АСМАНГА{R0} ЧЫГАТ.", f"МУНУН АТЫ — {Rr}ИНФЛЯЦИЯ.{R0}"],
    [f"ТАКСИСТ, САТУУЧУ, АШПОЗЧУ", f"{Rr}ИШКЕ ЧЫКПАЙ{R0} КАЛЫШЫ МҮМКҮН.", f"БАТИРДИН БААСЫ {G}КЕСКИН ӨСӨТ.{R0}",
     f"{Y}АКЧА КӨП,{R0} БИРОК САТЫП АЛА ТУРГАН НЕРСЕ {Rr}АЗ.{R0}"],
    [f"КЫЗЫГЫ: УШУЛ АЛТЫНДЫН БААРЫН", f"БИР ЖЕРГЕ ЧОГУЛТСАК — {Y}БОЛГОНУ 4 МЕТРЛИК КУБ!{R0}",
     f"СЕН {Y}1 КГ АЛТЫНГА{R0} ЭМНЕ КЫЛАТ ЭЛЕҢ?", f"{Y}КОММЕНТАРИЙГЕ{R0} ЖАЗ!"],
]
HOOK_LEAD = "ЭГЕР ЭРТЕҢ БИШКЕККЕ АСМАНДАН АЛТЫН ЖААСА — АР БИР ТУРГУНГА БИРДЕН КИЛОГРАММ — ЭМНЕ БОЛОТ?"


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
