import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./ai_data.json";
import { H, rnd, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["", "🌑 1-ТҮН", "🌊 1-КҮН", "🪸 1-АЙ", "🌍 МИЛЛИОН ЖЫЛ", "📅 КЫРГЫЗЧА", "🌙 ЖЫЙЫНТЫК"];

export const Moon: React.FC<{ r: number; glow?: number }> = ({ r, glow = 1 }) => {
  const craters = [
    [-0.35, -0.25, 0.18], [0.3, -0.35, 0.12], [0.15, 0.2, 0.22], [-0.3, 0.35, 0.1], [0.45, 0.25, 0.09], [-0.05, -0.55, 0.08], [-0.55, 0.05, 0.11],
  ];
  return (
    <svg width={r * 3} height={r * 3} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`mg${r}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fffdf2" />
          <stop offset="70%" stopColor="#e4e1d6" />
          <stop offset="100%" stopColor="#b9b6ab" />
        </radialGradient>
        <radialGradient id={`mglow${r}`}>
          <stop offset="55%" stopColor="rgba(255,250,220,0.55)" />
          <stop offset="100%" stopColor="rgba(255,250,220,0)" />
        </radialGradient>
      </defs>
      <circle cx={r * 1.5} cy={r * 1.5} r={r * 1.5} fill={`url(#mglow${r})`} opacity={glow} />
      <circle cx={r * 1.5} cy={r * 1.5} r={r} fill={`url(#mg${r})`} />
      {craters.map(([x, y, s], i) => (
        <circle key={i} cx={r * 1.5 + x * r} cy={r * 1.5 + y * r} r={s * r} fill="rgba(150,146,135,0.55)" />
      ))}
    </svg>
  );
};

export const Night: React.FC<{ moonlight?: number; stars?: number }> = ({ moonlight = 1, stars = 1 }) => {
  const frame = useCurrentFrame();
  const peaks: [number, number][] = [];
  let x = -40;
  let i = 0;
  while (x < W + 80) {
    peaks.push([x, 1330 - rnd(i, 21) * 280]);
    x += 90 + rnd(i, 22) * 90;
    i++;
  }
  const lit = 0.25 + 0.75 * moonlight;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgb(${8 + 20 * moonlight},${12 + 30 * moonlight},${30 + 50 * moonlight}) 0%, rgb(${14 + 30 * moonlight},${22 + 40 * moonlight},${48 + 60 * moonlight}) 80%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 320 }).map((_, k) => (
          <circle key={k} cx={rnd(k, 31) * W} cy={rnd(k, 32) * 1350} r={0.6 + rnd(k, 33) * 2} fill="#fff"
            opacity={(0.25 + 0.75 * Math.abs(Math.sin(frame / (20 + rnd(k, 34) * 40) + k))) * (0.35 + 0.65 * stars * (1.2 - moonlight * 0.6))} />
        ))}
        <path d={`M0,1700 ${peaks.map(([px, py]) => `L${px},${py}`).join(" ")} L${W},1700 Z`} fill={`rgb(${Math.round(40 * lit)},${Math.round(55 * lit)},${Math.round(85 * lit)})`} />
        {peaks.map(([px, py], k) =>
          py < 1200 ? <path key={k} d={`M${px - 50},${py + 55} L${px},${py} L${px + 50},${py + 55} Z`} fill={`rgba(235,242,255,${0.35 + 0.6 * moonlight})`} /> : null,
        )}
        {/* yurt */}
        <g transform="translate(800,1590)" opacity={0.9}>
          <path d="M-80,60 L-80,10 Q0,-60 80,10 L80,60 Z" fill={`rgb(${Math.round(210 * lit)},${Math.round(200 * lit)},${Math.round(185 * lit)})`} />
          <rect x={-18} y={20} width={36} height={40} fill={`rgba(255,190,90,${0.6 + 0.3 * Math.sin(frame / 7)})`} />
          <path d="M-80,10 Q0,-60 80,10" stroke="#7a2a1a" strokeWidth={6} fill="none" />
        </g>
        <rect x={0} y={1650} width={W} height={H - 1650} fill={`rgb(${Math.round(22 * lit)},${Math.round(40 * lit)},${Math.round(36 * lit)})`} />
      </svg>
    </>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const gone = interpolate(frame, [95, 120], [1, 0], clamp);
  const flash = interpolate(frame, [116, 120, 135], [0, 1, 0], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 1000, translate: "-50% -50%", scale: `${gone}`, opacity: gone }}>
        <Moon r={260} />
      </div>
      {frame > 118 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <circle cx={W / 2} cy={1000} r={260} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={5} strokeDasharray="18 14" />
          <text x={W / 2} y={1015} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={110} fill="#fff" opacity={0.85}>?</text>
        </svg>
      ) : null}
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash }} />
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="🌙 БҮГҮН ТҮНҮ" bg="#3b2f8f" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={150} color="#fff6d0" glow="#ffd84a">АЙ ЖОК</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={610}>
        <Title size={112} color={COL.y} glow="#ff8a00">БОЛУП КАЛСА?</Title>
      </Pop>
    </>
  );
};

