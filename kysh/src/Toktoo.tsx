import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./toktoo_data.json";
import { H, rnd, W } from "./Scenery";
import { Space } from "./Kosmos";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["", "🌍 АЗЫР", "⛔ 1-СЕКУНД", "🌪️ 1-МҮНӨТ", "🌊 1-СААТ", "📅 1 ЖЫЛ", "✅ ЖЫЙЫНТЫК"];

/** Globe with continents scrolling (rotation), optional day/night & ocean-to-poles mode. */
export const Globe: React.FC<{ r: number; spin: number; night?: number; poles?: number; pin?: boolean }> = ({ r, spin, night = 0, poles = 0, pin }) => {
  const conts = [
    [0.05, -0.35, 0.22, 0.18], [0.3, -0.2, 0.18, 0.28], [0.55, 0.2, 0.14, 0.3], [0.78, -0.3, 0.26, 0.16], [0.95, 0.35, 0.12, 0.12], [0.42, -0.55, 0.3, 0.1],
  ];
  return (
    <svg width={r * 2.4} height={r * 2.4} viewBox={`${-r * 1.2} ${-r * 1.2} ${r * 2.4} ${r * 2.4}`} style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={`gc${r}`}>
          <circle r={r} />
        </clipPath>
        <radialGradient id={`ga${r}`}>
          <stop offset="85%" stopColor="rgba(90,180,255,0)" />
          <stop offset="93%" stopColor="rgba(90,180,255,0.6)" />
          <stop offset="100%" stopColor="rgba(90,180,255,0)" />
        </radialGradient>
        <radialGradient id={`gs${r}`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.45)" />
        </radialGradient>
      </defs>
      <circle r={r * 1.18} fill={`url(#ga${r})`} />
      <g clipPath={`url(#gc${r})`}>
        <rect x={-r} y={-r} width={r * 2} height={r * 2} fill={poles > 0 ? "#c9a46a" : "#1f62c2"} />
        {poles > 0 ? (
          <>
            <rect x={-r} y={-r} width={r * 2} height={r * (0.55 + 0.1 * (1 - poles))} fill="#1f62c2" />
            <rect x={-r} y={r * (0.45 - 0.1 * (1 - poles))} width={r * 2} height={r} fill="#1f62c2" />
            <rect x={-r} y={-r * 0.35} width={r * 2} height={r * 0.7} fill="#4fa557" opacity={0.6} />
          </>
        ) : (
          [0, 1].map((rep) =>
            conts.map(([cx, cy, w, h], i) => {
              const x = (((cx + spin + rep) % 2) - 1) * 2 * r;
              return <ellipse key={`${rep}-${i}`} cx={x} cy={cy * r} rx={w * r} ry={h * r} fill="#3f9a4f" />;
            }),
          )
        )}
        {/* ice caps */}
        <ellipse cx={0} cy={-r * 0.98} rx={r * 0.7} ry={r * 0.18} fill="#eef6ff" />
        <ellipse cx={0} cy={r * 0.98} rx={r * 0.7} ry={r * 0.18} fill="#eef6ff" />
        {night > 0 ? <rect x={-r} y={-r} width={r * 2 * night} height={r * 2} fill="rgba(0,0,20,0.75)" /> : null}
        <circle r={r} fill={`url(#gs${r})`} />
      </g>
      {pin ? (
        <g transform={`translate(${r * 0.25},${-r * 0.32})`}>
          <circle r={14} fill={COL.r} stroke="#fff" strokeWidth={4} />
          <text x={22} y={10} fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">БИШКЕК</text>
        </g>
      ) : null}
    </svg>
  );
};

