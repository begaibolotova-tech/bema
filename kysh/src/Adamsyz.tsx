import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./adamsyz_data.json";
import { H, rnd, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["", "⏳ 1 СААТ", "⏳ 1 ЖУМА", "⏳ 10 ЖЫЛ", "☢️ ЧЕРНОБЫЛ", "⏳ 500 ЖЫЛ", "⏳ 10 000 ЖЫЛ"];

type St = { lights: number; green: number; ruin: number; forest: number; rust: number };

/** One Bishkek scene that decays over time. */
export const CityTime: React.FC<St> = ({ lights, green, ruin, forest, rust }) => {
  const frame = useCurrentFrame();
  const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v * (1 - k) + b[i] * k));
  const sky0 = mix([40, 60, 110], [110, 175, 225], 1 - lights * 0.6);
  const sky1 = mix([250, 150, 110], [200, 230, 245], 1 - lights * 0.6);
  const peaks: [number, number][] = [];
  let x = -40;
  let i = 0;
  while (x < W + 80) {
    peaks.push([x, 1180 - rnd(i, 51) * 260]);
    x += 90 + rnd(i, 52) * 90;
    i++;
  }
  const blds: { x: number; w: number; h: number; i: number }[] = [];
  x = 0;
  i = 0;
  while (x < W) {
    const w = 80 + rnd(i, 53) * 90;
    blds.push({ x, w, h: 220 + rnd(i, 54) * 380, i });
    x += w + 8;
    i++;
  }
  const greenCol = (k: number) => `rgb(${Math.round(60 - 20 * k)},${Math.round(150 + 20 * k)},${Math.round(70)})`;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgb(${sky0}) 0%, rgb(${sky1}) 70%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0,1400 ${peaks.map(([px, py]) => `L${px},${py}`).join(" ")} L${W},1400 Z`} fill="#7d8fb2" />
        {peaks.map(([px, py], k) =>
          py < 1060 ? <path key={k} d={`M${px - 55},${py + 60} L${px},${py} L${px + 55},${py + 60} Z`} fill="#f2f6ff" /> : null,
        )}
        {/* buildings */}
        {blds.map((b) => {
          const loss = ruin * (0.3 + rnd(b.i, 55) * 0.7);
          const h = b.h * (1 - loss * 0.75);
          const y0 = 1560 - h;
          const wins = [];
          for (let wy = y0 + 24; wy < 1540; wy += 34) {
            for (let wx = b.x + 14; wx < b.x + b.w - 20; wx += 26) {
              const on = rnd(wx * 7 + wy, 56) < 0.55;
              const broken = ruin > 0.2 && rnd(wx + wy * 3, 57) < ruin;
              wins.push(
                <rect key={`${wx}-${wy}`} x={wx} y={wy} width={12} height={18}
                  fill={broken ? "#1a1a1a" : on ? `rgba(255,214,120,${0.15 + 0.85 * lights})` : "rgba(30,40,60,0.6)"} />,
              );
            }
          }
          const jag = `M${b.x},${y0 + 20} l${b.w * 0.25},${-20 * ruin} l${b.w * 0.2},${40 * ruin} l${b.w * 0.3},${-30 * ruin} L${b.x + b.w},${y0 + 10}`;
          return (
            <g key={b.i}>
              <rect x={b.x} y={y0} width={b.w} height={h + 60} fill={`rgb(${120 - 40 * ruin},${125 - 45 * ruin},${140 - 55 * ruin})`} />
              {ruin > 0.2 ? <path d={jag} stroke="#4a4a4a" strokeWidth={6} fill="none" /> : null}
              {wins}
              {/* vines */}
              {green > 0.3
                ? Array.from({ length: 3 }).map((_, v) => (
                    <path key={v}
                      d={`M${b.x + 10 + v * (b.w / 3)},1560 q${10 - rnd(v + b.i, 58) * 20},${-h * 0.3 * green} 0,${-h * 0.6 * green}`}
                      stroke={greenCol(0.5)} strokeWidth={10} fill="none" opacity={Math.min(1, (green - 0.3) * 2)} />
                  ))
                : null}
            </g>
          );
        })}
        {/* road + square */}
        <rect x={0} y={1560} width={W} height={H - 1560} fill="#4b4f58" />
        <rect x={0} y={1560} width={W} height={H - 1560} fill={greenCol(1)} opacity={green} />
        {/* flagpole on the square */}
        <g opacity={1 - ruin * 0.9}>
          <rect x={530} y={1240} width={10} height={330} fill="#ddd" />
          <g transform={`translate(540,1250)`}>
            <path d={`M0,0 q50,${10 * Math.sin(frame / 8)} 100,0 q50,${-10 * Math.sin(frame / 8)} 100,0 l0,${110 - 60 * ruin} q-50,${10 * Math.sin(frame / 8)} -100,0 q-50,${-10 * Math.sin(frame / 8)} -100,0 Z`} fill="#e8112d" />
            <circle cx={100} cy={52} r={28} fill="#ffef00" />
          </g>
        </g>
        {/* parked cars */}
        {[80, 300, 700, 900].map((cx, k) => (
          <g key={k} transform={`translate(${cx},${1660 + (k % 2) * 90})`} opacity={1 - forest * 0.8}>
            <rect x={0} y={0} width={150} height={50} rx={16} fill={`rgb(${Math.round(60 + 100 * rust + (k * 40) % 120)},${Math.round(90 - 30 * rust)},${Math.round(160 - 120 * rust)})`} />
            <rect x={25} y={-30} width={95} height={36} rx={12} fill={`rgba(170,210,240,${1 - rust * 0.7})`} />
            <circle cx={35} cy={52} r={16} fill="#222" />
            <circle cx={115} cy={52} r={16} fill="#222" />
          </g>
        ))}
        {/* grass tufts */}
        {Array.from({ length: Math.round(90 * green) }).map((_, k) => {
          const gx = rnd(k, 61) * W;
          const gy = 1570 + rnd(k, 62) * 340;
          const gh = 20 + rnd(k, 63) * 40 * (0.5 + green);
          return <path key={k} d={`M${gx},${gy} l-8,${-gh} M${gx},${gy} l4,${-gh * 1.1} M${gx},${gy} l12,${-gh * 0.9}`} stroke={greenCol(rnd(k, 64))} strokeWidth={5} strokeLinecap="round" />;
        })}
        {/* trees */}
        {Array.from({ length: Math.round(16 * forest) }).map((_, k) => {
          const tx = rnd(k, 71) * W;
          const ty = 1600 + rnd(k, 72) * 280;
          const s = 0.7 + rnd(k, 73) * 0.9;
          return (
            <g key={k} transform={`translate(${tx},${ty}) scale(${s})`}>
              <rect x={-12} y={-150} width={24} height={150} fill="#6b4a2a" />
              <circle cx={0} cy={-190} r={90} fill={greenCol(rnd(k, 74))} />
              <circle cx={-55} cy={-150} r={60} fill={greenCol(rnd(k, 75))} />
              <circle cx={55} cy={-150} r={60} fill={greenCol(rnd(k, 76))} />
            </g>
          );
        })}
      </svg>
    </>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="👤 АДАМДАР ЖОК" bg="#c8141e" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={140} color="#fff" glow="#3a7bff">БИШКЕКТЕ</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={610}>
        <Title size={96} color={COL.y} glow="#ff8a00">ЭМНЕ БОЛОТ?</Title>
      </Pop>
      {/* people fading out */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "space-around", opacity: interpolate(frame, [60, 110], [1, 0], clamp) }}>
        {["🚶", "🚶‍♀️", "🧍", "🚶", "🧍‍♀️"].map((e, i) => (
          <span key={i} style={{ fontSize: 90, filter: `blur(${interpolate(frame, [60, 110], [0, 12], clamp)}px)` }}>{e}</span>
        ))}
      </div>
    </>
  );
};

const Hour: React.FC = () => (
  <>
    <Pop at={60} x={W / 2} y={560}>
      <Stat icon="⚡" value="ЖАРЫК ӨЧӨТ" label="СТАНЦИЯЛАРДЫ ЭЧ КИМ БАШКАРБАЙТ" color={COL.r} valueSize={74} />
    </Pop>
    <Pop at={210} x={W / 2} y={790}>
      <Stat icon="💧" value="ГЭС" label="БИР АЗ УЗАГЫРААК, БИРОК ТОКТОЙТ" color="#7fe3ff" valueSize={74} />
    </Pop>
  </>
);

const Week: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={10} x={W / 2} y={560}>
        <Card border={COL.y} width={900} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 44, fontWeight: 900 }}>🐕 ИТТЕР ҮЙҮР БОЛОТ</div>
        </Card>
      </Pop>
      <div style={{ position: "absolute", top: 1480, left: interpolate(frame, [20, 240], [-400, W], clamp), display: "flex", gap: 10, fontSize: 100 }}>
        <span>🐕</span>
        <span>🐕‍🦺</span>
        <span>🐕</span>
      </div>
      <Pop at={140} x={W / 2} y={790}>
        <Stat icon="🐈" value="МЫШЫКТАР" label="ЭҢ МЫКТЫ АҢЧЫЛАР" color={COL.g} valueSize={74} />
      </Pop>
    </>
  );
};

const Decade: React.FC = () => (
  <Pop at={60} x={W / 2} y={560}>
    <Stat icon="🌱" value="АСФАЛЬТТА ЧӨП" label="АНДАН КИЙИН — ДАРАКТАР" color={COL.g} valueSize={70} />
  </Pop>
);

const Chernobyl: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,20,10,0.55)" }} />
      <Pop at={6} x={W / 2} y={560}>
        <Card border={COL.y} width={900} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.y }}>☢️ ЧЕРНОБЫЛ • 1986 → БҮГҮН</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: "#d6e2f2", marginTop: 6 }}>АДАМДАР КЕТКЕН ЗОНА</div>
          <div style={{ display: "flex", justifyContent: "space-around", marginTop: 18, fontSize: 110 }}>
            {["🐺", "🐻", "🐎", "🦌"].map((e, i) => (
              <span key={i} style={{ opacity: interpolate(frame, [40 + i * 25, 55 + i * 25], [0, 1], clamp) }}>{e}</span>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", fontSize: 30, fontWeight: 800, color: "#d6e2f2" }}>
            <span>КАРЫШКЫР</span><span>АЮУ</span><span>ЖАПАЙЫ АТ</span><span>БУГУ</span>
          </div>
        </Card>
      </Pop>
      <Pop at={200} x={W / 2} y={900}>
        <Stat icon="🐺" value="КАРЫШКЫРЛАР КӨП" label="ИЛИМПОЗДОРДУН БАЙКООСУ" color={COL.g} valueSize={66} />
      </Pop>
    </>
  );
};

const Centuries: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={30} x={W / 2} y={560}>
        <Stat icon="🏚️" value="ҮЙЛӨР УРАЙТ" label="БИШКЕК — ТОКОЙ" color={COL.r} valueSize={74} />
      </Pop>
      <div style={{ position: "absolute", left: interpolate(frame, [120, 220], [W + 50, 640], clamp), top: 900, fontSize: 170 }}>🐆</div>
      <Pop at={160} x={330} y={1000}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>ИЛБИРС?</div>
      </Pop>
    </>
  );
};

const Remains: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={6} x={W / 2} y={560}>
        <Card border="#7fe3ff" width={900}>
          <div style={{ fontSize: 44, fontWeight: 900, textAlign: "center", marginBottom: 10 }}>10 000 ЖЫЛДАН КИЙИН КАЛАТ:</div>
          <div style={{ display: "flex", justifyContent: "space-around", textAlign: "center" }}>
            {[
              ["🧴", "ПЛАСТИК"],
              ["🫙", "АЙНЕК"],
              ["🥉", "КОЛО"],
              ["🏔️", "АЛА-ТОО"],
            ].map(([e, l], i) => (
              <div key={i} style={{ opacity: interpolate(frame, [30 + i * 30, 45 + i * 30], [0, 1], clamp) }}>
                <div style={{ fontSize: 110 }}>{e}</div>
                <div style={{ fontSize: 32, fontWeight: 900, color: "#7fe3ff" }}>{l}</div>
              </div>
            ))}
          </div>
        </Card>
      </Pop>
      <Pop at={180} x={W / 2} y={850}>
        <Title size={64} color={COL.y} glow="#ff8a00">БИШКЕКТЕН ЭМНЕ КАЛАТ?</Title>
      </Pop>
      <Pop at={195} x={W / 2} y={950}>
        <div style={{ fontSize: 80, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 14}px` }}>👇</div>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Hour, Week, Decade, Chernobyl, Centuries, Remains];
