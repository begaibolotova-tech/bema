import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./kitep_data.json";
import { H, rnd, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Stat, Title } from "./UI";

const S = data.starts;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CREAM = "#ffe7b8";
const LABELS = ["", "📖 1 ЖЫЛДА", "👦 БАЛДАР", "🧠 МЭЭ", "😴 УЙКУ", "⏳ ӨМҮР", "✅ БҮГҮН БАШТА"];
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** Cosy dark-brown library backdrop with shelves and floating dust. */
const Cozy: React.FC<{ dim?: number }> = ({ dim = 0 }) => {
  const frame = useCurrentFrame();
  const cols = ["#b5483a", "#3a6db5", "#d8a33a", "#3a9a6a", "#7a4ab5", "#c8743a"];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, #3b2416 0%, #1c110b 60%, #0c0705 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        {[300, 1780].map((y, r) => (
          <g key={r}>
            <rect x={0} y={y} width={W} height={16} fill="#6b4226" />
            {Array.from({ length: 26 }).map((_, k) => {
              const h = 90 + rnd(k + r * 40, 111) * 70;
              return <rect key={k} x={k * 42} y={y - h} width={36} height={h} rx={3} fill={cols[(k + r) % 6]} />;
            })}
          </g>
        ))}
      </svg>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 50 }).map((_, k) => (
          <circle key={k} cx={(rnd(k, 112) * W + Math.sin(frame / 50 + k) * 30) % W} cy={((rnd(k, 113) * H - frame * (0.3 + rnd(k, 114) * 0.5)) % H + H) % H} r={1.5 + rnd(k, 115) * 2.5} fill="#ffd89a" opacity={0.35} />
        ))}
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: dim }} />
    </>
  );
};

