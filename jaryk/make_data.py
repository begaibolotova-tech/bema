#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "jaryk", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["ЖАРЫК {y}1 СЕКУНДДА{/}", "{c}300 000 КМ{/} УЧАТ.", "АЙГА — {y}1,3 СЕКУНД{/},", "КҮНГӨ — {y}8 МҮНӨТ{/}!"],
    ["БИРОК {c}ЭҢ ЖАКЫН ЖЫЛДЫЗГА{/} ДЕЛЕ", "{y}4 ЖЫЛДАН АШЫК{/} УЧАСЫҢ.", "ГАЛАКТИКАНЫ КЕСИП ӨТҮҮГӨ —", "{r}100 000 ЖЫЛ!{/}"],
    ["ЭҢ КЫЗЫГЫ — {c}УБАКЫТ.{/}", "ЖАРЫКТЫН ЫЛДАМДЫГЫНА ЖАКЫН УЧСАҢ,", "СЕНИН {g}1 ЖЫЛЫҢ{/} ЖЕРДЕ {y}70 ЖЫЛ!{/}", "ДОСТОРУҢ {r}КАРТАЙЫП{/} КАЛАТ."],
    ["КОСМОСТОГУ {c}СУУТЕК АТОМДОРУ{/}", "КЕМЕҢЕ {r}ӨЛҮМЧҮЛ НУР{/} БОЛУП УРУЛАТ.", "ОКУМУШТУУЛАРДЫН ЭСЕБИ БОЮНЧА,", "{r}1 СЕКУНДГА ЖЕТПЕЙ{/} ӨЛТҮРӨТ."],
    ["МАССАСЫ БАР НЕРСЕ", "ЖАРЫКТЫН ЫЛДАМДЫГЫНА", "{r}ЭЧ КАЧАН{/} ЖЕТЕ АЛБАЙТ.", "{y}ЧЕКСИЗ ЭНЕРГИЯ{/} КЕРЕК."],
    ["ЖАРЫКТЫН ЫЛДАМДЫГЫ —", "{y}ААЛАМДЫН ЭҢ КАТУУ ЭРЕЖЕСИ.{/}", "ЖАРЫКТАЙ УЧСАҢ, {c}КАЙДА БАРАТ ЭЛЕҢ?{/}", "{y}КОММЕНТАРИЙГЕ ЖАЗ{/} ЖАНА ДОСУҢА ЖӨНӨТ!"],
]
HOOK = "ЭГЕР ЖАРЫКТЫН ЫЛДАМДЫГЫ МЕНЕН УЧСАҢ — ЭМНЕ БОЛОТ? БИР ЭЛЕ СЕКУНДДА ЖЕРДИ ЖЕТИ ЖАРЫМ ЖОЛУ АЙЛАНЫП ЧЫГАСЫҢ!"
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
          open(os.path.join(KY, "src", "jaryk_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
