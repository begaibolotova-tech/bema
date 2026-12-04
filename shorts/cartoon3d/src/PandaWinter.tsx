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
  Easing,
} from "remotion";

const W = 1080;
const H = 1920;
const FPS = 30;
const DUR = 450;
const SC = 0.5;
const GROUND = 1650;
const FEET = { x: 580, y: 1860 }; // source px of feet centre
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// timeline
const WALK_END = 90;
const FLAKE_HIT = 132;
const HOP1 = 150;
const HOP2 = 196;
const DROP = 250;
const HIT = 268;
const SHAKE = 300;
const LIGHTS = 336;
const END_X = 430;

/* ------------------------------ motion model ------------------------------ */
const hopY = (f: number, start: number, dur = 36, h = 170) => {
  const t = f - start;
  if (t < 0 || t > dur) return 0;
  const p = t / dur;
  return -4 * h * p * (1 - p);
};
const hopSquash = (f: number, start: number, dur = 36) => {
  // anticipation before, land after
  const pre = interpolate(f, [start - 6, start - 1, start + 3], [0, 1, -0.6], clamp);
  const post = interpolate(f, [start + dur - 1, start + dur + 3, start + dur + 10], [0, 1, 0], clamp);
  return f < start + 3 ? pre : post; // >0 = squash, <0 = stretch
};

const useMomo = () => {
  const f = useCurrentFrame();
  const wp = interpolate(f, [0, WALK_END], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const x = -320 + (END_X + 320) * wp;
  const walking = f < WALK_END + 4;
  const phase = (x + 320) / 52;
  const walkAmt = interpolate(f, [WALK_END - 12, WALK_END + 4], [1, 0], clamp);
  let legL = Math.sin(phase) * 18 * walkAmt;
  let legR = -Math.sin(phase) * 18 * walkAmt;
  let y = GROUND - Math.abs(Math.sin(phase)) * 16 * walkAmt;
  let rot = Math.sin(phase) * 3.5 * walkAmt;
  let sx = 1;
  let sy = 1 + Math.sin(f * 0.16) * 0.01 * (walking ? 0 : 1);

  // hops (two after the snowflake, two at the end)
  const hops: [number, number, number][] = [
    [HOP1, 36, 170],
    [HOP2, 36, 200],
    [LIGHTS + 28, 30, 120],
    [LIGHTS + 64, 30, 140],
  ];
  for (const [s, d, h] of hops) {
    y += hopY(f, s, d, h);
    const sq = hopSquash(f, s, d);
    sy *= 1 - sq * 0.1;
    sx *= 1 + sq * 0.07;
    const inAir = f > s && f < s + d;
    if (inAir) {
      const p = (f - s) / d;
      legL += Math.sin(p * Math.PI) * 14;
      legR -= Math.sin(p * Math.PI) * 14;
    }
  }

  // snow hit: squash and stunned wobble
  const hit = interpolate(f, [HIT, HIT + 3, HIT + 12, HIT + 22], [0, 1, 0.55, 0.45], clamp);
  const hitOff = interpolate(f, [SHAKE, SHAKE + 6], [1, 0], clamp);
  sy *= 1 - hit * hitOff * 0.12;
  sx *= 1 + hit * hitOff * 0.07;
  if (f > HIT && f < SHAKE) rot += Math.sin((f - HIT) * 0.35) * 2;

  // shake it off
  if (f >= SHAKE && f < SHAKE + 26) {
    const k = 1 - (f - SHAKE) / 26;
    rot += Math.sin((f - SHAKE) * 1.7) * 9 * k;
    legL += Math.sin((f - SHAKE) * 1.7) * 8 * k;
    legR += Math.sin((f - SHAKE) * 1.7 + 1) * 8 * k;
  }
  return { x, y, rot, sx, sy, legL, legR };
};

/* --------------------------------- panda rig ------------------------------ */
const SnowCap: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
    {[
      [600, 205, 150],
      [455, 250, 95],
      [745, 245, 100],
      [590, 110, 95],
      [690, 150, 70],
      [500, 150, 65],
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
          background: "radial-gradient(circle at 40% 30%, #ffffff 0%, #f4f8ff 55%, #c9dbf7 100%)",
        }}
      />
    ))}
  </div>
);

