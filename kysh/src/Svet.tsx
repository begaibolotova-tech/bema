import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./svet_data.json";
import { H, rnd, Snow, Thermometer, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["", "🛗 1-КҮН", "📵 2-3-КҮН", "🥶 1-ЖУМА", "🧊 ТАМАК-АШ", "⚠️ ЧЫНДЫКТА БОЛГОН", "🕯️ СЕН ЭМНЕ КЫЛАСЫҢ?"];

/** Night Bishkek skyline; `lit` 0..1 = share of windows still on. */
export const DarkCity: React.FC<{ lit: number; flicker?: boolean }> = ({ lit, flicker }) => {
  const frame = useCurrentFrame();
  const peaks: [number, number][] = [];
  let x = -40;
  let i = 0;
  while (x < W + 80) {
    peaks.push([x, 1150 - rnd(i, 3) * 240]);
    x += 90 + rnd(i, 4) * 90;
    i++;
  }
  const mountain = `M0,1400 ${peaks.map(([px, py]) => `L${px},${py}`).join(" ")} L${W},1400 Z`;
  const bs: { x: number; w: number; h: number; i: number }[] = [];
  x = 0;
  i = 0;
  while (x < W) {
    const w = 80 + rnd(i, 7) * 90;
    bs.push({ x, w, h: 220 + rnd(i, 8) * 420, i });
    x += w;
    i++;
  }
  const fl = flicker ? (Math.sin(frame * 1.7) > 0.2 ? 1 : 0.4) : 1;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <path d={mountain} fill="#1c2640" />
      {peaks.map(([px, py], k) =>
        py < 1060 ? <path key={k} d={`M${px - 55},${py + 60} L${px},${py} L${px + 55},${py + 60} L${px + 18},${py + 48} L${px - 14},${py + 56} Z`} fill="#8a98b8" /> : null,
      )}
      {bs.map((b) => {
        const y0 = 1690 - b.h;
        const wins = [];
        for (let wy = y0 + 24; wy < 1660; wy += 34) {
          for (let wx = b.x + 14; wx < b.x + b.w - 22; wx += 24) {
            const r = rnd(wx * 3 + wy, 9);
            if (r < 0.55) {
              const on = r / 0.55 < lit;
              wins.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={12} height={16} fill={on ? `rgba(255,214,140,${0.85 * fl})` : "rgba(40,50,70,0.9)"} />);
            }
          }
        }
        return (
          <g key={b.i}>
            <rect x={b.x} y={y0} width={b.w - 6} height={b.h + 40} fill="#141b2c" />
            <rect x={b.x - 4} y={y0 - 12} width={b.w + 2} height={16} rx={8} fill="#cfd8ea" />
            {wins}
          </g>
        );
      })}
      <rect x={0} y={1675} width={W} height={H - 1675} fill="#1e2638" />
    </svg>
  );
};

const NightSky: React.FC<{ glow?: number }> = ({ glow = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #02040c 0%, rgb(${20 + glow * 40},${26 + glow * 30},${50 + glow * 10}) 80%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 160 }).map((_, k) => (
          <circle key={k} cx={rnd(k, 61) * W} cy={rnd(k, 62) * 1100} r={0.6 + rnd(k, 63) * 1.8} fill="#fff" opacity={(0.3 + 0.7 * Math.abs(Math.sin(frame / 30 + k))) * (1 - glow)} />
        ))}
      </svg>
    </>
  );
};

