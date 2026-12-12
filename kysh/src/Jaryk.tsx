import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./jaryk_data.json";
import { H, rnd, W } from "./Scenery";
import { Person } from "./Kosmos";
import { Globe } from "./Toktoo";
import { Moon } from "./Ai";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["", "⚡ 300 000 КМ/СЕК", "✨ ЖЫЛДЫЗДАРГА ЧЕЙИН", "⏳ УБАКЫТ ЖАЙЛАЙТ", "☢️ ӨЛҮМЧҮЛ НУР", "🚫 ЖЕТҮҮ МҮМКҮН ЭМЕС", "🌌 ААЛАМДЫН ЭРЕЖЕСИ"];
const fmt = (n: number, d = 0) => n.toFixed(d).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** Hyperspace star streaks from the centre. `speed` 0 = still stars, 1 = full warp. */
export const Warp: React.FC<{ speed?: number; cx?: number; cy?: number; tint?: string }> = ({ speed = 0.3, cx = W / 2, cy = H * 0.45, tint = "#bfe6ff" }) => {
  const frame = useCurrentFrame();
  const R = 1400;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${cx}px ${cy}px, #10204a 0%, #050818 45%, #01020a 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 260 }).map((_, k) => {
          const a = rnd(k, 31) * Math.PI * 2;
          const p = (rnd(k, 32) + (frame / 30) * (0.08 + speed * 0.9)) % 1;
          const d = p * p * R;
          const len = 4 + speed * d * 0.35;
          const x1 = cx + Math.cos(a) * d, y1 = cy + Math.sin(a) * d;
          const x2 = cx + Math.cos(a) * (d + len), y2 = cy + Math.sin(a) * (d + len);
          return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={k % 7 === 0 ? "#ffd9a0" : tint} strokeWidth={1 + p * 3.5} strokeLinecap="round" opacity={0.2 + p * 0.8} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: cx, top: cy, width: 500, height: 500, translate: "-50% -50%", borderRadius: "50%", background: `radial-gradient(circle, rgba(170,220,255,${0.15 + speed * 0.4}) 0%, rgba(170,220,255,0) 70%)` }} />
    </>
  );
};

/** Glowing light pulse (a "photon"). */
const Photon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 44 * s, height: 44 * s, translate: "-50% -50%", borderRadius: "50%", background: "radial-gradient(circle, #fff 0%, #fff6b0 30%, rgba(255,214,0,0.6) 55%, rgba(255,214,0,0) 75%)", boxShadow: "0 0 60px 20px rgba(255,230,120,0.6)" }} />
);

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const laps = (frame / 30) * 7.48 * 0.25; // slowed down 4x so the eye can follow
  const a = laps * Math.PI * 2;
  const cx = W / 2, cy = 1060, rx = 330, ry = 120;
  const trail = Array.from({ length: 18 }).map((_, i) => {
    const b = a - i * 0.09;
    return { x: cx + Math.cos(b) * rx, y: cy + Math.sin(b) * ry, o: 1 - i / 18, front: Math.sin(b) > 0 };
  });
  const count = Math.min(7.5, interpolate(frame, [20, 150], [0, 7.5], clamp));
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="rgba(255,230,120,0.35)" strokeWidth={4} strokeDasharray="10 14" />
        {trail.filter((t) => !t.front).map((t, i) => <circle key={i} cx={t.x} cy={t.y} r={14 * t.o} fill="#ffe680" opacity={t.o * 0.6} />)}
      </svg>
      <div style={{ position: "absolute", left: cx, top: cy, translate: "-50% -50%" }}>
        <Globe r={210} spin={frame / 30} />
      </div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {trail.filter((t) => t.front).map((t, i) => <circle key={i} cx={t.x} cy={t.y} r={16 * t.o} fill="#fff3a0" opacity={t.o} />)}
      </svg>
      {Math.sin(a) > 0 ? <Photon x={cx + Math.cos(a) * rx} y={cy + Math.sin(a) * ry} /> : null}
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="⚡ 300 000 КМ / СЕКУНД" bg="#c8141e" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={104} color="#fff3a0" glow="#ffb000">ЖАРЫКТАЙ</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={600}>
        <Title size={116} color={COL.y} glow="#ff8a00">УЧСАҢ?</Title>
      </Pop>
      <Pop at={40} x={W / 2} y={1440}>
        <Card border={COL.y} width={640} style={{ textAlign: "center", padding: "16px 30px" }}>
          <div style={{ fontSize: 76, fontWeight: 900, color: COL.y }}>×{fmt(count, 1)} 🌍</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>1 СЕКУНДДА АЙЛАНАСЫҢ</div>
        </Card>
      </Pop>
    </>
  );
};

