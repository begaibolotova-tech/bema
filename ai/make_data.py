#!/usr/bin/env python3
"""Build src/data.json: scene timeline from real VO durations + caption chunks (proportional timing)."""
import json, re, subprocess, os
ROOT = os.path.dirname(os.path.abspath(__file__))
KY = os.path.join(ROOT, "..", "kysh")
FPS, DUR = 30, 60.0
def dur(f):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
durs = [dur(os.path.join(KY, "public", "ai", f"vo{i}.mp3")) for i in range(1, 8)]
LEAD = 0.3
pad = (DUR - sum(durs) - LEAD * 7 - 2.0) / 6
starts, t = [], 0.0
for i, d in enumerate(durs):
    starts.append(round(t, 3)); t += d + LEAD + (pad if i < 6 else 0)
# caption chunks; {y}=yellow {c}=ice {r}=red {g}=green {/}=white
CAPS = [
    [None, None],
    ["{y}1-ТҮН:{/} АСМАН {c}КАПКАРАҢГЫ{/} БОЛОТ.", "ТОЛГОН АЙ ТҮНДҮ ЖАРЫКТАНДЫРЫП ТУРАТ ЭЛЕ —", "ЭМИ {c}ЖЫЛДЫЗДАР ГАНА{/} КАЛАТ."],
    ["ДЕҢИЗДЕГИ {c}ТАШКЫН ЖАНА ТАРТЫЛУУ{/}", "БОЛЖОЛ МЕНЕН {r}ҮЧТӨН БИРИНЕ{/} ЧЕЙИН АЗАЯТ.", "АЛАРДЫ МЫНДАН АРЫ {y}КҮН ГАНА{/} ТАРТЫП ТУРАТ."],
    ["{g}ТАБИЯТ ЧАТАШАТ:{/} УЛУУ ТОСМО РИФТЕГИ", "{g}КОРАЛЛДАР{/} ТОЛГОН АЙДАН КИЙИН КӨБӨЙӨТ.", "ТҮНКҮ ЖЫРТКЫЧТАР ДА, АЛАРДЫН ОЛЖОСУ ДА", "{y}ЖАШООСУН ӨЗГӨРТӨТ.{/}"],
    ["{y}МИЛЛИОНДОГОН ЖЫЛДАР{/} ӨТКӨНДӨ", "ЖЕРДИН ОГУ {r}КӨБҮРӨӨК ЧАЙПАЛЫШЫ{/} МҮМКҮН —", "АЙ АНЫ {c}КАРМАП ТУРАТ.{/}", "ЖЫЛ МЕЗГИЛДЕРИ ДА {r}ӨЗГӨРҮП{/} КЕТИШИ МҮМКҮН."],
    ["{y}КЫЗЫГЫ:{/} КЫРГЫЗЧА {c}«АЙ»{/} СӨЗҮ", "{c}УБАКЫТТЫ ДА{/} БИЛДИРЕТ —", "АТА-БАБАЛАРЫБЫЗ УБАКЫТТЫ АЙ МЕНЕН ЭСЕПТЕШКЕН.", "{g}ОРОЗО АЙТ{/} ДА АЙ БОЮНЧА АНЫКТАЛАТ."],
    ["БАКТЫГА ЖАРАША, {g}АЙ ЖОК БОЛБОЙТ{/} —", "АЛ ЖЫЛЫНА {y}≈4 СМ{/} ГАНА АЛЫСТАП ЖАТАТ.", "СЕН АЙДЫ КӨРГӨНДӨ {y}ЭМНЕНИ ОЙЛОЙСУҢ?{/}", "{y}КОММЕНТАРИЙГЕ{/} ЖАЗ!"],
]
HOOK = "ЭГЕР БҮГҮН ТҮНҮ АЙ АСМАНДАН БИРОТОЛО ЖОК БОЛУП КАЛСА — ЭМНЕ БОЛОТ?"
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
          open(os.path.join(KY, "src", "ai_data.json"), "w"), ensure_ascii=False, indent=1)
print("starts", starts)