/** Open book with a page flipping. */
export const Book: React.FC<{ w?: number; flip?: boolean }> = ({ w = 600, flip = true }) => {
  const frame = useCurrentFrame();
  const p = flip ? (frame % 45) / 45 : 0;
  const s = w / 600;
  const lines = (x0: number) => Array.from({ length: 9 }).map((_, k) => <rect key={k} x={x0} y={60 + k * 30} width={k === 8 ? 140 : 220} height={8} rx={4} fill="#c9b08a" />);
  return (
    <svg width={w} height={420 * s} viewBox="0 0 600 420" style={{ overflow: "visible" }}>
      <ellipse cx={300} cy={400} rx={290} ry={22} fill="rgba(0,0,0,0.4)" />
      <path d="M10,30 Q150,0 300,40 L300,390 Q150,350 10,380Z" fill="#fff6e4" stroke="#5a3a1e" strokeWidth={6} />
      <path d="M590,30 Q450,0 300,40 L300,390 Q450,350 590,380Z" fill="#fff6e4" stroke="#5a3a1e" strokeWidth={6} />
      <g>{lines(45)}</g>
      <g>{lines(335)}</g>
      {flip ? (
        <path d={`M300,40 Q${300 + 290 * Math.cos(p * Math.PI)},${10 - 40 * Math.sin(p * Math.PI)} ${300 + 290 * Math.cos(p * Math.PI)},${30 - 30 * Math.sin(p * Math.PI)} L${300 + 290 * Math.cos(p * Math.PI)},${380 - 30 * Math.sin(p * Math.PI)} Q${300 + 150 * Math.cos(p * Math.PI)},350 300,390Z`} fill="#fffaf0" stroke="#5a3a1e" strokeWidth={4} opacity={0.95} />
      ) : null}
      <line x1={300} y1={40} x2={300} y2={390} stroke="#5a3a1e" strokeWidth={6} />
    </svg>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const t = Math.max(0, 300 - Math.floor(frame / 30) * 1);
  return (
    <>
      <Cozy />
      <div style={{ position: "absolute", left: W / 2, top: 1080, translate: "-50% -50%" }}>
        <div style={{ position: "absolute", inset: -120, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,110,0.4) 0%, rgba(255,200,110,0) 65%)" }} />
        <Book w={720} />
      </div>
      <Pop at={0} x={W / 2} y={330}>
        <Pill text={`⏱️ ${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")} • КҮН САЙЫН`} bg="#c8141e" />
      </Pop>
      <Pop at={4} x={W / 2} y={470}>
        <Title size={90} color={CREAM} glow="#ff9a00">КҮНҮНӨ 5 МҮНӨТ</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={600}>
        <Title size={92}>КИТЕП ОКУСАҢ?</Title>
      </Pop>
    </>
  );
};

const Words: React.FC = () => {
  const frame = useCurrentFrame();
  const words = interpolate(frame, [40, 170], [0, 434000], clamp);
  const books = Math.floor(interpolate(frame, [150, 230], [0, 5.4], clamp));
  const cols = ["#b5483a", "#3a6db5", "#d8a33a", "#3a9a6a", "#7a4ab5"];
  return (
    <>
      <Cozy />
      <Pop at={4} x={W / 2} y={430}>
        <Stat icon="👀" value="~240 СӨЗ / МҮН" label="ОРТОЧО ОКУУ ЫЛДАМДЫГЫ" color={COL.c} valueSize={66} />
      </Pop>
      <Pop at={40} x={W / 2} y={680}>
        <Card border={COL.y} width={860} style={{ textAlign: "center", padding: "16px 24px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.y }}>📅 1 ЖЫЛДА</div>
          <div style={{ fontSize: 110, fontWeight: 900 }}>{fmt(words)}</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: "#e8d8c0" }}>СӨЗ</div>
        </Card>
      </Pop>
      <div style={{ position: "absolute", left: W / 2, top: 1330, translate: "-50% -100%", display: "flex", flexDirection: "column-reverse", alignItems: "center" }}>
        {Array.from({ length: 5 }).map((_, k) => (
          <div key={k} style={{ width: 420 - k * 20, height: 62, marginTop: 6, borderRadius: 10, background: cols[k], border: "5px solid #000", opacity: k < books ? 1 : 0, translate: k < books ? "0 0" : "0 -60px", transition: "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#fff" }}>📕 {k + 1}</div>
        ))}
      </div>
      <Pop at={200} x={W / 2} y={1400}>
        <Title size={66} color={COL.g} glow="#0f8a4a">= 5–6 КИТЕП 📚</Title>
      </Pop>
    </>
  );
};

const Kids: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [70, 170], [0, 1], clamp);
  const h = 560;
  return (
    <>
      <Cozy />
      <Pop at={4} x={W / 2} y={430}>
        <Card border={COL.c} width={860} style={{ textAlign: "center", padding: "14px 24px" }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: COL.c }}>📊 1 ЖЫЛДА ОКУЛГАН СӨЗ</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#e8d8c0" }}>АНДЕРСОН Ж.Б., 1988 • 5-КЛАСС ОКУУЧУЛАРЫ</div>
        </Card>
      </Pop>
      <div style={{ position: "absolute", left: W / 2, top: 1340, translate: "-50% -100%", display: "flex", gap: 90, alignItems: "flex-end", fontFamily: FONT }}>
        {[
          { v: 282000, lbl: "📖 ~5 МҮН/КҮН", col: COL.g, e: "😎" },
          { v: 8000, lbl: "📱 ~0 МҮН", col: COL.r, e: "😶" },
        ].map((b, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 340 }}>
            <div style={{ fontSize: 54, fontWeight: 900, color: b.col, opacity: k }}>{fmt(b.v * k)}</div>
            <div style={{ width: 200, height: Math.max(12, (b.v / 282000) * h * k), background: b.col, border: "5px solid #000", borderRadius: "20px 20px 0 0", boxShadow: `0 0 30px ${b.col}` }} />
            <div style={{ fontSize: 80, marginTop: 8 }}>{b.e}</div>
            <div style={{ fontSize: 34, fontWeight: 900, color: "#fff", whiteSpace: "nowrap" }}>{b.lbl}</div>
          </div>
        ))}
      </div>
      <Pop at={200} x={W / 2} y={1440}>
        <Title size={64} color={COL.y} glow="#ff8a00">×35 АЙЫРМА!</Title>
      </Pop>
    </>
  );
};

