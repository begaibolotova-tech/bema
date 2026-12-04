import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import data from "./data.json";
import { City, H, rnd, Sky, Smog, Snow, Thermometer, W } from "./Scenery";
import { COL, FONT, Card, Pill, Pop, Rich, Source, Stat, Title } from "./UI";

const S = data.starts; // scene start frames (+ end)
const MONTHS = ["", "МАРТ", "МАЙ", "ИЮЛЬ", "СЕНТЯБРЬ", "ДЕКАБРЬ", ""];
const MONTH_IDX = [0, 3, 5, 7, 9, 12, 12];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Header: React.FC<{ scene: number }> = ({ scene }) => {
  const m = MONTH_IDX[scene];
  return (
    <>
      <Pop x={W / 2} y={215}>
        <Pill text={`❄️ ${MONTHS[scene]}`} bg="rgba(30,110,200,0.95)" />
      </Pop>
      <div style={{ position: "absolute", top: 300, left: W / 2, translate: "-50% 0", display: "flex", gap: 22 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              background: i < m ? "#7fe3ff" : "rgba(255,255,255,0.35)",
              boxShadow: i < m ? "0 0 12px #7fe3ff" : "none",
            }}
          />
        ))}
      </div>
    </>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const temp = interpolate(frame, [20, 110], [25, -15], clamp);
  return (
    <>
      <Pop at={0} x={W / 2} y={360}>
        <Title size={150} color="#bfeaff" glow="#2a8cff">БИШКЕКТЕ</Title>
      </Pop>
      <Pop at={6} x={W / 2} y={510}>
        <Title size={108}>КЫШ БҮТПӨСӨ?</Title>
      </Pop>
      <Pop at={12} x={W / 2} y={650}>
        <Title size={96} color={COL.y} glow="#ff8a00">1 ЖЫЛ БОЮ!</Title>
      </Pop>
      <Pop at={10} x={W / 2} y={1040}>
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <Thermometer value={temp} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 130, color: temp < 0 ? "#7fe3ff" : "#ff6a50", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>
            {temp > 0 ? "+" : temp < 0 ? "−" : ""}
            {Math.abs(Math.round(temp))}°C
          </div>
        </div>
      </Pop>
    </>
  );
};

const March: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Pop at={4} x={W / 2} y={560}>
        <Card border="#3ce682" width={880} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: "#d6e2f2" }}>21-МАРТ</div>
          <div style={{ fontSize: 92, fontWeight: 900, color: "#3ce682" }}>🌷 НООРУЗ</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: "#ff4b4b", marginTop: 6 }}>…БИРОК ЖАЗ ЖОК!</div>
        </Card>
      </Pop>
      {/* sumolok kazan with steam, snow falling into it */}
      <Pop at={30} x={330} y={1010}>
        <svg width={360} height={300}>
          {[0, 1, 2].map((k) => (
            <path
              key={k}
              d={`M${120 + k * 55},${90 - ((frame / 2 + k * 20) % 60)} q15,-25 0,-50 q-15,-25 0,-50`}
              stroke="rgba(255,255,255,0.7)"
              strokeWidth={10}
              fill="none"
              strokeLinecap="round"
              opacity={1 - ((frame / 2 + k * 20) % 60) / 60}
            />
          ))}
          <ellipse cx={180} cy={140} rx={160} ry={34} fill="#3a2a1f" />
          <path d="M20,140 Q30,280 180,285 Q330,280 340,140 Z" fill="#2a2a30" />
          <ellipse cx={180} cy={140} rx={140} ry={24} fill="#7a4a22" />
          <rect x={150} y={250} width={60} height={50} fill="#ff7a1a" opacity={0.85} />
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", textAlign: "center", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>
          СҮМӨЛӨК
        </div>
      </Pop>
      <Pop at={70} x={780} y={1030}>
        <Card border="#7fe3ff" width={380} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>ЯНВАРДАГЫДАЙ</div>
          <div style={{ fontSize: 110, fontWeight: 900, color: "#7fe3ff" }}>−3°C</div>
        </Card>
      </Pop>
      <Source text="Бишкек, январдын орточо температурасы ≈ −2,7°C (24.kg)" />
    </>
  );
};

