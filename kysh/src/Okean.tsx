import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./okean_data.json";
import { H, rnd, Thermometer, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TARGET = [0, 200, 1000, 4000, 8336, 10900, 10900];

const useDepth = () => {
  const frame = useCurrentFrame();
  const s = Math.max(0, S.findIndex((v, i) => frame >= v && frame < S[i + 1]));
  const prev = s === 0 ? 0 : TARGET[s - 1];
  const len = S[s + 1] - S[s];
  return interpolate(frame, [S[s] + (s === 0 ? 90 : 0), S[s] + len * 0.6], [prev, TARGET[s]], clamp);
};

const lerpCol = (stops: [number, number[]][], d: number) => {
  for (let i = 0; i < stops.length - 1; i++) {
    const [d0, c0] = stops[i];
    const [d1, c1] = stops[i + 1];
    if (d <= d1) {
      const k = (d - d0) / (d1 - d0);
      return c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
    }
  }
  return stops[stops.length - 1][1];
};

const Ocean: React.FC<{ depth: number }> = ({ depth }) => {
  const frame = useCurrentFrame();
  const top = lerpCol([[0, [70, 200, 240]], [200, [20, 110, 170]], [1000, [6, 40, 80]], [4000, [2, 14, 32]], [11000, [0, 3, 10]]], depth);
  const bot = lerpCol([[0, [15, 110, 170]], [200, [8, 60, 110]], [1000, [3, 20, 45]], [4000, [1, 6, 18]], [11000, [0, 1, 5]]], depth);
  const rays = interpolate(depth, [0, 300], [1, 0], clamp);
  const glow = interpolate(depth, [700, 1200], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgb(${top}) 0%, rgb(${bot}) 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 8 }).map((_, i) => {
          const x = 80 + i * 130 + Math.sin(frame / 50 + i) * 30;
          return <path key={i} d={`M${x - 30},0 L${x + 30},0 L${x + 220},1400 L${x + 60},1400 Z`} fill="rgba(220,245,255,0.10)" opacity={rays} />;
        })}
        {/* marine snow drifting up = we are sinking */}
        {Array.from({ length: 140 }).map((_, k) => {
          const y = H - ((rnd(k, 1) * H + frame * (2 + rnd(k, 2) * 4)) % (H + 40));
          const x = rnd(k, 3) * W + Math.sin(frame / 25 + k) * 10;
          return <circle key={k} cx={x} cy={y} r={1.5 + rnd(k, 4) * 3} fill="rgba(220,240,255,0.55)" />;
        })}
        {/* bioluminescence */}
        {Array.from({ length: 40 }).map((_, k) => {
          const x = rnd(k, 7) * W;
          const y = H - ((rnd(k, 8) * H + frame * 1.2) % H);
          const p = 0.4 + 0.6 * Math.abs(Math.sin(frame / (10 + rnd(k, 9) * 20) + k));
          const c = ["#3cf2ff", "#7dff9c", "#b47cff"][k % 3];
          return <circle key={`b${k}`} cx={x} cy={y} r={4 + rnd(k, 10) * 5} fill={c} opacity={glow * p} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />;
        })}
      </svg>
    </>
  );
};

const Sub: React.FC<{ depth: number }> = ({ depth }) => {
  const frame = useCurrentFrame();
  const lamp = interpolate(depth, [150, 600], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 140, top: 1090 + Math.sin(frame / 18) * 12 }}>
      <svg width={520} height={300}>
        <path d="M150,120 L520,10 L520,240 Z" fill="rgba(255,250,200,0.22)" opacity={lamp} />
        <rect x={20} y={60} width={150} height={60} rx={30} fill="#f2c230" stroke="#6b5200" strokeWidth={5} />
        <circle cx={95} cy={170} r={62} fill="#f2c230" stroke="#6b5200" strokeWidth={6} />
        <circle cx={115} cy={162} r={22} fill="#9fe6ff" stroke="#30404a" strokeWidth={6} />
        <circle cx={150} cy={120} r={10} fill="#fff8c0" opacity={0.4 + lamp * 0.6} />
        <rect x={0} y={78} width={24} height={24} rx={6} fill="#6b5200" />
      </svg>
    </div>
  );
};

