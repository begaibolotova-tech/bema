import React from "react";
import { AbsoluteFill, Img, Still, staticFile } from "remotion";

const W = 1080;
const H = 1920;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Momo: React.FC<{ x?: number; y?: number; s?: number; r?: number; filter?: string }> = ({
  x = 540,
  y = 1080,
  s = 1.25,
  r = 0,
  filter,
}) => (
  <Img
    src={staticFile("panda/momo_full.png")}
    style={{
      position: "absolute",
      left: x - 288,
      top: y - 512,
      width: 576,
      height: 1024,
      transform: `rotate(${r}deg) scale(${s})`,
      filter,
    }}
  />
);

const Label: React.FC<{ n: number; t: string; dark?: boolean }> = ({ n, t, dark }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 80,
      textAlign: "center",
      fontFamily: "Arial Black, Arial, sans-serif",
      fontWeight: 900,
      fontSize: 74,
      color: dark ? "#1b1b1b" : "#fff",
      textShadow: dark ? "0 4px 0 rgba(255,255,255,0.6)" : "0 6px 18px rgba(0,0,0,0.45)",
      letterSpacing: 2,
    }}
  >
    {n}. {t}
  </div>
);

/* 1 Comic pop */
const Comic: React.FC = () => (
  <AbsoluteFill style={{ background: "#ffd400", overflow: "hidden" }}>
    <AbsoluteFill
      style={{
        backgroundImage: "radial-gradient(#ff3d6e 22%, transparent 24%)",
        backgroundSize: "36px 36px",
        opacity: 0.55,
      }}
    />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {new Array(18).fill(0).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const b = a + 0.17;
        return (
          <polygon
            key={i}
            points={`540,1000 ${540 + Math.cos(a) * 1600},${1000 + Math.sin(a) * 1600} ${540 + Math.cos(b) * 1600},${1000 + Math.sin(b) * 1600}`}
            fill="#fff36b"
          />
        );
      })}
    </svg>
    <Momo
      filter="drop-shadow(6px 0 0 #000) drop-shadow(-6px 0 0 #000) drop-shadow(0 6px 0 #000) drop-shadow(0 -6px 0 #000) drop-shadow(18px 18px 0 rgba(0,0,0,0.85)) saturate(1.4) contrast(1.15)"
    />
    <div
      style={{
        position: "absolute",
        left: 600,
        top: 300,
        padding: "26px 44px",
        background: "#fff",
        border: "8px solid #000",
        borderRadius: 60,
        fontFamily: "Arial Black, sans-serif",
        fontSize: 96,
        transform: "rotate(8deg)",
        boxShadow: "12px 12px 0 #000",
      }}
    >
      WOW!
    </div>
    <Label n={1} t="COMIC POP" dark />
  </AbsoluteFill>
);

/* 2 Neon night */
const Neon: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#0b0221 0%, #2a0a5e 55%, #120030 100%)", overflow: "hidden" }}>
    {new Array(9).fill(0).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: i * 125 - 20,
          bottom: 520,
          width: 110,
          height: 300 + rnd(i) * 600,
          background: "#1a0640",
          borderTop: `6px solid ${i % 2 ? "#ff2fd6" : "#2ff3ff"}`,
          boxShadow: `0 0 30px ${i % 2 ? "#ff2fd6" : "#2ff3ff"}`,
        }}
      />
    ))}
    <div
      style={{
        position: "absolute",
        left: -600,
        right: -600,
        bottom: -200,
        height: 760,
        background:
          "repeating-linear-gradient(90deg, rgba(47,243,255,0.8) 0 4px, transparent 4px 120px), repeating-linear-gradient(0deg, rgba(255,47,214,0.8) 0 4px, transparent 4px 90px)",
        transform: "perspective(600px) rotateX(62deg)",
      }}
    />
    <Momo filter="drop-shadow(0 0 10px #2ff3ff) drop-shadow(0 0 30px #ff2fd6) saturate(1.2)" />
    <Label n={2} t="NEON NIGHT" />
  </AbsoluteFill>
);

