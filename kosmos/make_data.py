#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "kosmos", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["{y}0-СЕКУНД:{/} ЭҢ МААНИЛҮҮ ЭРЕЖЕ —", "{r}ДЕМИҢДИ КАРМАБА!{/}", "ӨПКӨДӨГҮ АБА КЕҢЕЙИП,", "{r}АНЫ ЖАРЫП ЖИБЕРИШИ{/} МҮМКҮН.", "{g}АБАНЫ ДАРОО ЧЫГАР.{/}"],
    ["{y}10-СЕКУНД:{/} ТИЛИҢДЕГИ ШИЛЕКЕЙ", "{c}КАЙНАЙ БАШТАЙТ!{/}", "БАСЫМ ЖОК БОЛГОНДУКТАН, СУЮКТУКТАР", "{c}ДЕНЕ ТЕМПЕРАТУРАСЫНДА{/} ЭЛЕ КАЙНАЙТ."],
    ["{y}15-СЕКУНД:{/} МЭЭГЕ КЫЧКЫЛТЕК ЖЕТПЕЙ,", "{r}ЭСИҢДИ ЖОГОТОСУҢ.{/}", "БИРОК {g}КАНЫҢ КАЙНАБАЙТ{/} —", "ЖҮРӨГҮҢ АНЫ БАСЫМ МЕНЕН КАРМАП ТУРАТ."],
    ["{y}30-СЕКУНД:{/} ДЕНЕҢ {r}ШИШИП ЧЫГАТ,{/}", "БИРОК {g}ЖАРЫЛБАЙСЫҢ{/} — ТЕРИҢ КАРМАП ТУРАТ.", "ЖАНА {c}ДАРОО ТОҢУП{/} ДА КАЛБАЙСЫҢ."],
    ["{y}1 МҮНӨТ:{/} ЭГЕР УШУЛ УБАКТА", "КЕМЕГЕ КАЙТАРЫШСА — {g}АМАН КАЛЫШЫҢ{/} МҮМКҮН.", "{r}1–2 МҮНӨТТӨН КИЙИН{/} БОЛСО —", "{r}ЖАШОО ТОКТОЙТ.{/}"],
    ["{c}1966-ЖЫЛЫ{/} NASAНЫН СЫНООЧУСУ", "{y}ДЖИМ ЛЕБЛАН{/} ВАКУУМГА ТУШ БОЛУП,", "{r}14 СЕКУНДДАН КИЙИН{/} ЭСИН ЖОГОТКОН —", "{g}БИРОК АМАН КАЛГАН!{/}", "СЕН {y}КОСМОСКО УЧМАК БЕЛЕҢ?{/}", "{y}КОММЕНТАРИЙГЕ{/} ЖАЗ!"],
]
HOOK = "ЭГЕР КОСМОСТО СКАФАНДРСЫЗ КАЛСАҢ — КИЙИНКИ БИР МҮНӨТТӨ ЭМНЕ БОЛОТ?"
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
          open(os.path.join(KY, "src", "kosmos_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