const Dark: React.FC = () => {
  const frame = useCurrentFrame();
  const g = interpolate(frame, [20, 90], [0, 1], clamp);
  return (
    <Pop at={6} x={W / 2} y={600}>
      <Card border="#9fb4ff" width={900}>
        <div style={{ fontSize: 42, fontWeight: 900, textAlign: "center", marginBottom: 14 }}>ТҮНКҮ ЖАРЫК</div>
        {[
          { lbl: "🌕 ТОЛГОН АЙ", v: 1, c: "#fff2b0" },
          { lbl: "✨ ЖЫЛДЫЗДАР", v: 0.04, c: "#9fb4ff" },
        ].map((b, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "12px 0" }}>
            <div style={{ width: 300, fontSize: 38, fontWeight: 800 }}>{b.lbl}</div>
            <div style={{ height: 54, width: Math.max(14, 520 * b.v * g), background: b.c, borderRadius: 27 }} />
          </div>
        ))}
        <div style={{ fontSize: 32, fontWeight: 800, color: "#d6e2f2", textAlign: "center", marginTop: 6 }}>{Math.round(frame / 3) % 2 ? "🔦" : "🕯️"} ТҮН КАПКАРАҢГЫ</div>
      </Card>
    </Pop>
  );
};

const Tides: React.FC = () => {
  const frame = useCurrentFrame();
  const amp = interpolate(frame, [60, 150], [1, 0.33], clamp);
  const wave = (a: number, color: string, y: number) =>
    `M0,${y} ` + Array.from({ length: 55 }).map((_, i) => `L${i * 20},${y + Math.sin(i / 3 + frame / 8) * 70 * a}`).join(" ") + ` L1080,${y + 200} L0,${y + 200} Z`;
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={wave(amp, "", 1240)} fill="rgba(40,140,230,0.85)" />
        <path d={wave(amp * 0.8, "", 1290)} fill="rgba(20,90,190,0.9)" />
      </svg>
      <Pop at={6} x={W / 2} y={560}>
        <Card border="#7fe3ff" width={900}>
          <div style={{ fontSize: 42, fontWeight: 900, textAlign: "center", marginBottom: 12 }}>🌊 ТАШКЫН КҮЧҮ</div>
          {[
            { lbl: "🌙 + ☀️ АЗЫР", v: 1, c: "#7fe3ff" },
            { lbl: "☀️ АЙСЫЗ", v: amp, c: COL.r },
          ].map((b, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "12px 0" }}>
              <div style={{ width: 290, fontSize: 36, fontWeight: 800 }}>{b.lbl}</div>
              <div style={{ height: 54, width: 440 * b.v, background: b.c, borderRadius: 27 }} />
              <div style={{ fontSize: 42, fontWeight: 900, color: b.c }}>{Math.round(b.v * 100)}%</div>
            </div>
          ))}
        </Card>
      </Pop>
    </>
  );
};

const Nature: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={6} x={W / 2} y={560}>
        <Stat icon="🪸" value="КОРАЛЛДАР" label="ТОЛГОН АЙДАН 1–6 ТҮНДӨН КИЙИН КӨБӨЙӨТ" color="#ff8ab3" valueSize={72} />
      </Pop>
      <Pop at={120} x={300} y={880}>
        <Card border={COL.y} width={400} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 110 }}>🦉</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.y }}>ЖЫРТКЫЧ</div>
        </Card>
      </Pop>
      <Pop at={150} x={780} y={880}>
        <Card border={COL.g} width={400} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 110, translate: `${Math.sin(frame / 6) * 10}px 0` }}>🐭</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.g }}>ОЛЖО</div>
        </Card>
      </Pop>
      <Pop at={170} x={W / 2} y={880}>
        <div style={{ fontSize: 70 }}>❓</div>
      </Pop>
    </>
  );
};

