import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

const W = 1080;
const H = 1920;
const FPS = 30;
const DUR = 240;

// cut-out geometry (source pixels of momo_cut 1152x2048)
const SRC_W = 1152;
const SRC_H = 2048;
const PAW = { x: 122, y: 770 }; // raised paw = hold point / pendulum pivot
const SC = 0.42;
const LIFT = 46; // frame of lift-off

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// seeded random
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ----------------------------- camera / lift ----------------------------- */
const useLift = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [LIFT, DUR], [0, 1], clamp);
  // starts slow, accelerates, keeps rising
  const lift = 2900 * Easing.bezier(0.45, 0, 0.6, 1)(p);
  const screenRise = interpolate(lift, [0, 700], [0, 170], clamp);
  const cam = lift - screenRise;
  return { lift, cam, screenRise };
};

/* ----------------------------------- sky ---------------------------------- */
const mix = (a: string, b: string, t: number) => {
  const pa = a.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g)!.map((h) => parseInt(h, 16));
  return (
    "#" +
    pa
      .map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0"))
      .join("")
  );
};

const Sky: React.FC<{ cam: number }> = ({ cam }) => {
  const t = interpolate(cam, [0, 2400], [0, 1], clamp);
  const top = mix("4fb3f6", "2a7fe0", t);
  const mid = mix("8fd3ff", "5fb6f7", t);
  const bot = mix("dff5ff", "a9defc", t);
  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${bot} 100%)` }}
    />
  );
};

const Sun: React.FC<{ cam: number }> = ({ cam }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 760,
        top: 170 + cam * 0.04,
        width: 0,
        height: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -420,
          top: -420,
          width: 840,
          height: 840,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,250,215,0.95) 0%, rgba(255,240,170,0.55) 18%, rgba(255,235,160,0.18) 40%, rgba(255,235,160,0) 70%)",
        }}
      />
      <svg
        width={1400}
        height={1400}
        viewBox="-700 -700 1400 1400"
        style={{ position: "absolute", left: -700, top: -700, transform: `rotate(${f * 0.25}deg)`, opacity: 0.35 }}
      >
        {new Array(14).fill(0).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const a2 = a + 0.08;
          return (
            <polygon
              key={i}
              points={`0,0 ${Math.cos(a) * 700},${Math.sin(a) * 700} ${Math.cos(a2) * 700},${Math.sin(a2) * 700}`}
              fill="rgba(255,250,220,0.5)"
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: -95,
          top: -95,
          width: 190,
          height: 190,
          borderRadius: "50%",
          background: "radial-gradient(circle at 45% 40%, #fffef2 0%, #fff3b0 55%, #ffd970 100%)",
          boxShadow: "0 0 80px 30px rgba(255,236,150,0.7)",
        }}
      />
    </div>
  );
};

/* --------------------------------- clouds --------------------------------- */
const Cloud: React.FC<{ x: number; y: number; s: number; blur: number; o?: number }> = ({
  x,
  y,
  s,
  blur,
  o = 1,
}) => {
  const puffs = [
    [-150, 20, 95],
    [-60, -30, 120],
    [60, -45, 135],
    [165, 5, 100],
    [0, 35, 110],
    [-230, 50, 60],
    [240, 50, 62],
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${s})`,
        filter: blur ? `blur(${blur}px)` : undefined,
        opacity: o,
      }}
    >
      {/* soft shadow underside */}
      {puffs.map(([px, py, r], i) => (
        <div
          key={"s" + i}
          style={{
            position: "absolute",
            left: px - r,
            top: py - r + 14,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: "#bcd9f2",
          }}
        />
      ))}
      {puffs.map(([px, py, r], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: px - r,
            top: py - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 40% 30%, #ffffff 0%, #ffffff 45%, #eaf5ff 75%, #d4e9fb 100%)",
          }}
        />
      ))}
    </div>
  );
};

