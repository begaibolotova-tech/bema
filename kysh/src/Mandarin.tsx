import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./mandarin_data.json";
import { H, rnd, Snow, W } from "./Scenery";
import { Person } from "./Kosmos";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["", "🍊 КАНЧА КЕРЕК?", "💊 С ВИТАМИНИ", "🌀 ИЧЕГИ", "✋ ТҮСҮҢ ӨЗГӨРӨТ", "💪 БЕЛОК", "🎄 ЖАҢЫ ЖЫЛ"];

/** Cartoon mandarin with leaf and shine. */
export const Mandarin: React.FC<{ r?: number; peeled?: number; rot?: number }> = ({ r = 100, peeled = 0, rot = 0 }) => (
  <svg width={r * 2.4} height={r * 2.4} viewBox={`${-r * 1.2} ${-r * 1.2} ${r * 2.4} ${r * 2.4}`} style={{ overflow: "visible", rotate: `${rot}deg` }}>
    <defs>
      <radialGradient id={`mg${r}`} cx="38%" cy="35%">
        <stop offset="0%" stopColor="#ffc35a" />
        <stop offset="60%" stopColor="#ff8a00" />
        <stop offset="100%" stopColor="#e05a00" />
      </radialGradient>
    </defs>
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.86} fill={`url(#mg${r})`} stroke="#5a2400" strokeWidth={r * 0.05} />
    {Array.from({ length: 18 }).map((_, k) => (
      <circle key={k} cx={Math.cos(k * 2.4) * r * 0.6 * rnd(k, 71)} cy={Math.sin(k * 2.4) * r * 0.5 * rnd(k, 72)} r={r * 0.025} fill="rgba(200,80,0,0.45)" />
    ))}
    {peeled > 0
      ? Array.from({ length: 8 }).map((_, k) => {
          const a = (k / 8) * Math.PI * 2;
          return <path key={k} d={`M0,0 L${Math.cos(a) * r * 0.8},${Math.sin(a) * r * 0.7}`} stroke="#fff3d6" strokeWidth={r * 0.04} opacity={peeled} />;
        })
      : null}
    <ellipse cx={-r * 0.35} cy={-r * 0.35} rx={r * 0.22} ry={r * 0.12} fill="rgba(255,255,255,0.55)" transform={`rotate(-30 ${-r * 0.35} ${-r * 0.35})`} />
    <path d={`M0,${-r * 0.82} q${-r * 0.05},${-r * 0.2} ${r * 0.05},${-r * 0.28}`} stroke="#3b6b1a" strokeWidth={r * 0.08} fill="none" strokeLinecap="round" />
    <path d={`M${r * 0.03},${-r * 0.95} q${r * 0.45},${-r * 0.35} ${r * 0.7},${-r * 0.05} q${-r * 0.35},${r * 0.25} ${-r * 0.7},${r * 0.05}Z`} fill="#4caf2a" stroke="#22520e" strokeWidth={r * 0.03} />
  </svg>
);

/** Festive dark background with garland lights and snow. */
const Festive: React.FC<{ snow?: number }> = ({ snow = 0.5 }) => {
  const frame = useCurrentFrame();
  const cols = ["#ff4b4b", "#ffd400", "#3ce682", "#7fe3ff"];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #3a1a10 0%, #1a0b10 55%, #090408 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M-20,40 Q${W / 4},130 ${W / 2},50 T${W + 20},60`} stroke="#1d3a14" strokeWidth={6} fill="none" />
        {Array.from({ length: 14 }).map((_, k) => {
          const t = k / 13;
          const x = -20 + t * (W + 40);
          const y = 40 + Math.sin(t * Math.PI * 2) * 40 + 30;
          const on = (Math.floor(frame / 8) + k) % 3 !== 0;
          return <circle key={k} cx={x} cy={y} r={12} fill={cols[k % 4]} opacity={on ? 1 : 0.3} style={{ filter: on ? `drop-shadow(0 0 10px ${cols[k % 4]})` : undefined }} />;
        })}
      </svg>
      {snow ? <Snow amount={snow} speed={0.5} /> : null}
    </>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 16 }).map((_, k) => {
        const y = ((rnd(k, 81) * 2400 + frame * (6 + rnd(k, 82) * 6)) % 2400) - 300;
        return (
          <div key={k} style={{ position: "absolute", left: rnd(k, 83) * W, top: y, translate: "-50% -50%", opacity: 0.85 }}>
            <Mandarin r={40 + rnd(k, 84) * 40} rot={frame * (rnd(k, 85) * 4 - 2)} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: W / 2, top: 1080, translate: "-50% -50%", scale: `${1 + 0.05 * Math.sin(frame / 5)}` }}>
        <Mandarin r={240} />
      </div>
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="🍊 30 КҮН ЖАЛАҢ" bg="#c8141e" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={100} color="#fff">1 АЙ ЖАЛАҢ</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={600}>
        <Title size={110} color="#ffa31a" glow="#ff6a00">МАНДАРИН?</Title>
      </Pop>
    </>
  );
};

