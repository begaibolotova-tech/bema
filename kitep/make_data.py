#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "kitep", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["АДАМ МҮНӨТҮНӨ {y}~240 СӨЗ{/} ОКУЙТ.", "КҮНҮНӨ {y}5 МҮНӨТ{/} —", "ЖЫЛЫНА {c}400 000+ СӨЗ.{/}", "БУЛ {g}5-6 КИТЕП!{/}"],
    ["БИР ИЗИЛДӨӨДӨ КҮНҮНӨ {y}~5 МҮНӨТ{/}", "ОКУГАН БАЛДАР ЖЫЛЫНА", "{g}282 000 СӨЗ{/} ОКУШКАН.", "ОКУБАГАНДАР — {r}БОЛГОНУ 8 000.{/}"],
    ["{y}ЭМОРИ УНИВЕРСИТЕТИНДЕ{/} РОМАН ОКУГАНДАРДЫН", "{c}МЭЭСИНДЕГИ БАЙЛАНЫШТАР{/} КҮЧӨГӨН.", "БУЛ ӨЗГӨРҮҮ ОКУП БҮТКӨНДӨН КИЙИН ДА", "{g}БИР НЕЧЕ КҮН{/} САКТАЛГАН."],
    ["УКТААР АЛДЫНДА {r}ТЕЛЕФОНДУН{/} ОРДУНА", "{y}КАГАЗ КИТЕП{/} ОКУСАҢ —", "{g}ТЕЗИРЭЭК УКТАЙСЫҢ.{/}", "ЭКРАН {c}МЕЛАТОНИНДИ{/} БАСАТ."],
    ["{y}ЙЕЛЬ УНИВЕРСИТЕТИ{/} 12 ЖЫЛ БОЮ", "{c}3 600+ АДАМДЫ{/} БАЙКАГАН.", "ОКУГАНДАР {g}~2 ЖЫЛ УЗАК{/} ЖАШАШКАН.", "БИРОК {y}СЕБЕБИ АЗЫРЫНЧА ДАЛИЛДЕНЕ ЭЛЕК.{/}"],
    ["{g}БҮГҮН ЭЛЕ 5 МҮНӨТ{/} ОКУП КӨР!", "{y}КАЙСЫ КИТЕПТИ{/} ОКУП ЖАТАСЫҢ?", "{y}КОММЕНТАРИЙГЕ ЖАЗ{/} ЖАНА ДОСУҢА ЖӨНӨТ!"],
]
HOOK = "ЭГЕР КҮНҮНӨ БОЛГОНУ БЕШ МҮНӨТ КИТЕП ОКУСАҢ — ЭМНЕ БОЛОТ? БИР ЖЫЛДАН КИЙИН ӨЗҮҢДҮ ТААНЫБАЙ КАЛАСЫҢ!"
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
          open(os.path.join(KY, "src", "kitep_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