const Gauge: React.FC<{ depth: number }> = ({ depth }) => {
  const k = depth / 11000;
  return (
    <div style={{ position: "absolute", right: 46, top: 420, height: 1000, width: 60 }}>
      <div style={{ position: "absolute", left: 24, top: 0, bottom: 0, width: 10, borderRadius: 5, background: "rgba(255,255,255,0.35)" }} />
      {[0, 2000, 4000, 6000, 8000, 10000].map((m) => (
        <div key={m} style={{ position: "absolute", right: 46, top: (m / 11000) * 1000 - 14, fontFamily: FONT, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.8)", whiteSpace: "nowrap" }}>
          {m / 1000} км
        </div>
      ))}
      <div style={{ position: "absolute", left: 12, top: k * 1000 - 17, width: 34, height: 34, borderRadius: 17, background: COL.y, boxShadow: `0 0 18px ${COL.y}` }} />
    </div>
  );
};

const DepthHeader: React.FC<{ depth: number }> = ({ depth }) => (
  <div style={{ position: "absolute", top: 165, left: 0, right: 0, textAlign: "center" }}>
    <Title size={120} color="#fff">−{Math.round(depth).toLocaleString("ru-RU").replace(/ /g, " ")} М</Title>
    <div style={{ marginTop: 14, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#bfeaff", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>
      БАСЫМ ≈ {Math.round(1 + depth / 10).toLocaleString("ru-RU").replace(/ /g, " ")} АТМ
    </div>
  </div>
);

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <svg width={W} height={500} style={{ position: "absolute", top: 0 }}>
        <rect width={W} height={260} fill="#8fd8ff" />
        <circle cx={860} cy={120} r={70} fill="#ffe27a" />
        <path d={`M0,250 ${Array.from({ length: 28 }).map((_, i) => `Q${i * 40 + 20},${250 + 14 * Math.sin(frame / 6 + i)} ${i * 40 + 40},250`).join(" ")} L${W},500 L0,500 Z`} fill="rgba(70,200,240,0.9)" />
      </svg>
      <Pop at={0} x={W / 2} y={470}>
        <Title size={80}>ОКЕАНДЫН ЭҢ ТЕРЕҢ</Title>
      </Pop>
      <Pop at={6} x={W / 2} y={590}>
        <Title size={98} color="#7fe3ff" glow="#1a8cff">ЖЕРИНЕ ТҮШСӨҢ?</Title>
      </Pop>
      <Pop at={12} x={W / 2} y={710}>
        <Pill text="≈ 11 КМ ТЕРЕҢДИК" bg="#c8141e" />
      </Pop>
    </>
  );
};

const LightFade: React.FC = () => {
  const frame = useCurrentFrame();
  const pct = interpolate(frame, [10, 150], [100, 1], clamp);
  return (
    <>
      <Pop at={10} x={W / 2} y={560}>
        <Card border={COL.y} width={860}>
          <div style={{ fontSize: 40, fontWeight: 900, textAlign: "center" }}>☀️ КҮНДҮН ЖАРЫГЫ</div>
          <div style={{ marginTop: 16, height: 56, borderRadius: 28, background: "rgba(255,255,255,0.15)" }}>
            <div style={{ height: 56, width: `${pct}%`, borderRadius: 28, background: COL.y }} />
          </div>
          <div style={{ fontSize: 56, fontWeight: 900, color: COL.y, textAlign: "center", marginTop: 8 }}>{Math.round(pct)}%</div>
        </Card>
      </Pop>
      <Pop at={140} x={W / 2} y={860}>
        <Stat icon="⬇️" value="+1 АТМ" label="АР БИР 10 МЕТР САЙЫН" color="#7fe3ff" width={760} />
      </Pop>
    </>
  );
};

const Dark: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {/* anglerfish with glowing lure */}
      <Pop at={20} x={720} y={820}>
        <svg width={380} height={260}>
          <path d="M40,130 Q150,20 300,110 L360,60 L360,200 L300,150 Q150,240 40,130 Z" fill="#1f2a3a" stroke="#3a5070" strokeWidth={4} />
          <path d="M70,140 L90,120 L110,145 L130,120 L150,145" stroke="#e8f4ff" strokeWidth={5} fill="none" />
          <circle cx={110} cy={100} r={9} fill="#fff" />
          <path d="M140,60 Q120,0 60,10" stroke="#3a5070" strokeWidth={5} fill="none" />
          <circle cx={58} cy={12} r={10 + 3 * Math.sin(frame / 5)} fill="#7dfff0" style={{ filter: "drop-shadow(0 0 18px #7dfff0)" }} />
        </svg>
      </Pop>
      <Pop at={50} x={300} y={640}>
        <div style={{ fontSize: 140, filter: "drop-shadow(0 0 30px #b47cff)" }}>🪼</div>
      </Pop>
      <Pop at={90} x={W / 2} y={1010}>
        <Stat icon="✨" value="БИОЛЮМИНЕСЦЕНЦИЯ" label="ЖАРЫКТЫ ӨЗДӨРҮ ЧЫГАРАТ" color="#7dff9c" valueSize={54} />
      </Pop>
    </>
  );
};

