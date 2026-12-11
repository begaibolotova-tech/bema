import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./kara_data.json";
import { H, rnd, W } from "./Scenery";
import { Person } from "./Kosmos";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["", "🔭 ЭҢ ЖАКЫН", "🍝 СОЗУЛУУ", "⏱️ УБАКЫТ", "🌌 АЛП КАРА ТЕШИК", "🚫 ГОРИЗОНТ", "📸 2019"];

const Stars: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #1a0f2e 0%, #05030c 70%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 300 }).map((_, k) => (
          <circle key={k} cx={rnd(k, 121) * W} cy={rnd(k, 122) * H} r={0.6 + rnd(k, 123) * 2} fill="#fff"
            opacity={0.25 + 0.75 * Math.abs(Math.sin(frame / (25 + rnd(k, 124) * 40) + k))} />
        ))}
      </svg>
    </>
  );
};

/** Black hole: lensed accretion disk + photon ring + shadow. */
export const BlackHole: React.FC<{ r: number; spin?: number; blur?: number }> = ({ r, spin = 0, blur = 0 }) => {
  const frame = useCurrentFrame();
  const t = frame / 30 + spin;
  return (
    <svg width={r * 5} height={r * 4} viewBox={`${-r * 2.5} ${-r * 2} ${r * 5} ${r * 4}`} style={{ overflow: "visible", filter: blur ? `blur(${blur}px)` : undefined }}>
      <defs>
        <radialGradient id={`glow${r}`}>
          <stop offset="30%" stopColor="rgba(255,160,40,0.55)" />
          <stop offset="100%" stopColor="rgba(255,120,20,0)" />
        </radialGradient>
        <linearGradient id={`disk${r}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#ff6a00" />
          <stop offset={`${(0.3 + 0.2 * Math.sin(t)) * 100}%`} stopColor="#ffe9a8" />
          <stop offset="100%" stopColor="#ff3d00" />
        </linearGradient>
      </defs>
      <circle r={r * 2.2} fill={`url(#glow${r})`} />
      {/* back part of disk lensed over the top */}
      <ellipse cx={0} cy={-r * 0.15} rx={r * 1.25} ry={r * 1.15} fill="none" stroke={`url(#disk${r})`} strokeWidth={r * 0.28} opacity={0.85} />
      {/* main disk */}
      <ellipse cx={0} cy={0} rx={r * 2.3} ry={r * 0.42} fill="none" stroke={`url(#disk${r})`} strokeWidth={r * 0.35} />
      {Array.from({ length: 30 }).map((_, k) => {
        const a = (k / 30) * Math.PI * 2 + t * 1.2;
        return <circle key={k} cx={Math.cos(a) * r * 2.1} cy={Math.sin(a) * r * 0.38} r={r * 0.04} fill="#fff6d0" opacity={Math.sin(a) > 0 ? 0.9 : 0.25} />;
      })}
      <circle r={r * 1.02} fill="none" stroke="#fff0c0" strokeWidth={r * 0.05} />
      <circle r={r} fill="#000" />
      {/* front part of the disk over the shadow */}
      <path d={`M${-r * 2.3},0 A${r * 2.3},${r * 0.42} 0 0 0 ${r * 2.3},0`} fill="none" stroke={`url(#disk${r})`} strokeWidth={r * 0.35} />
    </svg>
  );
};

const Hook: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: W / 2, top: 1060, translate: "-50% -50%" }}>
      <BlackHole r={190} />
    </div>
    <Pop at={0} x={W / 2} y={330}>
      <Pill text="⚠️ КАЙТУУ ЖОК" bg="#c8141e" />
    </Pop>
    <Pop at={4} x={W / 2} y={470}>
      <Title size={120} color="#ffd08a" glow="#ff7a00">КАРА ТЕШИККЕ</Title>
    </Pop>
    <Pop at={10} x={W / 2} y={600}>
      <Title size={120} color={COL.y} glow="#ff8a00">ТҮШСӨҢ?</Title>
    </Pop>
  </>
);

const Nearest: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 360, top: 1050, translate: "-50% -50%" }}>
        <BlackHole r={90} />
      </div>
      <div style={{ position: "absolute", left: 360 + Math.cos(frame / 20) * 300, top: 1050 + Math.sin(frame / 20) * 90, translate: "-50% -50%", fontSize: 80 }}>☀️</div>
      <Pop at={6} x={W / 2} y={560}>
        <Card border={COL.y} width={900} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: COL.y }}>GAIA BH1 • ЭҢ ЖАКЫН</div>
          <div style={{ fontSize: 90, fontWeight: 900 }}>1 560</div>
          <div style={{ fontSize: 38, fontWeight: 800, color: "#d6e2f2" }}>ЖАРЫК ЖЫЛЫ АЛЫС</div>
        </Card>
      </Pop>
      <Pop at={110} x={800} y={1300}>
        <Card border="#ff8a00" width={380} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 70, fontWeight: 900, color: "#ffb04a" }}>×10</div>
          <div style={{ fontSize: 34, fontWeight: 800 }}>КҮНДӨН ООР</div>
        </Card>
      </Pop>
    </>
  );
};

