import React from "react";
import { AbsoluteFill } from "remotion";
import { Person, Space } from "./Kosmos";
import { W } from "./Scenery";
import { COL, FONT, Pill, Title } from "./UI";

const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children}</div>
);

const Red: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: size, color: "#ff4b4b", textShadow: "0 0 40px #ff2020, 0 0 80px #ff0000", WebkitTextStroke: "8px #000", paintOrder: "stroke fill", whiteSpace: "nowrap" }}>
    {text}
  </div>
);

const LockRow: React.FC<{ tm: string; text: string; locked: boolean; color: string }> = ({ tm, text, locked, color }) => (
  <div style={{ width: 920, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24, background: "rgba(5,8,22,0.92)", border: `5px solid ${color}`, borderRadius: 34, padding: "18px 30px", fontFamily: FONT, fontWeight: 900, marginBottom: 18 }}>
    <div style={{ fontSize: 40, color, width: 190, whiteSpace: "nowrap" }}>{tm}</div>
    <div style={{ fontSize: 38, color: "#fff", filter: locked ? "blur(7px)" : "none", flex: 1 }}>{text}</div>
    {locked ? <div style={{ fontSize: 54 }}>🔒</div> : null}
  </div>
);

export const KosmosCover: React.FC<{ variant: "cover" | "story" }> = ({ variant }) => {
  if (variant === "story") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
        <Space />
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,10,0.35)" }} />
        <Abs x={W / 2} y={345}>
          <Pill text="😱 БУЛ ЧЫНДЫК" bg="#c8141e" />
        </Abs>
        <Abs x={W / 2} y={465}>
          <Title size={68}>СКАФАНДРСЫЗ КОСМОСТО</Title>
        </Abs>
        <Abs x={W / 2} y={590}>
          <Red text="00:15" size={130} />
        </Abs>
        <Abs x={W / 2} y={715}>
          <Title size={80}>ЭМНЕ БОЛОТ?</Title>
        </Abs>
        <Abs x={W / 2} y={1050}>
          <div>
            <LockRow tm="⏱ 0 СЕК" text="Демиңди кармаба!" locked={false} color="#7fe3ff" />
            <LockRow tm="⏱ 10 СЕК" text="Шилекей кайнайт" locked color={COL.y} />
            <LockRow tm="⏱ 15 СЕК" text="Эсиңди жоготосуң" locked color={COL.r} />
            <LockRow tm="⏱ 60 СЕК" text="Аман калуу мүмкүн" locked color={COL.g} />
          </div>
        </Abs>
        <Abs x={W / 2} y={1400}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#ffebc8", WebkitTextStroke: "5px #000", paintOrder: "stroke fill" }}>ЖООБУ ВИДЕОДО</div>
        </Abs>
        <Abs x={W / 2} y={1495}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <span style={{ fontSize: 80 }}>👉</span>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, color: "#2a1400", background: "#ffd600", border: "6px solid #fff", borderRadius: 70, padding: "22px 60px", boxShadow: "0 0 50px rgba(255,210,0,0.85)", whiteSpace: "nowrap" }}>
              ▶ ВИДЕОНУ КӨР
            </div>
            <span style={{ fontSize: 80, scale: "-1 1" }}>👉</span>
          </div>
        </Abs>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Space />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 58%, rgba(255,40,40,0.38) 0%, rgba(255,40,40,0) 55%)" }} />
      <Abs x={W / 2} y={330}>
        <Pill text="😵 15 СЕКУНД ГАНА!" bg="#c8141e" />
      </Abs>
      <Abs x={W / 2} y={460}>
        <Title size={132} color="#bfe0ff" glow="#3a7bff">КОСМОСТО</Title>
      </Abs>
      <Abs x={W / 2} y={590}>
        <Title size={100}>СКАФАНДРСЫЗ</Title>
      </Abs>
      <Abs x={W / 2} y={745}>
        <Red text="00:60" size={170} />
      </Abs>
      <Abs x={W / 2} y={1110}>
        <div style={{ rotate: "-14deg" }}>
          <Person size={1.45} bubbles={1} />
        </div>
      </Abs>
      <Abs x={W / 2} y={1510}>
        <Title size={118} color={COL.y} glow="#ff8a00">ЭМНЕ БОЛОТ?</Title>
      </Abs>
    </AbsoluteFill>
  );
};