/** Dark blurred backdrop for info scenes. */
const Backdrop: React.FC = () => (
  <>
    <NightSky />
    <div style={{ position: "absolute", inset: 0, filter: "blur(5px)", opacity: 0.55 }}>
      <DarkCity lit={0.04} />
    </div>
  </>
);

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const lit = frame < 75 ? 1 : frame < 82 ? (frame % 2 ? 0.3 : 0.9) : interpolate(frame, [82, 95], [0.25, 0.02], clamp);
  const flash = frame >= 75 && frame < 80 ? 0.6 : 0;
  return (
    <>
      <NightSky glow={lit} />
      <DarkCity lit={lit} />
      <Snow amount={0.6} speed={0.6} />
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash }} />
      <Pop at={0} x={W / 2} y={330}>
        <Pill text="⚡ 30 КҮН ТОКСУЗ" bg="#c8141e" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={104} color="#fff" glow="#3a6cff">БИШКЕКТЕ</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={600}>
        <Title size={104} color={COL.y} glow="#ff8a00">СВЕТ ӨЧСӨ?</Title>
      </Pop>
      <Pop at={90} x={W / 2} y={760}>
        <Card border={COL.r} width={420} style={{ textAlign: "center", padding: "12px 20px" }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: COL.r }}>💡 OFF</div>
        </Card>
      </Pop>
    </>
  );
};

const Tile: React.FC<{ icon: string; text: string; color: string; ok?: boolean }> = ({ icon, text, color, ok }) => (
  <Card border={color} width={440} style={{ textAlign: "center", padding: "20px 14px", position: "relative" }}>
    <div style={{ fontSize: 110, lineHeight: 1.1, filter: ok ? "none" : "grayscale(0.7) brightness(0.8)" }}>{icon}</div>
    <div style={{ fontSize: 40, fontWeight: 900, color, whiteSpace: "nowrap" }}>{text}</div>
    <div style={{ position: "absolute", right: 18, top: 12, fontSize: 64 }}>{ok ? "✅" : "❌"}</div>
  </Card>
);

const Day1: React.FC = () => {
  const frame = useCurrentFrame();
  // apartment block with water only reaching low floors
  const floors = 9;
  const water = interpolate(frame, [110, 170], [9, 2], clamp);
  return (
    <>
      <Backdrop />
      <Pop at={6} x={290} y={480}>
        <Tile icon="🛗" text="ЛИФТ" color={COL.y} />
      </Pop>
      <Pop at={40} x={790} y={480}>
        <Tile icon="🚦" text="СВЕТОФОР" color={COL.r} />
      </Pop>
      <Pop at={100} x={W / 2} y={1080}>
        <Card border={COL.c} width={900} style={{ display: "flex", alignItems: "center", gap: 30, padding: "20px 30px" }}>
          <svg width={240} height={440} viewBox="0 0 240 440">
            <rect x={10} y={10} width={220} height={420} fill="#2a3550" stroke="#fff" strokeWidth={5} />
            {Array.from({ length: floors }).map((_, f) => {
              const y = 430 - (f + 1) * 46;
              const wet = f < water;
              return (
                <g key={f}>
                  <rect x={30} y={y + 8} width={180} height={30} rx={4} fill={wet ? "rgba(80,180,255,0.8)" : "rgba(60,70,95,0.9)"} />
                  <text x={120} y={y + 31} textAnchor="middle" fontSize={22} fontWeight={900} fill="#fff" fontFamily="Inter">{wet ? "💧" : "🚱"}</text>
                </g>
              );
            })}
          </svg>
          <div>
            <div style={{ fontSize: 50, fontWeight: 900, color: COL.c }}>🚰 СУУ ЖОК</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#d6e2f2", marginTop: 10 }}>БИЙИК КАБАТТАРГА СУУ ЧЫКПАЙТ</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: "#9fb0cc", marginTop: 10 }}>НАСОСТОР ТОК МЕНЕН ИШТЕЙТ</div>
          </div>
        </Card>
      </Pop>
    </>
  );
};