const May: React.FC = () => {
  const frame = useCurrentFrame();
  const price = interpolate(frame, [60, 170], [120, 2500], clamp);
  return (
    <>
      {/* frozen apricot tree with icicles */}
      <Pop at={4} x={330} y={850}>
        <svg width={520} height={620}>
          <path d="M260,600 L250,330" stroke="#5a3b26" strokeWidth={34} strokeLinecap="round" />
          {[
            [255, 400, 120, 260],
            [255, 380, 400, 230],
            [250, 330, 180, 150],
            [252, 330, 340, 120],
            [140, 300, 70, 220],
            [370, 260, 460, 190],
          ].map(([x1, y1, x2, y2], k) => (
            <g key={k}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5a3b26" strokeWidth={16} strokeLinecap="round" />
              <line x1={x1} y1={y1 - 9} x2={x2} y2={y2 - 9} stroke="#f4f8ff" strokeWidth={8} strokeLinecap="round" />
              {[0.3, 0.55, 0.8].map((t, j) => (
                <path
                  key={j}
                  d={`M${x1 + (x2 - x1) * t - 6},${y1 + (y2 - y1) * t + 6} l6,${34 + 10 * Math.sin(frame / 20 + k + j)} l6,-34 z`}
                  fill="#cfefff"
                />
              ))}
            </g>
          ))}
        </svg>
      </Pop>
      <Pop at={40} x={330} y={520}>
        <div style={{ position: "relative", fontSize: 120 }}>
          🌸
          <div style={{ position: "absolute", left: -10, top: 60, width: 160, height: 14, background: "#ff4b4b", rotate: "-35deg", borderRadius: 7 }} />
        </div>
      </Pop>
      <Pop at={55} x={790} y={760}>
        <Card border={COL.y} width={420} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 130 }}>🍅</div>
          <div style={{ fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>1 КГ ПОМИДОР</div>
          <div style={{ fontSize: 76, fontWeight: 900, color: COL.y }}>{Math.round(price / 10) * 10} СОМ</div>
          <div style={{ fontSize: 46 }}>💰💰💰</div>
        </Card>
      </Pop>
    </>
  );
};

const July: React.FC = () => {
  const frame = useCurrentFrame();
  const flip = interpolate(frame, [20, 50], [0, 1], clamp);
  return (
    <>
      <Pop at={4} x={W / 2} y={540}>
        <Card border="#ff8a00" width={880} style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
          <div style={{ fontSize: 96, fontWeight: 900, color: "#ff6a50", opacity: 1 - flip * 0.6, textDecoration: flip > 0.5 ? "line-through" : "none" }}>
            ☀️ +30°C
          </div>
          <div style={{ fontSize: 96, fontWeight: 900, color: "#7fe3ff", opacity: flip }}>−5°C</div>
        </Card>
      </Pop>
      {/* buried beach umbrella + skier sliding */}
      <Pop at={30} x={300} y={980}>
        <svg width={420} height={360}>
          <line x1={210} y1={60} x2={210} y2={330} stroke="#444" strokeWidth={10} />
          <path d="M40,120 Q210,-40 380,120 Z" fill="#ff5a4a" />
          <path d="M40,120 Q125,60 125,120 Z M210,120 Q210,40 295,120 Z" fill="#fff" opacity={0.85} />
          <path d="M60,110 Q210,60 360,110" stroke="#f4f8ff" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d="M0,330 Q210,250 420,330 L420,360 L0,360 Z" fill="#f4f8ff" />
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", textAlign: "center", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>
          ЫСЫК-КӨЛ ПЛЯЖЫ
        </div>
      </Pop>
      <div
        style={{
          position: "absolute",
          fontSize: 150,
          left: interpolate(frame, [40, 200], [W + 60, 520], clamp),
          top: interpolate(frame, [40, 200], [820, 940], clamp),
        }}
      >
        ⛷️
      </div>
      <Pop at={120} x={W / 2} y={1330}>
        <Stat icon="🧥" value="ЧАПАН + ТЕБЕТЕЙ" label="ЖАЙКЫ МОДА 2026" color="#7fe3ff" />
      </Pop>
    </>
  );
};