const Distances: React.FC = () => {
  const frame = useCurrentFrame();
  const y0 = 1060;
  const pts = [
    { x: 140, icon: <Globe r={70} spin={frame / 30} />, at: 0 },
    { x: 500, icon: <Moon r={46} />, at: 70 },
    { x: 900, icon: <div style={{ width: 170, height: 170, borderRadius: "50%", background: "radial-gradient(circle, #fff7c0 0%, #ffc400 45%, #ff7a00 80%)", boxShadow: "0 0 90px 30px rgba(255,170,0,0.55)" }} />, at: 140 },
  ];
  const px = interpolate(frame, [20, 70, 90, 170], [140, 500, 500, 900], clamp);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={140} y1={y0} x2={900} y2={y0} stroke="rgba(255,230,120,0.4)" strokeWidth={5} strokeDasharray="12 14" />
        <line x1={140} y1={y0} x2={px} y2={y0} stroke="#ffe680" strokeWidth={8} strokeLinecap="round" />
      </svg>
      {pts.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x, top: y0, translate: "-50% -50%" }}>{p.icon}</div>
      ))}
      <Photon x={px} y={y0} s={1.2} />
      <Pop at={6} x={W / 2} y={540}>
        <Stat icon="⚡" value="299 792 КМ" label="ЖАРЫК 1 СЕКУНДДА УЧАТ" color={COL.y} valueSize={76} />
      </Pop>
      <Pop at={75} x={300} y={1300}>
        <Card border="#cfd6e6" width={430} style={{ textAlign: "center", padding: "18px 20px" }}>
          <div style={{ fontSize: 40, fontWeight: 900 }}>🌙 АЙГА</div>
          <div style={{ fontSize: 66, fontWeight: 900, color: COL.c }}>1,3 СЕК</div>
        </Card>
      </Pop>
      <Pop at={150} x={780} y={1300}>
        <Card border="#ffb000" width={430} style={{ textAlign: "center", padding: "18px 20px" }}>
          <div style={{ fontSize: 40, fontWeight: 900 }}>☀️ КҮНГӨ</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: COL.y, whiteSpace: "nowrap" }}>8 МҮН 20 СЕК</div>
        </Card>
      </Pop>
      <Pop at={190} x={W / 2} y={760}>
        <Card border={COL.g} width={760} style={{ textAlign: "center", padding: "14px 24px" }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: COL.g }}>🚗 БИШКЕК → ОШ: 0,001 СЕК</div>
        </Card>
      </Pop>
    </>
  );
};

const Galaxy: React.FC<{ r: number }> = ({ r }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={r * 2.2} height={r * 2.2} viewBox={`${-r * 1.1} ${-r * 1.1} ${r * 2.2} ${r * 2.2}`} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="gcore">
          <stop offset="0%" stopColor="#fff6d8" />
          <stop offset="40%" stopColor="rgba(255,200,120,0.6)" />
          <stop offset="100%" stopColor="rgba(120,80,200,0)" />
        </radialGradient>
      </defs>
      <g transform={`rotate(${frame * 0.4}) scale(1 0.55)`}>
        {Array.from({ length: 700 }).map((_, k) => {
          const arm = k % 2;
          const t = rnd(k, 41);
          const ang = t * 4.2 + arm * Math.PI + (rnd(k, 42) - 0.5) * 0.6;
          const d = (0.08 + t * 0.92) * r;
          return <circle key={k} cx={Math.cos(ang) * d} cy={Math.sin(ang) * d} r={1 + rnd(k, 43) * 3} fill={k % 5 === 0 ? "#ffd6a0" : "#bcd4ff"} opacity={0.35 + 0.65 * rnd(k, 44)} />;
        })}
        <circle r={r * 0.35} fill="url(#gcore)" />
      </g>
    </svg>
  );
};

