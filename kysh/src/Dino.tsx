import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./dino_data.json";
import { H, rnd, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["", "☄️ 66 МЛН ЖЫЛ МУРУН", "⏳ УБАКЫТ СЫРЫ", "🇰🇬 КЫРГЫЗСТАН", "🐭 СҮТ ЭМҮҮЧҮЛӨР", "🦎 ДИНОЗАВРОИД", "🐔 ТУУГАНЫҢ"];

const REX = "M40,170 Q120,150 180,120 L230,90 Q250,60 300,60 L360,70 Q385,80 380,100 L340,105 L345,115 L310,118 Q290,130 270,150 L262,165 L275,170 L268,178 L250,170 Q240,190 230,200 L240,280 L262,290 L215,292 L205,215 Q190,220 170,215 L175,280 L195,290 L150,290 L148,210 Q110,200 40,170Z";
const SAURO = "M20,200 Q100,170 180,160 Q240,140 300,160 Q330,120 350,70 Q360,30 390,25 L420,30 Q430,40 410,48 L390,50 Q380,100 360,170 Q370,190 360,210 L365,290 L340,290 L335,220 L300,225 L305,290 L280,290 L275,225 Q240,230 210,225 L212,290 L188,290 L185,222 L160,218 L162,290 L138,290 L135,212 Q80,210 20,200Z";

export const Rex: React.FC<{ w?: number; color?: string; flip?: boolean; open?: number }> = ({ w = 400, color = "#3a6b2a", flip, open = 0 }) => (
  <svg width={w} height={w * 0.75} viewBox="0 0 400 300" style={{ overflow: "visible", scale: flip ? "-1 1" : undefined }}>
    <path d={REX} fill={color} stroke="#0d1f08" strokeWidth={6} strokeLinejoin="round" />
    <path d={`M340,105 L${385},${108 + open * 25} L345,115`} fill="#7a1a1a" stroke="#0d1f08" strokeWidth={4} opacity={open} />
    <circle cx={330} cy={80} r={7} fill="#ffd400" stroke="#000" strokeWidth={3} />
    <path d="M200,120 L215,105 L230,118 M170,130 L182,115 L196,127" stroke="#0d1f08" strokeWidth={4} fill="none" />
  </svg>
);

export const Sauro: React.FC<{ w?: number; color?: string }> = ({ w = 500, color = "#6b7a3a" }) => (
  <svg width={w} height={w * 0.66} viewBox="0 0 440 300" style={{ overflow: "visible" }}>
    <path d={SAURO} fill={color} stroke="#1f2408" strokeWidth={6} strokeLinejoin="round" />
    <circle cx={402} cy={36} r={5} fill="#000" />
  </svg>
);

export const Stego: React.FC<{ w?: number }> = ({ w = 400 }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 400 280" style={{ overflow: "visible" }}>
    {[90, 135, 180, 225, 270].map((x, k) => (
      <path key={k} d={`M${x - 26},${150 - Math.sin((k / 4) * Math.PI) * 30} L${x},${80 - Math.sin((k / 4) * Math.PI) * 45} L${x + 26},${150 - Math.sin((k / 4) * Math.PI) * 30}Z`} fill="#c8743a" stroke="#3a1a08" strokeWidth={5} />
    ))}
    <path d="M20,190 Q40,170 80,160 Q180,110 300,150 Q350,165 370,190 L385,200 L360,205 Q330,200 310,200 L312,260 L290,260 L285,205 L230,210 L232,260 L210,260 L205,210 L150,205 L152,260 L130,260 L125,200 L95,195 L97,250 L75,250 L72,190 Q40,195 20,190Z" fill="#8a9a4a" stroke="#1f2408" strokeWidth={6} strokeLinejoin="round" />
    <path d="M20,190 L5,175 M20,190 L2,195" stroke="#1f2408" strokeWidth={6} />
    <circle cx={365} cy={185} r={4} fill="#000" />
  </svg>
);

/** Prehistoric sunset jungle with volcano and ferns. `burn` 0..1 turns it into the impact aftermath. */
const Jungle: React.FC<{ burn?: number; dim?: number }> = ({ burn = 0, dim = 0.35 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgb(${40 + burn * 60},${20 - burn * 10},${50 - burn * 40}) 0%, rgb(${220 - burn * 40},${110 - burn * 70},${50 - burn * 30}) 60%, #3a1a08 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={300} cy={980} r={150} fill="rgba(255,200,80,0.8)" style={{ filter: "blur(4px)" }} />
        <path d="M560,1300 L760,900 L820,900 L1040,1300Z" fill="#2a160c" />
        <path d="M760,900 L790,870 L820,900Z" fill="#ff5a1a" />
        {Array.from({ length: 6 }).map((_, k) => {
          const p = ((frame / 60 + k / 6) % 1);
          return <circle key={k} cx={790 + Math.sin(k * 2 + frame / 30) * 30 * p} cy={870 - p * 300} r={30 + p * 60} fill="#3a2a2a" opacity={0.6 * (1 - p)} />;
        })}
        <path d={`M0,1300 ${Array.from({ length: 30 }).map((_, k) => `Q${k * 38 + 19},${1230 - rnd(k, 131) * 60} ${(k + 1) * 38},1300`).join(" ")} L${W},${H} L0,${H}Z`} fill="#0f2a0c" />
        {Array.from({ length: 9 }).map((_, k) => {
          const x = 60 + k * 125;
          const sw = Math.sin(frame / 30 + k) * 4;
          return (
            <g key={k} transform={`rotate(${sw} ${x} 1320)`}>
              {Array.from({ length: 7 }).map((__, j) => {
                const a = -160 + j * 23;
                const r = (a * Math.PI) / 180;
                return <path key={j} d={`M${x},1320 Q${x + Math.cos(r) * 80},${1320 + Math.sin(r) * 140} ${x + Math.cos(r) * 150},${1320 + Math.sin(r) * 120}`} stroke="#1c4a14" strokeWidth={14} fill="none" strokeLinecap="round" />;
              })}
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: dim }} />
    </>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const open = Math.max(0, Math.sin(frame / 8)) * (frame > 20 && frame < 70 ? 1 : 0);
  return (
    <>
      <Jungle dim={0.15} />
      <div style={{ position: "absolute", left: W / 2 + 40, top: 1090, translate: "-50% -50%", scale: `${1 + 0.02 * Math.sin(frame / 6)}` }}>
        <Rex w={720} open={open} />
      </div>
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="🦖 66 МЛН ЖЫЛ МУРУН…" bg="#c8141e" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={96} color="#9cff6a" glow="#2aa82a">ДИНОЗАВРЛАР</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={600}>
        <Title size={88}>ЖОК БОЛБОСО?</Title>
      </Pop>
    </>
  );
};

const Impact: React.FC = () => {
  const frame = useCurrentFrame();
  const fall = interpolate(frame, [0, 70], [0, 1], clamp);
  const boom = interpolate(frame, [70, 90], [0, 1], clamp);
  const ax = interpolate(fall, [0, 1], [1150, 640]);
  const ay = interpolate(fall, [0, 1], [-100, 1180]);
  const pct = Math.round(interpolate(frame, [110, 190], [0, 75], clamp));
  return (
    <>
      <Jungle burn={boom} dim={0.25} />
      {fall < 1 ? (
        <div style={{ position: "absolute", left: ax, top: ay, translate: "-50% -50%" }}>
          <svg width={400} height={400} viewBox="-200 -200 400 400" style={{ overflow: "visible" }}>
            <path d="M0,0 L260,-260 L300,-200Z" fill="rgba(255,150,40,0.7)" style={{ filter: "blur(8px)" }} />
            <circle r={70} fill="#5a4a3a" stroke="#ff8a2a" strokeWidth={10} />
            <circle cx={-20} cy={-15} r={16} fill="#3a2e24" />
            <circle cx={25} cy={20} r={12} fill="#3a2e24" />
          </svg>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 640, top: 1180, width: 2600 * boom, height: 2600 * boom, translate: "-50% -50%", borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,220,1) 0%, rgba(255,170,40,0.9) 30%, rgba(255,60,0,0.4) 60%, rgba(255,60,0,0) 75%)", opacity: 1 - interpolate(frame, [90, 150], [0, 0.85], clamp) }} />
      <div style={{ position: "absolute", inset: 0, translate: `${frame > 70 && frame < 110 ? Math.sin(frame * 3) * 14 : 0}px 0` }}>
        <Pop at={6} x={W / 2} y={440}>
          <Stat icon="☄️" value="~10 КМ" label="ЧИКСУЛУБ АСТЕРОИДИ" color="#ffb04a" valueSize={80} />
        </Pop>
        <Pop at={105} x={W / 2} y={760}>
          <Card border={COL.r} width={760} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: COL.r }}>💀 ЖОК БОЛГОН ТҮРЛӨР</div>
            <div style={{ fontSize: 120, fontWeight: 900 }}>~{pct}%</div>
          </Card>
        </Pop>
      </div>
    </>
  );
};

const Timeline: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [20, 120], [0, 1], clamp);
  const x0 = 190, x1 = 930, y = 1050;
  const X = (ma: number) => x1 - (ma / 155) * (x1 - x0);
  return (
    <>
      <Jungle dim={0.6} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * k} y2={y} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        {[{ m: 150, c: "#c8743a" }, { m: 67, c: COL.r }, { m: 0, c: COL.c }].map((p, i) => (
          <circle key={i} cx={X(p.m)} cy={y} r={20} fill={p.c} stroke="#000" strokeWidth={5} opacity={X(p.m) <= x0 + (x1 - x0) * k + 1 ? 1 : 0} />
        ))}
        {frame > 120 ? (
          <>
            <path d={`M${X(150)},${y + 50} Q${(X(150) + X(67)) / 2},${y + 150} ${X(67)},${y + 50}`} stroke={COL.y} strokeWidth={8} fill="none" />
            <path d={`M${X(67)},${y + 50} Q${(X(67) + X(0)) / 2},${y + 130} ${X(0)},${y + 50}`} stroke={COL.g} strokeWidth={8} fill="none" />
          </>
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: X(150), top: y - 220, translate: "-50% 0" }}><Stego w={260} /></div>
      <div style={{ position: "absolute", left: X(67), top: y - 240, translate: "-50% 0", opacity: k > 0.55 ? 1 : 0 }}><Rex w={280} color="#a83a2a" /></div>
      <div style={{ position: "absolute", left: X(0) - 20, top: y - 190, translate: "-50% 0", fontSize: 130, opacity: k > 0.95 ? 1 : 0 }}>🧍</div>
      {[{ m: 150, t: "150 МЛН" }, { m: 67, t: "67 МЛН" }, { m: 0, t: "БИЗ" }].map((p, i) => (
        <div key={i} style={{ position: "absolute", left: X(p.m), top: y + 30, translate: "-50% 0", fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#fff", whiteSpace: "nowrap", opacity: k }}>{p.t}</div>
      ))}
      <Pop at={125} x={(X(150) + X(67)) / 2} y={y + 200}>
        <Card border={COL.y} width={300} style={{ textAlign: "center", padding: "10px 6px" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.y }}>83 МЛН</div>
        </Card>
      </Pop>
      <Pop at={140} x={(X(67) + X(0)) / 2} y={y + 200}>
        <Card border={COL.g} width={300} style={{ textAlign: "center", padding: "10px 6px" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.g }}>66 МЛН</div>
        </Card>
      </Pop>
      <Pop at={6} x={W / 2} y={460}>
        <Card border={COL.c} width={880} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: COL.c }}>🤯 T-REX БИЗГЕ ЖАКЫНЫРААК!</div>
        </Card>
      </Pop>
    </>
  );
};

