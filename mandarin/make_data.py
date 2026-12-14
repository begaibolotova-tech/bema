#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "mandarin", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["ТОЮШ ҮЧҮН КҮНҮНӨ", "{y}~43 МАНДАРИН{/} КЕРЕК.", "БИР АЙДА — {y}1 300 ДАН АШЫК,{/}", "БОЛЖОЛ МЕНЕН {r}114 КИЛОГРАММ!{/}"],
    ["СЕН {y}С ВИТАМИНИНЕ{/} ТОЛОСУҢ —", "НОРМАДАН {y}10 ЭСЕ КӨП.{/}", "БИРОК ДЕНЕҢ АНЫ {c}САКТАБАЙТ:{/}", "АШЫГЫ {c}ЗААРА МЕНЕН{/} ЧЫГЫП КЕТЕТ."],
    ["ИЧЕГИҢ {r}ЫЗЫ-ЧУУ{/} КЫЛАТ:", "КЛЕТЧАТКА НОРМАДАН {y}2 ЭСЕ{/} АШЫК.", "КУРСАК КӨӨП, {r}ИЧИҢ ӨТӨТ,{/}", "КЫЧКЫЛ {c}ТИШИҢДИН ЭМАЛЫН{/} ЖЕЙТ."],
    ["ЭҢ КЫЗЫГЫ — {y}АЛАКАН МЕНЕН ТАМАНЫҢ{/}", "{y}КЫЗГЫЛТ САРЫ{/} ТҮСКӨ БОЁЛОТ!", "МУНУ {c}«КАРОТИНЕМИЯ»{/} ДЕП АТАШАТ.", "{g}КОРКУНУЧТУУ ЭМЕС,{/} БИРОК АЙЛАРДА КЕТЕТ."],
    ["БИРОК {r}БЕЛОК ЖЕТИШПЕЙТ:{/}", "КҮНҮНӨ {r}~30 ГРАММ{/} ГАНА,", "ДЕНЕҢЕ {y}ДЭЭРЛИК 2 ЭСЕ{/} КӨП КЕРЕК.", "БУЛЧУҢДАР {r}АЛСЫРАЙТ.{/}"],
    ["МАНДАРИН {g}ПАЙДАЛУУ,{/}", "БИРОК {r}БИР АЙГА ЭМЕС!{/}", "ЖАҢЫ ЖЫЛДА {y}КАНЧА МАНДАРИН{/} ЖЕЙСИҢ?", "{y}КОММЕНТАРИЙГЕ ЖАЗ{/} ЖАНА ДОСУҢА ЖӨНӨТ!"],
]
HOOK = "ЭГЕР БИР АЙ БОЮ ЖАЛАҢ ГАНА МАНДАРИН ЖЕСЕҢ — ЭМНЕ БОЛОТ? ЖАҢЫ ЖЫЛДА БААРЫБЫЗ ЖЕЙБИЗ. БИРОК БИР АЙ?"
plain = lambda s: re.sub(r"\{[a-z/]\}", "", s)
caps = []
for si, chunks in enumerate(CAPS):
    st = starts[si] + LEAD
    lens = [len(HOOK) if c is None else len(plain(c)) for c in chunks]
    tot = sum(lens); tt = st
    for c, n in zip(chunks, lens):
        e = tt + durs[si] * n / tot
        if c is not None:
            end = e + (0.35 if c is chunks[-1] else 0)
            if si == 6 and c is chunks[-1]: end = 59.9
            caps.append({"from": round(tt * FPS), "to": round(end * FPS), "text": c})
        tt = e
json.dump({"fps": FPS, "starts": [round(s * FPS) for s in starts] + [int(DUR * FPS)], "lead": LEAD,
           "voStarts": [round((s + LEAD) * 1000) for s in starts], "captions": caps},
          open(os.path.join(KY, "src", "mandarin_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