const Axis: React.FC = () => {
  const frame = useCurrentFrame();
  const wobble = 23.4 + interpolate(frame, [40, 200], [0, 1], clamp) * 14 * Math.sin(frame / 12);
  return (
    <>
      <Pop at={6} x={W / 2} y={760}>
        <svg width={560} height={560} viewBox="-280 -280 560 560">
          <defs>
            <radialGradient id="eg" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#5fb0ff" />
              <stop offset="70%" stopColor="#1d5bb0" />
              <stop offset="100%" stopColor="#0a2a60" />
            </radialGradient>
          </defs>
          <circle r={190} fill="url(#eg)" />
          <path d="M-120,-60 q40,-40 90,-10 q20,40 -30,60 q-50,10 -60,-50 z M40,30 q60,-30 90,20 q-10,50 -60,40 z" fill="#3fae5a" opacity={0.9} />
          <g rotate={wobble} style={{ rotate: `${wobble}deg` }}>
            <line x1={0} y1={-260} x2={0} y2={260} stroke="#fff" strokeWidth={8} strokeDasharray="20 12" />
          </g>
        </svg>
      </Pop>
      <Pop at={20} x={W / 2} y={420}>
        <Title size={84} color="#7fe3ff">{wobble.toFixed(1).replace(".", ",")}°</Title>
      </Pop>
      <Pop at={140} x={W / 2} y={1110}>
        <div style={{ display: "flex", gap: 30, fontSize: 90 }}>
          <span style={{ opacity: Math.sin(frame / 10) > 0 ? 1 : 0.3 }}>❄️</span>
          <span style={{ opacity: Math.sin(frame / 10) > 0 ? 0.3 : 1 }}>☀️</span>
        </div>
      </Pop>
    </>
  );
};

const Kyrgyz: React.FC = () => (
  <>
    <Pop at={6} x={W / 2} y={560}>
      <Card border={COL.y} width={900} style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 120 }}>🌙</div>
          <div style={{ fontSize: 48, fontWeight: 900, color: COL.y }}>АЙ</div>
        </div>
        <div style={{ fontSize: 90, fontWeight: 900 }}>=</div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 120 }}>📅</div>
          <div style={{ fontSize: 48, fontWeight: 900, color: COL.y }}>АЙ</div>
        </div>
      </Card>
    </Pop>
    <Pop at={200} x={W / 2} y={870}>
      <Stat icon="🌙" value="ОРОЗО АЙТ" label="АЙ БОЮНЧА АНЫКТАЛАТ" color={COL.g} valueSize={74} />
    </Pop>
  </>
);