/* 3 Winter snow */
const Winter: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#9cc9ff, #e8f4ff 70%)", overflow: "hidden" }}>
    {[
      [120, 900, 0.9],
      [930, 880, 1],
    ].map(([x, y, s], i) => (
      <svg key={i} width={300} height={500} style={{ position: "absolute", left: x - 150, top: y - 400, transform: `scale(${s})` }}>
        <polygon points="150,0 270,200 30,200" fill="#2f7d5b" />
        <polygon points="150,100 290,330 10,330" fill="#2a6f50" />
        <polygon points="150,210 300,460 0,460" fill="#245f45" />
        <polygon points="150,0 200,90 100,90" fill="#fff" />
        <rect x={130} y={455} width={40} height={45} fill="#6b4226" />
      </svg>
    ))}
    <div style={{ position: "absolute", left: -100, right: -100, top: 1500, height: 600, borderRadius: "50% 50% 0 0", background: "linear-gradient(#ffffff,#dbeaff)" }} />
    <Momo y={1060} filter="brightness(1.05) saturate(0.95)" />
    {new Array(90).fill(0).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: rnd(i) * W,
          top: rnd(i + 99) * H,
          width: 8 + rnd(i + 5) * 18,
          height: 8 + rnd(i + 5) * 18,
          borderRadius: "50%",
          background: "#fff",
          opacity: 0.85,
          filter: rnd(i + 7) > 0.6 ? "blur(3px)" : undefined,
        }}
      />
    ))}
    <Label n={3} t="WINTER SNOW" dark />
  </AbsoluteFill>
);

/* 4 Underwater */
const Under: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#4fe3e0 0%, #0f8fb8 50%, #063a6b 100%)", overflow: "hidden" }}>
    <svg width={W} height={H} style={{ position: "absolute", opacity: 0.35 }}>
      {new Array(7).fill(0).map((_, i) => (
        <polygon key={i} points={`${100 + i * 150},0 ${160 + i * 150},0 ${300 + i * 170},1920 ${120 + i * 170},1920`} fill="#e9ffff" />
      ))}
    </svg>
    {new Array(6).fill(0).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: i * 190 - 30,
          bottom: -40,
          width: 60,
          height: 300 + rnd(i) * 300,
          borderRadius: 40,
          background: i % 2 ? "#ff7aa8" : "#3fbf6b",
        }}
      />
    ))}
    <Momo r={-6} y={1000} filter="saturate(0.9) hue-rotate(-8deg) brightness(1.03)" />
    {new Array(30).fill(0).map((_, i) => {
      const r = 10 + rnd(i) * 34;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 650 + rnd(i + 3) * 380,
            top: 200 + rnd(i + 4) * 1300,
            width: r,
            height: r,
            borderRadius: "50%",
            border: "3px solid rgba(255,255,255,0.8)",
            background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.7), rgba(255,255,255,0.05) 60%)",
          }}
        />
      );
    })}
    <Label n={4} t="UNDERWATER" />
  </AbsoluteFill>
);