const Speedo: React.FC<{ value: number; max?: number; label: string }> = ({ value, max = 1700, label }) => {
  const a = -210 + 240 * Math.min(1, value / max);
  const rad = (d: number) => (d * Math.PI) / 180;
  return (
    <svg width={420} height={340} viewBox="-210 -210 420 340">
      <path d={`M${Math.cos(rad(-210)) * 170},${Math.sin(rad(-210)) * 170} A170,170 0 1 1 ${Math.cos(rad(30)) * 170},${Math.sin(rad(30)) * 170}`} stroke="rgba(255,255,255,0.2)" strokeWidth={26} fill="none" />
      <path d={`M${Math.cos(rad(-210)) * 170},${Math.sin(rad(-210)) * 170} A170,170 0 ${a + 210 > 180 ? 1 : 0} 1 ${Math.cos(rad(a)) * 170},${Math.sin(rad(a)) * 170}`} stroke={COL.r} strokeWidth={26} fill="none" />
      <line x1={0} y1={0} x2={Math.cos(rad(a)) * 140} y2={Math.sin(rad(a)) * 140} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      <circle r={16} fill="#fff" />
      <text y={70} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={58} fill="#fff">{Math.round(value).toLocaleString("ru-RU").replace(/ /g, " ")}</text>
      <text y={-60} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#bfe0ff">{label}</text>
      <text y={110} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} fill="#d6e2f2">КМ/СААТ</text>
    </svg>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const spin = interpolate(frame, [0, 90], [0, 1.2], clamp);
  const shake = frame > 90 && frame < 112 ? Math.sin(frame * 3) * 18 : 0;
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${shake}px ${shake / 2}px` }}>
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="⚠️ 1 СЕКУНД ГАНА" bg="#c8141e" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={110} color="#bfe0ff" glow="#3a7bff">ЖЕР ТОКТОСО?</Title>
      </Pop>
      <div style={{ position: "absolute", left: W / 2, top: 1050, translate: "-50% -50%" }}>
        <Globe r={300} spin={spin} pin />
      </div>
      {frame > 92 ? (
        <Pop at={92} x={W / 2} y={1050}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 170, color: "#fff", background: "#d40f1e", border: "12px solid #fff", borderRadius: 40, padding: "10px 50px", rotate: "-8deg", boxShadow: "0 0 60px rgba(255,0,0,0.8)" }}>STOP</div>
        </Pop>
      ) : null}
    </div>
  );
};

const Now: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 1050, translate: "-50% -50%" }}>
        <Globe r={250} spin={frame / 120} pin />
      </div>
      <Pop at={10} x={300} y={560}>
        <Speedo value={interpolate(frame, [10, 70], [0, 1670], clamp)} label="ЭКВАТОР" />
      </Pop>
      <Pop at={110} x={790} y={560}>
        <Speedo value={interpolate(frame, [110, 170], [0, 1220], clamp)} label="БИШКЕК" />
      </Pop>
    </>
  );
};

const Fly: React.FC = () => {
  const frame = useCurrentFrame();
  const items = ["🚗", "🏠", "🧍", "🐄", "🚌", "🌳", "🧍‍♀️", "🛒"];
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 40 }).map((_, k) => {
          const y = 400 + rnd(k, 81) * 1100;
          const x = ((rnd(k, 82) * W + frame * 40) % (W + 400)) - 300;
          return <line key={k} x1={x} y1={y} x2={x + 220} y2={y} stroke="rgba(255,255,255,0.35)" strokeWidth={4} />;
        })}
      </svg>
      {items.map((e, i) => (
        <div key={i} style={{ position: "absolute", fontSize: 110 + (i % 3) * 30, top: 500 + (i % 4) * 230, left: interpolate(frame, [i * 8, i * 8 + 70], [-200, W + 200], clamp), rotate: `${frame * (i % 2 ? 6 : -5)}deg` }}>
          {e}
        </div>
      ))}
      <Pop at={20} x={W / 2} y={420}>
        <Title size={96} color={COL.r} glow="#ff2020">→ ЧЫГЫШКА!</Title>
      </Pop>
    </>
  );
};

const Wind: React.FC = () => {
  const frame = useCurrentFrame();
  const g = interpolate(frame, [20, 100], [0, 1], clamp);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 30 }).map((_, k) => {
          const y = 1000 + rnd(k, 91) * 600;
          const x = ((rnd(k, 92) * W + frame * 55) % (W + 500)) - 400;
          return <path key={k} d={`M${x},${y} q120,-40 240,0 t240,0`} stroke="rgba(220,240,255,0.5)" strokeWidth={6} fill="none" />;
        })}
      </svg>
      <Pop at={6} x={W / 2} y={560}>
        <Card border={COL.r} width={900}>
          <div style={{ fontSize: 42, fontWeight: 900, textAlign: "center", marginBottom: 14 }}>ШАМАЛ, КМ/СААТ</div>
          {[
            { lbl: "🌪️ ЭҢ КҮЧТҮҮ БОРООН", v: 484, c: COL.y },
            { lbl: "🌍 БИШКЕК (ЖЕР ТОКТОСО)", v: 1220, c: COL.r },
          ].map((b, i) => (
            <div key={i} style={{ margin: "14px 0" }}>
              <div style={{ fontSize: 32, fontWeight: 800 }}>{b.lbl}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ height: 52, width: 620 * (b.v / 1220) * g, background: b.c, borderRadius: 26 }} />
                <div style={{ fontSize: 44, fontWeight: 900, color: b.c }}>{Math.round(b.v * g)}</div>
              </div>
            </div>
          ))}
        </Card>
      </Pop>
      <Pop at={140} x={W / 2} y={880}>
        <Title size={110} color={COL.y} glow="#ff8a00">× 2,5</Title>
      </Pop>
    </>
  );
};

const Tsunami: React.FC = () => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, 110], [1900, 700], clamp);
  const sky: [number, number][] = [];
  for (let i = 0, x = 0; x < W; i++) {
    const w = 80 + rnd(i, 101) * 80;
    sky.push([x, 200 + rnd(i, 102) * 300]);
    x += w + 6;
  }
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {sky.map(([x, h], i) => (
          <rect key={i} x={x} y={1700 - h} width={90} height={h} fill="#3a4660" />
        ))}
        <path
          d={`M0,${rise} ${Array.from({ length: 28 }).map((_, i) => `Q${i * 40 + 20},${rise - 50 * Math.sin(i / 2 + frame / 5)} ${i * 40 + 40},${rise}`).join(" ")} L${W},${H} L0,${H} Z`}
          fill="rgba(30,120,210,0.92)"
        />
        <path d={`M0,${rise} ${Array.from({ length: 28 }).map((_, i) => `Q${i * 40 + 20},${rise - 50 * Math.sin(i / 2 + frame / 5)} ${i * 40 + 40},${rise}`).join(" ")}`} stroke="#eaf6ff" strokeWidth={14} fill="none" />
      </svg>
      <Pop at={10} x={W / 2} y={470}>
        <Title size={110} color="#7fe3ff" glow="#1a8cff">🌊 ЦУНАМИ</Title>
      </Pop>
    </>
  );
};

const Year: React.FC = () => {
  const frame = useCurrentFrame();
  const poles = interpolate(frame, [150, 250], [0, 1], clamp);
  const day = Math.sin(frame / 18) > 0;
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 1020, translate: "-50% -50%" }}>
        <Globe r={260} spin={0.3} night={poles > 0 ? 0 : 0.5} poles={poles} />
      </div>
      <Pop at={6} x={W / 2} y={470}>
        <Card border={COL.y} width={860} style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: COL.y, opacity: day ? 1 : 0.35 }}>☀️ 6 АЙ</div>
          <div style={{ fontSize: 60, fontWeight: 900, color: "#9fb4ff", opacity: day ? 0.35 : 1 }}>🌙 6 АЙ</div>
        </Card>
      </Pop>
      {poles > 0.2 ? (
        <Pop at={170} x={W / 2} y={1370}>
          <Stat icon="🗺️" value="1 ЧОҢ МАТЕРИК" label="ОКЕАНДАР — УЮЛДАРДА" color={COL.g} valueSize={66} />
        </Pop>
      ) : null}
    </>
  );
};

const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 900, translate: "-50% -50%" }}>
        <Globe r={240} spin={frame / 90} pin />
      </div>
      <Pop at={10} x={W / 2} y={470}>
        <Stat icon="🌍" value="4,5 МЛРД ЖЫЛ" label="ЖЕР ТОКТОБОЙ АЙЛАНАТ" color={COL.g} valueSize={72} />
      </Pop>
      <Pop at={150} x={W / 2} y={1270}>
        <Title size={70} color={COL.y} glow="#ff8a00">📲 ДОСУҢА ЖӨНӨТ!</Title>
      </Pop>
      <Pop at={165} x={W / 2} y={1370}>
        <div style={{ fontSize: 80, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 14}px` }}>👇</div>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Now, Fly, Wind, Tsunami, Year, Finale];
