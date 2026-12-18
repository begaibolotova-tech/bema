#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "dino", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["{y}66 МИЛЛИОН ЖЫЛ{/} МУРУН", "{r}~10 КМ АСТЕРОИД{/} ЖЕРГЕ УРУНГАН.", "БАРДЫК ТҮРЛӨРДҮН", "{r}ТӨРТТӨН ҮЧҮ{/} ЖОК БОЛГОН."],
    ["КЫЗЫГЫ — {r}ТИРАННОЗАВР{/}", "{c}СТЕГОЗАВРГА{/} КАРАГАНДА", "{y}БИЗГЕ ЖАКЫНЫРААК{/} ЖАШАГАН!", "ОРТОСУНДА {y}80+ МЛН ЖЫЛ{/} БАР."],
    ["ДИНОЗАВРЛАР {g}КЫРГЫЗСТАНДА{/} ДА ЖАШАГАН!", "{y}ФЕРГАНА ӨРӨӨНҮНӨН{/} ТАБЫЛГАН", "{g}ФЕРГАНАЗАВРДЫН{/} УЗУНДУГУ", "{y}~18 МЕТР{/} БОЛГОН."],
    ["АСТЕРОИД УРУНБАГАНДА,", "{c}СҮТ ЭМҮҮЧҮЛӨР{/} КИЧИНЕКЕЙ БОЙДОН КАЛМАК.", "АЛ ЭМИ {r}АДАМ{/}", "{r}ПАЙДА БОЛБОШУ{/} ЫКТЫМАЛ."],
    ["ПАЛЕОНТОЛОГ {y}ДЕЙЛ РАССЕЛ{/}", "АКЫЛДУУ ДИНОЗАВРДЫ ЭЛЕСТЕТКЕН —", "{g}«ДИНОЗАВРОИД».{/}", "{c}ЭКИ БУТТА БАСЫП,{/} ЧОҢ МЭЭЛҮҮ."],
    ["БИРОК {y}КАНАТТУУЛАР{/} — АЛАРДЫН УРПАГЫ!", "ДЕМЕК, {y}КОРООДОГУ ТООК{/} 🐔 —", "{r}ТИРАННОЗАВРДЫН{/} АЛЫСКЫ ТУУГАНЫ.", "{y}КОММЕНТАРИЙГЕ ЖАЗ{/} ЖАНА ДОСУҢА ЖӨНӨТ!"],
]
HOOK = "ЭГЕР ДИНОЗАВРЛАР ЖОК БОЛУП КЕТПЕГЕНДЕ — ЭМНЕ БОЛМОК? БАЛКИМ, БҮГҮН ЖЕРДИ БИЗ ЭМЕС, АЛАР БАШКАРЫП ТУРМАК!"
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
            caps.append({"from": round(tt * FPS), "to": round(end * FPS), "text": re.sub(r"(\d) (\d)", "\\1\u00a0\\2", c)})
        tt = e
json.dump({"fps": FPS, "starts": [round(s * FPS) for s in starts] + [int(DUR * FPS)], "lead": LEAD,
           "voStarts": [round((s + LEAD) * 1000) for s in starts], "captions": caps},
          open(os.path.join(KY, "src", "dino_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