const CLOUDS = new Array(16).fill(0).map((_, i) => ({
  x: rnd(i + 5) * 0.5 + 0.45 > 0.85 ? (i % 2 ? -230 + rnd(i) * 80 : 1110 + rnd(i) * 80) : 80 + rnd(i) * 920,
  wy: 250 - i * 260 - rnd(i + 9) * 120, // world y (negative = higher)
  s: 0.55 + rnd(i + 3) * 0.75,
  par: 0.45 + rnd(i + 5) * 0.5,
  drift: (rnd(i + 7) - 0.5) * 1.2,
}));

const Clouds: React.FC<{ cam: number; front: boolean }> = ({ cam, front }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CLOUDS.map((c, i) => {
        const isFront = c.par > 0.85;
        if (isFront !== front) return null;
        const y = c.wy + cam * c.par;
        if (y < -400 || y > H + 400) return null;
        return (
          <Cloud
            key={i}
            x={c.x + f * c.drift}
            y={y}
            s={c.s * (front ? 1.25 : 1)}
            blur={front ? 6 : c.par < 0.6 ? 3 : 0}
            o={front ? 0.8 : 1}
          />
        );
      })}
    </>
  );
};

/* ------------------------------- ground park ------------------------------ */
const Tree: React.FC<{ x: number; y: number; s: number; c1: string; c2: string }> = ({
  x,
  y,
  s,
  c1,
  c2,
}) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "50% 100%" }}>
    <div
      style={{
        position: "absolute",
        left: -22,
        top: -170,
        width: 44,
        height: 180,
        borderRadius: 20,
        background: "linear-gradient(90deg,#8a5a3a,#b47a4f 45%,#6f442a)",
      }}
    />
    {[
      [-80, -260, 110],
      [70, -250, 105],
      [0, -330, 130],
      [-20, -210, 100],
    ].map(([px, py, r], i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: px - r,
          top: py - r,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          background: `radial-gradient(circle at 38% 30%, ${c2} 0%, ${c1} 65%, ${mix(c1.slice(1), "1d4d22", 0.5)} 100%)`,
        }}
      />
    ))}
  </div>
);

const Flower: React.FC<{ x: number; y: number; c: string; f: number; i: number }> = ({ x, y, c, f, i }) => {
  const sway = Math.sin(f * 0.08 + i) * 6;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${sway}deg)`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: -3, top: -60, width: 6, height: 60, background: "#3f9a3a", borderRadius: 3 }} />
      {[0, 72, 144, 216, 288].map((a) => (
        <div
          key={a}
          style={{
            position: "absolute",
            left: -13 + Math.cos((a * Math.PI) / 180) * 14,
            top: -73 + Math.sin((a * Math.PI) / 180) * 14,
            width: 26,
            height: 26,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 30%, #fff 0%, ${c} 55%)`,
          }}
        />
      ))}
      <div style={{ position: "absolute", left: -9, top: -69, width: 18, height: 18, borderRadius: "50%", background: "#ffd23f" }} />
    </div>
  );
};

const GROUND_Y = 1530;

