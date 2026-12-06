import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./kosmos_data.json";
import { H, rnd, Thermometer, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SEC = [0, 0, 10, 15, 30, 60, 60];

export const Space: React.FC<{ earth?: number }> = ({ earth = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 30%, #101a3a 0%, #04060f 70%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 260 }).map((_, k) => (
          <circle key={k} cx={rnd(k, 1) * W} cy={rnd(k, 2) * H} r={0.6 + rnd(k, 3) * 2.2} fill="#fff"
            opacity={0.3 + 0.7 * Math.abs(Math.sin(frame / (20 + rnd(k, 4) * 40) + k))} />
        ))}
        <defs>
          <radialGradient id="earthG" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#3f8fe0" />
            <stop offset="55%" stopColor="#1d4f9a" />
            <stop offset="100%" stopColor="#0a1c40" />
          </radialGradient>
          <radialGradient id="atmo" cx="50%" cy="50%" r="50%">
            <stop offset="88%" stopColor="rgba(90,180,255,0)" />
            <stop offset="94%" stopColor="rgba(90,180,255,0.65)" />
            <stop offset="100%" stopColor="rgba(90,180,255,0)" />
          </radialGradient>
        </defs>
        <g opacity={earth}>
          <circle cx={W / 2} cy={2900} r={1380} fill="url(#atmo)" />
          <circle cx={W / 2} cy={2900} r={1290} fill="url(#earthG)" />
          {Array.from({ length: 9 }).map((_, i) => (
            <ellipse key={i} cx={150 + i * 110 + ((frame * 0.4) % 110)} cy={1660 + (i % 3) * 30} rx={90} ry={18} fill="rgba(255,255,255,0.35)" />
          ))}
        </g>
        {/* space station far away */}
        <g transform="translate(130,380) rotate(-12)">
          <rect x={-90} y={-8} width={180} height={16} fill="#c9d3e6" />
          <rect x={-120} y={-40} width={50} height={80} fill="#2f5fa8" stroke="#9fb7e0" strokeWidth={2} />
          <rect x={70} y={-40} width={50} height={80} fill="#2f5fa8" stroke="#9fb7e0" strokeWidth={2} />
          <rect x={-20} y={-18} width={40} height={36} rx={6} fill="#e8edf6" />
        </g>
      </svg>
    </>
  );
};