const Count: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [10, 100], [0, 43], clamp));
  return (
    <>
      <Pop at={4} x={W / 2} y={420}>
        <Card border="#ff8a00" width={760} style={{ textAlign: "center", padding: "16px 24px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: "#ffb04a" }}>📅 1 КҮНДӨ</div>
          <div style={{ fontSize: 100, fontWeight: 900 }}>{n} ДАНА</div>
        </Card>
      </Pop>
      <div style={{ position: "absolute", left: 120, top: 600, width: 840, display: "flex", flexWrap: "wrap", gap: 8 }}>
        {Array.from({ length: 43 }).map((_, k) => (
          <div key={k} style={{ width: 82, height: 82, opacity: k < n ? 1 : 0.08, scale: k < n ? "1" : "0.6" }}>
            <Mandarin r={34} rot={k * 37} />
          </div>
        ))}
      </div>
      <Pop at={115} x={300} y={1260}>
        <Card border={COL.y} width={440} style={{ textAlign: "center", padding: "16px 14px" }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: COL.y }}>🗓️ 1 АЙДА</div>
          <div style={{ fontSize: 66, fontWeight: 900 }}>1 300+</div>
        </Card>
      </Pop>
      <Pop at={150} x={780} y={1260}>
        <Card border={COL.r} width={440} style={{ textAlign: "center", padding: "16px 14px" }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: COL.r }}>⚖️ САЛМАГЫ</div>
          <div style={{ fontSize: 66, fontWeight: 900 }}>≈114 КГ</div>
        </Card>
      </Pop>
    </>
  );
};

const Bar: React.FC<{ v: number; max: number; h: number; col: string; label: string; val: string; at: number }> = ({ v, max, h, col, label, val, at }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [at, at + 50], [0, 1], clamp);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: h + 150, width: 300, fontFamily: FONT }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: col, opacity: k }}>{val}</div>
      <div style={{ width: 170, height: Math.max(8, (v / max) * h * k), background: col, borderRadius: "20px 20px 0 0", border: "5px solid #000", boxShadow: `0 0 30px ${col}` }} />
      <div style={{ fontSize: 38, fontWeight: 900, color: "#fff", marginTop: 12 }}>{label}</div>
    </div>
  );
};

const VitaminC: React.FC = () => (
  <>
    <Pop at={4} x={W / 2} y={450}>
      <Stat icon="💊" value="×11 НОРМАДАН" label="С ВИТАМИНИ КҮНҮНӨ" color={COL.y} valueSize={72} />
    </Pop>
    <div style={{ position: "absolute", left: W / 2, top: 960, translate: "-50% -50%", display: "flex", gap: 60, alignItems: "flex-end" }}>
      <Bar v={90} max={1000} h={500} col={COL.g} label="НОРМА" val="90 мг" at={10} />
      <Bar v={1000} max={1000} h={500} col="#ff8a00" label="СЕН 🍊" val="~1 000 мг" at={30} />
    </div>
    <Pop at={140} x={W / 2} y={1420}>
      <Card border={COL.c} width={760} style={{ textAlign: "center", padding: "12px 20px" }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: COL.c }}>🚽 АШЫГЫ ЧЫГЫП КЕТЕТ</div>
      </Card>
    </Pop>
  </>
);