const Park: React.FC<{ cam: number }> = ({ cam }) => {
  const f = useCurrentFrame();
  return (
    <>
      {/* far hills */}
      <div style={{ position: "absolute", left: 0, top: cam * 0.55, width: W, height: H, opacity: 0.95 }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9fdc8a" />
              <stop offset="1" stopColor="#5cae5a" />
            </linearGradient>
            <linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#b9e7a4" />
              <stop offset="1" stopColor="#7cc56d" />
            </linearGradient>
          </defs>
          <path d={`M0 1260 Q 260 1110 520 1230 T 1080 1180 L1080 1920 L0 1920Z`} fill="url(#hill2)" />
          <path d={`M0 1340 Q 330 1220 640 1330 T 1080 1300 L1080 1920 L0 1920Z`} fill="url(#hill1)" />
        </svg>
        {[
          [90, 1330, 0.55],
          [250, 1300, 0.45],
          [880, 1320, 0.6],
          [1010, 1290, 0.42],
        ].map(([x, y, s], i) => (
          <Tree key={i} x={x} y={y} s={s} c1="#4f9e4a" c2="#8fd57a" />
        ))}
      </div>
      {/* main ground */}
      <div style={{ position: "absolute", left: 0, top: cam, width: W, height: H }}>
        <Tree x={110} y={1470} s={1.05} c1="#3f9440" c2="#86d26f" />
        <Tree x={985} y={1450} s={0.95} c1="#45a046" c2="#97dc7c" />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7fd062" />
              <stop offset="0.5" stopColor="#5db94a" />
              <stop offset="1" stopColor="#3f9a38" />
            </linearGradient>
            <linearGradient id="path" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f3dcae" />
              <stop offset="1" stopColor="#e2bf86" />
            </linearGradient>
          </defs>
          <path d={`M0 ${GROUND_Y - 80} Q 540 ${GROUND_Y - 140} 1080 ${GROUND_Y - 70} L1080 1920 L0 1920Z`} fill="url(#grass)" />
          <path d={`M470 ${GROUND_Y - 112} Q 560 ${GROUND_Y - 116} 640 ${GROUND_Y - 110} Q 760 1700 900 1920 L 180 1920 Q 380 1700 470 ${GROUND_Y - 112}Z`} fill="url(#path)" />
        </svg>
        {/* bench */}
        <div style={{ position: "absolute", left: 760, top: GROUND_Y - 190, width: 240, height: 120, filter: "blur(1px)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 240, height: 26, borderRadius: 8, background: "linear-gradient(#d98b4f,#a85e2c)" }} />
          <div style={{ position: "absolute", left: 0, top: 34, width: 240, height: 26, borderRadius: 8, background: "linear-gradient(#d98b4f,#a85e2c)" }} />
          <div style={{ position: "absolute", left: -6, top: 66, width: 252, height: 22, borderRadius: 8, background: "linear-gradient(#e29a5e,#b4692f)" }} />
          <div style={{ position: "absolute", left: 18, top: 80, width: 14, height: 52, background: "#555" }} />
          <div style={{ position: "absolute", left: 208, top: 80, width: 14, height: 52, background: "#555" }} />
        </div>
        {new Array(16).fill(0).map((_, i) => (
          <Flower
            key={i}
            i={i}
            f={f}
            x={30 + rnd(i + 40) * 1020}
            y={GROUND_Y - 60 + rnd(i + 50) * 360}
            c={["#ff6fa8", "#ffffff", "#ff9a3d", "#b58cff"][i % 4]}
          />
        ))}
      </div>
      {/* foreground blurry bushes */}
      <div style={{ position: "absolute", left: 0, top: cam * 1.3, width: W, height: H }}>
        {[
          [-80, 1780, 230],
          [130, 1860, 200],
          [880, 1790, 240],
          [1090, 1720, 200],
        ].map(([x, y, r], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: "radial-gradient(circle at 40% 30%, #8fe070 0%, #3e9a35 70%)",
              filter: "blur(8px)",
            }}
          />
        ))}
      </div>
    </>
  );
};

/* ---------------------------------- birds --------------------------------- */
const Birds: React.FC<{ cam: number }> = ({ cam }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = f - 120 - i * 6;
        if (t < 0) return null;
        const x = -120 + t * 7.5 + i * 60;
        const y = -1500 + i * 55 + cam * 0.7 - t * 1.2;
        if (x > W + 100) return null;
        const flap = Math.sin(t * 0.55 + i) * 14;
        return (
          <svg key={i} width={90} height={50} viewBox="-45 -25 90 50" style={{ position: "absolute", left: x, top: y }}>
            <path
              d={`M-38 ${-flap * 0.6} Q -18 ${-flap - 8} 0 4 Q 18 ${-flap - 8} 38 ${-flap * 0.6}`}
              stroke="#2c3e57"
              strokeWidth={7}
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        );
      })}
    </>
  );
};

