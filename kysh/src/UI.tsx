import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

export const FONT = "Inter, 'Noto Color Emoji', sans-serif";
export const COL = {
  y: "#ffd400",
  c: "#7fe3ff",
  r: "#ff4b4b",
  g: "#3ce682",
  w: "#ffffff",
};

/** Pops its children in at frame `at` (relative to the enclosing Sequence). */
export const Pop: React.FC<{ at?: number; x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  at = 0,
  x,
  y,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        opacity: interpolate(frame, [at, at + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        scale: interpolate(frame, [at, at + 14], [0.55, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.34, 1.56, 0.64, 1),
        }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Title: React.FC<{ children: React.ReactNode; size: number; color?: string; glow?: string }> = ({
  children,
  size,
  color = "#fff",
  glow,
}) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      color,
      whiteSpace: "nowrap",
      WebkitTextStroke: `${Math.round(size / 12)}px #000`,
      paintOrder: "stroke fill",
      textShadow: glow ? `0 0 ${size / 3}px ${glow}, 0 0 ${size / 6}px ${glow}` : "0 6px 0 rgba(0,0,0,0.35)",
      letterSpacing: 1,
      lineHeight: 1,
    }}
  >
    {children}
  </div>
);

export const Card: React.FC<{ children: React.ReactNode; border: string; width?: number; style?: React.CSSProperties }> = ({
  children,
  border,
  width = 900,
  style,
}) => (
  <div
    style={{
      width,
      boxSizing: "border-box",
      background: "rgba(10,18,38,0.88)",
      border: `5px solid ${border}`,
      borderRadius: 40,
      padding: "26px 34px",
      fontFamily: FONT,
      color: "#fff",
      boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Stat: React.FC<{ icon: string; value: string; label: string; color: string; width?: number; valueSize?: number }> = ({
  icon,
  value,
  label,
  color,
  width = 900,
  valueSize = 84,
}) => (
  <Card border={color} width={width} style={{ display: "flex", alignItems: "center", gap: 28 }}>
    <div style={{ fontSize: 96, lineHeight: 1 }}>{icon}</div>
    <div>
      <div style={{ fontSize: valueSize, fontWeight: 900, color, lineHeight: 1.05 }}>{value}</div>
      <div style={{ fontSize: 36, fontWeight: 800, color: "#d6e2f2", marginTop: 6 }}>{label}</div>
    </div>
  </Card>
);

export const Pill: React.FC<{ text: string; bg: string }> = ({ text, bg }) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 54,
      color: "#fff",
      background: bg,
      borderRadius: 60,
      padding: "14px 46px",
      whiteSpace: "nowrap",
      boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
    }}
  >
    {text}
  </div>
);

/** Renders "{y}yellow{/} white" markup as coloured spans. */
export const Rich: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(\{[a-z/]\})/);
  let color = COL.w;
  const out: React.ReactNode[] = [];
  parts.forEach((p, i) => {
    const m = p.match(/^\{([a-z/])\}$/);
    if (m) {
      color = m[1] === "/" ? COL.w : (COL as Record<string, string>)[m[1]] ?? COL.w;
    } else if (p) {
      out.push(
        <span key={i} style={{ color }}>
          {p}
        </span>,
      );
    }
  });
  return <>{out}</>;
};

export const Source: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 1700,
      textAlign: "center",
      fontFamily: FONT,
      fontWeight: 600,
      fontSize: 26,
      color: "rgba(40,55,85,0.85)",
    }}
  >
    {text}
  </div>
);