const Cold: React.FC = () => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [120, 230], [0, 1], clamp);
  return (
    <>
      <Pop at={10} x={W / 2} y={560}>
        <Card border="#7fe3ff" width={760} style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <Thermometer value={2} height={300} cold />
          <div>
            <div style={{ fontSize: 38, fontWeight: 800, color: "#d6e2f2" }}>СУУНУН ТЕМПЕРАТУРАСЫ</div>
            <div style={{ fontSize: 74, fontWeight: 900, color: "#7fe3ff", whiteSpace: "nowrap" }}>≈ +1…+4°C</div>
          </div>
        </Card>
      </Pop>
      {/* Everest rising from the trench floor (scale: 1100 px = 11 km) */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: rise }}>
        <path d={`M400,${1720} L660,${1720 - 885 * rise} L750,${1720 - 760 * rise} L920,${1720} Z`} fill="#3a4a66" stroke="#9fb4d8" strokeWidth={4} />
        <path d={`M615,${1720 - 790 * rise} L660,${1720 - 885 * rise} L705,${1720 - 800 * rise} Z`} fill="#eef4ff" />
        <line x1={660} y1={680} x2={660} y2={1720 - 885 * rise - 12} stroke={COL.y} strokeWidth={6} strokeDasharray="14 10" />
      </svg>
      <Pop at={170} x={330} y={980}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill", textAlign: "center" }}>
          ЭВЕРЕСТ 8 849 М
          <div style={{ color: COL.y, fontSize: 56 }}>+2 КМ СУУ ↑</div>
        </div>
      </Pop>
    </>
  );
};

const Fish: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={10} x={W / 2} y={620}>
        <Card border={COL.y} width={860} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, fontWeight: 900 }}>ЭҢ ТЕРЕҢ ТАРТЫЛГАН БАЛЫК</div>
          <div style={{ fontSize: 150, translate: `${Math.sin(frame / 12) * 30}px 0`, filter: "saturate(0.2) brightness(1.4) drop-shadow(0 0 20px #bfeaff)" }}>🐟</div>
          <div style={{ fontSize: 76, fontWeight: 900, color: COL.y }}>8 336 М</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>СНЕЙЛФИШ • ЖАПОНИЯ • 2023</div>
        </Card>
      </Pop>
      <Pop at={120} x={W / 2} y={1080}>
        <Stat icon="🚫" value="≈ 8 400 М" label="БАЛЫКТАРДЫН ЧЕГИ" color={COL.r} width={760} />
      </Pop>
    </>
  );
};

const Pressure: React.FC = () => {
  const frame = useCurrentFrame();
  const press = interpolate(frame, [20, 60], [-260, 0], clamp);
  const shake = frame > 60 && frame < 90 ? Math.sin(frame * 2.5) * 6 : 0;
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${shake}px 0` }}>
      <Pop at={4} x={W / 2} y={760}>
        <div style={{ position: "relative", width: 400, height: 520 }}>
          <div
            style={{
              position: "absolute",
              left: 60,
              top: 40 + press,
              width: 280,
              height: 200,
              borderRadius: 24,
              background: "linear-gradient(180deg,#9aa4b4,#56606e)",
              border: "6px solid #2a2f38",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 96,
              color: "#fff",
            }}
          >
            1 Т
          </div>
          <div style={{ position: "absolute", left: 110, top: 240, fontSize: 200, rotate: "180deg" }}>👇</div>
        </div>
      </Pop>
      <Pop at={70} x={W / 2} y={1170}>
        <Stat icon="💥" value="> 1 000 АТМ" label="ТҮБҮНДӨГҮ БАСЫМ" color={COL.r} width={760} />
      </Pop>
    </div>
  );
};

const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={6} x={W / 2} y={560}>
        <Stat icon="🛳️" value="1960 • TRIESTE" label="ЖАК ПИККАР ЖАНА ДОН УОЛШ" color="#7fe3ff" valueSize={66} />
      </Pop>
      <Pop at={90} x={W / 2} y={820}>
        <Stat icon="🎬" value="2012 • КЭМЕРОН" label="«ТИТАНИКТИН» РЕЖИССЁРУ, ЖАЛГЫЗ" color={COL.y} valueSize={66} />
      </Pop>
      <Pop at={190} x={W / 2} y={1060}>
        <Title size={76} color={COL.y} glow="#ff8a00">СЕН ТҮШМӨК БЕЛЕҢ?</Title>
      </Pop>
      <Pop at={200} x={W / 2} y={1175}>
        <div style={{ fontSize: 90, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 16}px` }}>👇</div>
      </Pop>
    </>
  );
};