/* --------------------------------- balloon -------------------------------- */
const Balloon: React.FC<{ hx: number; hy: number; tug: number }> = ({ hx, hy, tug }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f * 0.09) * 10;
  const sway = Math.sin(f * 0.06 + 1) * 18;
  const len = 420 - tug * 25;
  const bx = hx - 30 + sway; // balloon knot
  const by = hy - len + bob;
  const rx = 165;
  const ry = 195;
  const cx = bx;
  const cy = by - ry + 8;
  const tilt = sway * 0.25;
  const glint = (f % 70) / 70;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id="bal" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#bfeaff" />
          <stop offset="0.25" stopColor="#4fb0ff" />
          <stop offset="0.7" stopColor="#1a6fe0" />
          <stop offset="1" stopColor="#0b3b98" />
        </radialGradient>
        <radialGradient id="balRim" cx="0.7" cy="0.75" r="0.45">
          <stop offset="0" stopColor="rgba(140,220,255,0.55)" />
          <stop offset="1" stopColor="rgba(140,220,255,0)" />
        </radialGradient>
        <filter id="soft">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {/* string */}
      <path
        d={`M ${bx} ${by + 6} C ${bx + 25 - sway * 0.6} ${by + len * 0.35}, ${hx - 20 + sway * 0.3} ${hy - len * 0.35}, ${hx} ${hy}`}
        stroke="#f4f4f4"
        strokeWidth={4}
        fill="none"
      />
      <g transform={`rotate(${tilt} ${bx} ${by})`}>
        {/* shadow-ish */}
        <ellipse cx={cx + 10} cy={cy + 14} rx={rx} ry={ry} fill="rgba(10,40,100,0.18)" filter="url(#soft)" />
        <path
          d={`M ${cx} ${cy - ry} C ${cx + rx * 1.32} ${cy - ry}, ${cx + rx * 1.1} ${cy + ry * 0.75}, ${cx} ${cy + ry} C ${cx - rx * 1.1} ${cy + ry * 0.75}, ${cx - rx * 1.32} ${cy - ry}, ${cx} ${cy - ry} Z`}
          fill="url(#bal)"
        />
        <path
          d={`M ${cx} ${cy - ry} C ${cx + rx * 1.32} ${cy - ry}, ${cx + rx * 1.1} ${cy + ry * 0.75}, ${cx} ${cy + ry} C ${cx - rx * 1.1} ${cy + ry * 0.75}, ${cx - rx * 1.32} ${cy - ry}, ${cx} ${cy - ry} Z`}
          fill="url(#balRim)"
        />
        {/* highlights */}
        <ellipse cx={cx - 62} cy={cy - 95} rx={34} ry={62} fill="rgba(255,255,255,0.85)" transform={`rotate(28 ${cx - 62} ${cy - 95})`} filter="url(#soft)" />
        <ellipse cx={cx - 58} cy={cy - 100} rx={14} ry={30} fill="#ffffff" transform={`rotate(28 ${cx - 58} ${cy - 100})`} />
        <circle cx={cx - 20} cy={cy - 150} r={8} fill="rgba(255,255,255,0.9)" />
        {/* knot */}
        <path d={`M ${cx - 16} ${cy + ry + 14} L ${cx} ${cy + ry - 4} L ${cx + 16} ${cy + ry + 14} Z`} fill="#155fcc" />
        {/* moving glint */}
        <g opacity={interpolate(glint, [0, 0.15, 0.3], [0, 1, 0], clamp)}>
          <path
            d={`M ${cx - 90} ${cy - 40} l 0 -26 l 6 20 l 20 6 l -20 6 l -6 20 l -6 -20 l -20 -6 l 20 -6z`}
            fill="#ffffff"
            transform={`translate(0 -${glint * 40})`}
          />
        </g>
      </g>
    </svg>
  );
};