const Brain: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = interpolate(frame, [30, 150], [0, 1], clamp);
  const nodes = Array.from({ length: 22 }).map((_, k) => ({ x: -230 + rnd(k, 121) * 460, y: -150 + rnd(k, 122) * 290 }));
  return (
    <>
      <Cozy />
      <div style={{ position: "absolute", left: W / 2, top: 960, translate: "-50% -50%" }}>
        <svg width={680} height={520} viewBox="-340 -260 680 520">
          <path d="M-260,40 Q-300,-120 -170,-190 Q-80,-250 20,-215 Q120,-250 210,-170 Q310,-90 270,40 Q290,150 170,200 Q80,240 0,205 Q-90,240 -180,190 Q-290,150 -260,40Z" fill="#f4a6b8" stroke="#7a2a44" strokeWidth={10} />
          <path d="M0,-210 Q-20,0 0,200 M-200,-80 Q-120,-40 -160,40 Q-100,90 -170,150 M200,-90 Q120,-40 170,40 Q110,100 180,150 M-90,-180 Q-60,-120 -110,-70 M90,-180 Q60,-110 110,-60" stroke="#c4607c" strokeWidth={8} fill="none" />
          {nodes.map((a, i) =>
            nodes.slice(i + 1, i + 3).map((b, j) => (
              <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={COL.y} strokeWidth={4} opacity={glow * (0.4 + 0.6 * Math.abs(Math.sin(frame / 8 + i)))} />
            )),
          )}
          {nodes.map((a, i) => (
            <circle key={i} cx={a.x} cy={a.y} r={9} fill="#fff6c0" opacity={glow} style={{ filter: "drop-shadow(0 0 8px #ffd400)" }} />
          ))}
        </svg>
      </div>
      <Pop at={4} x={W / 2} y={440}>
        <Card border="#f4a6b8" width={860} style={{ textAlign: "center", padding: "14px 24px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: "#ffb8c8" }}>🧠 БАЙЛАНЫШТАР КҮЧӨЙТ</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#e8d8c0" }}>EMORY UNIVERSITY • 2013</div>
        </Card>
      </Pop>
      <Pop at={170} x={W / 2} y={1330}>
        <Card border={COL.g} width={700} style={{ textAlign: "center", padding: "12px 20px" }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: COL.g }}>⏳ БИР НЕЧЕ КҮН САКТАЛАТ</div>
        </Card>
      </Pop>
    </>
  );
};

const Sleep: React.FC = () => {
  const frame = useCurrentFrame();
  const z = (frame / 20) % 1;
  return (
    <>
      <Cozy dim={0.45} />
      <Pop at={4} x={290} y={820}>
        <Card border={COL.r} width={440} style={{ textAlign: "center", padding: "18px 10px", boxShadow: "0 0 60px rgba(80,140,255,0.6)" }}>
          <div style={{ width: 170, height: 300, margin: "0 auto", borderRadius: 26, border: "8px solid #222", background: "linear-gradient(180deg,#5aa0ff,#2a5ad8)", boxShadow: "0 0 50px #4a8aff" }} />
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.r, marginTop: 12 }}>📱 КӨЗ АЧЫК 😳</div>
        </Card>
      </Pop>
      <Pop at={40} x={790} y={820}>
        <Card border={COL.g} width={440} style={{ textAlign: "center", padding: "18px 10px", boxShadow: "0 0 60px rgba(255,190,90,0.5)" }}>
          <div style={{ height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Book w={340} flip={false} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.g, marginTop: 12 }}>📖 УЙКУ 😴</div>
        </Card>
      </Pop>
      <div style={{ position: "absolute", left: 900 + z * 40, top: 560 - z * 120, fontFamily: FONT, fontWeight: 900, fontSize: 50 + z * 30, color: "#cfe0ff", opacity: frame > 40 ? 1 - z : 0 }}>Z</div>
      <Pop at={140} x={W / 2} y={1280}>
        <Card border={COL.c} width={860} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.c }}>🌙 ЭКРАН → МЕЛАТОНИН ↓</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#e8d8c0" }}>PNAS, 2015 • HARVARD</div>
        </Card>
      </Pop>
    </>
  );
};