const Tooth: React.FC<{ k: number }> = ({ k }) => (
  <svg width={240} height={280} viewBox="-120 -140 240 280">
    <path d="M-90,-80 Q-100,-130 -40,-125 Q0,-110 40,-125 Q100,-130 90,-80 Q85,-20 70,40 Q60,120 35,120 Q15,120 10,60 Q0,30 -10,60 Q-15,120 -35,120 Q-60,120 -70,40 Q-85,-20 -90,-80Z" fill={`rgb(${250 - k * 20},${250 - k * 40},${240 - k * 110})`} stroke="#000" strokeWidth={7} />
    <path d="M-40,-90 L-20,-50 L-35,-20 M30,-95 L15,-60 L35,-30" stroke="#6b4a1a" strokeWidth={5} fill="none" opacity={k} />
  </svg>
);

const Gut: React.FC = () => {
  const frame = useCurrentFrame();
  const swell = interpolate(frame, [20, 120], [1, 1.35], clamp);
  const k = interpolate(frame, [130, 220], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: 300, top: 900, translate: "-50% -50%", rotate: `${Math.sin(frame / 2) * 2 * (swell - 1) * 3}deg` }}>
        <Person swell={swell} size={0.85} />
      </div>
      {frame > 40 ? (
        <div style={{ position: "absolute", left: 470, top: 760, fontFamily: FONT, fontWeight: 900, fontSize: 56, color: COL.y, rotate: `${Math.sin(frame / 3) * 8}deg`, WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>ГУРР! 🌀</div>
      ) : null}
      <Pop at={6} x={W / 2} y={450}>
        <Stat icon="🥦" value="КЛЕТЧАТКА ×2" label="~68 Г / КҮН (НОРМА ~30 Г)" color={COL.y} valueSize={68} />
      </Pop>
      <Pop at={130} x={800} y={1080}>
        <Card border={COL.c} width={400} style={{ textAlign: "center", padding: "14px 10px" }}>
          <Tooth k={k} />
          <div style={{ fontSize: 36, fontWeight: 900, color: COL.c }}>🦷 ЭМАЛЬ</div>
        </Card>
      </Pop>
    </>
  );
};

const Palm: React.FC<{ k: number }> = ({ k }) => {
  const c = `rgb(${Math.round(interpolate(k, [0, 1], [246, 255]))},${Math.round(interpolate(k, [0, 1], [205, 150]))},${Math.round(interpolate(k, [0, 1], [170, 40]))})`;
  return (
    <svg width={420} height={560} viewBox="-210 -300 420 560">
      {[-120, -55, 10, 75].map((x, i) => (
        <rect key={i} x={x} y={-280 + Math.abs(i - 1.5) * 30} width={56} height={230} rx={28} fill={c} stroke="#000" strokeWidth={7} />
      ))}
      <rect x={110} y={-60} width={56} height={170} rx={28} fill={c} stroke="#000" strokeWidth={7} transform="rotate(35 138 25)" />
      <path d="M-130,-90 Q-140,200 0,240 Q140,200 140,-90Z" fill={c} stroke="#000" strokeWidth={7} />
      <path d="M-90,40 Q-20,0 60,-10 M-80,100 Q0,80 80,30" stroke="rgba(120,60,20,0.45)" strokeWidth={5} fill="none" />
    </svg>
  );
};