const FarStars: React.FC = () => {
  const frame = useCurrentFrame();
  const yrs = interpolate(frame, [20, 110], [0, 4.24], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 1130, translate: "-50% -50%", opacity: interpolate(frame, [110, 140], [0.25, 1], clamp) }}>
        <Galaxy r={430} />
      </div>
      <Pop at={6} x={W / 2} y={560}>
        <Card border={COL.c} width={900} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.c }}>⭐ ПРОКСИМА ЦЕНТАВРА</div>
          <div style={{ fontSize: 100, fontWeight: 900 }}>{fmt(yrs, 2)} ЖЫЛ</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>ЭҢ ЖАКЫН ЖЫЛДЫЗГА ЧЕЙИН</div>
        </Card>
      </Pop>
      <Pop at={140} x={W / 2} y={1320}>
        <Card border={COL.r} width={760} style={{ textAlign: "center", padding: "18px 24px" }}>
          <div style={{ fontSize: 40, fontWeight: 900 }}>🌌 ГАЛАКТИКАНЫН КЕҢДИГИ</div>
          <div style={{ fontSize: 84, fontWeight: 900, color: COL.r }}>100 000 ЖЫЛ</div>
        </Card>
      </Pop>
    </>
  );
};

/** Simple cartoon face that ages with `age` 0..1 (grey hair, wrinkles, beard). */
const Face: React.FC<{ age: number; size?: number; color: string }> = ({ age, size = 1, color }) => {
  const hair = `rgb(${interpolate(age, [0, 1], [60, 225])},${interpolate(age, [0, 1], [35, 225])},${interpolate(age, [0, 1], [20, 225])})`;
  return (
    <svg width={260 * size} height={300 * size} viewBox="-130 -150 260 300">
      <ellipse cx={0} cy={10} rx={95} ry={115} fill="#f0c49a" stroke="#000" strokeWidth={6} />
      <path d={`M-95,-20 Q-100,-120 0,-${125 - age * 25} Q100,-120 95,-20 Q60,-${80 - age * 30} 0,-${85 - age * 30} Q-60,-${80 - age * 30} -95,-20Z`} fill={hair} stroke="#000" strokeWidth={5} />
      <circle cx={-35} cy={0} r={11} fill="#000" />
      <circle cx={35} cy={0} r={11} fill="#000" />
      {age > 0.4 ? (
        <g stroke="#a0724a" strokeWidth={4} fill="none" opacity={(age - 0.4) / 0.6}>
          <path d="M-70,-35 Q-35,-45 -10,-35 M10,-35 Q35,-45 70,-35" />
          <path d="M-62,15 L-75,25 M62,15 L75,25 M-40,70 Q0,85 40,70" />
        </g>
      ) : null}
      <path d="M-30,55 Q0,75 30,55" stroke="#000" strokeWidth={6} fill="none" />
      {age > 0.55 ? <path d="M-80,60 Q-60,150 0,150 Q60,150 80,60 Q40,95 0,92 Q-40,95 -80,60Z" fill={hair} stroke="#000" strokeWidth={4} opacity={(age - 0.55) / 0.45} /> : null}
      <rect x={-130} y={-150} width={260} height={300} fill="none" stroke={color} strokeWidth={0} />
    </svg>
  );
};

const TimeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [40, 230], [0, 1], clamp);
  return (
    <>
      <Pop at={6} x={W / 2} y={470}>
        <Stat icon="🚀" value="99,99% c" label="ЖАРЫКТЫН ЫЛДАМДЫГЫНАН" color={COL.c} valueSize={76} />
      </Pop>
      <Pop at={20} x={290} y={950}>
        <Card border={COL.g} width={440} style={{ textAlign: "center", padding: "18px 16px" }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: COL.g }}>🚀 СЕН</div>
          <Face age={0.05 + k * 0.08} size={0.9} color={COL.g} />
          <div style={{ fontSize: 72, fontWeight: 900, color: COL.g }}>{fmt(k * 1, 1)} ЖЫЛ</div>
        </Card>
      </Pop>
      <Pop at={30} x={790} y={950}>
        <Card border={COL.y} width={440} style={{ textAlign: "center", padding: "18px 16px" }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: COL.y }}>🌍 ДОСУҢ</div>
          <Face age={0.05 + k * 0.95} size={0.9} color={COL.y} />
          <div style={{ fontSize: 72, fontWeight: 900, color: COL.y }}>{fmt(k * 70.7)} ЖЫЛ</div>
        </Card>
      </Pop>
      <Pop at={200} x={W / 2} y={1330}>
        <Title size={72} color={COL.y} glow="#ff8a00">1 ЖЫЛ = 70 ЖЫЛ 😱</Title>
      </Pop>
    </>
  );
};