const SOURCES = [
  "",
  "Экватор ≈1 670 км/саат (WorldAtlas); Бишкек — 42,9° кеңдикке эсептелди",
  "Live Science; Smithsonian — инерция",
  "Эң күчтүү бороон ≈484 км/саат: Bridge Creek, 1999 (Wikipedia)",
  "IFLScience; Weatherzone",
  "Universe Today (күн = жыл); Esri, W. Fraczek (океандар уюлдарга)",
  "Ой-эксперимент: Жер күтүлбөгөн жерден токтобойт",
];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const c = data.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1580, translate: "0 -50%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.15, WebkitTextStroke: "11px #000", paintOrder: "stroke fill", scale: interpolate(frame - c.from, [0, 4, 7], [0.82, 1.06, 1], clamp) }}>
      <Rich text={c.text} />
    </div>
  );
};

export const Toktoo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Space earth={0} />
      {SCENES.map((Comp, i) => (
        <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
          <Comp />
          {i > 0 ? (
            <Pop x={W / 2} y={215}>
              <Pill text={LABELS[i]} bg={i === 6 ? "rgba(30,150,90,0.95)" : i === 1 ? "rgba(30,90,180,0.95)" : "rgba(200,20,30,0.95)"} />
            </Pop>
          ) : null}
          {SOURCES[i] ? (
            <div style={{ position: "absolute", top: 1700, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(210,225,250,0.8)" }}>{SOURCES[i]}</div>
          ) : null}
        </Sequence>
      ))}
      <Captions />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.4) 100%)" }} />
    </AbsoluteFill>
  );
};

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(8,10,28,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 260, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const ToktooCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Space earth={0} />
        <Abs x={W / 2} y={345}><Pill text="😱 БУЛ ЧЫНДЫК" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={76}>ЖЕР ТОКТОСО,</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={110} color={COL.y} glow="#ff8a00">1-СЕКУНДДА</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={84}>ЭМНЕ БОЛОТ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="🌍 АЗЫР" text="Бишкек 1 200 км/саат" locked={false} color="#7fe3ff" />
            <LockRow tm="⛔ 1 СЕК" text="Баары учуп кетет" locked color={COL.r} />
            <LockRow tm="🌪️ 1 МҮН" text="Бороон ×2,5" locked color={COL.y} />
            <LockRow tm="📅 1 ЖЫЛ" text="6 ай күн, 6 ай түн" locked color={COL.g} />
          </div>
        </Abs>
        <Abs x={W / 2} y={1400}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#ffebc8", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>ЖООБУ ВИДЕОДО</div>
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
      <Space earth={0} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 60%, rgba(255,40,40,0.35) 0%, rgba(255,40,40,0) 55%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 26 }).map((_, k) => {
          const y = 760 + rnd(k, 111) * 700;
          const x = 560 + rnd(k, 112) * 500;
          return <line key={k} x1={x} y1={y} x2={x + 140 + rnd(k, 113) * 200} y2={y} stroke="rgba(255,255,255,0.5)" strokeWidth={5} />;
        })}
      </svg>
      <Abs x={W / 2 - 40} y={1080}><Globe r={330} spin={0.25} pin /></Abs>
      {["🚗", "🏠", "🐄", "🧍"].map((e, i) => (
        <Abs key={i} x={820 + (i % 2) * 120} y={860 + i * 140}><div style={{ fontSize: 110, rotate: `${i * 25 - 20}deg` }}>{e}</div></Abs>
      ))}
      <Abs x={W / 2 - 40} y={1080}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 150, color: "#fff", background: "#d40f1e", border: "12px solid #fff", borderRadius: 36, padding: "6px 44px", rotate: "-10deg", boxShadow: "0 0 60px rgba(255,0,0,0.8)" }}>STOP</div>
      </Abs>
      <Abs x={W / 2} y={330}><Pill text="🌪️ 1 200 КМ/СААТ ШАМАЛ" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={150} color="#bfe0ff" glow="#3a7bff">ЖЕР</Title></Abs>
      <Abs x={W / 2} y={610}><Title size={120} color={COL.y} glow="#ff8a00">ТОКТОСО?</Title></Abs>
      <Abs x={W / 2} y={1520}><Title size={116}>ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