const Hands: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [70, 130], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 1000, translate: "-50% -50%" }}>
        <div style={{ position: "absolute", inset: -60, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,140,0,${0.45 * k}) 0%, rgba(255,140,0,0) 65%)` }} />
        <Palm k={k} />
      </div>
      {frame > 70 && frame < 110
        ? Array.from({ length: 10 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: W / 2 + Math.cos(i) * (200 + (frame - 70) * 4), top: 1000 + Math.sin(i) * (200 + (frame - 70) * 4), fontSize: 50, opacity: 1 - (frame - 70) / 40 }}>✨</div>
          ))
        : null}
      <Pop at={6} x={W / 2} y={430}>
        <Card border="#ff8a00" width={860} style={{ textAlign: "center", padding: "16px 24px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: "#ffb04a" }}>🧡 КАРОТИНЕМИЯ</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>КАРОТИН ТЕРИГЕ ЧОГУЛАТ</div>
        </Card>
      </Pop>
      <Pop at={150} x={290} y={1380}>
        <Card border={COL.g} width={440} style={{ textAlign: "center", padding: "14px 10px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.g }}>✅ КОРКУНУЧСУЗ</div>
        </Card>
      </Pop>
      <Pop at={190} x={790} y={1380}>
        <Card border={COL.y} width={440} style={{ textAlign: "center", padding: "14px 10px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.y }}>⏳ АЙЛАР БОЮ</div>
        </Card>
      </Pop>
    </>
  );
};

const Protein: React.FC = () => {
  const frame = useCurrentFrame();
  const weak = interpolate(frame, [120, 220], [0, 1], clamp);
  return (
    <>
      <Pop at={4} x={W / 2} y={430}>
        <Stat icon="🥩" value="БЕЛОК ЖЕТИШПЕЙТ" label="КҮНҮНӨ ~30 Г • КЕРЕГИ ~55 Г" color={COL.r} valueSize={54} />
      </Pop>
      <div style={{ position: "absolute", left: 300, top: 1010, translate: "-50% -50%" }}>
        <div style={{ display: "flex", gap: 40, alignItems: "flex-end" }}>
          <Bar v={31} max={56} h={480} col="#ff8a00" label="СЕН" val="31 г" at={20} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 300, top: 1010, translate: "-50% -50%", pointerEvents: "none" }}>
        <div style={{ height: 630, width: 300, position: "relative" }}>
          <div style={{ position: "absolute", left: -10, right: -10, bottom: 54 + 480, borderTop: "6px dashed #3ce682" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 54 + 490, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 36, color: COL.g }}>КЕРЕК ~55 г</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 790, top: 1020, translate: "-50% -50%", filter: `grayscale(${weak * 0.7})`, rotate: `${weak * 12}deg` }}>
        <Person size={0.75} out={weak > 0.6} />
      </div>
      <Pop at={150} x={790} y={1330}>
        <Title size={56} color={COL.r} glow="#ff2020">😮‍💨 АЛСЫЗ</Title>
      </Pop>
    </>
  );
};

const Tree: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={600} height={700} viewBox="-300 -350 600 700">
      <path d="M0,-320 L-120,-130 L-60,-130 L-200,60 L-110,60 L-260,260 L260,260 L110,60 L200,60 L60,-130 L120,-130Z" fill="#1f7a2e" stroke="#0b3a12" strokeWidth={8} />
      <rect x={-40} y={260} width={80} height={70} fill="#6b3a1a" />
      <text x={0} y={-300} textAnchor="middle" fontSize={90}>⭐</text>
      {[[-60, -150], [70, -100], [-120, 20], [110, 40], [-30, 120], [160, 200], [-180, 200], [40, -20]].map(([x, y], k) => (
        <g key={k} transform={`translate(${x - 41} ${y - 41}) scale(${1 + 0.06 * Math.sin(frame / 6 + k)})`}>
          <Mandarin r={34} />
        </g>
      ))}
    </svg>
  );
};

const Outro: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: W / 2, top: 1000, translate: "-50% -50%" }}>
      <Tree />
    </div>
    <Pop at={6} x={W / 2} y={440}>
      <Card border={COL.g} width={860} style={{ textAlign: "center", padding: "16px 24px" }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: COL.g }}>✅ ПАЙДАЛУУ — АЗ-АЗДАН</div>
        <div style={{ fontSize: 46, fontWeight: 900, color: COL.r, marginTop: 6 }}>❌ БИР АЙ — ЖОК!</div>
      </Card>
    </Pop>
    <Pop at={110} x={W / 2} y={1400}>
      <Title size={64} color="#ffa31a" glow="#ff6a00">🍊 КАНЧА ЖЕЙСИҢ?</Title>
    </Pop>
  </>
);

const SCENES = [Hook, Count, VitaminC, Gut, Hands, Protein, Outro];
const SOURCES = [
  "",
  "USDA FoodData Central: мандарин ≈53 ккал/100 г; орточо мандарин ≈88 г",
  "USDA: ≈27 мг С витамини/100 г; NIH: норма 75–90 мг, жогорку чек 2 000 мг",
  "USDA: ≈1,8 г клетчатка/100 г; сунушталган норма ≈25–38 г/күн",
  "DermNet NZ; NCBI StatPearls «Carotenemia»",
  "USDA: ≈0,8 г белок/100 г; норма ≈0,8 г/кг (70 кг адамга ≈55 г)",
  "Эсептөөлөр USDA маалыматтарына негизделген",
];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const c = data.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1600, translate: "0 -50%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.15, WebkitTextStroke: "11px #000", paintOrder: "stroke fill", scale: interpolate(frame - c.from, [0, 4, 7], [0.82, 1.06, 1], clamp) }}>
      <Rich text={c.text} />
    </div>
  );
};

export const MandarinVideo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    {SCENES.map((Comp, i) => (
      <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
        <Festive snow={i === 0 || i === 6 ? 0.7 : 0.3} />
        <Comp />
        {i > 0 ? (
          <Pop x={W / 2} y={215}>
            <Pill text={LABELS[i]} bg={i === 6 ? "rgba(30,130,50,0.95)" : "rgba(220,100,0,0.95)"} />
          </Pop>
        ) : null}
        {SOURCES[i] ? (
          <div style={{ position: "absolute", top: 1730, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 25, color: "rgba(250,230,215,0.85)" }}>{SOURCES[i]}</div>
        ) : null}
      </Sequence>
    ))}
    <Captions />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(24,8,8,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 250, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const MandarinCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Festive snow={0.4} />
        <Abs x={W / 2} y={345}><Pill text="😱 ДЕНЕҢ ӨЗГӨРӨТ" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={76}>1 АЙ ЖАЛАҢ</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={110} color="#ffa31a" glow="#ff6a00">МАНДАРИН</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={80}>ЖЕСЕҢ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="🍊 1 КҮНДӨ" text="43 мандарин" locked={false} color="#ff8a00" />
            <LockRow tm="💊 ВИТАМИН" text="Нормадан 11 эсе көп" locked color={COL.y} />
            <LockRow tm="✋ ТЕРИҢ" text="Кызгылт сары болот" locked color={COL.r} />
            <LockRow tm="💪 БУЛЧУҢ" text="Белок жетишпейт" locked color={COL.c} />
          </div>
        </Abs>
        <Abs x={W / 2} y={1400}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#ffe9d0", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>ЖООБУ ВИДЕОДО</div>
        </Abs>
        <Abs x={W / 2} y={1495}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <span style={{ fontSize: 80 }}>👉</span>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: "#2a1400", background: "#ffd600", border: "6px solid #fff", borderRadius: 70, padding: "22px 60px", boxShadow: "0 0 50px rgba(255,210,0,0.85)", whiteSpace: "nowrap" }}>▶ ВИДЕОНУ КӨР</div>
            <span style={{ fontSize: 80, scale: "-1 1" }}>👉</span>
          </div>
        </Abs>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Festive snow={0.5} />
      {Array.from({ length: 12 }).map((_, k) => (
        <Abs key={k} x={rnd(k, 91) * W} y={800 + rnd(k, 92) * 700}>
          <div style={{ opacity: 0.55 }}><Mandarin r={40 + rnd(k, 93) * 30} rot={k * 40} /></div>
        </Abs>
      ))}
      <Abs x={330} y={1060}><Mandarin r={200} /></Abs>
      <Abs x={770} y={1040}>
        <div style={{ rotate: "-12deg", scale: "0.85" }}><Palm k={1} /></div>
      </Abs>
      <Abs x={760} y={1340}><Pill text="🧡 САРГАЯСЫҢ" bg="#e05a00" /></Abs>
      <Abs x={W / 2} y={330}><Pill text="🍊 30 КҮН ЖАЛАҢ" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={100} color="#fff">1 АЙ ЖАЛАҢ</Title></Abs>
      <Abs x={W / 2} y={600}><Title size={110} color="#ffa31a" glow="#ff6a00">МАНДАРИН?</Title></Abs>
      <Abs x={W / 2} y={1510}><Title size={116}>ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