const Radiation: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = 0.5 + 0.5 * Math.sin(frame / 3);
  const shipX = W / 2 + 160, shipY = 1050;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#ff1a1a", opacity: interpolate(frame, [60, 120], [0, 0.18], clamp) * flash }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 70 }).map((_, k) => {
          const y = shipY - 260 + rnd(k, 51) * 520;
          const x = ((rnd(k, 52) * 1.4 - (frame / 30) * (1.2 + rnd(k, 53))) % 1.4 + 1.4) % 1.4;
          const xx = W * x - 300;
          return <line key={k} x1={xx} y1={y} x2={xx + 140} y2={y} stroke={xx < shipX ? "#ff5a3c" : "#9fe0ff"} strokeWidth={5} strokeLinecap="round" opacity={0.8} />;
        })}
      </svg>
      {/* spaceship */}
      <div style={{ position: "absolute", left: shipX, top: shipY, translate: "-50% -50%" }}>
        <svg width={520} height={260} viewBox="-260 -130 520 260">
          <path d="M-240,0 Q-160,-70 60,-60 L200,-30 Q240,0 200,30 L60,60 Q-160,70 -240,0Z" fill="#cfd8e6" stroke="#000" strokeWidth={6} />
          <path d="M-80,-60 L-20,-120 L40,-60Z M-80,60 L-20,120 L40,60Z" fill="#8a98b0" stroke="#000" strokeWidth={5} />
          <circle cx={-150} cy={0} r={26} fill="#7fe3ff" stroke="#000" strokeWidth={5} />
          <path d={`M200,-20 L${260 + flash * 60},0 L200,20Z`} fill="#ffb000" />
          <rect x={-250} y={-75} width={30} height={150} rx={10} fill={`rgba(255,60,40,${0.4 + flash * 0.6})`} />
        </svg>
      </div>
      <Pop at={6} x={W / 2} y={500}>
        <Card border={COL.r} width={900} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.r }}>☢️ 99% ЫЛДАМДЫКТА</div>
          <div style={{ fontSize: 92, fontWeight: 900 }}>61 ЗВ / СЕК</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>СУУТЕКТЕН КЕЛГЕН НУР</div>
        </Card>
      </Pop>
      <Pop at={150} x={W / 2} y={1360}>
        <Card border={COL.y} width={760} style={{ textAlign: "center", padding: "16px 24px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: COL.y }}>💀 ~6 ЗВ — ӨЛҮМЧҮЛ ДОЗА</div>
        </Card>
      </Pop>
    </>
  );
};

const Infinity_: React.FC = () => {
  const frame = useCurrentFrame();
  const gx = 140, gy = 1360, gw = 800, gh = 640;
  const prog = interpolate(frame, [20, 170], [0, 0.995], clamp);
  const pts: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const v = (i / 200) * prog;
    const e = Math.min(1 / Math.sqrt(1 - v * v) - 1, 12);
    pts.push(`${gx + v * gw},${gy - (e / 12) * gh}`);
  }
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <rect x={gx - 30} y={gy - gh - 40} width={gw + 70} height={gh + 110} rx={30} fill="rgba(10,18,38,0.85)" stroke="#7a86a6" strokeWidth={4} />
        <line x1={gx} y1={gy} x2={gx + gw} y2={gy} stroke="#fff" strokeWidth={5} />
        <line x1={gx} y1={gy} x2={gx} y2={gy - gh} stroke="#fff" strokeWidth={5} />
        <line x1={gx + gw} y1={gy} x2={gx + gw} y2={gy - gh} stroke={COL.r} strokeWidth={5} strokeDasharray="14 12" />
        <polyline points={pts.join(" ")} fill="none" stroke={COL.y} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: gx + gw - 10, top: gy + 40, fontFamily: FONT, fontWeight: 900, fontSize: 36, color: COL.r }}>c</div>
      <div style={{ position: "absolute", left: gx + 10, top: gy + 18, fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#d6e2f2" }}>ЫЛДАМДЫК →</div>
      <div style={{ position: "absolute", left: gx + 20, top: gy - gh - 22, fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#d6e2f2" }}>↑ ЭНЕРГИЯ</div>
      <div style={{ position: "absolute", left: gx + 30, top: gy - 90, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: COL.y }}>{fmt(prog * 100, 1)}%</div>
      <Pop at={150} x={gx + gw - 150} y={gy - gh + 70}>
        <Title size={110} color={COL.r} glow="#ff2020">∞</Title>
      </Pop>
      <Pop at={6} x={W / 2} y={470}>
        <Card border={COL.r} width={860} style={{ textAlign: "center", padding: "18px 24px" }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: COL.r }}>🚫 ЖЕТҮҮГӨ БОЛБОЙТ</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>МАССАСЫ БАР НЕРСЕ ҮЧҮН</div>
        </Card>
      </Pop>
    </>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 1000, translate: "-50% -50%", rotate: `${Math.sin(frame / 20) * 6}deg` }}>
        <Person size={0.8} />
      </div>
      <Pop at={6} x={W / 2} y={480}>
        <Card border={COL.y} width={900} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.y }}>⚡ c = 299 792 458 М/С</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>ААЛАМДАГЫ ЭҢ ЖОГОРКУ ЫЛДАМДЫК</div>
        </Card>
      </Pop>
      <Pop at={130} x={W / 2} y={1260}>
        <Title size={64} color={COL.c} glow="#1a8cff">🚀 КАЙДА УЧМАКСЫҢ?</Title>
      </Pop>
      <Pop at={200} x={W / 2} y={1370}>
        <Title size={60} color={COL.y} glow="#ff8a00">📲 ДОСУҢА ЖӨНӨТ!</Title>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Distances, FarStars, TimeScene, Radiation, Infinity_, Outro];