const Spaghetti: React.FC = () => {
  const frame = useCurrentFrame();
  const st = interpolate(frame, [30, 220], [1, 2.3], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 1420, translate: "-50% -50%" }}>
        <BlackHole r={110} />
      </div>
      <div style={{ position: "absolute", left: W / 2, top: 1130, translate: "-50% -50%", scale: `${1 / Math.sqrt(st)} ${st}`, transformOrigin: "50% 100%" }}>
        <Person size={0.8} />
      </div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d="M200,720 L200,560 M180,590 L200,560 L220,590" stroke="#7fe3ff" strokeWidth={8} fill="none" opacity={interpolate(frame, [40, 60], [0, 1], clamp)} />
        <path d="M880,1080 L880,1260 M860,1230 L880,1260 L900,1230" stroke={COL.r} strokeWidth={14} fill="none" opacity={interpolate(frame, [40, 60], [0, 1], clamp)} />
      </svg>
      <Pop at={180} x={W / 2} y={470}>
        <Stat icon="🍝" value="СПАГЕТТИФИКАЦИЯ" label="ТАРТЫЛУУ БУТТА КҮЧТҮҮРӨӨК" color={COL.y} valueSize={56} />
      </Pop>
    </>
  );
};

const Freeze: React.FC = () => {
  const frame = useCurrentFrame();
  const slow = interpolate(frame, [30, 200], [1, 0.02], clamp);
  const myAngle = frame * 12;
  const theirAngle = interpolate(frame, [0, 240], [0, 1], clamp) * 360 * 1.4 * slow + frame * 2 * slow;
  const Clock = ({ ang, lbl, col }: { ang: number; lbl: string; col: string }) => (
    <Card border={col} width={420} style={{ textAlign: "center" }}>
      <svg width={220} height={220} viewBox="-110 -110 220 220">
        <circle r={100} fill="#0c1020" stroke={col} strokeWidth={8} />
        <line x1={0} y1={0} x2={Math.sin((ang * Math.PI) / 180) * 80} y2={-Math.cos((ang * Math.PI) / 180) * 80} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        <circle r={10} fill="#fff" />
      </svg>
      <div style={{ fontSize: 36, fontWeight: 900, color: col }}>{lbl}</div>
    </Card>
  );
  return (
    <>
      <Pop at={6} x={290} y={620}>
        <Clock ang={myAngle} lbl="СЕНИН СААТЫҢ" col={COL.g} />
      </Pop>
      <Pop at={20} x={790} y={620}>
        <Clock ang={theirAngle} lbl="ДОСУҢ КӨРӨТ" col="#7fe3ff" />
      </Pop>
      <div style={{ position: "absolute", left: W / 2, top: 1300, translate: "-50% -50%" }}>
        <BlackHole r={110} />
      </div>
      <div style={{ position: "absolute", left: W / 2 + 40, top: interpolate(slow, [0.02, 1], [1110, 940]), translate: "-50% -50%", filter: `sepia(1) saturate(${1 + 4 * (1 - slow)}) hue-rotate(-30deg) brightness(${0.5 + 0.5 * slow})`, opacity: 0.4 + 0.6 * slow }}>
        <Person size={0.5} />
      </div>
      <Pop at={170} x={W / 2} y={900}>
        <Title size={64} color="#7fe3ff" glow="#1a8cff">❄️ ТОҢУП КАЛДЫ?</Title>
      </Pop>
    </>
  );
};

const Giant: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: W / 2, top: 1100, translate: "-50% -50%" }}>
        <BlackHole r={330} />
      </div>
      <div style={{ position: "absolute", left: interpolate(frame, [40, 260], [200, 520], clamp), top: interpolate(frame, [40, 260], [700, 1040], clamp), fontSize: 90, rotate: `${frame}deg` }}>🧑‍🚀</div>
      <Pop at={6} x={W / 2} y={470}>
        <Stat icon="🌌" value="4 000 000 × ☀️" label="САМАНЧЫНЫН ЖОЛУНУН БОРБОРУ" color={COL.y} valueSize={64} />
      </Pop>
      <Pop at={150} x={W / 2} y={660}>
        <Card border={COL.g} width={760} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COL.g }}>😐 ГОРИЗОНТТО ЭЧ НЕРСЕ СЕЗБЕЙСИҢ</div>
        </Card>
      </Pop>
    </>
  );
};