const Kg: React.FC = () => {
  const frame = useCurrentFrame();
  const walk = Math.sin(frame / 8) * 6;
  return (
    <>
      <Jungle dim={0.35} />
      <div style={{ position: "absolute", left: 470, top: 1000 + walk * 0.3, translate: "-50% -50%" }}>
        <Sauro w={820} />
      </div>
      <div style={{ position: "absolute", left: 880, top: 1120, translate: "-50% -50%", fontSize: 140 }}>🚌</div>
      <Pop at={6} x={W / 2} y={460}>
        <Card border={COL.g} width={880} style={{ textAlign: "center", padding: "16px 20px" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.g }}>🇰🇬 ФЕРГАНАЗАВР</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#e8e0c8" }}>FERGANASAURUS VERZILINI • ЮРА ДООРУ</div>
        </Card>
      </Pop>
      <Pop at={140} x={300} y={1340}>
        <Card border={COL.y} width={440} style={{ textAlign: "center", padding: "12px 10px" }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: COL.y }}>~18 М</div>
        </Card>
      </Pop>
      <Pop at={170} x={790} y={1340}>
        <Card border="#cfd6e6" width={440} style={{ textAlign: "center", padding: "12px 10px" }}>
          <div style={{ fontSize: 40, fontWeight: 900 }}>🚌 АВТОБУС ~12 М</div>
        </Card>
      </Pop>
    </>
  );
};

