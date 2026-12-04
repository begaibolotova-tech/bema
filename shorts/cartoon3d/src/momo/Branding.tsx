import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Tree } from "../Panda3D";
import { ARM, basePose, Cam, Lights, rnd, Rig, V3 } from "./Kit";

const FONT = "Inter, 'Inter Display', DejaVu Sans, sans-serif";

/* Momo waving, laughing — rendered into a square canvas of any size */
const MomoPortrait: React.FC<{ size: number; cam: { pos: V3; look: V3 }; wave?: boolean }> = ({ size, cam, wave = true }) => {
  const pose = basePose();
  pose.laugh = 0.9;
  pose.surprise = 0.15;
  pose.blink = 0;
  pose.head = [0, 0.12, 0.1];
  pose.armL = ARM.REST_L;
  pose.armR = wave ? [0.1, 0, -0.55] : ARM.REST_R;
  return (
    <ThreeCanvas width={size} height={size} camera={{ fov: 30, position: cam.pos, near: 0.1, far: 100 }} gl={{ antialias: true, alpha: true }}>
      <Cam pos={cam.pos} look={cam.look} />
      <Lights />
      <Rig rig={{ p: [0, 0, 0], yaw: -0.18 }} pose={pose} />
    </ThreeCanvas>
  );
};

const Star: React.FC<{ x: number; y: number; s: number; c?: string; r?: number }> = ({ x, y, s, c = "#ffe14d", r = 0 }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `rotate(${r}deg)` }}>
    <path d="M0 -46 L13 -14 L46 -12 L20 9 L28 42 L0 24 L-28 42 L-20 9 L-46 -12 L-13 -14Z" fill={c} stroke="#ffffff" strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

const Bubble: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      border: `${Math.max(3, r * 0.06)}px solid rgba(255,255,255,0.85)`,
      background: "radial-gradient(circle at 32% 30%, rgba(255,255,255,0.9) 0 12%, rgba(190,235,255,0.25) 30%, rgba(255,160,230,0.18) 100%)",
    }}
  />
);

/* ------------------------------- AVATAR 800×800 ------------------------------ */
const Avatar: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #fff3a8 0%, #ffc93c 45%, #ff8a3d 100%)" }}>
    {/* soft rays */}
    <AbsoluteFill style={{ background: "repeating-conic-gradient(from 0deg at 50% 55%, rgba(255,255,255,0.16) 0deg 10deg, rgba(255,255,255,0) 10deg 22deg)" }} />
    <div style={{ position: "absolute", left: -40, top: 20 }}>
      <MomoPortrait size={880} cam={{ pos: [0.35, 2.05, 5.0], look: [0.05, 1.62, 0] }} />
    </div>
    <Star x={110} y={140} s={90} r={-12} />
    <Star x={690} y={170} s={70} r={18} />
  </AbsoluteFill>
);

/* --------------------------- BANNER 2560×1440 ----------------------------- */
// YouTube safe area (visible on every device): 1546×423 centered → x 507..2053, y 508..931
const Banner: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #4fb2f7 0%, #9fdcff 55%, #d8f3ff 70%, #8fd46a 70.5%, #6fbf4c 100%)" }}>
    {/* hills / trees (decoration outside the safe area) */}
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      <ThreeCanvas width={2560} height={1440} camera={{ fov: 30, position: [0, 2.2, 12], near: 0.1, far: 200 }} gl={{ antialias: true, alpha: true }}>
        <Cam pos={[0, 2.2, 12]} look={[0, 2.2, 0]} />
        <Lights />
        <Tree p={[-6.6, -1.7, 0]} s={1.5} c="#4fae4a" />
        <Tree p={[6.8, -1.7, 0]} s={1.6} c="#5bbb52" />
        <Tree p={[-9.5, -0.6, -6]} s={1.9} c="#62c058" />
        <Tree p={[10.5, -0.6, -7]} s={2.0} c="#4fae4a" />
      </ThreeCanvas>
    </div>
    {/* clouds */}
    {[
      [300, 220, 1.2],
      [1900, 160, 1],
      [2300, 330, 0.8],
      [900, 120, 0.7],
    ].map(([x, y, s], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y, transform: `scale(${s})` }}>
        {[[0, 30, 110], [80, 0, 140], [190, 30, 110]].map(([dx, dy, d], j) => (
          <div key={j} style={{ position: "absolute", left: dx, top: dy, width: d, height: d, borderRadius: "50%", background: "#ffffff", boxShadow: "inset -10px -14px 0 rgba(160,200,230,0.35)" }} />
        ))}
      </div>
    ))}
    {/* bubbles */}
    {new Array(14).fill(0).map((_, i) => (
      <Bubble key={i} x={rnd(i + 3) < 0.5 ? 120 + rnd(i) * 360 : 2080 + rnd(i) * 380} y={200 + rnd(i + 7) * 900} r={20 + rnd(i + 11) * 45} />
    ))}

    {/* SAFE AREA content */}
    <div style={{ position: "absolute", left: 507, top: 508, width: 1546, height: 423 }}>
      {/* title card */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 40,
          width: 1120,
          height: 343,
          borderRadius: 60,
          background: "linear-gradient(180deg, rgba(255,255,255,0.92), rgba(255,247,214,0.92))",
          boxShadow: "0 18px 0 rgba(30,80,40,0.18)",
          border: "8px solid #ffffff",
        }}
      />
      <div style={{ position: "absolute", left: 0, width: 1120, top: 48, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 160, lineHeight: 1, letterSpacing: 2, whiteSpace: "nowrap" }}>
        <span style={{ color: "#ffffff", WebkitTextStroke: "14px #d62828", paintOrder: "stroke fill" }}>MOMO</span>
        <span style={{ color: "#2a2a2a", marginLeft: 26, fontSize: 128 }}>PANDA</span>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1120, top: 262, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 46, whiteSpace: "nowrap", color: "#d62828" }}>
        Funny 3D Cartoons 🐼 New Episode Every Day!
      </div>
      <Star x={40} y={70} s={110} r={-14} />
      <Star x={1090} y={360} s={90} r={12} />
      {/* Momo */}
      <div style={{ position: "absolute", left: 1140, top: -190 }}>
        <MomoPortrait size={620} cam={{ pos: [0.2, 1.6, 7.2], look: [0, 1.25, 0] }} />
      </div>
    </div>
  </AbsoluteFill>
);

/* ---------------------------- SAFE-AREA CHECK ------------------------------ */
const BannerCheck: React.FC = () => (
  <AbsoluteFill>
    <Banner />
    <div style={{ position: "absolute", left: 507, top: 508, width: 1546, height: 423, border: "6px dashed red" }} />
  </AbsoluteFill>
);

export const BrandingCompositions: React.FC = () => (
  <>
    <Composition id="MomoAvatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="MomoBanner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="MomoBannerCheck" component={BannerCheck} durationInFrames={1} fps={30} width={2560} height={1440} />
  </>
);