const September: React.FC = () => {
  const frame = useCurrentFrame();
  const aqi = interpolate(frame, [40, 150], [0, 1], clamp);
  const ang = -180 + 175 * aqi;
  return (
    <>
      {/* chimneys with coal smoke */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[180, 470, 820].map((x, k) => (
          <g key={k}>
            <rect x={x} y={1330} width={50} height={140} fill="#4a3a30" />
            {Array.from({ length: 6 }).map((_, j) => {
              const ph = ((frame / 40 + j / 6 + k * 0.2) % 1);
              return <circle key={j} cx={x + 25 + ph * 120 + Math.sin(ph * 6) * 20} cy={1320 - ph * 380} r={30 + ph * 70} fill="rgba(70,60,55,0.55)" opacity={1 - ph} />;
            })}
          </g>
        ))}
      </svg>
      <Pop at={20} x={W / 2} y={640}>
        <Card border={COL.r} width={760} style={{ textAlign: "center", paddingBottom: 18 }}>
          <div style={{ fontSize: 40, fontWeight: 900 }}>АБАНЫН САПАТЫ</div>
          <svg width={600} height={330} viewBox="0 0 600 330">
            {["#3ce682", "#ffd400", "#ff8a00", "#ff4b4b", "#a03cff"].map((c, i) => {
              const a0 = Math.PI + (i / 5) * Math.PI;
              const a1 = Math.PI + ((i + 1) / 5) * Math.PI;
              const r = 250;
              return (
                <path
                  key={i}
                  d={`M${300 + Math.cos(a0) * r},${300 + Math.sin(a0) * r} A${r},${r} 0 0 1 ${300 + Math.cos(a1) * r},${300 + Math.sin(a1) * r}`}
                  stroke={c}
                  strokeWidth={46}
                  fill="none"
                />
              );
            })}
            <line x1={300} y1={300} x2={300 + Math.cos((ang * Math.PI) / 180) * 210} y2={300 + Math.sin((ang * Math.PI) / 180) * 210} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
            <circle cx={300} cy={300} r={22} fill="#fff" />
          </svg>
        </Card>
      </Pop>
      <Pop at={140} x={W / 2} y={1050}>
        <Stat icon="😷" value="×30 ЧЕЙИН" label="НОРМАДАН ЖОГОРУ (КЫШЫНДА)" color={COL.r} />
      </Pop>
      <Source text="ADB/UN: кышында булгануу ДСУ нормасынан 30 эсеге чейин жогору; негизги булагы — көмүр" />
    </>
  );
};

const December: React.FC = () => {
  const frame = useCurrentFrame();
  const g = interpolate(frame, [20, 110], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const flick = frame > 130 ? 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.7)) * (frame < 170 ? 1 : 0) : 1;
  return (
    <>
      <Pop at={4} x={W / 2} y={700}>
        <Card border={COL.y} width={900}>
          <div style={{ fontSize: 42, fontWeight: 900, textAlign: "center", marginBottom: 18 }}>ЭЛЕКТР, МЛРД КВТ·СААТ (2026)</div>
          {[
            { lbl: "КЕРЕКТӨӨ", v: 19.6, c: "#ffd400" },
            { lbl: "ӨНДҮРҮШ", v: 15.5, c: "#3ce682" },
            { lbl: "ИМПОРТ", v: 4.1, c: "#ff4b4b" },
          ].map((b, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "14px 0" }}>
              <div style={{ width: 230, fontSize: 34, fontWeight: 800, color: "#d6e2f2" }}>{b.lbl}</div>
              <div style={{ height: 54, width: 520 * (b.v / 19.6) * g, background: b.c, borderRadius: 27 }} />
              <div style={{ fontSize: 40, fontWeight: 900, color: b.c }}>{(b.v * g).toFixed(1)}</div>
            </div>
          ))}
        </Card>
      </Pop>
      <Pop at={120} x={W / 2} y={1120}>
        <div style={{ fontSize: 190, opacity: flick, filter: `drop-shadow(0 0 ${40 * flick}px #ffd84a)` }}>💡</div>
      </Pop>
      <Source text="Энергетика министрлиги: 2026-ж. керектөө 19,6, импорт 4,1 млрд кВт·саат (24.kg, daryo.uz)" />
    </>
  );
};