/** Floating person without a suit. swell 1..1.25, eyes closed after `out`. */
export const Person: React.FC<{ swell?: number; out?: boolean; bubbles?: number; size?: number }> = ({ swell = 1, out = false, bubbles = 0, size = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ rotate: `${Math.sin(frame / 40) * 14}deg`, scale: `${size * swell} ${size * (1 + (swell - 1) * 0.7)}` }}>
      <svg width={360} height={460} viewBox="0 0 360 460" style={{ overflow: "visible" }}>
        {/* legs */}
        <path d="M150,300 L120,430" stroke="#2b3f6b" strokeWidth={34} strokeLinecap="round" />
        <path d="M210,300 L250,425" stroke="#2b3f6b" strokeWidth={34} strokeLinecap="round" />
        {/* arms */}
        <path d={`M130,190 Q70,${150 + Math.sin(frame / 15) * 20} 40,${120 + Math.sin(frame / 15) * 25}`} stroke="#ffcf9c" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M230,190 Q290,${150 - Math.sin(frame / 15) * 20} 320,${120 - Math.sin(frame / 15) * 25}`} stroke="#ffcf9c" strokeWidth={26} fill="none" strokeLinecap="round" />
        {/* torso (t-shirt) */}
        <rect x={120} y={160} width={120} height={160} rx={40} fill="#ff7a2f" />
        {/* head */}
        <circle cx={180} cy={110} r={62} fill="#ffcf9c" />
        <path d="M120,95 Q180,20 240,95 Q215,60 180,62 Q145,60 120,95 Z" fill="#2a1c14" />
        {out ? (
          <>
            <path d="M152,112 q10,8 20,0" stroke="#2a1c14" strokeWidth={5} fill="none" />
            <path d="M190,112 q10,8 20,0" stroke="#2a1c14" strokeWidth={5} fill="none" />
          </>
        ) : (
          <>
            <circle cx={160} cy={110} r={9} fill="#fff" />
            <circle cx={200} cy={110} r={9} fill="#fff" />
            <circle cx={160} cy={110} r={4} fill="#111" />
            <circle cx={200} cy={110} r={4} fill="#111" />
          </>
        )}
        <ellipse cx={180} cy={142} rx={16} ry={out ? 6 : 11} fill="#7a2a2a" />
        {Array.from({ length: Math.round(8 * bubbles) }).map((_, k) => {
          const ph = (frame / 25 + k / 8) % 1;
          return <circle key={k} cx={180 + Math.sin(k * 2 + frame / 10) * 30 * ph} cy={140 - ph * 120} r={4 + 8 * ph} fill="none" stroke="#9fe6ff" strokeWidth={3} opacity={1 - ph} />;
        })}
      </svg>
    </div>
  );
};

const useSeconds = () => {
  const frame = useCurrentFrame();
  const s = Math.max(0, S.findIndex((v, i) => frame >= v && frame < S[i + 1]));
  if (s === 0) return 0;
  const prev = SEC[s - 1] ?? 0;
  return interpolate(frame, [S[s], S[s] + (S[s + 1] - S[s]) * 0.7], [s === 1 ? 0 : prev, SEC[s]], clamp);
};

const Timer: React.FC = () => {
  const sec = useSeconds();
  const frame = useCurrentFrame();
  const r = 92;
  const c = 2 * Math.PI * r;
  const red = 0.6 + 0.4 * Math.abs(Math.sin(frame / 8));
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
      <svg width={220} height={220}>
        <circle cx={110} cy={110} r={r} stroke="rgba(255,255,255,0.18)" strokeWidth={16} fill="none" />
        <circle cx={110} cy={110} r={r} stroke="#ff3b3b" strokeWidth={16} fill="none" strokeDasharray={`${(c * sec) / 60} ${c}`} transform="rotate(-90 110 110)" strokeLinecap="round" />
        <text x={110} y={128} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#fff">{Math.floor(sec)}</text>
      </svg>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 130, color: "#ff4b4b", textShadow: `0 0 ${30 * red}px #ff2020`, WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>
        00:{String(Math.floor(sec) % 60 === 0 && sec >= 59.5 ? 60 : Math.floor(sec)).padStart(2, "0")}
      </div>
    </div>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(255,0,0,${0.12 * Math.abs(Math.sin(frame / 6))})` }} />
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="⚠️ СКАФАНДР ЖОК!" bg="#c8141e" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={120} color="#bfe0ff" glow="#3a7bff">КОСМОСТО</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={600}>
        <Title size={104} color={COL.y} glow="#ff8a00">1 МҮНӨТ?</Title>
      </Pop>
      <div style={{ position: "absolute", left: interpolate(frame, [0, 140], [-200, 360], clamp), top: interpolate(frame, [0, 140], [700, 820], clamp) }}>
        <Person size={1.1} />
      </div>
    </>
  );
};

const Lungs: React.FC = () => {
  const frame = useCurrentFrame();
  const inflate = 1 + 0.25 * interpolate(frame, [20, 80], [0, 1], clamp);
  const lung = (flip: number) => (
    <path transform={flip ? "translate(260,0) scale(-1,1)" : undefined} d="M120,40 Q40,40 30,150 Q25,250 90,260 Q125,262 125,200 L125,60 Z" fill="#ff7a8a" stroke="#ffd0d6" strokeWidth={5} />
  );
  return (
    <>
      <Pop at={6} x={W / 2} y={560}>
        <Card border={COL.r} width={900} style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <svg width={260} height={280} style={{ scale: `${inflate}`, filter: `drop-shadow(0 0 ${20 * (inflate - 1) * 4}px #ff3b3b)` }}>
            {lung(0)}
            {lung(1)}
            <rect x={122} y={0} width={16} height={70} rx={8} fill="#ffd0d6" />
          </svg>
          <div>
            <div style={{ fontSize: 50, fontWeight: 900, color: COL.r }}>❌ ДЕМ КАРМАБА</div>
            <div style={{ fontSize: 50, fontWeight: 900, color: COL.g, marginTop: 18, opacity: interpolate(frame, [110, 125], [0, 1], clamp) }}>✅ АБАНЫ ЧЫГАР</div>
          </div>
        </Card>
      </Pop>
    </>
  );
};

const Boil: React.FC = () => {
  const frame = useCurrentFrame();
  const g = interpolate(frame, [40, 110], [0, 1], clamp);
  return (
    <Pop at={6} x={W / 2} y={600}>
      <Card border="#7fe3ff" width={900}>
        <div style={{ fontSize: 44, fontWeight: 900, textAlign: "center", marginBottom: 14 }}>💧 СУУ КАЙНАЙТ…</div>
        {[
          { lbl: "🌍 ЖЕРДЕ", v: 100, c: "#ff8a00" },
          { lbl: "🌌 ВАКУУМДА", v: 37, c: "#7fe3ff" },
        ].map((b, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "12px 0" }}>
            <div style={{ width: 290, fontSize: 38, fontWeight: 800 }}>{b.lbl}</div>
            <div style={{ height: 54, width: 400 * (b.v / 100) * g, background: b.c, borderRadius: 27 }} />
            <div style={{ fontSize: 44, fontWeight: 900, color: b.c }}>{i === 1 ? "≤" : ""}{Math.round(b.v * g)}°C</div>
          </div>
        ))}
        <div style={{ fontSize: 32, fontWeight: 800, color: "#d6e2f2", textAlign: "center", marginTop: 8 }}>= ДЕНЕНИН ТЕМПЕРАТУРАСЫ</div>
      </Card>
    </Pop>
  );
};