const SCENES = [Hook, LightFade, Dark, Cold, Fish, Pressure, Finale];
const SOURCES = [
  "",
  "Басым ≈ +1 атм / 10 м (USC Illumin)",
  "Терең океан: күн жарыгы ~1 000 м ден төмөн жетпейт",
  "Эверест 8 849 м; Челленджер ойдуңу ≈ 10 900 м; температура — болжол",
  "NHM London, 2023: снейлфиш 8 336 м",
  "Челленджер ойдуңу: > 1 000 атм",
  "Guinness (1960); National Geographic (2012)",
];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const c = data.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1560,
        translate: "0 -50%",
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 64,
        lineHeight: 1.15,
        WebkitTextStroke: "11px #000",
        paintOrder: "stroke fill",
        scale: interpolate(frame - c.from, [0, 4, 7], [0.82, 1.06, 1], clamp),
      }}
    >
      <Rich text={c.text} />
    </div>
  );
};

export const Okean: React.FC = () => {
  const frame = useCurrentFrame();
  const depth = useDepth();
  const scene = Math.max(0, S.findIndex((s, i) => frame >= s && frame < S[i + 1]));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Ocean depth={depth} />
      <Sub depth={depth} />
      {scene > 0 ? <Gauge depth={depth} /> : null}
      {scene > 0 ? <DepthHeader depth={depth} /> : null}
      {SCENES.map((Comp, i) => (
        <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
          <Comp />
          {SOURCES[i] ? (
            <div style={{ position: "absolute", top: 1690, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(200,225,250,0.7)" }}>
              {SOURCES[i]}
            </div>
          ) : null}
        </Sequence>
      ))}
      <Captions />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.4) 100%)" }} />
    </AbsoluteFill>
  );
};

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(5,12,30,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 40, color, width: 250, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 38, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);

export const OkeanStory: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    <Ocean depth={3000} />
    <div style={{ position: "absolute", left: W / 2, top: 345, translate: "-50% -50%" }}>
      <Pill text="😱 БУЛ ЧЫНДЫК" bg="#c8141e" />
    </div>
    <div style={{ position: "absolute", left: W / 2, top: 470, translate: "-50% -50%" }}>
      <Title size={70}>ОКЕАНДЫН ТҮБҮНДӨ</Title>
    </div>
    <div style={{ position: "absolute", left: W / 2, top: 590, translate: "-50% -50%" }}>
      <Title size={120} color={COL.y} glow="#ff8a00">−10 900 М</Title>
    </div>
    <div style={{ position: "absolute", left: W / 2, top: 710, translate: "-50% -50%" }}>
      <Title size={84}>ЭМНЕ БОЛОТ?</Title>
    </div>
    <div style={{ position: "absolute", left: W / 2, top: 1060, translate: "-50% -50%" }}>
      <LockRow tm="☀️ 200 М" text="Күндүн жарыгы жоголот" locked={false} color="#7fe3ff" />
      <LockRow tm="🏔️ 4 000 М" text="Эверест батып кетет" locked color="#7dff9c" />
      <LockRow tm="🐟 8 336 М" text="Акыркы балык" locked color={COL.y} />
      <LockRow tm="💥 10 900 М" text="Манжага 1 тонна" locked color={COL.r} />
    </div>
    <div style={{ position: "absolute", left: W / 2, top: 1400, translate: "-50% -50%", fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#ffebc8", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>
      ЖООБУ ВИДЕОДО
    </div>
    <div style={{ position: "absolute", left: W / 2, top: 1495, translate: "-50% -50%", display: "flex", alignItems: "center", gap: 18 }}>
      <span style={{ fontSize: 80 }}>👉</span>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: "#2a1400", background: "#ffd600", border: "6px solid #fff", borderRadius: 70, padding: "22px 60px", boxShadow: "0 0 50px rgba(255,210,0,0.85)", whiteSpace: "nowrap" }}>
        ▶ ВИДЕОНУ КӨР
      </div>
      <span style={{ fontSize: 80, scale: "-1 1" }}>👉</span>
    </div>
  </AbsoluteFill>
);