const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const temp = interpolate(frame, [10, 90], [-3, -31.9], clamp);
  return (
    <>
      <Pop at={4} x={W / 2} y={600}>
        <Card border="#7fe3ff" width={900} style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <Thermometer value={temp} height={380} />
          <div>
            <div style={{ fontSize: 40, fontWeight: 800, color: "#d6e2f2" }}>РЕКОРД • 28.01.1969</div>
            <div style={{ fontSize: 120, fontWeight: 900, color: "#7fe3ff" }}>{temp.toFixed(1).replace(".", ",").replace("-", "−")}°</div>
          </div>
        </Card>
      </Pop>
      <Pop at={150} x={270} y={1060}>
        <Card border="#7fe3ff" width={380} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 110 }}>❄️</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: "#7fe3ff" }}>КЫШ</div>
        </Card>
      </Pop>
      <Pop at={160} x={W / 2} y={1060}>
        <Title size={70} color={COL.y}>VS</Title>
      </Pop>
      <Pop at={170} x={810} y={1060}>
        <Card border={COL.y} width={380} style={{ textAlign: "center" }}>
          <div style={{ fontSize: 110 }}>☀️</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: COL.y }}>ЖАЙ</div>
        </Card>
      </Pop>
      <Pop at={200} x={W / 2} y={1300}>
        <div style={{ fontSize: 86, translate: `0 ${Math.abs(Math.sin(frame / 5)) * 16}px` }}>👇</div>
      </Pop>
      <Source text="24.kg: Бишкектеги эң суук күн −31,9°C (28.01.1969)" />
    </>
  );
};

const SCENES = [Hook, March, May, July, September, December, Finale];

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const c = data.captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  const local = frame - c.from;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1555,
        translate: "0 -50%",
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 64,
        lineHeight: 1.15,
        WebkitTextStroke: "11px #000",
        paintOrder: "stroke fill",
        textShadow: "0 6px 12px rgba(0,0,0,0.5)",
        scale: interpolate(local, [0, 4, 7], [0.82, 1.06, 1], clamp),
      }}
    >
      <Rich text={c.text} />
    </div>
  );
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = S.findIndex((s, i) => frame >= s && frame < S[i + 1]);
  const smog = interpolate(frame, [S[4], S[4] + 60, S[5], S[5] + 30], [0, 1, 1, 0.3], clamp);
  const night = interpolate(frame, [S[5], S[5] + 60], [0, 0.6], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1426", overflow: "hidden" }}>
      <Sky smog={smog} night={night} />
      <City dark={night} />
      <Smog k={smog} />
      <Snow amount={scene === 0 ? 1.2 : 0.8} />
      {SCENES.map((Comp, i) => (
        <Sequence key={i} from={S[i]} durationInFrames={S[i + 1] - S[i]} layout="absolute-fill">
          {i > 0 && i < 6 ? <Header scene={i} /> : null}
          {i === 6 ? (
            <Pop x={W / 2} y={215}>
              <Pill text="🌷 ЖАЗ СӨЗСҮЗ КЕЛЕТ" bg="rgba(30,160,90,0.95)" />
            </Pop>
          ) : null}
          <Comp />
        </Sequence>
      ))}
      <Captions />
      {/* subtle vignette */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
    </AbsoluteFill>
  );
};

export { rnd };
