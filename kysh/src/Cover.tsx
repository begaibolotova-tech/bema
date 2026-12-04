import React from "react";
import { AbsoluteFill } from "remotion";
import { City, Sky, Snow, Thermometer, W } from "./Scenery";
import { COL, FONT, Card, Pill, Title } from "./UI";

const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

const Chip: React.FC<{ icon: string; text: string; color: string }> = ({ icon, text, color }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 16,
      background: "rgba(10,18,38,0.9)",
      border: `5px solid ${color}`,
      borderRadius: 40,
      padding: "14px 28px",
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 38,
      color: "#fff",
      whiteSpace: "nowrap",
    }}
  >
    <span style={{ fontSize: 60 }}>{icon}</span>
    {text}
  </div>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div
    style={{
      width: 920,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: 24,
      background: "rgba(10,18,38,0.92)",
      border: `5px solid ${color}`,
      borderRadius: 34,
      padding: "18px 30px",
      fontFamily: FONT,
      fontWeight: 900,
      marginBottom: 18,
    }}
  >
    <div style={{ fontSize: 40, color, width: 230 }}>{tm}</div>
    <div style={{ fontSize: 38, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);

export const Cover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#0b1426", overflow: "hidden" }}>
        <Sky night={0.4} />
        <City dark={0.4} />
        <Snow amount={1.3} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(5,10,25,0.35)" }} />
        <Abs x={W / 2} y={345}>
          <Pill text="😱 БУЛ ЧЫНДЫК" bg="#c8141e" />
        </Abs>
        <Abs x={W / 2} y={470}>
          <Title size={72}>КЫШ БҮТПӨСӨ,</Title>
        </Abs>
        <Abs x={W / 2} y={590}>
          <Title size={124} color={COL.y} glow="#ff8a00">ИЮЛДА</Title>
        </Abs>
        <Abs x={W / 2} y={710}>
          <Title size={88}>ЭМНЕ БОЛОТ?</Title>
        </Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="❄️ МАРТ" text="Нооруз бар, жаз жок" locked={false} color="#7fe3ff" />
            <LockRow tm="☀️ ИЮЛЬ" text="Ысык-Көлгө лыжа менен" locked color={COL.y} />
            <LockRow tm="😷 СЕНТ." text="Аба 30 эсе булганат" locked color={COL.r} />
            <LockRow tm="💡 ДЕК." text="Электр жетпейт" locked color="#3ce682" />
          </div>
        </Abs>
        <Abs x={W / 2} y={1400}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#ffebc8", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>
            ЖООБУ ВИДЕОДО
          </div>
        </Abs>
        <Abs x={W / 2} y={1495}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <span style={{ fontSize: 80 }}>👉</span>
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 62,
                color: "#2a1400",
                background: "#ffd600",
                border: "6px solid #fff",
                borderRadius: 70,
                padding: "22px 60px",
                boxShadow: "0 0 50px rgba(255,210,0,0.85)",
                whiteSpace: "nowrap",
              }}
            >
              ▶ ВИДЕОНУ КӨР
            </div>
            <span style={{ fontSize: 80, scale: "-1 1" }}>👉</span>
          </div>
        </Abs>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1426", overflow: "hidden" }}>
      <Sky />
      <City />
      <Snow amount={1.6} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, height: 620, background: "radial-gradient(ellipse at center, rgba(60,170,255,0.45) 0%, rgba(60,170,255,0) 70%)" }} />
      <Abs x={W / 2} y={345}>
        <Pill text="☀️ ИЮЛЬ: −5°C" bg="#c8141e" />
      </Abs>
      <Abs x={W / 2} y={485}>
        <Title size={150} color="#bfeaff" glow="#2a8cff">БИШКЕКТЕ</Title>
      </Abs>
      <Abs x={W / 2} y={630}>
        <Title size={112}>КЫШ 1 ЖЫЛ</Title>
      </Abs>
      <Abs x={W / 2} y={755}>
        <Title size={112} color={COL.y} glow="#ff8a00">БҮТПӨСӨ?</Title>
      </Abs>
      <Abs x={W / 2} y={1060}>
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <Thermometer value={-25} height={480} />
          <div style={{ fontSize: 230, lineHeight: 1 }}>🥶</div>
        </div>
      </Abs>
      <Abs x={W / 2} y={1390}>
        <Title size={116} glow="#2a8cff">ЭМНЕ БОЛОТ?</Title>
      </Abs>
      <Abs x={W / 2} y={1540}>
        <div style={{ display: "flex", gap: 20 }}>
          <Chip icon="⛷️" text="ЫСЫК-КӨЛДӨ ЛЫЖА" color="#7fe3ff" />
          <Chip icon="🍅" text="= АЛТЫН" color={COL.y} />
        </div>
      </Abs>
    </AbsoluteFill>
  );
};

export const _unused = Card;