const Momo: React.FC<{ capO: number }> = ({ capO }) => {
  const m = useMomo();
  return (
    <div
      style={{
        position: "absolute",
        left: m.x - FEET.x,
        top: m.y - FEET.y,
        width: 1152,
        height: 2048,
        transformOrigin: `${FEET.x}px ${FEET.y}px`,
        transform: `rotate(${m.rot}deg) scale(${SC * m.sx}, ${SC * m.sy})`,
      }}
    >
      <Img
        src={staticFile("panda/legL.png")}
        style={{ position: "absolute", left: 0, top: 1400, transformOrigin: "380px 210px", transform: `rotate(${m.legL}deg)` }}
      />
      <Img
        src={staticFile("panda/legR.png")}
        style={{ position: "absolute", left: 612, top: 1400, transformOrigin: "240px 210px", transform: `rotate(${m.legR}deg)` }}
      />
      <Img src={staticFile("panda/body.png")} style={{ position: "absolute", left: 0, top: 0 }} />
      <SnowCap o={capO} />
    </div>
  );
};

/* -------------------------------- background ------------------------------ */
const Sky: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #16214d 0%, #34408a 38%, #7d84cf 68%, #c8c9f0 100%)" }}>
      {new Array(70).fill(0).map((_, i) => {
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i) * W,
              top: rnd(i + 200) * 900,
              width: 3 + rnd(i + 1) * 5,
              height: 3 + rnd(i + 1) * 5,
              borderRadius: "50%",
              background: "#fff",
              opacity: tw * (1 - rnd(i + 200) * 0.7),
            }}
          />
        );
      })}
      {/* moon */}
      <div style={{ position: "absolute", left: 80, top: 230, width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,250,220,0.45) 0%, rgba(255,250,220,0) 65%)" }} />
      <div
        style={{
          position: "absolute",
          left: 185,
          top: 335,
          width: 170,
          height: 170,
          borderRadius: "50%",
          background: "radial-gradient(circle at 40% 35%, #fffef0, #f3ecc8 70%, #d9cfa0)",
          boxShadow: "0 0 60px 20px rgba(255,248,210,0.45)",
        }}
      />
    </AbsoluteFill>
  );
};

const Pine: React.FC<{ x: number; y: number; s: number; c: string; snow?: string }> = ({ x, y, s, c, snow = "#f4f8ff" }) => (
  <svg
    width={400}
    height={620}
    viewBox="-200 -600 400 620"
    style={{ position: "absolute", left: x - 200, top: y - 600, transform: `scale(${s})`, transformOrigin: "50% 97%" }}
  >
    <rect x={-22} y={-40} width={44} height={60} fill="#4a3226" />
    {[
      [-420, 110, -560],
      [-300, 150, -460],
      [-170, 190, -340],
      [-30, 200, -200],
    ].map(([by, hw, ty], i) => (
      <g key={i}>
        <polygon points={`0,${ty} ${hw},${by + 140} ${-hw},${by + 140}`} fill={c} />
        <path
          d={`M ${-hw * 0.55} ${by + 60} Q ${-hw * 0.2} ${by + 40} 0 ${ty + 20} Q ${hw * 0.2} ${by + 40} ${hw * 0.55} ${by + 60} Q ${hw * 0.2} ${by + 80} 0 ${by + 70} Q ${-hw * 0.2} ${by + 80} ${-hw * 0.55} ${by + 60}Z`}
          fill={snow}
          opacity={0.95}
        />
      </g>
    ))}
  </svg>
);

const Land: React.FC = () => (
  <>
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="h1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c7cdf3" />
          <stop offset="1" stopColor="#8f98d6" />
        </linearGradient>
      </defs>
      <path d="M0 1260 Q 280 1150 560 1250 T 1080 1210 L1080 1920 L0 1920Z" fill="url(#h1)" />
    </svg>
    {[
      [60, 1330, 0.45],
      [190, 1310, 0.38],
      [330, 1340, 0.42],
      [620, 1320, 0.36],
      [1000, 1330, 0.5],
    ].map(([x, y, s], i) => (
      <Pine key={i} x={x} y={y} s={s} c="#3b4f86" snow="#dfe5fb" />
    ))}
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f8ff" />
          <stop offset="0.5" stopColor="#dfe7fb" />
          <stop offset="1" stopColor="#b8c6ee" />
        </linearGradient>
      </defs>
      <path d="M0 1500 Q 300 1440 600 1500 T 1080 1480 L1080 1920 L0 1920Z" fill="url(#snow)" />
    </svg>
  </>
);

