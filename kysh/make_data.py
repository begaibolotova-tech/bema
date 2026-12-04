#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(ROOT, "public", "vo", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["{c}МАРТ:{/} НООРУЗ КЕЛДИ,", "БИРОК {r}ЖАЗ ЖОК!{/}", "КӨЧӨДӨ КАР, АЛ ЭМИ АБА ЫРАЙЫ", "ЯНВАРДАГЫДАЙ —", "{c}ОРТО ЭСЕП МЕНЕН −3°C.{/}"],
    ["{c}МАЙ:{/} БАКЧАЛАР ТОҢУП,", "ӨРҮК МЕНЕН АЛМА {r}ГҮЛДӨБӨЙТ.{/}", "БАЗАРДА {y}ПОМИДОРДУН БААСЫ{/}", "{y}АЛТЫНДАЙ КЫМБАТ!{/}"],
    ["{c}ИЮЛЬ:{/} ЫСЫК-КӨЛГӨ ПЛЯЖГА ЭМЕС,", "{c}ЛЫЖА МЕНЕН{/} БАРАСЫҢ!", "ЖАЙКЫ КӨЙНӨКТҮН ОРДУНА", "{y}ЧАПАН МЕНЕН ТЕБЕТЕЙ{/} МОДАГА КИРЕТ."],
    ["{c}СЕНТЯБРЬ:{/} КӨМҮР {r}ЖЫЛ БОЮ{/} ЖАГЫЛАТ.", "КЫШЫНДА БИШКЕКТИН АБАСЫ", "НОРМАДАН {r}30 ЭСЕГЕ ЧЕЙИН{/} БУЛГАНАТ —", "{r}ЭМИ АЛ ЖЫЛ БОЮ!{/}"],
    ["{c}ДЕКАБРЬ:{/} {r}ЭЛЕКТР ЖЕТПЕЙТ.{/}", "БЫЙЫЛ ЭЛЕ КЫРГЫЗСТАН", "{y}4 МЛРД КВТ·СААТ{/} ЭЛЕКТР ИМПОРТТОЙТ —", "ЖЫЛ БОЮ КЫШ БОЛСО, {r}БУЛ БИР НЕЧЕ ЭСЕ КӨБӨЙӨТ.{/}"],
    ["БАКТЫГА ЖАРАША, БИШКЕКТЕГИ", "ЭҢ КАТУУ СУУК — {c}−31,9°C,{/}", "ЖАНА {g}ЖАЗ СӨЗСҮЗ КЕЛЕТ.{/}", "СЕН {c}КЫШТЫ{/} ЖАКШЫ КӨРӨСҮҢБҮ ЖЕ {y}ЖАЙДЫ?{/}", "{y}КОММЕНТАРИЙГЕ{/} ЖАЗ!"],
]
HOOK = "ЭГЕР БИШКЕКТЕ КЫШ БҮТПӨЙ, БИР ЖЫЛ БОЮ СОЗУЛСА — ЭМНЕ БОЛОТ?"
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
          open(os.path.join(ROOT, "src", "data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
