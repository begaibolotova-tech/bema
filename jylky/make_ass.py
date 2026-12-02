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
    [f"ЭРТЕҢ МЕНЕН КӨЗҮҢДҮ АЧКАНДА", f"ДЭЭРЛИК {C}БҮТ АЙЛАНАНЫ{R0} КӨРӨСҮҢ —", f"{C}350 ГРАДУС!{R0}",
     f"БИРОК МУРДУҢДУН АЛДЫН ЖАНА {Rr}АРТЫҢДЫ{R0}", f"{Rr}КӨРӨ АЛБАЙСЫҢ.{R0}"],
    [f"ТАМАК УБАКТЫСЫ: КҮНҮНӨ", f"{Y}≈10 КГ ЧӨП{R0} ЖЕЙСИҢ", f"ЖАНА {C}20–40 ЛИТР СУУ{R0} ИЧЕСИҢ.", f"{Rr}БУТЕРБРОД ЖОК!{R0}"],
    [f"ДЕМ АЛГАНДА ООЗУҢ МЕНЕН ЭМЕС,", f"{G}МУРДУҢ МЕНЕН ГАНА{R0} ДЕМ АЛАСЫҢ.", "ЖАНА ЭМНЕНИ ЖЕСЕҢ ДА,",
     f"{Rr}КУСУУГА ЖӨНДӨМҮҢ ЖОК{R0} — ЖЫЛКЫЛАР КУСАЛБАЙТ."],
    [f"КЕЧИНДЕ КИМДИР БИРӨӨ {Rr}АЧУУЛАНСА,{R0}", f"СЕН АНЫ {Y}ЖҮЗҮНӨН ОКУЙСУҢ{R0} —", "ИЗИЛДӨӨЛӨР ЖЫЛКЫЛАР АДАМДЫН",
     f"{Rr}АЧУУ{R0} ЖАНА {G}КУБАНЫЧТУУ{R0} ЖҮЗҮН АЖЫРАТАРЫН КӨРСӨТКӨН."],
    [f"ТҮН: {C}ТИК ТУРУП{R0} УКТАЙСЫҢ —", f"БУТТАРЫҢ ӨЗҮНЧӨ {C}КУЛПУЛАНАТ!{R0}", f"БИРОК ТҮШ КӨРҮҮ ҮЧҮН {Y}ЖОК ДЕГЕНДЕ ЖАРЫМ СААТ{R0} ЖАТЫШ КЕРЕК.",
     f"ЖАЛПЫ УЙКУҢ — БОЛГОНУ {Y}3–5 СААТ.{R0}"],
    [f"КЫРГЫЗСТАНДА {Y}500 МИҢДЕН АШЫК{R0} ЖЫЛКЫ БАР.", f"{Y}АТ — ЭР КАНАТЫ!{R0}", f"СЕН ЖЫЛКЫ БОЛСОҢ, {Y}ЭМНЕ КЫЛМАКСЫҢ?{R0}",
     f"{Y}КОММЕНТАРИЙГЕ{R0} ЖАЗ!"],
]
HOOK_LEAD = "ЭГЕР ЭРТЕҢ ОЙГОНУП, ЖЫЛКЫ БОЛУП КАЛСАҢ — ЭМНЕ БОЛОТ?"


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
