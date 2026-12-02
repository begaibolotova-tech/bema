#!/usr/bin/env python3
"""Kyrgyz captions for the drought short, timed to the real voiceover (via render.timeline)."""
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
Y, C, G, Rr, R0 = r"{\c&H00D4FF&}", r"{\c&HFFD640&}", r"{\c&H82E63C&}", r"{\c&H4646FF&}", r"{\c&HFFFFFF&}"

# per scene: caption chunks (shown in order, timed proportionally to their length)
SCENES = [
    [None],
    [f"{Y}1-АЙ:{R0} ЭЧ КИМ БАЙКАБАЙТ.", f"БИШКЕККЕ ЖЫЛЫНА БОЛГОНУ {C}≈450 ММ{R0}", "ЖААН-ЧАЧЫН ЖААЙТ.",
     f"БИРОК ТАЛААЛАР {Y}КУРГАП,{R0} ЧАҢ КӨБӨЙӨТ."],
    [f"{Y}3-АЙ:{R0} ДЫЙКАНДАР {Rr}ДАБЫЛ КАГЫШАТ.{R0}", f"ӨЛКӨДӨ {Y}≈1 МЛН ГЕКТАР{R0} СУГАТ ЖЕР БАР,",
     f"АЛ ЭМИ {Rr}АР БИР ҮЧҮНЧҮ ЖУМУШЧУ{R0}", "АЙЫЛ ЧАРБАСЫНДА ИШТЕЙТ."],
    [f"{Y}6-АЙ:{R0} ДАРЫЯЛАРДЫ {C}МӨҢГҮЛӨР{R0} ГАНА САКТАЙТ.", f"АЛАР ӨЛКӨНҮН {C}4%ЫН{R0} ГАНА КАПТАЙТ,",
     f"ЖАНА 20 ЖЫЛДА {Rr}АЛТЫДАН БИРИНЕ{R0} КИЧИРЕЙГЕН."],
    [f"{Y}9-АЙ:{R0} {Rr}ЖАРЫК ӨЧӨТ!{R0}", f"ЭЛЕКТРДИН {Y}90%Ы{R0} СУУДАН АЛЫНАТ.", f"{C}ТОКТОГУЛ{R0} СУУ САКТАГЫЧЫ ТАРТЫЛАТ —",
     f"АЛ ЭЛЕКТРДИН {Y}40%ЫН{R0} БЕРЕТ."],
    [f"{Y}12-АЙ:{R0} НАН, ЭТ, ЖАШЫЛЧАНЫН БААСЫ", f"{Rr}АСМАНГА ЧЫГАТ.{R0}", f"МАЛ ЖАЙЫТТА {Rr}ЧӨП ТАППАЙТ.{R0}",
     f"БАКТЫГА ЖАРАША, {G}МЫНДАЙ ТОЛУК КУРГАКЧЫЛЫК БОЛБОЙТ.{R0}"],
    [f"БИРОК КУРГАКЧЫЛЫК {Rr}ЖЫЛ САЙЫН КҮЧӨП{R0} ЖАТАТ.", f"СУУ — БИЗДИН {C}ЭҢ ЧОҢ БАЙЛЫГЫБЫЗ.{R0}",
     f"СЕН СУУНУ {Y}КАНТИП ҮНӨМДӨЙСҮҢ?{R0}", f"{Y}КОММЕНТАРИЙГЕ{R0} ЖАЗ!"],
]
HOOK_LEAD = "ЭГЕР КЫРГЫЗСТАНГА БИР ЖЫЛ БОЮ БИР ТАМЧЫ ЖАМГЫР ДА, КАР ДА ЖААБАСА — ЭМНЕ БОЛОТ?"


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