const SOURCES = [
  "",
  "Алан Вейсман, «Адамсыз дүйнө» (Scientific American маеги)",
  "",
  "А. Вейсман: «асфальт джунглилери чыныгы джунглиге айланат»",
  "AP/PBS, Euronews 2026: Чернобыл зонасындагы жапайы жаныбарлар",
  "Божомол: так мөөнөтү белгисиз",
  "А. Вейсман: пластик жана коло эң узак сакталат",
];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const c = data.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1590, translate: "0 -50%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: 1.15, WebkitTextStroke: "11px #000", paintOrder: "stroke fill", scale: interpolate(frame - c.from, [0, 4, 7], [0.82, 1.06, 1], clamp) }}>
      <Rich text={c.text} />
    </div>
  );
};

export const stateAt = (frame: number): St => ({
  lights: interpolate(frame, [S[1] + 60, S[1] + 160], [1, 0], clamp),
  rust: interpolate(frame, [S[2], S[4]], [0, 1], clamp),
  green: interpolate(frame, [S[3], S[3] + 150, S[5], S[5] + 120], [0, 0.6, 0.6, 1], clamp),
  ruin: interpolate(frame, [S[5], S[5] + 150], [0, 1], clamp),
  forest: interpolate(frame, [S[3] + 60, S[3] + 200, S[5], S[5] + 150], [0, 0.3, 0.3, 1], clamp),
});