const Inside: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [0, 60], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: k * 0.9 }} />
      {[
        { t: "❌ КАЙТУУ ЖОК", c: COL.r, at: 10 },
        { t: "💡 ЖАРЫК ДА ЧЫКПАЙТ", c: COL.y, at: 50 },
        { t: "❓ ИЧИ — БЕЛГИСИЗ", c: "#7fe3ff", at: 100 },
      ].map((x, i) => (
        <Pop key={i} at={x.at} x={W / 2} y={620 + i * 220}>
          <Card border={x.c} width={820} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 60, fontWeight: 900, color: x.c }}>{x.t}</div>
          </Card>
        </Pop>
      ))}
    </>
  );
};

const Photo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={6} x={W / 2} y={720}>
        <Card border="#ff8a00" width={900} style={{ textAlign: "center" }}>
          <svg width={420} height={420} viewBox="-210 -210 420 420">
            <defs>
              <radialGradient id="eht">
                <stop offset="38%" stopColor="#000" />
                <stop offset="55%" stopColor="#ffb347" />
                <stop offset="68%" stopColor="#ff6a00" />
                <stop offset="100%" stopColor="rgba(80,10,0,0)" />
              </radialGradient>
            </defs>
            <circle r={200} fill="url(#eht)" style={{ filter: "blur(6px)" }} />
            <ellipse cx={60} cy={110} rx={90} ry={40} fill="rgba(255,230,150,0.45)" style={{ filter: "blur(14px)" }} />
          </svg>
          <div style={{ fontSize: 46, fontWeight: 900, color: "#ffb04a" }}>📸 2019 • M87*</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#d6e2f2" }}>EVENT HORIZON TELESCOPE</div>
        </Card>
      </Pop>
      <Pop at={180} x={W / 2} y={1240}>
        <Title size={64} color={COL.y} glow="#ff8a00">📲 ДОСУҢА ЖӨНӨТ!</Title>
      </Pop>
      <Pop at={195} x={W / 2} y={1340}>
        <div style={{ fontSize: 80, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 14}px` }}>👇</div>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Nearest, Spaghetti, Freeze, Giant, Inside, Photo];
const SOURCES = [
  "",
  "Harvard CfA / Gemini, 2022: Gaia BH1 ≈1 560 жарык жылы, ≈10 Күн массасы",
  "Astronomy.com; Wikipedia «Spaghettification»",
  "NASA: сырттан караганда объект «тоңуп калгандай» көрүнөт",
  "Sgr A* ≈4,3 млн Күн массасы, ≈27 000 жарык жылы (Wikipedia, Space.com)",
  "NASA: горизонттон ары эмне болору белгисиз",
  "Event Horizon Telescope, 10.04.2019 (M87*); 12.05.2022 (Sgr A*)",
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

export const Kara: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    <Stars />
    {SCENES.map((Comp, i) => (
      <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
        <Comp />
        {i > 0 ? (
          <Pop x={W / 2} y={215}>
            <Pill text={LABELS[i]} bg={i === 6 ? "rgba(200,110,0,0.95)" : "rgba(90,40,160,0.95)"} />
          </Pop>
        ) : null}
        {SOURCES[i] ? (
          <div style={{ position: "absolute", top: 1730, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 25, color: "rgba(220,215,250,0.8)" }}>{SOURCES[i]}</div>
        ) : null}
      </Sequence>
    ))}
    <Captions />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(10,6,24,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 260, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const KaraCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Stars />
        <Abs x={W / 2} y={345}><Pill text="😱 БУЛ ЧЫНДЫК" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={72}>КАРА ТЕШИККЕ ТҮШСӨҢ,</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={110} color={COL.y} glow="#ff8a00">ДЕНЕҢЕ</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={84}>ЭМНЕ БОЛОТ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="🔭 ЖАКЫН" text="1 560 жарык жылы" locked={false} color="#7fe3ff" />
            <LockRow tm="🍝 ДЕНЕ" text="Спагеттидей созулат" locked color={COL.y} />
            <LockRow tm="⏱️ УБАКЫТ" text="Тоңуп каласың" locked color="#b48cff" />
            <LockRow tm="🚫 ИЧИ" text="Илим билбейт" locked color={COL.r} />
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
      <Stars />
      <Abs x={W / 2} y={1080}><BlackHole r={230} /></Abs>
      {/* stretched astronaut falling in */}
      <Abs x={W / 2 + 230} y={880}>
        <div style={{ scale: "0.55 2.2", rotate: "25deg", filter: "drop-shadow(0 0 20px #ff8a00)" }}>
          <Person size={0.55} />
        </div>
      </Abs>
      <Abs x={W / 2} y={330}><Pill text="🍝 СПАГЕТТИДЕЙ СОЗУЛАСЫҢ" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={112} color="#ffd08a" glow="#ff7a00">КАРА ТЕШИККЕ</Title></Abs>
      <Abs x={W / 2} y={610}><Title size={120} color={COL.y} glow="#ff8a00">ТҮШСӨҢ?</Title></Abs>
      <Abs x={W / 2} y={1510}><Title size={116}>ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