/* ---------------------------------- panda --------------------------------- */
const Panda: React.FC<{ hx: number; hy: number; air: number; stretch: number; rot: number }> = ({
  hx,
  hy,
  air,
  stretch,
  rot,
}) => {
  const f = useCurrentFrame();
  const breathe = 1 + Math.sin(f * 0.18) * 0.012 * (1 - air);
  const sy = (1 + stretch * 0.07) * breathe;
  const sx = 1 - stretch * 0.04;
  const legSwing = (ph: number) => air * (16 * Math.sin(f * 0.21 + ph)) + stretch * 6;
  return (
    <div
      style={{
        position: "absolute",
        left: hx - PAW.x,
        top: hy - PAW.y,
        width: SRC_W,
        height: SRC_H,
        transformOrigin: `${PAW.x}px ${PAW.y}px`,
        transform: `rotate(${rot}deg) scale(${SC * sx}, ${SC * sy})`,
      }}
    >
      <Img
        src={staticFile("panda/legL.png")}
        style={{
          position: "absolute",
          left: 0,
          top: 1400,
          transformOrigin: "380px 210px",
          transform: `rotate(${legSwing(0)}deg)`,
        }}
      />
      <Img
        src={staticFile("panda/legR.png")}
        style={{
          position: "absolute",
          left: 612,
          top: 1400,
          transformOrigin: "240px 210px",
          transform: `rotate(${-legSwing(Math.PI * 0.85)}deg)`,
        }}
      />
      <Img src={staticFile("panda/body.png")} style={{ position: "absolute", left: 0, top: 0 }} />
    </div>
  );
};

/* -------------------------- surprise & particles -------------------------- */
const Surprise: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  const t = f - 32;
  if (t < 0 || t > 40) return null;
  const pop = spring({ frame: t, fps: FPS, config: { damping: 9, stiffness: 180 } });
  const o = interpolate(t, [0, 4, 30, 40], [0, 1, 1, 0], clamp);
  const lines = [
    [-150, -40],
    [-110, -90],
    [-40, -120],
    [140, -60],
    [100, -105],
  ];
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      {lines.map(([dx, dy], i) => {
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const r0 = 20 + pop * 30;
        const r1 = r0 + 45 * pop;
        return (
          <line
            key={i}
            x1={x + dx + ux * r0}
            y1={y + dy + uy * r0}
            x2={x + dx + ux * r1}
            y2={y + dy + uy * r1}
            stroke="#ffffff"
            strokeWidth={10}
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 6px rgba(255,200,80,0.9))" }}
          />
        );
      })}
    </svg>
  );
};

const LiftDust: React.FC<{ cam: number }> = ({ cam }) => {
  const f = useCurrentFrame();
  const t = f - LIFT;
  if (t < 0 || t > 45) return null;
  return (
    <>
      {new Array(14).fill(0).map((_, i) => {
        const a = Math.PI + rnd(i + 70) * Math.PI;
        const sp = 4 + rnd(i + 80) * 7;
        const x = 560 + Math.cos(a) * sp * t * 1.6;
        const y = GROUND_Y + 60 + cam + Math.sin(a) * sp * t + 0.12 * t * t;
        const leaf = i % 2 === 0;
        const o = interpolate(t, [0, 30, 45], [1, 0.8, 0], clamp);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: leaf ? 26 : 34,
              height: leaf ? 14 : 34,
              borderRadius: leaf ? "50% 0 50% 0" : "50%",
              background: leaf ? "#6cc24a" : "rgba(255,255,255,0.8)",
              transform: `rotate(${t * 12 + i * 40}deg)`,
              opacity: o,
              filter: leaf ? undefined : "blur(3px)",
            }}
          />
        );
      })}
    </>
  );
};