const Mammals: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Jungle dim={0.5} />
      <div style={{ position: "absolute", left: 640, top: 960, translate: "-50% -50%" }}>
        <Rex w={600} />
      </div>
      <div style={{ position: "absolute", left: 230 + Math.sin(frame / 5) * 20, top: 1180, translate: "-50% -50%", fontSize: 90 }}>🐭</div>
      <Pop at={6} x={W / 2} y={460}>
        <Card border={COL.c} width={880} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: COL.c }}>🐭 СҮТ ЭМҮҮЧҮЛӨР — КИЧИНЕКЕЙ</div>
        </Card>
      </Pop>
      <Pop at={110} x={W / 2} y={1340}>
        <Card border={COL.r} width={600} style={{ textAlign: "center", padding: "12px 20px" }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: COL.r }}>🧍 АДАМ = ❓</div>
        </Card>
      </Pop>
    </>
  );
};

const Dinosauroid: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [20, 80], [0, 1], clamp);
  return (
    <>
      <Jungle dim={0.55} />
      <div style={{ position: "absolute", left: W / 2, top: 980, translate: "-50% -50%", opacity: k, scale: `${0.8 + 0.2 * k}` }}>
        <svg width={420} height={620} viewBox="-210 -310 420 620">
          <ellipse cx={0} cy={-200} rx={95} ry={85} fill="#5aa84a" stroke="#0d2a08" strokeWidth={7} />
          <ellipse cx={-40} cy={-205} rx={30} ry={36} fill="#ffe14a" stroke="#000" strokeWidth={5} />
          <ellipse cx={40} cy={-205} rx={30} ry={36} fill="#ffe14a" stroke="#000" strokeWidth={5} />
          <ellipse cx={-40} cy={-205} rx={6} ry={26} fill="#000" />
          <ellipse cx={40} cy={-205} rx={6} ry={26} fill="#000" />
          <path d="M-30,-150 Q0,-135 30,-150" stroke="#0d2a08" strokeWidth={5} fill="none" />
          <rect x={-70} y={-120} width={140} height={210} rx={60} fill="#5aa84a" stroke="#0d2a08" strokeWidth={7} />
          <path d={`M-65,-90 Q-130,${-20 + Math.sin(frame / 10) * 10} -120,40 M65,-90 Q130,-20 120,40`} stroke="#5aa84a" strokeWidth={30} fill="none" strokeLinecap="round" />
          <path d="M-125,40 l-20,25 M-120,42 l0,30 M-115,40 l18,25 M120,40 l-18,25 M125,42 l0,30 M130,40 l20,25" stroke="#0d2a08" strokeWidth={7} strokeLinecap="round" />
          <path d="M-35,85 L-50,290 M35,85 L50,290" stroke="#5aa84a" strokeWidth={36} strokeLinecap="round" />
          <path d="M-80,295 L-20,295 M20,295 L80,295" stroke="#0d2a08" strokeWidth={14} strokeLinecap="round" />
        </svg>
      </div>
      <Pop at={6} x={W / 2} y={460}>
        <Card border={COL.g} width={880} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.g }}>🦎 «ДИНОЗАВРОИД» • 1982</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#e8e0c8" }}>ДЕЙЛ РАССЕЛ • КАНАДА</div>
        </Card>
      </Pop>
      <Pop at={130} x={260} y={1340}>
        <Card border={COL.c} width={400} style={{ textAlign: "center", padding: "12px 10px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.c }}>🧠 ЧОҢ МЭЭ</div>
        </Card>
      </Pop>
      <Pop at={160} x={820} y={1340}>
        <Card border={COL.y} width={400} style={{ textAlign: "center", padding: "12px 10px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.y }}>🚶 ЭКИ БУТТА</div>
        </Card>
      </Pop>
    </>
  );
};

const Chicken: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Jungle dim={0.4} />
      <div style={{ position: "absolute", left: 300, top: 960, translate: "-50% -50%", fontSize: 260, rotate: `${Math.sin(frame / 4) * 6}deg` }}>🐔</div>
      <div style={{ position: "absolute", left: W / 2, top: 960, translate: "-50% -50%", fontFamily: FONT, fontWeight: 900, fontSize: 120, color: COL.y, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>≈</div>
      <div style={{ position: "absolute", left: 790, top: 960, translate: "-50% -50%" }}>
        <Rex w={420} color="#a83a2a" flip />
      </div>
      <Pop at={6} x={W / 2} y={460}>
        <Card border={COL.y} width={880} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: COL.y }}>🐦 КАНАТТУУЛАР = ДИНОЗАВРЛАР</div>
        </Card>
      </Pop>
      <Pop at={200} x={W / 2} y={1290}>
        <Title size={60} color="#9cff6a" glow="#2aa82a">💬 СЕН ЭМНЕ ДЕЙСИҢ?</Title>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Impact, Timeline, Kg, Mammals, Dinosauroid, Chicken];
const SOURCES = [
  "",
  "NHM London; Schulte et al. (2010), Science: Чиксулуб, ~66 млн жыл мурун",
  "Стегозавр ~155–145 млн, T. rex ~68–66 млн жыл мурун",
  "Alifanov & Averianov (2003), J. Vertebrate Paleontology",
  "Божомол: илимпоздордун гипотезасы",
  "Russell & Séguin (1982), Syllogeus — ой эксперименти",
  "Канаттуулар — тирүү калган динозаврлар (теропод тукуму)",
];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const c = data.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1600, translate: "0 -50%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.15, WebkitTextStroke: "11px #000", paintOrder: "stroke fill", scale: interpolate(frame - c.from, [0, 4, 7], [0.82, 1.06, 1], clamp) }}>
      <Rich text={c.text} />
    </div>
  );
};

