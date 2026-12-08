#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "adamsyz", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["{y}1 СААТТАН КИЙИН:{/} КӨЧӨЛӨР {c}БОШ,{/}", "МАШИНАЛАР ТОКТОП ТУРАТ.", "СТАНЦИЯЛАРДЫ ЭЧ КИМ БАШКАРБАГАНДЫКТАН,", "{r}ЖАРЫК ӨЧӨ БАШТАЙТ.{/}", "{c}ГЭСТЕР{/} БИР АЗ УЗАГЫРААК ИШТЕШИ МҮМКҮН,", "БИРОК ТЕЙЛӨӨСҮЗ {r}АЛАР ДА ТОКТОЙТ.{/}"],
    ["{y}1 ЖУМАДАН КИЙИН:{/} ҮЙ ЖАНЫБАРЛАРЫ", "{g}ЭРКИНДИККЕ ЧЫГАТ.{/}", "ИТТЕР {y}ҮЙҮР БОЛУП{/} БИРИГЕ БАШТАЙТ,", "АЛ ЭМИ {g}МЫШЫКТАР{/} — ЭҢ МЫКТЫ АҢЧЫЛАР."],
    ["{y}10 ЖЫЛДАН КИЙИН:{/} АСФАЛЬТТЫН ЖАРАКАЛАРЫНАН", "{g}ЧӨП, АНДАН КИЙИН ДАРАКТАР{/} ӨСҮП ЧЫГАТ.", "{y}АЛА-ТОО АЯНТЫ{/} ЖАШЫЛ ТАЛААГА АЙЛАНАТ."],
    ["БУЛ {r}ФАНТАЗИЯ ЭМЕС:{/} {c}ЧЕРНОБЫЛДА{/}", "АДАМДАР КЕТКЕНДЕН КИЙИН", "{g}КАРЫШКЫР, АЮУ ЖАНА СҮЛӨӨСҮН{/} КАЙТЫП КЕЛГЕН.", "АЗЫР АЛ ЖЕРДЕ {y}КАРЫШКЫРЛАР АБДАН КӨП.{/}"],
    ["{y}ЖҮЗДӨГӨН ЖЫЛДАН КИЙИН{/}", "БИЙИК ҮЙЛӨР {r}УРАЙ БАШТАЙТ.{/}", "БИШКЕК {g}ТОКОЙГО{/} АЙЛАНАТ,", "АЛ ЭМИ ТООДОН {y}ИЛБИРСТЕР{/} ТҮШҮП КЕЛИШИ МҮМКҮН."],
    ["{y}10 000 ЖЫЛДАН КИЙИН{/} БИЗДЕН ЭМНЕ КАЛАТ?", "{c}ПЛАСТИК, АЙНЕК, КОЛО ЭСТЕЛИКТЕР{/} —", "ЖАНА {g}ТҮБӨЛҮК АЛА-ТОО.{/}", "СЕНИН ОЮҢЧА, {y}БИШКЕКТЕН ЭМНЕ КАЛАТ?{/}", "{y}КОММЕНТАРИЙГЕ{/} ЖАЗ!"],
]
HOOK = "ЭГЕР БҮГҮН БАРДЫК АДАМДАР БИР ЗАМАТТА ЖОГОЛУП КЕТСЕ — БИШКЕККЕ ЭМНЕ БОЛОТ?"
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
          open(os.path.join(KY, "src", "adamsyz_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