const Life: React.FC = () => {
  const frame = useCurrentFrame();
  const yrs = interpolate(frame, [60, 160], [0, 23], clamp);
  return (
    <>
      <Cozy />
      <Pop at={4} x={W / 2} y={440}>
        <Stat icon="🎓" value="YALE • 12 ЖЫЛ" label="3 635 АДАМ БАЙКАЛГАН" color={COL.c} valueSize={66} />
      </Pop>
      <Pop at={50} x={W / 2} y={830}>
        <Card border={COL.g} width={760} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.g }}>📚 КИТЕП ОКУГАНДАР</div>
          <div style={{ fontSize: 120, fontWeight: 900 }}>+{Math.round(yrs)} АЙ</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: "#e8d8c0" }}>≈ 2 ЖЫЛ УЗАГЫРААК</div>
        </Card>
      </Pop>
      <Pop at={200} x={W / 2} y={1270}>
        <Card border={COL.y} width={860} style={{ textAlign: "center", padding: "14px 20px" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: COL.y }}>⚠️ БАЙЛАНЫШ — СЕБЕП ЭМЕС</div>
        </Card>
      </Pop>
    </>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Cozy />
      <div style={{ position: "absolute", left: W / 2, top: 930, translate: "-50% -50%" }}>
        <Book w={620} />
      </div>
      <Pop at={6} x={W / 2} y={470}>
        <Title size={80} color={COL.g} glow="#0f8a4a">📖 БҮГҮН 5 МҮНӨТ!</Title>
      </Pop>
      <Pop at={60} x={W / 2} y={1270}>
        <Title size={58} color={CREAM} glow="#ff9a00">💬 КАЙСЫ КИТЕПТИ ОКУЙСУҢ?</Title>
      </Pop>
      <Pop at={90} x={W / 2} y={1380}>
        <div style={{ fontSize: 80, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 14}px` }}>👇</div>
      </Pop>
    </>
  );
};

const SCENES = [Hook, Words, Kids, Brain, Sleep, Life, Outro];
const SOURCES = [
  "",
  "Brysbaert (2019), J. Memory & Language: ≈238 сөз/мүн; 1 китеп ≈80 000 сөз",
  "Anderson, Wilson & Fielding (1988), Reading Research Quarterly",
  "Berns et al. (2013), Brain Connectivity — Emory University",
  "Chang et al. (2015), PNAS: экрандуу китеп мелатонинди басат",
  "Bavishi, Slade & Levy (2016), Social Science & Medicine — Yale",
  "",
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

export const Kitep: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    {SCENES.map((Comp, i) => (
      <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
        <Comp />
        {i > 0 ? (
          <Pop x={W / 2} y={215}>
            <Pill text={LABELS[i]} bg="rgba(160,80,30,0.95)" />
          </Pop>
        ) : null}
        {SOURCES[i] ? (
          <div style={{ position: "absolute", top: 1730, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 25, color: "rgba(250,235,215,0.85)" }}>{SOURCES[i]}</div>
        ) : null}
      </Sequence>
    ))}
    <Captions />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(24,14,8,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 38, color, width: 250, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 36, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

export const KitepCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Cozy />
        <Abs x={W / 2} y={345}><Pill text="🔬 ИЛИМ ДАЛИЛДЕДИ" bg="#c8141e" /></Abs>
        <Abs x={W / 2} y={470}><Title size={76}>КҮНҮНӨ 5 МҮНӨТ</Title></Abs>
        <Abs x={W / 2} y={590}><Title size={104} color={CREAM} glow="#ff9a00">КИТЕП ОКУСАҢ</Title></Abs>
        <Abs x={W / 2} y={710}><Title size={80}>ЭМНЕ БОЛОТ?</Title></Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="📖 1 ЖЫЛДА" text="5–6 китеп окуйсуң" locked={false} color={COL.y} />
            <LockRow tm="🧠 МЭЭ" text="Байланыштар күчөйт" locked color="#ffb8c8" />
            <LockRow tm="😴 УЙКУ" text="Тезирээк уктайсың" locked color={COL.c} />
            <LockRow tm="⏳ ӨМҮР" text="~2 жыл узак" locked color={COL.g} />
          </div>
        </Abs>
        <Abs x={W / 2} y={1400}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#ffeed8", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>ЖООБУ ВИДЕОДО</div>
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
      <Cozy />
      <Abs x={W / 2} y={1060}>
        <div style={{ position: "absolute", inset: -140, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,110,0.45) 0%, rgba(255,200,110,0) 65%)" }} />
        <Book w={760} flip={false} />
      </Abs>
      <Abs x={W / 2} y={790}><Pill text="⏳ +2 ЖЫЛ ӨМҮР?" bg="#0f7a5a" /></Abs>
      <Abs x={W / 2} y={330}><Pill text="⏱️ КҮНҮНӨ 5 МҮНӨТ" bg="#c8141e" /></Abs>
      <Abs x={W / 2} y={470}><Title size={110} color={CREAM} glow="#ff9a00">КИТЕП</Title></Abs>
      <Abs x={W / 2} y={600}><Title size={104}>ОКУСАҢ?</Title></Abs>
      <Abs x={W / 2} y={1510}><Title size={116}>ЭМНЕ БОЛОТ?</Title></Abs>
    </AbsoluteFill>
  );
};