const Phone: React.FC = () => {
  const frame = useCurrentFrame();
  const bat = Math.round(interpolate(frame, [10, 120], [100, 0], clamp));
  const bars = Math.max(0, Math.ceil(interpolate(frame, [40, 120], [4, 0], clamp)));
  const batCol = bat > 50 ? COL.g : bat > 20 ? COL.y : COL.r;
  return (
    <>
      <Backdrop />
      <Pop at={4} x={300} y={760}>
        <div style={{ width: 330, height: 620, borderRadius: 50, background: "#0b0f1a", border: "10px solid #3a4560", boxSizing: "border-box", padding: 26, fontFamily: FONT, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 60 }}>
            {[1, 2, 3, 4].map((b) => (
              <div key={b} style={{ width: 22, height: 14 * b, background: b <= bars ? "#fff" : "#38405a", borderRadius: 4 }} />
            ))}
          </div>
          <div style={{ width: 200, height: 360, border: "8px solid #fff", borderRadius: 26, position: "relative", boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: 10, right: 10, bottom: 10, height: `${bat * 0.93}%`, background: batCol, borderRadius: 14 }} />
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, color: batCol }}>{bat}%</div>
        </div>
      </Pop>
      <Pop at={90} x={770} y={560}>
        <Card border={COL.r} width={480} style={{ textAlign: "center", padding: "18px 14px" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.r }}>💳 КАРТА ❌</div>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.r, marginTop: 8 }}>🏧 БАНКОМАТ ❌</div>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.r, marginTop: 8 }}>📱 QR ❌</div>
        </Card>
      </Pop>
      <Pop at={170} x={770} y={930}>
        <Card border={COL.g} width={480} style={{ textAlign: "center", padding: "18px 14px" }}>
          <div style={{ fontSize: 90, lineHeight: 1.1 }}>💵</div>
          <div style={{ fontSize: 42, fontWeight: 900, color: COL.g }}>НАКТАЛАЙ ✅</div>
        </Card>
      </Pop>
    </>
  );
};

const Cold: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [20, 200], [22, 10], clamp);
  const frost = interpolate(frame, [60, 250], [0, 1], clamp);
  return (
    <>
      <Backdrop />
      <Snow amount={1.1} speed={1} />
      <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 ${200 * frost}px ${60 * frost}px rgba(190,230,255,0.6)` }} />
      <Pop at={6} x={250} y={930}>
        <Thermometer value={t} min={-10} max={30} height={620} cold={t < 16} />
      </Pop>
      <Pop at={6} x={680} y={560}>
        <Card border={COL.c} width={560} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.c }}>🏠 БАТИРДЕ</div>
          <div style={{ fontSize: 120, fontWeight: 900 }}>+{Math.round(t)}°C</div>
        </Card>
      </Pop>
      <Pop at={90} x={680} y={950}>
        <Card border={COL.r} width={560} style={{ textAlign: "center", padding: "18px 20px" }}>
          <div style={{ fontSize: 80, lineHeight: 1.1, filter: `hue-rotate(${frost * 180}deg) saturate(${1 - frost * 0.6})` }}>♨️</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.r }}>БАТАРЕЯ МУЗДАЙТ</div>
        </Card>
      </Pop>
      <Pop at={200} x={680} y={1260}>
        <Card border={COL.y} width={560} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: COL.y }}>🏭 ТЭЦ КЫРСЫГЫ: +10°C</div>
        </Card>
      </Pop>
    </>
  );
};

const Food: React.FC = () => {
  const frame = useCurrentFrame();
  const door = interpolate(frame, [10, 40], [0, 1], clamp);
  return (
    <>
      <Backdrop />
      <Pop at={4} x={300} y={760}>
        <svg width={360} height={620} viewBox="0 0 360 620">
          <rect x={20} y={10} width={320} height={600} rx={30} fill="#dfe6f2" stroke="#000" strokeWidth={6} />
          <rect x={40} y={210} width={280} height={380} rx={14} fill="#1d2436" />
          {["🥩", "🥛", "🧀", "🍗"].map((e, k) => (
            <text key={k} x={90 + (k % 2) * 150} y={310 + Math.floor(k / 2) * 150} fontSize={80} textAnchor="middle" style={{ filter: `sepia(${interpolate(frame, [40, 140], [0, 1], clamp)}) hue-rotate(${interpolate(frame, [40, 140], [0, 60], clamp)}deg)` }}>{e}</text>
          ))}
          <rect x={20} y={200} width={320 * (1 - door * 0.85)} height={410} rx={20} fill="#eef2f9" stroke="#000" strokeWidth={6} />
          <rect x={20} y={10} width={320} height={190} rx={30} fill="#eef2f9" stroke="#000" strokeWidth={6} />
          <rect x={290} y={60} width={16} height={90} rx={8} fill="#8a96ad" />
        </svg>
      </Pop>
      {frame > 70 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${220 + k * 70},${520 - ((frame * 2 + k * 30) % 90)} q15,-20 0,-40 q-15,-20 0,-40`} stroke="#8fd16a" strokeWidth={8} fill="none" opacity={0.7} />
          ))}
        </svg>
      ) : null}
      <Pop at={60} x={770} y={560}>
        <Card border={COL.r} width={470} style={{ textAlign: "center", padding: "18px 14px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.r }}>🤢 БУЗУЛАТ</div>
          <div style={{ fontSize: 66, fontWeight: 900 }}>1-2 КҮН</div>
        </Card>
      </Pop>
      <Pop at={110} x={770} y={880}>
        <Card border={COL.y} width={470} style={{ textAlign: "center", padding: "18px 14px" }}>
          <div style={{ fontSize: 80, lineHeight: 1.1 }}>🏢❄️🥩</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.y }}>БАЛКОН = МУЗДАТКЫЧ 😄</div>
        </Card>
      </Pop>
      <Pop at={185} x={770} y={1200}>
        <Card border={COL.r} width={470} style={{ textAlign: "center", padding: "14px 14px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: COL.r }}>⛽ АЗС ❌</div>
        </Card>
      </Pop>
    </>
  );
};