/* ------------------------------ christmas tree ---------------------------- */
const TREE = { x: 870, y: 1640, s: 1.5 };
const BULBS = new Array(26).fill(0).map((_, i) => {
  const row = Math.floor(i / 5);
  const t = (i % 5) / 4 - 0.5;
  const yy = -520 + row * 95;
  const half = 40 + row * 30;
  return { x: t * half * 1.7, y: yy + Math.abs(t) * 25, c: ["#ff4d6d", "#ffd23f", "#4dd8ff", "#7dff6a", "#ff9bf2"][i % 5] };
});

const XmasTree: React.FC = () => {
  const f = useCurrentFrame();
  const on = interpolate(f, [LIGHTS, LIGHTS + 14], [0, 1], clamp);
  const star = spring({ frame: f - LIGHTS, fps: FPS, config: { damping: 8, stiffness: 120 } });
  return (
    <div style={{ position: "absolute", left: TREE.x, top: TREE.y, width: 0, height: 0, transform: `scale(${TREE.s})`, transformOrigin: "0 0" }}>
      <div style={{ position: "absolute", left: -320, top: -720, width: 640, height: 780, background: `radial-gradient(ellipse at 50% 55%, rgba(255,220,140,${0.45 * on}) 0%, rgba(255,220,140,0) 65%)` }} />
      <Pine x={0} y={20} s={1} c="#1f6b45" />
      {BULBS.map((b, i) => {
        const blink = 0.55 + 0.45 * Math.sin(f * 0.3 + i * 1.7);
        const lit = on * blink;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x - 13,
              top: b.y - 13,
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: lit > 0.05 ? b.c : "#3a4a5e",
              opacity: 0.35 + 0.65 * Math.max(lit, 0.2),
              boxShadow: lit > 0.05 ? `0 0 ${10 + lit * 18}px ${4 + lit * 6}px ${b.c}` : undefined,
            }}
          />
        );
      })}
      {/* star */}
      <svg
        width={120}
        height={120}
        viewBox="-60 -60 120 120"
        style={{ position: "absolute", left: -60, top: -640, transform: `scale(${0.6 + 0.4 * star}) rotate(${(1 - star) * 90}deg)` }}
      >
        <polygon
          points={new Array(10)
            .fill(0)
            .map((_, k) => {
              const a = -Math.PI / 2 + (k * Math.PI) / 5;
              const r = k % 2 ? 22 : 52;
              return `${Math.cos(a) * r},${Math.sin(a) * r}`;
            })
            .join(" ")}
          fill={on > 0.05 ? "#ffd84a" : "#8a7d4a"}
          style={{ filter: on > 0.05 ? "drop-shadow(0 0 16px #ffe17a)" : undefined }}
        />
      </svg>
    </div>
  );
};

/* --------------------------------- effects -------------------------------- */
const Snowfall: React.FC<{ front: boolean }> = ({ front }) => {
  const f = useCurrentFrame();
  const n = front ? 26 : 110;
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const k = i + (front ? 500 : 0);
        const size = front ? 18 + rnd(k) * 22 : 5 + rnd(k) * 10;
        const sp = front ? 4 + rnd(k + 1) * 3 : 1.6 + rnd(k + 1) * 2.4;
        const y = ((rnd(k + 2) * (H + 200) + f * sp) % (H + 200)) - 100;
        const x = rnd(k + 3) * W + Math.sin(f * 0.04 + k) * 30;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "#fff",
              opacity: front ? 0.75 : 0.85,
              filter: front ? "blur(4px)" : undefined,
            }}
          />
        );
      })}
    </>
  );
};

const Footprints: React.FC = () => {
  const f = useCurrentFrame();
  const wp = interpolate(f, [0, WALK_END], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const mx = -320 + (END_X + 320) * wp;
  return (
    <>
      {new Array(14).fill(0).map((_, i) => {
        const x = -260 + i * 52;
        if (x > mx - 90) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: GROUND + (i % 2 ? 6 : 26),
              width: 58,
              height: 24,
              borderRadius: "50%",
              background: "rgba(110,130,200,0.35)",
            }}
          />
        );
      })}
    </>
  );
};

