#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "orozo", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["{y}12 СААТТАЙ{/} АЧКА КАЛГАНДА,", "БООРДОГУ {c}КАНТ ЗАПАСЫ{/} ТҮГӨНӨТ.", "ДЕНЕҢ {r}МАЙДЫ КҮЙГҮЗӨ{/} БАШТАЙТ —", "{y}«МЕТАБОЛИКАЛЫК КОТОРУЛУУ»{/}"],
    ["АЛГАЧКЫ {y}2-3 КҮН{/} ООР БОЛУШУ МҮМКҮН:", "{r}БАШ ООРУЙТ,{/} ЧАРЧАЙСЫҢ.", "СЕБЕБИ — {c}СУУСУЗДАНУУ{/} ЖАНА {c}КОФЕИН{/}.", "БИРОК ДЕНЕҢ {g}БАТ КӨНӨТ.{/}"],
    ["ИЗИЛДӨӨЛӨР БОЮНЧА, РАМАЗАНДА", "ОРТО ЭСЕП МЕНЕН {g}~1,2 КГ{/} АРЫКТАШАТ.", "БИРОК МУРДАГЫДАЙ ТАМАКТАНСА,", "{r}2 ЖУМАДА{/} САЛМАК КАЙРА КАЙТАТ."],
    ["КЛЕТКАЛАР {c}ЭСКИ БӨЛҮКТӨРҮН{/} ТАЗАЛАЙТ —", "{y}«АУТОФАГИЯ».{/}", "БУЛ АЧЫЛЫШ {y}НОБЕЛЬ СЫЙЛЫГЫН{/} АЛГАН.", "БИРОК АДАМДА {c}АЗЫРЫНЧА ИЗИЛДЕНҮҮДӨ.{/}"],
    ["ИФТАРДА {r}АШЫКЧА, ТАТТУУ, КУУРУЛГАН{/} —", "{r}ПАЙДАСЫ ЖОК.{/} {c}СУУ КӨП ИЧ.{/}", "{y}ДИАБЕТ, КОШ БОЙЛУУЛУК{/} БОЛСО —", "АДЕГЕНДЕ {g}ДАРЫГЕРГЕ{/} КАЙРЫЛ."],
    ["СЕН {y}ОРОЗО КАРМАЙСЫҢБЫ?{/}", "{y}ТАЖРЫЙБАҢДЫ ЖАЗ{/} ЖАНА ДОСУҢА ЖӨНӨТ!"],
]
HOOK = "ОТУЗ КҮН ОРОЗО КАРМАСАҢ, ДЕНЕҢДЕ ЭМНЕ БОЛОТ? ИЛИМ БУГА ЭМНЕ ДЕЙТ — КЫЗЫКТУУ ФАКТЫЛАР!"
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
          open(os.path.join(KY, "src", "orozo_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
