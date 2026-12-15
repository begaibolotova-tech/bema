import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./orozo_data.json";
import { H, rnd, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#ffcf5a";
const LABELS = ["", "⏱️ 12 СААТТАН КИЙИН", "🤕 АЛГАЧКЫ КҮНДӨР", "⚖️ САЛМАК", "🧬 АУТОФАГИЯ", "🍽️ ИФТАР ЖАНА САХАР", "🌙 СЕНИН ТАЖРЫЙБАҢ"];

/** Night sky with stars, crescent moon and hanging lanterns. */
const NightBg: React.FC<{ moon?: boolean }> = ({ moon = false }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #050a24 0%, #0d1f45 55%, #13314f 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 180 }).map((_, k) => (
          <circle key={k} cx={rnd(k, 101) * W} cy={rnd(k, 102) * H} r={0.6 + rnd(k, 103) * 2} fill="#fff" opacity={0.2 + 0.7 * Math.abs(Math.sin(frame / (30 + rnd(k, 104) * 30) + k))} />
        ))}
        {moon ? <Crescent cx={900} cy={360} r={90} /> : null}
        {[120, 300, 780].map((x, k) => {
          const len = 30 + k * 25;
          const sw = Math.sin(frame / 25 + k) * 4;
          return (
            <g key={k} transform={`rotate(${sw} ${x} 0)`}>
              <line x1={x} y1={0} x2={x} y2={len} stroke="#c9a24a" strokeWidth={3} />
              <Lantern x={x} y={len} s={0.8 + k * 0.1} />
            </g>
          );
        })}
      </svg>
    </>
  );
};

const Crescent: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r * 1.9} fill="rgba(255,220,120,0.12)" />
    <mask id={`cm${r}`}>
      <rect x={cx - r * 2} y={cy - r * 2} width={r * 4} height={r * 4} fill="#fff" />
      <circle cx={cx + r * 0.45} cy={cy - r * 0.2} r={r * 0.85} fill="#000" />
    </mask>
    <circle cx={cx} cy={cy} r={r} fill="#ffe08a" mask={`url(#cm${r})`} style={{ filter: "drop-shadow(0 0 20px #ffd24a)" }} />
  </g>
);