const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const d = interpolate(frame, [10, 120], [0, 1], clamp);
  return (
    <>
      <Pop at={6} x={W / 2} y={600}>
        <Card border="#fff2b0" width={900}>
          <svg width={830} height={200}>
            <circle cx={90} cy={100} r={70} fill="#2f6fd0" />
            <circle cx={620 + 90 * d} cy={100} r={24} fill="#e9e6dc" />
            <line x1={170} y1={100} x2={590 + 90 * d} y2={100} stroke="#fff" strokeWidth={4} strokeDasharray="12 10" />
            <text x={380} y={70} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#fff">384 400 КМ</text>
          </svg>
          <div style={{ fontSize: 64, fontWeight: 900, color: "#fff2b0", textAlign: "center" }}>+≈4 СМ / ЖЫЛ</div>
        </Card>
      </Pop>
      <Pop at={170} x={W / 2} y={880}>
        <Title size={64} color={COL.y} glow="#ff8a00">АЙДЫ КӨРГӨНДӨ</Title>
      </Pop>
      <Pop at={180} x={W / 2} y={960}>
        <Title size={64} color={COL.y} glow="#ff8a00">ЭМНЕНИ ОЙЛОЙСУҢ?</Title>
      </Pop>
      <Pop at={190} x={W / 2} y={1060}>
        <div style={{ fontSize: 80, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 14}px` }}>👇</div>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Dark, Tides, Nature, Axis, Kyrgyz, Finale];
const SOURCES = [
  "",
  "Space.com; Live Science — Айсыз түндөр караңгы",
  "Wikipedia «Destruction of the Moon»: ташкын ≈ ⅓–¼ке чейин",
  "GBRMPA: кораллдар толгон Айдан 1–6 түн өткөндө көбөйөт",
  "Laskar 1993; Lissauer 2011 — илимпоздор талашып жатат",
  "",
  "NASA Lunar Laser Ranging: ≈3,8 см/жыл",
];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const c = data.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1560, translate: "0 -50%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.15, WebkitTextStroke: "11px #000", paintOrder: "stroke fill", scale: interpolate(frame - c.from, [0, 4, 7], [0.82, 1.06, 1], clamp) }}>
      <Rich text={c.text} />
    </div>
  );
};

export const Ai: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = Math.max(0, S.findIndex((s, i) => frame >= s && frame < S[i + 1]));
  const moonlight = scene === 0 ? interpolate(frame, [95, 120], [1, 0], clamp) : scene === 6 ? interpolate(frame, [S[6], S[6] + 30], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Night moonlight={moonlight} />
      {scene === 6 ? (
        <div style={{ position: "absolute", left: 830, top: 360, translate: "-50% -50%", opacity: moonlight }}>
          <Moon r={70} />
        </div>
      ) : null}
      {SCENES.map((Comp, i) => (
        <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
          {i > 0 ? (
            <Pop x={W / 2} y={215}>
              <Pill text={LABELS[i]} bg={i === 6 ? "rgba(30,150,90,0.95)" : "rgba(70,55,170,0.95)"} />
            </Pop>
          ) : null}
          <Comp />
          {SOURCES[i] ? (
            <div style={{ position: "absolute", top: 1700, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(210,225,250,0.75)" }}>{SOURCES[i]}</div>
          ) : null}
        </Sequence>
      ))}
      <Captions />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.4) 100%)" }} />
    </AbsoluteFill>
  );
};

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(8,10,30,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 40, color, width: 260, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 38, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);

const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const AiCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Night moonlight={0.2} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,10,0.3)" }} />
        <Abs x={W / 2} y={345}><Pill text="😱 БУЛ ЧЫНДЫК" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={76}>АЙ ЖОК БОЛСО,</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={110} color={COL.y} glow="#ff8a00">ДЕҢИЗДЕ</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={84}>ЭМНЕ БОЛОТ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="🌑 1-ТҮН" text="Асман капкараңгы" locked={false} color="#9fb4ff" />
            <LockRow tm="🌊 ДЕҢИЗ" text="Ташкын ⅓ге түшөт" locked color="#7fe3ff" />
            <LockRow tm="🪸 ТАБИЯТ" text="Кораллдар чаташат" locked color="#ff8ab3" />
            <LockRow tm="🌍 ЖЕР" text="Огу чайпалат" locked color={COL.y} />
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
      <Night moonlight={0.35} />
      {/* half of the moon dissolving into particles */}
      <Abs x={W / 2} y={1010}>
        <div style={{ position: "relative" }}>
          <div style={{ clipPath: "inset(0 50% 0 0)" }}>
            <Moon r={300} />
          </div>
          <svg width={900} height={900} style={{ position: "absolute", left: 0, top: 0 }}>
            <circle cx={450} cy={450} r={300} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={5} strokeDasharray="20 14" />
            {Array.from({ length: 140 }).map((_, k) => {
              const a = (rnd(k, 41) - 0.5) * Math.PI;
              const rr = 300 * Math.sqrt(rnd(k, 42));
              const drift = rnd(k, 43) * 260;
              return <circle key={k} cx={450 + Math.cos(a) * rr + drift} cy={450 + Math.sin(a) * rr - drift * 0.3} r={2 + rnd(k, 44) * 9} fill="#f2efe4" opacity={1 - drift / 300} />;
            })}
          </svg>
        </div>
      </Abs>
      <Abs x={W / 2} y={330}><Pill text="🌊 ТАШКЫН ⅓ ГЕ ТҮШӨТ" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={160} color="#fff6d0" glow="#ffd84a">АЙ ЖОК</Title></Abs>
      <Abs x={W / 2} y={620}><Title size={116} color={COL.y} glow="#ff8a00">БОЛСО?</Title></Abs>
      <Abs x={W / 2} y={1500}><Title size={116}>ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
