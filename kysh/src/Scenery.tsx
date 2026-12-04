import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export const W = 1080;
export const H = 1920;

// deterministic pseudo-random
export const rnd = (i: number, salt = 1) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Overcast winter sky; `smog` 0..1 tints it brown, `night` 0..1 darkens it. */
export const Sky: React.FC<{ smog?: number; night?: number }> = ({ smog = 0, night = 0 }) => {
  const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v * (1 - k) + b[i] * k));
  let top = [24, 40, 72];
  let bot = [150, 175, 205];
  top = mix(top, [70, 55, 40], smog);
  bot = mix(bot, [175, 150, 110], smog);
  top = mix(top, [6, 10, 24], night);
  bot = mix(bot, [30, 45, 80], night);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(180deg, rgb(${top.join(",")}) 0%, rgb(${bot.join(",")}) 75%)`,
      }}
    />
  );
};

/** Ala-Too range + Bishkek skyline with snow-covered roofs and lit windows. */
export const City: React.FC<{ dark?: number }> = ({ dark = 0 }) => {
  const peaks: [number, number][] = [];
  let x = -40;
  let i = 0;
  while (x < W + 80) {
    peaks.push([x, 1250 - rnd(i, 3) * 260]);
    x += 90 + rnd(i, 4) * 90;
    i++;
  }
  const mountain = `M0,1500 ${peaks.map(([px, py]) => `L${px},${py}`).join(" ")} L${W},1500 Z`;
  const buildings: { x: number; w: number; h: number; i: number }[] = [];
  x = 0;
  i = 0;
  while (x < W) {
    const w = 70 + rnd(i, 7) * 80;
    buildings.push({ x, w, h: 130 + rnd(i, 8) * 260, i });
    x += w;
    i++;
  }
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <path d={mountain} fill="#7f93b5" />
      {peaks.map(([px, py], k) =>
        py < 1150 ? (
          <path key={k} d={`M${px - 55},${py + 60} L${px},${py} L${px + 55},${py + 60} L${px + 18},${py + 48} L${px - 14},${py + 56} Z`} fill="#f2f6ff" />
        ) : null,
      )}
      {buildings.map((b) => {
        const y0 = 1690 - b.h;
        const wins = [];
        for (let wy = y0 + 22; wy < 1670; wy += 30) {
          for (let wx = b.x + 12; wx < b.x + b.w - 20; wx += 22) {
            if (rnd(wx * 3 + wy, 9) < 0.45) {
              wins.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={10} height={14} fill={`rgba(255,214,140,${0.45 + 0.4 * dark})`} />);
            }
          }
        }
        return (
          <g key={b.i}>
            <rect x={b.x} y={y0} width={b.w - 6} height={b.h + 40} fill={`rgb(${46 - 20 * dark},${56 - 24 * dark},${80 - 30 * dark})`} />
            <rect x={b.x - 4} y={y0 - 12} width={b.w + 2} height={18} rx={9} fill="#f5f8ff" />
            {wins}
          </g>
        );
      })}
      <rect x={0} y={1675} width={W} height={H - 1675} fill="#eef3fb" />
      <rect x={0} y={1675} width={W} height={10} fill="#d5deee" />
    </svg>
  );
};

/** Falling snow, deterministic. */
export const Snow: React.FC<{ amount?: number; speed?: number }> = ({ amount = 1, speed = 1 }) => {
  const frame = useCurrentFrame();
  const n = Math.round(170 * amount);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }).map((_, k) => {
        const s = 2 + rnd(k, 2) * 6;
        const v = (1.2 + rnd(k, 3) * 2.4) * speed;
        const y = ((rnd(k, 4) * (H + 100) + frame * v * (s / 4)) % (H + 100)) - 50;
        const x = rnd(k, 5) * W + Math.sin(frame / 30 + k) * 18;
        return <circle key={k} cx={x} cy={y} r={s} fill="white" opacity={0.55 + 0.4 * rnd(k, 6)} />;
      })}
    </svg>
  );
};

export const Smog: React.FC<{ k: number }> = ({ k }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: k }}>
      <defs>
        <radialGradient id="puff">
          <stop offset="0%" stopColor="rgb(110,95,80)" stopOpacity={0.55} />
          <stop offset="100%" stopColor="rgb(110,95,80)" stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({ length: 26 }).map((_, i) => {
        const x = ((rnd(i, 11) * W + frame * (0.6 + rnd(i, 12))) % (W + 400)) - 200;
        const y = 900 + rnd(i, 13) * 700;
        const r = 160 + rnd(i, 14) * 220;
        return <circle key={i} cx={x} cy={y} r={r} fill="url(#puff)" />;
      })}
    </svg>
  );
};

/** Vertical thermometer that animates down to `value` (°C). */
export const Thermometer: React.FC<{ value: number; min?: number; max?: number; height?: number; cold?: boolean }> = ({
  value,
  min = -35,
  max = 35,
  height = 520,
  cold,
}) => {
  const isCold = cold ?? value < 0;
  const k = (value - min) / (max - min);
  const tube = height - 120;
  const fill = Math.max(0.02, k) * tube;
  return (
    <svg width={180} height={height}>
      <rect x={62} y={10} width={56} height={tube + 40} rx={28} fill="#f4f7ff" stroke="#1b2540" strokeWidth={6} />
      <circle cx={90} cy={height - 62} r={52} fill={isCold ? "#3fa9ff" : "#ff5a4a"} stroke="#1b2540" strokeWidth={6} />
      <rect x={76} y={30 + tube - fill} width={28} height={fill + 20} rx={14} fill={isCold ? "#3fa9ff" : "#ff5a4a"} />
      {[-30, -15, 0, 15, 30].map((v) => {
        const y = 30 + tube - ((v - min) / (max - min)) * tube;
        return <rect key={v} x={120} y={y - 2} width={22} height={5} fill="#1b2540" />;
      })}
    </svg>
  );
};

export const useFade = (from: number, len = 12) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};