const Real: React.FC = () => {
  const frame = useCurrentFrame();
  const glitch = frame % 40 < 3 ? 1 : 0;
  return (
    <>
      <Backdrop />
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 6px)" }} />
      <Pop at={6} x={W / 2} y={520}>
        <Card border={COL.r} width={900} style={{ textAlign: "center", translate: `${glitch * 12}px 0` }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.r }}>🔴 БЛЭКАУТ</div>
          <div style={{ fontSize: 120, fontWeight: 900 }}>25.01.2022</div>
        </Card>
      </Pop>
      {[
        { t: "🇰🇬 КЫРГЫЗСТАН", at: 90 },
        { t: "🇰🇿 КАЗАКСТАН", at: 115 },
        { t: "🇺🇿 ӨЗБЕКСТАН", at: 140 },
      ].map((c, k) => (
        <Pop key={k} at={c.at} x={W / 2} y={830 + k * 170}>
          <Card border={COL.y} width={700} style={{ textAlign: "center", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 52, fontWeight: 900 }}>{c.t}</div>
            <div style={{ fontSize: 54, opacity: (frame + k * 7) % 20 < 10 ? 1 : 0.25 }}>💡</div>
          </Card>
        </Pop>
      ))}
    </>
  );
};

const Candle: React.FC<{ size?: number }> = ({ size = 1 }) => {
  const frame = useCurrentFrame();
  const f = 1 + 0.08 * Math.sin(frame / 2.3) + 0.05 * Math.sin(frame / 1.3);
  return (
    <svg width={220 * size} height={420 * size} viewBox="-110 -220 220 420" style={{ overflow: "visible" }}>
      <circle cx={0} cy={-110} r={180} fill="rgba(255,170,60,0.18)" />
      <ellipse cx={0} cy={-110} rx={28 * f} ry={60 * f} fill="#ffb02e" />
      <ellipse cx={0} cy={-95} rx={14} ry={34 * f} fill="#fff3c4" />
      <rect x={-4} y={-60} width={8} height={24} fill="#222" />
      <rect x={-55} y={-40} width={110} height={240} rx={14} fill="#f4ecdc" stroke="#000" strokeWidth={6} />
    </svg>
  );
};