export const Dino: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    {SCENES.map((Comp, i) => (
      <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
        <Comp />
        {i > 0 ? (
          <Pop x={W / 2} y={215}>
            <Pill text={LABELS[i]} bg={i === 1 ? "rgba(200,20,30,0.95)" : "rgba(40,110,30,0.95)"} />
          </Pop>
        ) : null}
        {SOURCES[i] ? (
          <div style={{ position: "absolute", top: 1730, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 25, color: "rgba(250,240,220,0.85)" }}>{SOURCES[i]}</div>
        ) : null}
      </Sequence>
    ))}
    <Captions />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(14,20,8,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 250, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const DinoCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Jungle dim={0.55} />
        <Abs x={W / 2} y={345}><Pill text="🇰🇬 КЫРГЫЗСТАНДА ДА!" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={76}>ДИНОЗАВРЛАР</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={104} color="#9cff6a" glow="#2aa82a">ЖОК БОЛБОСО</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={80}>ЭМНЕ БОЛМОК?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="☄️ 66 МЛН" text="~10 км астероид" locked={false} color="#ffb04a" />
            <LockRow tm="⏳ T-REX" text="Бизге жакыныраак" locked color={COL.c} />
            <LockRow tm="🇰🇬 ФЕРГАНА" text="18 метрлик алп" locked color={COL.g} />
            <LockRow tm="🐔 ТООК" text="T-rex тууганы" locked color={COL.y} />
          </div>
        </Abs>
        <Abs x={W / 2} y={1400}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#fff0d8", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>ЖООБУ ВИДЕОДО</div>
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
      <Jungle dim={0.1} />
      <Abs x={W / 2 + 60} y={1080}><Rex w={760} open={1} /></Abs>
      <Abs x={210} y={1250}><div style={{ fontSize: 150, rotate: "-10deg" }}>🐔</div></Abs>
      <Abs x={W / 2} y={330}><Pill text="🦖 66 МЛН ЖЫЛ МУРУН…" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={96} color="#9cff6a" glow="#2aa82a">ДИНОЗАВРЛАР</Title></Abs>
      <Abs x={W / 2} y={600}><Title size={88}>ЖОК БОЛБОСО?</Title></Abs>
      <Abs x={W / 2} y={1510}><Title size={104}>ЭМНЕ БОЛМОК?</Title></Abs>
    </AbsoluteFill>
  );
};