const Lantern: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={45} r={60} fill="rgba(255,190,80,0.18)" />
    <path d="M-14,0 L14,0 L22,14 L-22,14Z" fill="#c9a24a" />
    <path d="M-26,14 Q-34,45 -20,80 L20,80 Q34,45 26,14Z" fill="#ffb84a" stroke="#8a5a14" strokeWidth={4} />
    <path d="M0,14 L0,80 M-14,16 Q-18,45 -10,80 M14,16 Q18,45 10,80" stroke="#8a5a14" strokeWidth={3} fill="none" />
    <path d="M-20,80 L20,80 L10,94 L-10,94Z" fill="#c9a24a" />
  </g>
);

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <NightBg moon={false} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(0 ${Math.sin(frame / 20) * 8})`}>
          <Crescent cx={W / 2} cy={1080} r={250} />
        </g>
      </svg>
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="🔬 ИЛИМ ЭМНЕ ДЕЙТ?" bg="#0f7a5a" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={104} color={GOLD} glow="#ff9a00">30 КҮН ОРОЗО</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={600}>
        <Title size={72}>ДЕНЕҢДЕ ЭМНЕ БОЛОТ?</Title>
      </Pop>
    </>
  );
};

const Switch: React.FC = () => {
  const frame = useCurrentFrame();
  const h = interpolate(frame, [10, 120], [0, 12], clamp);
  const bat = interpolate(h, [0, 12], [1, 0.08]);
  const fat = interpolate(frame, [120, 150], [0, 1], clamp);
  const ang = (h / 24) * Math.PI * 2;
  return (
    <>
      <NightBg />
      <Pop at={4} x={300} y={760}>
        <svg width={420} height={420} viewBox="-210 -210 420 420">
          <circle r={190} fill="#0b1630" stroke={GOLD} strokeWidth={10} />
          <path d={`M0,0 L0,-170 A170,170 0 ${h > 12 ? 1 : 0} 1 ${Math.sin(ang) * 170},${-Math.cos(ang) * 170} Z`} fill="rgba(255,207,90,0.35)" />
          {Array.from({ length: 24 }).map((_, k) => {
            const a = (k / 24) * Math.PI * 2;
            return <line key={k} x1={Math.sin(a) * 165} y1={-Math.cos(a) * 165} x2={Math.sin(a) * (k % 6 ? 150 : 135)} y2={-Math.cos(a) * (k % 6 ? 150 : 135)} stroke="#fff" strokeWidth={k % 6 ? 3 : 7} />;
          })}
          <line x1={0} y1={0} x2={Math.sin(ang) * 130} y2={-Math.cos(ang) * 130} stroke={GOLD} strokeWidth={12} strokeLinecap="round" />
          <circle r={14} fill={GOLD} />
          <text y={-55} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill="#fff">{Math.floor(h)} СААТ</text>
        </svg>
      </Pop>
      <Pop at={20} x={790} y={640}>
        <Card border={COL.c} width={420} style={{ textAlign: "center", padding: "16px 14px" }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: COL.c }}>🍞 КАНТ ЗАПАСЫ</div>
          <div style={{ width: 300, height: 70, margin: "14px auto 6px", border: "6px solid #fff", borderRadius: 16, position: "relative", boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: 4, top: 4, bottom: 4, width: `calc(${bat * 100}% - 8px)`, background: bat > 0.3 ? COL.g : COL.r, borderRadius: 8 }} />
          </div>
          <div style={{ fontSize: 44, fontWeight: 900 }}>{Math.round(bat * 100)}%</div>
        </Card>
      </Pop>
      <Pop at={125} x={790} y={970}>
        <Card border={COL.r} width={420} style={{ textAlign: "center", padding: "16px 14px", boxShadow: `0 0 ${50 * fat}px rgba(255,110,40,0.8)` }}>
          <div style={{ fontSize: 90, lineHeight: 1.1, scale: `${1 + 0.08 * Math.sin(frame / 4)}` }}>🔥</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.r }}>МАЙ КҮЙӨТ</div>
        </Card>
      </Pop>
      <Pop at={160} x={W / 2} y={1300}>
        <Card border={GOLD} width={820} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: GOLD }}>⚡ МЕТАБОЛИКАЛЫК КОТОРУЛУУ</div>
        </Card>
      </Pop>
    </>
  );
};

const FirstDays: React.FC = () => {
  const frame = useCurrentFrame();
  const days = [
    { d: "1-КҮН", e: "🤕", c: COL.r, at: 6 },
    { d: "2-КҮН", e: "😩", c: "#ff8a3c", at: 30 },
    { d: "3-КҮН", e: "😐", c: COL.y, at: 54 },
    { d: "4+ КҮН", e: "😊", c: COL.g, at: 200 },
  ];
  return (
    <>
      <NightBg />
      <div style={{ position: "absolute", left: 60, top: 440, display: "flex", gap: 20 }}>
        {days.map((x, k) => (
          <Pop key={k} at={x.at} x={(k + 0.5) * 240} y={110}>
            <Card border={x.c} width={220} style={{ textAlign: "center", padding: "14px 6px" }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: x.c, whiteSpace: "nowrap" }}>{x.d}</div>
              <div style={{ fontSize: 100, lineHeight: 1.15, rotate: k < 2 ? `${Math.sin(frame / 3) * 6}deg` : "0deg" }}>{x.e}</div>
            </Card>
          </Pop>
        ))}
      </div>
      <Pop at={100} x={300} y={950}>
        <Card border={COL.c} width={440} style={{ textAlign: "center", padding: "18px 10px" }}>
          <div style={{ fontSize: 90, lineHeight: 1.1 }}>💧</div>
          <div style={{ fontSize: 38, fontWeight: 900, color: COL.c }}>СУУСУЗДАНУУ</div>
        </Card>
      </Pop>
      <Pop at={130} x={790} y={950}>
        <Card border="#c88a4a" width={440} style={{ textAlign: "center", padding: "18px 10px" }}>
          <div style={{ fontSize: 90, lineHeight: 1.1 }}>☕❌</div>
          <div style={{ fontSize: 38, fontWeight: 900, color: "#e6b07a" }}>КОФЕИНСИЗ</div>
        </Card>
      </Pop>
      <Pop at={210} x={W / 2} y={1260}>
        <Title size={66} color={COL.g} glow="#0f8a4a">✅ ДЕНЕ КӨНӨТ</Title>
      </Pop>
    </>
  );
};

const Weight: React.FC = () => {
  const frame = useCurrentFrame();
  const kg = interpolate(frame, [20, 110], [0, -1.24], clamp) + interpolate(frame, [200, 280], [0, 1.24], clamp);
  const needle = kg * 40;
  return (
    <>
      <NightBg />
      <Pop at={4} x={W / 2} y={460}>
        <Stat icon="📊" value="35 ИЗИЛДӨӨ" label="РАМАЗАН • МЕТА-АНАЛИЗ" color={COL.c} valueSize={70} />
      </Pop>
      <Pop at={10} x={W / 2} y={940}>
        <svg width={560} height={420} viewBox="-280 -210 560 420">
          <rect x={-250} y={-180} width={500} height={380} rx={60} fill="#e8edf6" stroke="#000" strokeWidth={8} />
          <path d="M-170,-40 A170,170 0 0 1 170,-40" fill="#0b1630" stroke="#000" strokeWidth={6} />
          {Array.from({ length: 9 }).map((_, k) => {
            const a = (-60 + k * 15) * (Math.PI / 180);
            return <line key={k} x1={Math.sin(a) * 150} y1={130 - Math.cos(a) * 150 - 40} x2={Math.sin(a) * 125} y2={130 - Math.cos(a) * 125 - 40} stroke="#fff" strokeWidth={4} transform="translate(0 -40)" />;
          })}
          <line x1={0} y1={50} x2={Math.sin((needle * Math.PI) / 180) * 150} y2={50 - Math.cos((needle * Math.PI) / 180) * 150} stroke={COL.r} strokeWidth={8} strokeLinecap="round" transform="translate(0 -40)" />
          <text y={140} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={72} fill={kg < -0.05 ? "#0f8a4a" : "#1b2540"}>{kg <= -0.005 ? "−" : ""}{Math.abs(kg).toFixed(2).replace(".", ",")} КГ</text>
        </svg>
      </Pop>
      <Pop at={200} x={W / 2} y={1310}>
        <Card border={COL.r} width={820} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: COL.r }}>↩️ 2 ЖУМАДА КАЙРА КАЙТАТ</div>
        </Card>
      </Pop>
    </>
  );
};

const Autophagy: React.FC = () => {
  const frame = useCurrentFrame();
  const eat = interpolate(frame, [20, 160], [0, 1], clamp);
  return (
    <>
      <NightBg />
      <div style={{ position: "absolute", left: W / 2, top: 900, translate: "-50% -50%" }}>
        <svg width={600} height={600} viewBox="-300 -300 600 600">
          <circle r={260} fill="rgba(80,200,180,0.18)" stroke="#5fe0c8" strokeWidth={8} />
          <circle cx={-40} cy={-30} r={70} fill="rgba(140,110,255,0.5)" stroke="#a48cff" strokeWidth={6} />
          {Array.from({ length: 9 }).map((_, k) => {
            const a = k * 0.7 + frame / 60;
            const d = 190 * (1 - eat * (k < 9 * eat ? 1 : 0.3));
            const tx = 120 + Math.cos(a) * 20, ty = 90 + Math.sin(a) * 20;
            const x = interpolate(eat, [0, 1], [Math.cos(k * 0.8) * d, tx]);
            const y = interpolate(eat, [0, 1], [Math.sin(k * 0.8) * d, ty]);
            return <rect key={k} x={x - 14} y={y - 10} width={28} height={20} rx={6} fill="#c07a4a" opacity={1 - eat * 0.85} transform={`rotate(${k * 30} ${x} ${y})`} />;
          })}
          <circle cx={120} cy={90} r={70 + 10 * Math.sin(frame / 6)} fill="rgba(255,207,90,0.35)" stroke={GOLD} strokeWidth={6} />
          <text x={120} y={104} textAnchor="middle" fontSize={44}>♻️</text>
        </svg>
      </div>
      <Pop at={4} x={W / 2} y={440}>
        <Card border="#5fe0c8" width={860} style={{ textAlign: "center", padding: "16px 24px" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: "#5fe0c8" }}>🧬 КЛЕТКА ӨЗҮН ТАЗАЛАЙТ</div>
        </Card>
      </Pop>
      <Pop at={120} x={300} y={1320}>
        <Card border={GOLD} width={460} style={{ textAlign: "center", padding: "14px 10px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: GOLD }}>🏅 НОБЕЛЬ 2016</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#d6e2f2" }}>ЁСИНОРИ ОСУМИ</div>
        </Card>
      </Pop>
      <Pop at={190} x={790} y={1320}>
        <Card border={COL.y} width={440} style={{ textAlign: "center", padding: "14px 10px" }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: COL.y }}>⚠️ АДАМДА</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#d6e2f2" }}>ИЗИЛДЕНҮҮДӨ</div>
        </Card>
      </Pop>
    </>
  );
};

const Iftar: React.FC = () => {
  const frame = useCurrentFrame();
  const water = interpolate(frame, [100, 160], [0, 1], clamp);
  return (
    <>
      <NightBg />
      <Pop at={4} x={W / 2} y={440}>
        <Card border={COL.r} width={900} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: COL.r }}>❌ АШЫКЧА • ТАТТУУ • КУУРУЛГАН</div>
        </Card>
      </Pop>
      <Pop at={90} x={300} y={830}>
        <Card border={COL.c} width={440} style={{ textAlign: "center", padding: "18px 10px" }}>
          <svg width={160} height={220} viewBox="0 0 160 220">
            <path d="M20,10 L140,10 L125,210 L35,210Z" fill="rgba(255,255,255,0.12)" stroke="#fff" strokeWidth={6} />
            <path d={`M${35 - 0},${210 - 190 * water} L${125},${210 - 190 * water} L125,210 L35,210Z`} fill="rgba(90,190,255,0.75)" />
          </svg>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.c }}>💧 СУУ КӨП ИЧ</div>
        </Card>
      </Pop>
      <Pop at={110} x={790} y={830}>
        <Card border={COL.g} width={440} style={{ textAlign: "center", padding: "18px 10px" }}>
          <div style={{ fontSize: 100, lineHeight: 1.2 }}>🥗🍲</div>
          <div style={{ fontSize: 38, fontWeight: 900, color: COL.g }}>✅ ОРТОЧО ТАМАК</div>
        </Card>
      </Pop>
      <Pop at={190} x={W / 2} y={1250}>
        <Card border={COL.y} width={900} style={{ textAlign: "center", padding: "16px 20px" }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: COL.y }}>🩺 ДИАБЕТ • КОШ БОЙЛУУЛУК</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: "#fff", marginTop: 6 }}>АДЕГЕНДЕ ДАРЫГЕРГЕ КАЙРЫЛ</div>
        </Card>
      </Pop>
    </>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <NightBg moon={false} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Crescent cx={W / 2} cy={900} r={190} />
      </svg>
      <Pop at={10} x={W / 2} y={460}>
        <Title size={70} color={GOLD} glow="#ff9a00">🌙 СЕН КАРМАЙСЫҢБЫ?</Title>
      </Pop>
      <Pop at={60} x={W / 2} y={1260}>
        <Title size={60} color={COL.c} glow="#1a8cff">💬 ТАЖРЫЙБАҢДЫ ЖАЗ</Title>
      </Pop>
      <Pop at={90} x={W / 2} y={1370}>
        <div style={{ fontSize: 80, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 14}px` }}>👇</div>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Switch, FirstDays, Weight, Autophagy, Iftar, Outro];