const MagicFlake: React.FC<{ px: number; py: number }> = ({ px, py }) => {
  const f = useCurrentFrame();
  const t0 = FLAKE_HIT - 46;
  if (f < t0 || f > FLAKE_HIT + 22) return null;
  const p = interpolate(f, [t0, FLAKE_HIT], [0, 1], clamp);
  const x = interpolate(p, [0, 1], [px + 160, px]) + Math.sin(p * 9) * 40 * (1 - p);
  const y = interpolate(p, [0, 1], [380, py - 30]);
  const burst = f > FLAKE_HIT ? (f - FLAKE_HIT) / 22 : 0;
  return (
    <>
      <svg
        width={110}
        height={110}
        viewBox="-55 -55 110 110"
        style={{ position: "absolute", left: x - 55, top: y - 55, transform: `rotate(${f * 4}deg) scale(${1 - burst})`, filter: "drop-shadow(0 0 12px #bfe6ff)" }}
      >
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round">
            <line x1={0} y1={-44} x2={0} y2={44} />
            <line x1={0} y1={-26} x2={-12} y2={-38} />
            <line x1={0} y1={-26} x2={12} y2={-38} />
            <line x1={0} y1={26} x2={-12} y2={38} />
            <line x1={0} y1={26} x2={12} y2={38} />
          </g>
        ))}
      </svg>
      {burst > 0 &&
        new Array(10).fill(0).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const r = burst * 120;
          return (
            <svg key={i} width={36} height={36} viewBox="-18 -18 36 36" style={{ position: "absolute", left: px + Math.cos(a) * r - 18, top: py - 30 + Math.sin(a) * r - 18, opacity: 1 - burst }}>
              <path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="#fff7c2" />
            </svg>
          );
        })}
    </>
  );
};