const WARP = [0.35, 0.1, 0.05, 0.7, 1, 0.2, 0.9];
const SOURCES = [
  "",
  "NIST: c = 299 792 458 м/с; Ай ≈384 400 км, Күн ≈1 а.б. (149,6 млн км)",
  "NASA: Проксима Центавра ≈4,24 жарык жылы; Саманчынын жолу ≈100 000 жарык жылы",
  "Атайын салыштырмалуулук: 99,99% ылдамдыкта γ ≈ 70,7",
  "Edelstein & Edelstein (2012), Natural Science; Space.com «Warp Speed Will Kill You»",
  "Эйнштейн: E = γmc², v → c болгондо энергия → ∞",
  "NIST / BIPM: жарыктын вакуумдагы ылдамдыгы",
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

export const Jaryk: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    {SCENES.map((Comp, i) => (
      <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
        <Warp speed={WARP[i]} />
        <Comp />
        {i > 0 ? (
          <Pop x={W / 2} y={215}>
            <Pill text={LABELS[i]} bg={i === 4 ? "rgba(200,20,30,0.95)" : "rgba(20,90,200,0.95)"} />
          </Pop>
        ) : null}
        {SOURCES[i] ? (
          <div style={{ position: "absolute", top: 1730, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 25, color: "rgba(215,228,250,0.8)" }}>{SOURCES[i]}</div>
        ) : null}
      </Sequence>
    ))}
    <Captions />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(6,12,30,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 270, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const JarykCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Warp speed={0.8} cy={1050} />
        <Abs x={W / 2} y={345}><Pill text="😱 БУЛ ЧЫНДЫК" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={72}>ЖАРЫКТАЙ УЧСАҢ,</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={104} color={COL.y} glow="#ff8a00">ДОСТОРУҢ</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={84}>ЭМНЕ БОЛОТ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="⚡ 1 СЕКУНД" text="Жерди 7,5 жолу айланасың" locked={false} color={COL.y} />
            <LockRow tm="⏳ УБАКЫТ" text="1 жыл = 70 жыл" locked color={COL.c} />
            <LockRow tm="☢️ КООПТУУ" text="Суутек нурга айланат" locked color={COL.r} />
            <LockRow tm="🚫 ЧЕК" text="Чексиз энергия керек" locked color="#b48cff" />
          </div>
        </Abs>
        <Abs x={W / 2} y={1400}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#e8f2ff", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>ЖООБУ ВИДЕОДО</div>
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
      <Warp speed={1} cy={1000} />
      <Abs x={W / 2} y={1010}>
        <div style={{ rotate: "-12deg", filter: "drop-shadow(0 0 30px #7fe3ff)" }}>
          <Person size={0.85} />
        </div>
      </Abs>
      <Abs x={260} y={1290}>
        <Card border={COL.g} width={330} style={{ textAlign: "center", padding: "14px 10px" }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: COL.g }}>🚀 СЕН</div>
          <div style={{ fontSize: 64, fontWeight: 900 }}>1 ЖЫЛ</div>
        </Card>
      </Abs>
      <Abs x={820} y={1290}>
        <Card border={COL.y} width={330} style={{ textAlign: "center", padding: "14px 10px" }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: COL.y }}>🌍 ЖЕРДЕ</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: COL.y }}>70 ЖЫЛ</div>
        </Card>
      </Abs>
      <Abs x={W / 2} y={330}><Pill text="⚡ 300 000 КМ / СЕКУНД" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={104} color="#fff3a0" glow="#ffb000">ЖАРЫКТАЙ</Title></Abs>
      <Abs x={W / 2} y={600}><Title size={116} color={COL.y} glow="#ff8a00">УЧСАҢ?</Title></Abs>
      <Abs x={W / 2} y={1510}><Title size={116}>ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