const SOURCES = [
  "",
  "Anton et al., Obesity (2018): «Flipping the metabolic switch» — 12–36 саат",
  "Рамазан боюнча клиникалык обзорлор: суусуздануу, кофеинден баш тартуу",
  "Sadeghirad et al., Public Health Nutr (2014): 35 изилдөө, ≈−1,24 кг",
  "Nobelprize.org 2016: Ё. Осуми — аутофагиянын механизмдери",
  "ДССУ / IDF-DAR: орозо жана диабет боюнча сунуштар",
  "Бул видео медициналык кеңеш эмес — дарыгер менен кеңеш",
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

export const Orozo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    {SCENES.map((Comp, i) => (
      <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
        <Comp />
        {i > 0 ? (
          <Pop x={W / 2} y={215}>
            <Pill text={LABELS[i]} bg="rgba(15,122,90,0.95)" />
          </Pop>
        ) : null}
        {SOURCES[i] ? (
          <div style={{ position: "absolute", top: 1730, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 25, color: "rgba(225,235,250,0.85)" }}>{SOURCES[i]}</div>
        ) : null}
      </Sequence>
    ))}
    <Captions />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(6,14,34,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 250, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const OrozoCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <NightBg />
        <Abs x={W / 2} y={345}><Pill text="🔬 ИЛИМ ЭМНЕ ДЕЙТ?" bg="#0f7a5a" /></Abs>
        <Abs x={W / 2} y={470}><Title size={76}>30 КҮН ОРОЗО —</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={104} color={GOLD} glow="#ff9a00">ДЕНЕҢДЕ</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={80}>ЭМНЕ БОЛОТ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="⏱️ 12 СААТ" text="Май күйө баштайт" locked={false} color={GOLD} />
            <LockRow tm="🤕 1-3 КҮН" text="Баш оорусу, кофеин" locked color={COL.r} />
            <LockRow tm="⚖️ САЛМАК" text="−1,2 кг жана кайра" locked color={COL.c} />
            <LockRow tm="🧬 КЛЕТКА" text="Аутофагия, Нобель" locked color="#5fe0c8" />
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
      <NightBg moon={false} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Crescent cx={W / 2 - 60} cy={1060} r={260} />
      </svg>
      <Abs x={760} y={1150}>
        <Card border={COL.r} width={380} style={{ textAlign: "center", padding: "14px 10px" }}>
          <div style={{ fontSize: 80, lineHeight: 1.1 }}>🔥</div>
          <div style={{ fontSize: 36, fontWeight: 900, color: COL.r }}>12 СААТТАН КИЙИН</div>
        </Card>
      </Abs>
      <Abs x={W / 2} y={330}><Pill text="🔬 ИЛИМ ЭМНЕ ДЕЙТ?" bg="#0f7a5a" /></Abs>
      <Abs x={W / 2} y={470}><Title size={104} color={GOLD} glow="#ff9a00">30 КҮН ОРОЗО</Title></Abs>
      <Abs x={W / 2} y={600}><Title size={92}>КАРМАСАҢ?</Title></Abs>
      <Abs x={W / 2} y={1510}><Title size={72}>ДЕНЕҢДЕ ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