const Faint: React.FC = () => {
  const frame = useCurrentFrame();
  const o2 = interpolate(frame, [10, 120], [100, 0], clamp);
  const beat = 1 + 0.15 * Math.max(0, Math.sin(frame / 4));
  return (
    <>
      <Pop at={6} x={W / 2} y={520}>
        <Card border={COL.r} width={900} style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ fontSize: 110 }}>🧠</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 40, fontWeight: 900 }}>КЫЧКЫЛТЕК (O₂)</div>
            <div style={{ height: 50, marginTop: 10, borderRadius: 25, background: "rgba(255,255,255,0.15)" }}>
              <div style={{ height: 50, width: `${o2}%`, borderRadius: 25, background: o2 > 40 ? COL.g : COL.r }} />
            </div>
          </div>
        </Card>
      </Pop>
      <Pop at={130} x={W / 2} y={800}>
        <Card border={COL.g} width={700} style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ fontSize: 100, scale: `${beat}` }}>❤️</div>
          <div style={{ fontSize: 50, fontWeight: 900, color: COL.g }}>КАН КАЙНАБАЙТ</div>
        </Card>
      </Pop>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 30%, rgba(0,0,0,${interpolate(frame, [40, 120], [0, 0.85], clamp)}) 80%)` }} />
    </>
  );
};

const Swell: React.FC = () => (
  <>
    <Pop at={30} x={W / 2} y={540}>
      <Stat icon="✅" value="ЖАРЫЛБАЙСЫҢ" label="ТЕРИҢ ДЕНЕҢДИ КАРМАП ТУРАТ" color={COL.g} valueSize={70} />
    </Pop>
    <Pop at={110} x={W / 2} y={790}>
      <Card border="#7fe3ff" width={900} style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Thermometer value={20} height={220} />
        <div>
          <div style={{ fontSize: 58, fontWeight: 900, color: "#7fe3ff" }}>ДАРОО ТОҢБОЙСУҢ</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#d6e2f2" }}>ВАКУУМДА ЖЫЛУУЛУК ЖАЙ КЕТЕТ</div>
        </div>
      </Card>
    </Pop>
  </>
);

const Minute: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={6} x={W / 2} y={560}>
        <Stat icon="🚀" value="≤ 1–2 МҮНӨТ" label="КУТКАРЫШСА — АМАН КАЛУУ МҮМКҮН" color={COL.g} valueSize={70} />
      </Pop>
      <Pop at={90} x={W / 2} y={790}>
        <Card border={COL.r} width={900}>
          <svg width={830} height={140}>
            <path
              d={Array.from({ length: 84 })
                .map((_, i) => {
                  const x = i * 10;
                  const alive = x < interpolate(frame, [90, 200], [830, 420], clamp);
                  const y = alive && i % 14 === 6 ? 20 : alive && i % 14 === 7 ? 120 : 70;
                  return `${i === 0 ? "M" : "L"}${x},${y}`;
                })
                .join(" ")}
              stroke={COL.r}
              strokeWidth={6}
              fill="none"
            />
          </svg>
        </Card>
      </Pop>
    </>
  );
};

const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={6} x={W / 2} y={560}>
        <Card border={COL.y} width={900} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.y }}>1966 • NASA • ХЬЮСТОН</div>
          <div style={{ fontSize: 66, fontWeight: 900 }}>ДЖИМ ЛЕБЛАН</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 10 }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: COL.r }}>😵 14 СЕК</div>
            <div style={{ fontSize: 44, fontWeight: 900, color: COL.g, opacity: interpolate(frame, [150, 170], [0, 1], clamp) }}>✅ АМАН!</div>
          </div>
        </Card>
      </Pop>
      <Pop at={250} x={W / 2} y={790}>
        <Title size={70} color={COL.y} glow="#ff8a00">КОСМОСКО УЧМАК БЕЛЕҢ?</Title>
      </Pop>
      <Pop at={262} x={W / 2} y={890}>
        <div style={{ fontSize: 86, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 16}px` }}>👇</div>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Lungs, Boil, Faint, Swell, Minute, Finale];
const SOURCES = [
  "",
  "Демди кармоо өпкөнү жарат: Gizmodo/Harvard SITN",
  "Эбуллизм: суюктуктар дене температурасында кайнайт (Wikipedia)",
  "NASA Bioastronautics Data Book: 9–15 сек ичинде эс жоголот",
  "Harvard SITN; Live Science",
  "Scientific American; Live Science — бир-эки мүнөт",
  "Guinness World Records; NASA (Roth) — 1966",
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

export const Kosmos: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = Math.max(0, S.findIndex((s, i) => frame >= s && frame < S[i + 1]));
  const swell = scene === 4 ? interpolate(frame, [S[4], S[4] + 90], [1, 1.22], clamp) : scene === 5 ? 1.22 : 1;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Space />
      {scene > 0 ? (
        <div style={{ position: "absolute", left: W / 2, top: 1180, translate: "-50% -50%" }}>
          <Person swell={swell} out={scene >= 3 && scene <= 5} bubbles={scene === 2 ? 1 : 0} size={0.85} />
        </div>
      ) : null}
      {scene > 0 && scene < 6 ? <Timer /> : null}
      {SCENES.map((Comp, i) => (
        <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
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
