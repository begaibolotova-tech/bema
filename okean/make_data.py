#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "okean", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["{c}200 МЕТРДЕ{/} КҮНДҮН ЖАРЫГЫ", "{r}ДЭЭРЛИК ЖОГОЛОТ.{/}", "АЛ ЭМИ АР БИР {y}10 МЕТР{/} САЙЫН", "БАСЫМ {y}+1 АТМОСФЕРАГА{/} КӨБӨЙӨТ."],
    ["{c}1 000 МЕТРДЕН{/} ТӨМӨН —", "{r}ТҮБӨЛҮК КАРАҢГЫЛЫК.{/}", "БУЛ ЖЕРДЕ ЖАНЫБАРЛАР", "{g}ЖАРЫКТЫ ӨЗДӨРҮ{/} ЧЫГАРАТ!"],
    ["СУУ {c}АБДАН МУЗДАК{/} —", "НӨЛДӨН БОЛГОНУ БИР НЕЧЕ ГРАДУС ЖОГОРУ.", "{y}ЭВЕРЕСТ{/} ТООСУН БУЛ ЖЕРГЕ САЛСАҢ,", "ЧОКУСУНУН ҮСТҮНДӨ {c}ДАГЫ 2 КМ{/} СУУ КАЛАТ!"],
    ["{c}8 336 МЕТРДЕ{/} ДҮЙНӨДӨГҮ", "{y}ЭҢ ТЕРЕҢ БАЛЫК{/} ТАРТЫЛГАН.", "МЫНДАН ТЕРЕҢДЕ БАЛЫКТАР", "{r}ЖАШАЙ АЛБАЙТ{/} ДЕП ЭСЕПТЕШЕТ."],
    ["ТҮБҮНДӨ БАСЫМ {r}1 000 АТМОСФЕРАДАН{/} АШАТ —", "МАНЖАҢДЫН УЧУНА", "{r}1 ТОННА ЖҮК{/} БАСКАНДАЙ!"],
    ["БУЛ ЖЕРГЕ {c}1960-ЖЫЛЫ{/} ЭКИ АДАМ,", "{c}2012-ЖЫЛЫ{/} ДЖЕЙМС КЭМЕРОН", "{y}ЖАЛГЫЗ{/} ТҮШКӨН.", "СЕН {y}ТҮШМӨК БЕЛЕҢ?{/}", "{y}КОММЕНТАРИЙГЕ{/} ЖАЗ!"],
]
HOOK = "ЭГЕР ОКЕАНДЫН ЭҢ ТЕРЕҢ ЖЕРИНЕ — ОН БИР КИЛОМЕТРГЕ ТҮШСӨҢ — ЭМНЕ БОЛОТ?"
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
          open(os.path.join(KY, "src", "okean_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