export const Adamsyz: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <CityTime {...stateAt(frame)} />
      {SCENES.map((Comp, i) => (
        <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
          <Comp />
          {i > 0 ? (
            <Pop x={W / 2} y={215}>
              <Pill text={LABELS[i]} bg={i === 4 ? "rgba(200,140,0,0.95)" : "rgba(30,60,120,0.95)"} />
            </Pop>
          ) : null}
          {SOURCES[i] ? (
            <div style={{ position: "absolute", top: 1840, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.85)", WebkitTextStroke: "4px #000", paintOrder: "stroke fill" }}>{SOURCES[i]}</div>
          ) : null}
        </Sequence>
      ))}
      <Captions />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%)" }} />
    </AbsoluteFill>
  );
};

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(8,12,28,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 270, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const AdamsyzCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <CityTime lights={0} green={0.8} ruin={0.6} forest={0.6} rust={1} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,10,0.45)" }} />
        <Abs x={W / 2} y={345}><Pill text="😱 БУЛ ЧЫНДЫК" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={68}>АДАМСЫЗ БИШКЕК:</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={110} color={COL.y} glow="#ff8a00">500 ЖЫЛДА</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={84}>ЭМНЕ БОЛОТ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="⏳ 1 СААТ" text="Жарык өчөт" locked={false} color="#7fe3ff" />
            <LockRow tm="⏳ 10 ЖЫЛ" text="Аянтта токой" locked color={COL.g} />
            <LockRow tm="⏳ 500 ЖЫЛ" text="Үйлөр урайт, илбирстер" locked color={COL.y} />
            <LockRow tm="⏳ 10 000" text="Пластик жана Ала-Тоо" locked color={COL.r} />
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
      {/* split: left = today, right = overgrown ruins */}
      <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 52% 0, 46% 100%, 0 100%)" }}>
        <CityTime lights={1} green={0} ruin={0} forest={0} rust={0} />
      </div>
      <div style={{ position: "absolute", inset: 0, clipPath: "polygon(52% 0, 100% 0, 100% 100%, 46% 100%)" }}>
        <CityTime lights={0} green={1} ruin={0.85} forest={1} rust={1} />
      </div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={W * 0.52} y1={0} x2={W * 0.46} y2={H} stroke="#fff" strokeWidth={8} />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.5) 100%)" }} />
      <Abs x={260} y={840}><Pill text="БҮГҮН" bg="#1e64c8" /></Abs>
      <Abs x={800} y={840}><Pill text="500 ЖЫЛ" bg="#1e9650" /></Abs>
      <Abs x={W / 2} y={330}><Pill text="👤 АДАМДАР ЖОК БОЛСО" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={150} color="#fff" glow="#3a7bff">БИШКЕК</Title></Abs>
      <Abs x={W / 2} y={620}><Title size={104} color={COL.y} glow="#ff8a00">ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