const Sparkles: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {new Array(12).fill(0).map((_, i) => {
        const period = 40 + Math.floor(rnd(i) * 30);
        const t = ((f + i * 13) % period) / period;
        const x = 60 + rnd(i + 20) * 960;
        const y = 120 + rnd(i + 30) * 1500;
        const s = Math.sin(t * Math.PI);
        if (f < 70) return null;
        return (
          <svg key={i} width={40} height={40} viewBox="-20 -20 40 40" style={{ position: "absolute", left: x, top: y, opacity: s * 0.9, transform: `scale(${0.5 + s})` }}>
            <path d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4Z" fill="#fffbe0" />
          </svg>
        );
      })}
    </>
  );
};

/* ---------------------------------- scene --------------------------------- */
const PandaBalloonScene: React.FC = () => {
  const f = useCurrentFrame();
  const { cam, screenRise } = useLift();

  // tug & stretch before lift
  const tug = interpolate(f, [26, 34, 44, 60], [0, 1, 1, 0.3], clamp);
  const stretch =
    interpolate(f, [28, 36, 44, 52, 62], [0, 1, 0.6, 1, 0], clamp) +
    (f < 28 ? 0 : 0);
  const air = interpolate(f, [LIFT, LIFT + 25], [0, 1], clamp);
  const jitter = f > 30 && f < 44 ? Math.sin(f * 2.3) * 3 : 0;

  // paw (hold point) on screen
  const hx0 = 330;
  const hy0 = 1110;
  const hop = f >= 36 && f < LIFT ? -Math.sin(((f - 36) / (LIFT - 36)) * Math.PI) * 30 : 0;
  const hx = hx0 + Math.sin(f * 0.06 + 1) * 10 * air + jitter;
  const hy = hy0 - screenRise + hop + Math.sin(f * 0.09) * 8 * air - tug * 18;

  // pendulum sway + recoil at lift-off
  const recoil = spring({ frame: f - LIFT, fps: FPS, config: { damping: 6, stiffness: 60 } });
  const rot = air * (7 * Math.sin(f * 0.11)) + (f >= LIFT ? (1 - recoil) * -10 : 0) + jitter * 0.6;

  // head top for surprise lines (paw-relative, scaled)
  const headX = hx + (600 - PAW.x) * SC;
  const headY = hy + (170 - PAW.y) * SC;

  // contact shadow
  const shadowO = interpolate(f, [LIFT, LIFT + 40], [0.35, 0], clamp);
  const shadowS = interpolate(f, [LIFT, LIFT + 40], [1, 0.4], clamp);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sky cam={cam} />
      <Sun cam={cam} />
      <Clouds cam={cam} front={false} />
      <Birds cam={cam} />
      <Park cam={cam} />
      <div
        style={{
          position: "absolute",
          left: 555 - 230 * shadowS,
          top: GROUND_Y + 25 + cam - 30 * shadowS,
          width: 460 * shadowS,
          height: 60 * shadowS,
          borderRadius: "50%",
          background: "rgba(20,60,20,0.9)",
          opacity: shadowO,
          filter: "blur(14px)",
        }}
      />
      <LiftDust cam={cam} />
      <Panda hx={hx} hy={hy} air={air} stretch={stretch} rot={rot} />
      <Balloon hx={hx} hy={hy} tug={tug} />
      <Surprise x={headX} y={headY} />
      <Sparkles />
      <Clouds cam={cam} front />
      {/* warm vignette for a filmic look */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(10,30,70,0.28) 100%)",
          pointerEvents: "none",
        }}
      />

      <Audio src={staticFile("sfx/music8.wav")} volume={0.55} />
      <Sequence from={30}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={LIFT - 2}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.8} />
      </Sequence>
      <Sequence from={LIFT + 10}>
        <Audio src={staticFile("sfx/wind.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={120}>
        <Audio src={staticFile("sfx/wind.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={200}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.6} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const PandaBalloonComposition: React.FC = () => {
  const { width } = { width: W };
  void width;
  return (
    <Composition
      id="PandaBalloon"
      component={PandaBalloonScene}
      durationInFrames={DUR}
      fps={FPS}
      width={W}
      height={H}
    />
  );
};

// keep tree-shaking happy for unused import in some linters
export const _unused = useVideoConfig;