/* 5 Space */
const Space: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, #3b1d7a 0%, #120a35 45%, #03020c 100%)", overflow: "hidden" }}>
    {new Array(160).fill(0).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: rnd(i) * W,
          top: rnd(i + 300) * H,
          width: 2 + rnd(i + 2) * 5,
          height: 2 + rnd(i + 2) * 5,
          borderRadius: "50%",
          background: "#fff",
          opacity: 0.4 + rnd(i + 9) * 0.6,
        }}
      />
    ))}
    <div
      style={{
        position: "absolute",
        left: 620,
        top: 1380,
        width: 700,
        height: 700,
        borderRadius: "50%",
        background: "radial-gradient(circle at 30% 30%, #ffb36b, #e2573b 60%, #6e1d2c)",
        boxShadow: "0 0 120px rgba(255,140,90,0.5)",
      }}
    />
    <div style={{ position: "absolute", left: 80, top: 300, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #c8f3ff, #4aa3e0 70%)" }} />
    <Momo r={-14} y={980} s={1.15} filter="drop-shadow(0 0 40px rgba(140,180,255,0.6))" />
    <Label n={5} t="SPACE" />
  </AbsoluteFill>
);

/* 6 Paper cut */
const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: "#ffe9c7", overflow: "hidden" }}>
    {[
      ["#ffcf8a", 1150],
      ["#ffb36b", 1330],
      ["#9bd18b", 1500],
      ["#6fb86a", 1650],
      ["#4f9a52", 1790],
    ].map(([c, y], i) => (
      <svg key={i} width={W} height={H} style={{ position: "absolute", filter: "drop-shadow(0 -10px 12px rgba(0,0,0,0.25))" }}>
        <path
          d={`M0 ${y} ${new Array(7)
            .fill(0)
            .map((_, k) => `Q ${k * 180 + 90} ${(y as number) - 80 - rnd(i * 9 + k) * 90} ${(k + 1) * 180} ${y}`)
            .join(" ")} L1080 1920 L0 1920Z`}
          fill={c as string}
        />
      </svg>
    ))}
    <div style={{ position: "absolute", left: 760, top: 300, width: 200, height: 200, borderRadius: "50%", background: "#ff8a5b", boxShadow: "0 10px 20px rgba(0,0,0,0.2)" }} />
    <Momo
      y={1060}
      filter="drop-shadow(10px 0 0 #fff) drop-shadow(-10px 0 0 #fff) drop-shadow(0 10px 0 #fff) drop-shadow(0 -10px 0 #fff) drop-shadow(0 22px 22px rgba(0,0,0,0.35))"
    />
    <Label n={6} t="PAPER CUT" dark />
  </AbsoluteFill>
);

/* 7 Retro TV / VHS */
const Retro: React.FC = () => (
  <AbsoluteFill style={{ background: "#2b2118", overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 330,
        width: 940,
        height: 1260,
        borderRadius: 90,
        background: "linear-gradient(#ffb3c8, #8fd3ff)",
        border: "30px solid #c79a64",
        boxShadow: "inset 0 0 120px rgba(0,0,0,0.55), 0 30px 60px rgba(0,0,0,0.6)",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: 940, height: 1260 }}>
        <Img src={staticFile("panda/momo_full.png")} style={{ position: "absolute", left: 182, top: 140, width: 576, height: 1024, filter: "drop-shadow(8px 0 0 rgba(255,0,80,0.55)) drop-shadow(-8px 0 0 rgba(0,220,255,0.55)) contrast(1.1) saturate(1.3)" }} />
      </div>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 3px, transparent 3px 7px)" }} />
      <div style={{ position: "absolute", left: 40, bottom: 40, fontFamily: "Courier New, monospace", fontSize: 54, color: "#fff", textShadow: "3px 0 #f0f, -3px 0 #0ff" }}>▶ PLAY  00:07</div>
    </div>
    <Label n={7} t="RETRO VHS" />
  </AbsoluteFill>
);

/* 8 Golden sunset */
const Sunset: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#ff7e5f 0%, #feb47b 45%, #ffd9a0 70%, #6b4b7a 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 340, top: 900, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(#fff6c8, #ffd36b 60%, rgba(255,180,80,0))", boxShadow: "0 0 200px 80px rgba(255,200,120,0.6)" }} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <path d="M0 1450 Q 300 1330 600 1430 T 1080 1400 L1080 1920 L0 1920Z" fill="#5a3a63" />
      <path d="M0 1600 Q 400 1500 800 1600 T 1080 1580 L1080 1920 L0 1920Z" fill="#3b2547" />
    </svg>
    <Momo y={1100} filter="sepia(0.25) saturate(1.2) drop-shadow(0 0 30px rgba(255,190,110,0.8))" />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(60,20,40,0.45) 100%)" }} />
    <Label n={8} t="GOLDEN SUNSET" />
  </AbsoluteFill>
);

const LIST: [string, React.FC][] = [
  ["PStyleComic", Comic],
  ["PStyleNeon", Neon],
  ["PStyleWinter", Winter],
  ["PStyleUnder", Under],
  ["PStyleSpace", Space],
  ["PStylePaper", Paper],
  ["PStyleRetro", Retro],
  ["PStyleSunset", Sunset],
];

export const PandaStyleStills: React.FC = () => (
  <>
    {LIST.map(([id, C]) => (
      <Still key={id} id={id} component={C} width={W} height={H} />
    ))}
  </>
);