const Outro: React.FC = () => (
  <>
    <NightSky />
    <DarkCity lit={0.03} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 52%, rgba(255,170,60,0.35) 0%, rgba(0,0,0,0.6) 55%)" }} />
    <div style={{ position: "absolute", left: W / 2, top: 1000, translate: "-50% -50%" }}>
      <Candle />
    </div>
    <Pop at={6} x={W / 2} y={470}>
      <Card border={COL.g} width={860} style={{ textAlign: "center", padding: "18px 24px" }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: COL.g }}>💡 СВЕТТИ ҮНӨМДӨ!</div>
      </Card>
    </Pop>
    <Pop at={70} x={W / 2} y={1300}>
      <Title size={64} color={COL.y} glow="#ff8a00">🕯️ СЕН ЭМНЕ КЫЛАСЫҢ?</Title>
    </Pop>
    <Pop at={150} x={W / 2} y={1410}>
      <Title size={58} color={COL.c} glow="#1a8cff">📲 ДОСУҢА ЖӨНӨТ!</Title>
    </Pop>
  </>
);

const SCENES = [Hook, Day1, Phone, Cold, Food, Real, Outro];
const SOURCES = [
  "",
  "Kaktus.media, 25.01.2022: токсуз «Бишкекводоканалдын» насостору иштеген эмес",
  "Байланыш мунаралары жана төлөм системалары ток менен иштейт",
  "Kaktus.media: ТЭЦдеги кырсыктан кийин батирлерде ~+10°C",
  "USDA: токсуз муздаткыч ~4 саат, тоңдургуч ~48 саат",
  "24.kg, Kaktus.media: 25.01.2022 Борбордук Азиядагы блэкаут",
  "Указ: 2023-жылдан энергетикада өзгөчө кырдаал режими",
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

export const Svet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    {SCENES.map((Comp, i) => (
      <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
        <Comp />
        {i > 0 ? (
          <Pop x={W / 2} y={215}>
            <Pill text={LABELS[i]} bg={i === 5 ? "rgba(200,20,30,0.95)" : "rgba(40,60,120,0.95)"} />
          </Pop>
        ) : null}
        {SOURCES[i] ? (
          <div style={{ position: "absolute", top: 1730, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 25, color: "rgba(215,228,250,0.85)" }}>{SOURCES[i]}</div>
        ) : null}
      </Sequence>
    ))}
    <Captions />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(6,10,22,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 250, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const SvetCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <NightSky />
        <div style={{ position: "absolute", inset: 0, filter: "blur(4px)", opacity: 0.6 }}><DarkCity lit={0.05} /></div>
        <Abs x={W / 2} y={345}><Pill text="⚠️ 2022-ЖЫЛЫ БОЛГОН" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={76}>БИШКЕКТЕ 1 АЙ</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={110} color={COL.y} glow="#ff8a00">СВЕТ ӨЧСӨ,</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={80}>ЭМНЕ БОЛОТ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="🛗 1-КҮН" text="Лифт, светофор токтойт" locked={false} color={COL.y} />
            <LockRow tm="📵 2-3-КҮН" text="Байланыш, карта жок" locked color={COL.c} />
            <LockRow tm="🥶 1-ЖУМА" text="Батирде +10°C" locked color={COL.r} />
            <LockRow tm="🧊 ТАМАК" text="Балкон = муздаткыч" locked color="#b48cff" />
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
      <NightSky />
      <DarkCity lit={0.03} />
      <Snow amount={0.5} speed={0} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 56%, rgba(255,170,60,0.4) 0%, rgba(0,0,0,0.55) 50%)" }} />
      <Abs x={W / 2} y={1080}><Candle size={1.1} /></Abs>
      <Abs x={W / 2} y={330}><Pill text="⚡ 30 КҮН ТОКСУЗ" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={104} color="#fff" glow="#3a6cff">БИШКЕКТЕ</Title></Abs>
      <Abs x={W / 2} y={600}><Title size={104} color={COL.y} glow="#ff8a00">СВЕТ ӨЧСӨ?</Title></Abs>
      <Abs x={W / 2} y={1510}><Title size={116}>ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