const Branch: React.FC = () => {
  const f = useCurrentFrame();
  const shake = f > DROP - 6 && f < DROP + 16 ? Math.sin((f - DROP) * 1.4) * 2.5 * (1 - Math.abs(f - DROP) / 16) : 0;
  const snowO = interpolate(f, [DROP - 1, DROP + 1], [1, 0], clamp);
  const pt = (t: number) => [-20 + t * 590, 560 + t * t * 80];
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${shake}deg)`, transformOrigin: "40px 560px" }}>
      <defs>
        <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2e1f17" />
          <stop offset="0.6" stopColor="#5b3d2b" />
          <stop offset="1" stopColor="#3a271c" />
        </linearGradient>
        <radialGradient id="needle" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#3f8f5e" />
          <stop offset="1" stopColor="#173f2b" />
        </radialGradient>
      </defs>
      <rect x={-40} y={0} width={90} height={1700} fill="url(#trunk)" />
      <path d="M 20 560 Q 300 570 570 640" stroke="#4a3226" strokeWidth={30} fill="none" strokeLinecap="round" />
      {new Array(16).fill(0).map((_, i) => {
        const t = i / 15;
        const [x, y] = pt(t);
        const r = 70 - t * 30;
        return (
          <g key={i}>
            <ellipse cx={x} cy={y + 34} rx={r} ry={r * 0.55} fill="url(#needle)" transform={`rotate(${10 + t * 12} ${x} ${y + 34})`} />
          </g>
        );
      })}
      {new Array(14).fill(0).map((_, i) => {
        const t = i / 13;
        const [x, y] = pt(t);
        const r = 52 - t * 22;
        return <ellipse key={i} cx={x} cy={y - 4} rx={r} ry={r * 0.42} fill="#f6f9ff" />;
      })}
      <ellipse cx={500} cy={612} rx={74} ry={34} fill="#ffffff" opacity={snowO} />
    </svg>
  );
};

const SnowClump: React.FC<{ hx: number; hy: number }> = ({ hx, hy }) => {
  const f = useCurrentFrame();
  if (f < DROP || f > HIT) return null;
  const p = (f - DROP) / (HIT - DROP);
  const x = interpolate(p, [0, 1], [500, hx]);
  const y = interpolate(p * p, [0, 1], [612, hy]);
  return (
    <div style={{ position: "absolute", left: x - 70, top: y - 45, width: 140, height: 90, transform: `rotate(${p * 40}deg)` }}>
      {[
        [40, 45, 40],
        [80, 40, 45],
        [60, 25, 35],
      ].map(([cx, cy, r], i) => (
        <div key={i} style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle at 40% 30%, #fff, #d9e5fb)" }} />
      ))}
    </div>
  );
};

const Puffs: React.FC<{ at: number; x: number; y: number; n?: number; spread?: number }> = ({ at, x, y, n = 12, spread = 1 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 30) return null;
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const a = -Math.PI * (0.05 + 0.9 * rnd(i + at));
        const sp = (5 + rnd(i + at + 7) * 8) * spread;
        const px = x + Math.cos(a) * sp * t;
        const py = y + Math.sin(a) * sp * t + 0.45 * t * t;
        const s = 14 + rnd(i + at + 3) * 22;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px - s / 2,
              top: py - s / 2,
              width: s,
              height: s,
              borderRadius: "50%",
              background: "#ffffff",
              opacity: interpolate(t, [0, 20, 30], [1, 0.8, 0], clamp),
            }}
          />
        );
      })}
    </>
  );
};

const TreeSparkles: React.FC = () => {
  const f = useCurrentFrame();
  if (f < LIGHTS) return null;
  return (
    <>
      {new Array(22).fill(0).map((_, i) => {
        const period = 26 + Math.floor(rnd(i) * 26);
        const t = ((f - LIGHTS + i * 7) % period) / period;
        const s = Math.sin(t * Math.PI);
        const x = TREE.x - 330 + rnd(i + 11) * 520;
        const y = TREE.y - 1000 + rnd(i + 12) * 900;
        return (
          <svg key={i} width={46} height={46} viewBox="-23 -23 46 46" style={{ position: "absolute", left: x, top: y, opacity: s, transform: `scale(${0.4 + s})` }}>
            <path d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5Z" fill="#fff5bf" />
          </svg>
        );
      })}
    </>
  );
};

/* ---------------------------------- scene --------------------------------- */
const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const m = useMomo();
  const pawX = m.x + (122 - FEET.x) * SC;
  const pawY = m.y + (770 - FEET.y) * SC;
  const headX = m.x + (600 - FEET.x) * SC;
  const headY = GROUND + (190 - FEET.y) * SC;
  const capO = f >= HIT && f < SHAKE + 6 ? 1 : 0;

  // camera: gentle push-in during the intro, tighter at the finale
  const zoom =
    interpolate(f, [0, WALK_END], [1.08, 1.0], { ...clamp, easing: Easing.inOut(Easing.quad) }) *
    interpolate(f, [LIGHTS, DUR], [1, 1.1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const ox = interpolate(f, [LIGHTS, DUR], [540, 640], clamp);
  const flash = interpolate(f, [LIGHTS, LIGHTS + 3, LIGHTS + 16], [0, 0.5, 0], clamp);

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#16214d" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${ox}px 1250px` }}>
        <Sky />
        <Snowfall front={false} />
        <Land />
        <XmasTree />
        <Pine x={-30} y={1580} s={1.25} c="#24694a" />
        <Footprints />
        <Momo capO={capO} />
        <MagicFlake px={pawX} py={pawY} />
        <Puffs at={HOP1 + 36} x={m.x} y={GROUND + 10} />
        <Puffs at={HOP2 + 36} x={m.x} y={GROUND + 10} />
        <Puffs at={HIT} x={headX} y={headY} n={10} spread={0.8} />
        <Puffs at={SHAKE + 4} x={headX} y={headY} n={22} spread={1.4} />
        <Puffs at={LIGHTS + 58} x={m.x} y={GROUND + 10} />
        <Puffs at={LIGHTS + 94} x={m.x} y={GROUND + 10} />
        <SnowClump hx={headX} hy={headY} />
        <Branch />
        <TreeSparkles />
        <Snowfall front />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff6d8", opacity: flash }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 58%, rgba(8,10,40,0.45) 100%)" }} />

      <Audio src={staticFile("sfx/music15.wav")} volume={0.55} />
      {[8, 26, 44, 62, 80].map((s) => (
        <Sequence key={s} from={s} durationInFrames={10}>
          <Audio src={staticFile("sfx/crunch.wav")} volume={0.6} />
        </Sequence>
      ))}
      <Sequence from={FLAKE_HIT}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.7} />
      </Sequence>
      {[HOP1, HOP2, LIGHTS + 28, LIGHTS + 64].map((s) => (
        <Sequence key={s} from={s} durationInFrames={14}>
          <Audio src={staticFile("sfx/boing.wav")} volume={0.6} />
        </Sequence>
      ))}
      <Sequence from={DROP - 4}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={HIT}>
        <Audio src={staticFile("sfx/thump.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={SHAKE}>
        <Audio src={staticFile("sfx/shake.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={LIGHTS}>
        <Audio src={staticFile("sfx/ding.wav")} volume={0.8} />
      </Sequence>
      <Sequence from={LIGHTS + 4}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.6} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const PandaWinterComposition: React.FC = () => (
  <Composition id="PandaWinter" component={Scene} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
