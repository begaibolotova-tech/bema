import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* =========================================================
   "Momo & Tobi" — original 3D cartoon, 5 seconds.
   Momo: round pink girl in a bunny-ear hat.
   Tobi: small blue robot with a bouncy antenna.
   ========================================================= */

const FPS = 30;
const W = 1080;
const H = 1920;
const DUR = 5 * FPS;
const FONT = "'Inter', 'DejaVu Sans', sans-serif";
const EMOJI = "'Noto Color Emoji'";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const lerp = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });

/* ---------- toon material + outline ---------- */
const useGradient = () =>
  useMemo(() => {
    const data = new Uint8Array([90, 90, 90, 255, 180, 180, 180, 255, 255, 255, 255, 255]);
    const t = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }, []);
const GradCtx = React.createContext<THREE.Texture | null>(null);

type Geo = "sphere" | "capsule" | "cylinder" | "cone" | "torus" | "box";
type V3 = [number, number, number];
const GeoEl: React.FC<{ g: Geo; args: number[] }> = ({ g, args }) => {
  switch (g) {
    case "sphere":
      return <sphereGeometry args={[args[0], 40, 40]} />;
    case "capsule":
      return <capsuleGeometry args={[args[0], args[1], 12, 24]} />;
    case "cylinder":
      return <cylinderGeometry args={[args[0], args[1], args[2], 40]} />;
    case "cone":
      return <coneGeometry args={[args[0], args[1], 32]} />;
    case "torus":
      return <torusGeometry args={[args[0], args[1], 16, 40, args[2] ?? Math.PI * 2]} />;
    case "box":
      return <boxGeometry args={[args[0], args[1], args[2]]} />;
  }
};

const Part: React.FC<{
  g: Geo;
  args: number[];
  color: string;
  p?: V3;
  r?: V3;
  s?: V3;
  outline?: number;
  emissive?: string;
  children?: React.ReactNode;
}> = ({ g, args, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], outline = 0.05, emissive, children }) => {
  const grad = React.useContext(GradCtx);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh castShadow>
        <GeoEl g={g} args={args} />
        {emissive ? (
          <meshBasicMaterial color={emissive} />
        ) : (
          <meshToonMaterial color={color} gradientMap={grad ?? undefined} />
        )}
      </mesh>
      {outline > 0 ? (
        <mesh scale={[1 + outline, 1 + outline, 1 + outline]}>
          <GeoEl g={g} args={args} />
          <meshBasicMaterial color="#2a1a2e" side={THREE.BackSide} />
        </mesh>
      ) : null}
      {children}
    </group>
  );
};

/* ---------- characters ---------- */
type Pose = { y: number; squash: number; armL: number; armR: number; happy: number; turn: number; x: number };

const Eye: React.FC<{ p: V3; happy: number; size?: number }> = ({ p, happy, size = 1 }) => (
  <group position={p} scale={[size, size, size]}>
    <Part g="sphere" args={[0.09]} color="#1d1020" s={[1, 1.25 - happy * 0.95, 0.6]} outline={0} />
    {happy < 0.5 ? <Part g="sphere" args={[0.03]} color="#ffffff" p={[0.03, 0.05, 0.05]} outline={0} emissive="#ffffff" /> : null}
  </group>
);

const Momo: React.FC<{ pose: Pose }> = ({ pose }) => {
  const f = useCurrentFrame();
  const earFlop = Math.sin(f / 4) * 0.15 + (pose.y > 0.05 ? -0.35 : 0);
  return (
    <group position={[pose.x, pose.y, 0]} rotation={[0, pose.turn, 0]}>
      <group scale={[1 / pose.squash, pose.squash, 1 / pose.squash]}>
        {/* legs */}
        <Part g="capsule" args={[0.12, 0.18]} color="#ffd9c4" p={[-0.18, 0.2, 0]} />
        <Part g="capsule" args={[0.12, 0.18]} color="#ffd9c4" p={[0.18, 0.2, 0]} />
        <Part g="sphere" args={[0.16]} color="#ff4f8b" p={[-0.18, 0.07, 0.05]} s={[1, 0.6, 1.3]} />
        <Part g="sphere" args={[0.16]} color="#ff4f8b" p={[0.18, 0.07, 0.05]} s={[1, 0.6, 1.3]} />
        {/* dress body */}
        <Part g="cone" args={[0.55, 0.85]} color="#ff8fc0" p={[0, 0.72, 0]} />
        <Part g="sphere" args={[0.12]} color="#ffe36b" p={[0, 0.8, 0.3]} s={[1, 1, 0.5]} />
        {/* arms */}
        <group position={[-0.38, 0.95, 0]} rotation={[0, 0, pose.armL]}>
          <Part g="capsule" args={[0.09, 0.3]} color="#ffd9c4" p={[0, -0.22, 0]} />
        </group>
        <group position={[0.38, 0.95, 0]} rotation={[0, 0, -pose.armR]}>
          <Part g="capsule" args={[0.09, 0.3]} color="#ffd9c4" p={[0, -0.22, 0]} />
        </group>
        {/* head */}
        <group position={[0, 1.55, 0]}>
          <Part g="sphere" args={[0.58]} color="#ffe2cf" />
          {/* hat */}
          <Part g="sphere" args={[0.62]} color="#ffffff" p={[0, 0.2, -0.14]} s={[1.02, 0.8, 0.95]} r={[-0.35, 0, 0]} />
          <Part g="sphere" args={[0.2]} color="#ff8fc0" p={[-0.42, -0.05, 0.12]} s={[0.8, 1.2, 0.8]} />
          <Part g="sphere" args={[0.2]} color="#ff8fc0" p={[0.42, -0.05, 0.12]} s={[0.8, 1.2, 0.8]} />
          <group position={[-0.25, 0.55, 0]} rotation={[0, 0, 0.25 + earFlop]}>
            <Part g="capsule" args={[0.13, 0.5]} color="#ffffff" p={[0, 0.3, 0]} />
            <Part g="capsule" args={[0.06, 0.36]} color="#ffb3cf" p={[0, 0.3, 0.09]} outline={0} />
          </group>
          <group position={[0.25, 0.55, 0]} rotation={[0, 0, -0.25 - earFlop]}>
            <Part g="capsule" args={[0.13, 0.5]} color="#ffffff" p={[0, 0.3, 0]} />
            <Part g="capsule" args={[0.06, 0.36]} color="#ffb3cf" p={[0, 0.3, 0.09]} outline={0} />
          </group>
          {/* face */}
          <Eye p={[-0.2, -0.02, 0.52]} happy={pose.happy} />
          <Eye p={[0.2, -0.02, 0.52]} happy={pose.happy} />
          <Part g="sphere" args={[0.08]} color="#ff9fb6" p={[-0.33, -0.16, 0.46]} s={[1, 0.6, 0.4]} outline={0} />
          <Part g="sphere" args={[0.08]} color="#ff9fb6" p={[0.33, -0.16, 0.46]} s={[1, 0.6, 0.4]} outline={0} />
          <Part g="torus" args={[0.07 + pose.happy * 0.03, 0.022, Math.PI]} color="#7a2340" p={[0, -0.2, 0.55]} r={[0, 0, Math.PI]} outline={0} />
        </group>
      </group>
    </group>
  );
};

const Tobi: React.FC<{ pose: Pose; flower: number }> = ({ pose, flower }) => {
  const f = useCurrentFrame();
  const antenna = Math.sin(f / 3) * 0.25;
  return (
    <group position={[pose.x, pose.y, 0]} rotation={[0, pose.turn, 0]}>
      <group scale={[1 / pose.squash, pose.squash, 1 / pose.squash]}>
        {/* wheel-feet */}
        <Part g="cylinder" args={[0.17, 0.17, 0.16]} color="#3b3f5c" p={[-0.22, 0.17, 0]} r={[0, 0, Math.PI / 2]} />
        <Part g="cylinder" args={[0.17, 0.17, 0.16]} color="#3b3f5c" p={[0.22, 0.17, 0]} r={[0, 0, Math.PI / 2]} />
        {/* body */}
        <Part g="capsule" args={[0.36, 0.3]} color="#4fa3ff" p={[0, 0.72, 0]} />
        <Part g="sphere" args={[0.13]} color="#ffd23f" p={[0, 0.78, 0.33]} s={[1, 1, 0.4]} />
        {/* arms */}
        <group position={[-0.43, 0.85, 0]} rotation={[0, 0, pose.armL]}>
          <Part g="capsule" args={[0.08, 0.28]} color="#9fd0ff" p={[0, -0.2, 0]} />
          <Part g="sphere" args={[0.11]} color="#3b3f5c" p={[0, -0.42, 0]} />
        </group>
        <group position={[0.43, 0.85, 0]} rotation={[flower * -1.1, 0, -pose.armR]}>
          <Part g="capsule" args={[0.08, 0.28]} color="#9fd0ff" p={[0, -0.2, 0]} />
          <Part g="sphere" args={[0.11]} color="#3b3f5c" p={[0, -0.42, 0]} />
          {/* flower in hand */}
          <group position={[0, -0.45, 0.05]} rotation={[Math.PI, 0, 0]} scale={[flower, flower, flower]}>
            <Part g="cylinder" args={[0.025, 0.025, 0.45]} color="#3fae5a" p={[0, 0.22, 0]} outline={0.1} />
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              return <Part key={i} g="sphere" args={[0.075]} color="#ff6fa8" p={[Math.cos(a) * 0.1, 0.48 + Math.sin(a) * 0.1, 0]} s={[1, 1, 0.5]} outline={0.08} />;
            })}
            <Part g="sphere" args={[0.07]} color="#ffd23f" p={[0, 0.48, 0.03]} outline={0.08} />
          </group>
        </group>
        {/* head */}
        <group position={[0, 1.42, 0]}>
          <Part g="sphere" args={[0.5]} color="#7cc0ff" s={[1.2, 0.9, 1]} />
          <Part g="sphere" args={[0.42]} color="#1d2340" p={[0, -0.02, 0.18]} s={[1.15, 0.72, 0.8]} outline={0} />
          {/* LED eyes */}
          <group position={[-0.17, 0.0, 0.5]} scale={[1, 1.2 - pose.happy * 0.8, 1]}>
            <Part g="sphere" args={[0.08]} color="#7df9ff" emissive="#7df9ff" outline={0} />
          </group>
          <group position={[0.17, 0.0, 0.5]} scale={[1, 1.2 - pose.happy * 0.8, 1]}>
            <Part g="sphere" args={[0.08]} color="#7df9ff" emissive="#7df9ff" outline={0} />
          </group>
          <Part g="torus" args={[0.07, 0.02, Math.PI]} color="#7df9ff" emissive="#7df9ff" p={[0, -0.13, 0.5]} r={[0, 0, Math.PI]} outline={0} />
          {/* antenna */}
          <group position={[0, 0.42, 0]} rotation={[0, 0, antenna]}>
            <Part g="cylinder" args={[0.025, 0.025, 0.3]} color="#3b3f5c" p={[0, 0.15, 0]} outline={0.15} />
            <Part g="sphere" args={[0.09]} color="#ff4f5e" p={[0, 0.33, 0]} />
          </group>
        </group>
      </group>
    </group>
  );
};

/* ---------- world ---------- */
const Island: React.FC = () => (
  <group>
    <Part g="cylinder" args={[4.2, 3.6, 0.6]} color="#7ed957" p={[0, -0.3, 0]} outline={0.015} />
    <Part g="cone" args={[3.6, 2.4]} color="#b07a4f" p={[0, -1.8, 0]} r={[Math.PI, 0, 0]} outline={0.015} />
    {/* tree */}
    <Part g="cylinder" args={[0.14, 0.2, 1.4]} color="#9a6235" p={[-2.6, 0.7, -1.6]} />
    <Part g="sphere" args={[0.8]} color="#4cc26b" p={[-2.6, 1.8, -1.6]} />
    <Part g="sphere" args={[0.55]} color="#5fd47d" p={[-2.1, 1.5, -1.3]} />
    {/* bushes + flowers */}
    <Part g="sphere" args={[0.45]} color="#53c873" p={[2.6, 0.2, -1.4]} />
    <Part g="sphere" args={[0.35]} color="#4ab868" p={[3.0, 0.15, -0.9]} />
    {[[-1.8, 0.05, 1.6, "#ffd23f"], [2.1, 0.05, 1.3, "#ff6fa8"], [-0.9, 0.05, 2.4, "#c77dff"], [1.0, 0.05, 2.6, "#ff9f43"]].map(([x, y, z, c], i) => (
      <Part key={i} g="sphere" args={[0.12]} color={c as string} p={[x as number, y as number, z as number]} s={[1, 0.6, 1]} />
    ))}
  </group>
);

const Clouds: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {[[-5, 5, -8], [4, 6, -10], [7, 3.5, -7], [-7, 2.5, -9]].map(([x, y, z], i) => (
        <group key={i} position={[x + f * 0.008 * (i % 2 ? 1 : -1), y, z]}>
          <Part g="sphere" args={[0.9]} color="#ffffff" outline={0} />
          <Part g="sphere" args={[0.7]} color="#ffffff" p={[0.9, -0.2, 0]} outline={0} />
          <Part g="sphere" args={[0.6]} color="#ffffff" p={[-0.85, -0.25, 0]} outline={0} />
        </group>
      ))}
    </>
  );
};

const Shadow: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <mesh position={[x, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1 - y * 0.35, 1 - y * 0.35, 1]}>
    <circleGeometry args={[0.55, 32]} />
    <meshBasicMaterial color="#000000" transparent opacity={0.22} />
  </mesh>
);

const Confetti: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const cols = ["#ff4fa3", "#ffd23f", "#7df9ff", "#9bff6a", "#ff9f43", "#c77dff"];
  return (
    <>
      {Array.from({ length: 70 }).map((_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const v = 2 + random(`v${i}`) * 3;
        const t = f / 30;
        const x = Math.cos(a) * v * t * 0.9;
        const z = Math.sin(a) * v * t * 0.6;
        const y = 2.4 + (3.5 + random(`u${i}`) * 2) * t - 4.9 * t * t * 0.9;
        return (
          <mesh key={i} position={[x, Math.max(0.05, y), z]} rotation={[f * 0.3 + i, f * 0.2, i]}>
            <boxGeometry args={[0.09, 0.14, 0.01]} />
            <meshBasicMaterial color={cols[i % cols.length]} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </>
  );
};

/* ---------- camera ---------- */
const CamRig: React.FC = () => {
  const f = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const ang = lerp(f, 0, 40, 1.1, 0.15) + lerp(f, 40, 150, 0, -0.3);
  const dist = lerp(f, 0, 40, 14, 9.2) - lerp(f, 95, 130, 0, 1.0);
  const hgt = lerp(f, 0, 40, 7, 2.6);
  camera.position.set(Math.sin(ang) * dist, hgt, Math.cos(ang) * dist);
  camera.lookAt(0, lerp(f, 0, 40, 0.6, 1.25), 0);
  return null;
};

/* ---------- acting ---------- */
const jump = (f: number, a: number, b: number, h: number) => (f < a || f > b ? 0 : Math.sin(((f - a) / (b - a)) * Math.PI) * h);
const squashAt = (f: number, lands: number[]) => {
  for (const l of lands) if (f >= l && f < l + 6) return interpolate(f, [l, l + 3, l + 6], [1, 0.8, 1]);
  return 1;
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const grad = useGradient();
  const idle = (o: number) => Math.sin((f + o) / 6) * 0.03;

  const momo: Pose = {
    x: lerp(f, 0, 40, -1.3, -0.72),
    y: jump(f, 70, 92, 0.9) + jump(f, 104, 124, 1.1) + Math.max(0, idle(0)),
    squash: squashAt(f, [92, 124]) * (1 + idle(0) * 0.5),
    armL: f >= 70 ? lerp(f, 70, 80, 0.3, 2.4) : 0.3 + Math.sin(f / 5) * 0.1,
    armR: f >= 100 ? lerp(f, 100, 108, 0.3, 2.8) : 0.3,
    happy: lerp(f, 66, 72, 0, 1),
    turn: lerp(f, 30, 50, 0.2, 0.5),
  };
  const tobi: Pose = {
    x: lerp(f, 25, 60, 1.5, 0.72),
    y: jump(f, 104, 124, 1.0) + Math.max(0, idle(10)),
    squash: squashAt(f, [124]) * (1 + idle(10) * 0.5),
    armL: f >= 100 ? lerp(f, 100, 108, 0.3, 2.8) : 0.3,
    armR: f < 100 ? lerp(f, 45, 62, 0.3, 1.2) : lerp(f, 100, 108, 1.2, 0.3),
    happy: lerp(f, 100, 106, 0, 1),
    turn: lerp(f, 25, 60, -0.2, -0.5),
  };
  const flower = f < 100 ? lerp(f, 48, 60, 0, 1) : lerp(f, 100, 104, 1, 0);

  return (
    <GradCtx.Provider value={grad}>
      <color attach="background" args={["#8fd8ff"]} />
      <fog attach="fog" args={["#bfe9ff", 12, 26]} />
      <hemisphereLight args={["#ffffff", "#7ed957", 1.4]} />
      <directionalLight position={[4, 8, 5]} intensity={2.2} />
      <CamRig />
      <Clouds />
      <Island />
      <Shadow x={momo.x} y={momo.y} />
      <Shadow x={tobi.x} y={tobi.y} />
      <Momo pose={momo} />
      <Tobi pose={tobi} flower={flower} />
      <Confetti at={108} />
    </GradCtx.Provider>
  );
};

/* ---------- 2D overlays ---------- */
const Hearts: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 72 || f > 110) return null;
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => {
        const t = (f - 72 - i * 2) / 30;
        if (t < 0 || t > 1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 300 + i * 40 + Math.sin(t * 6 + i) * 30, top: 980 - t * 520, fontFamily: EMOJI, fontSize: 70 + (i % 3) * 20, opacity: Math.sin(t * Math.PI) }}>
            💖
          </div>
        );
      })}
    </>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 118, fps, config: { damping: 9 } });
  const s2 = spring({ frame: f - 126, fps, config: { damping: 11 } });
  if (f < 118) return null;
  const stroke = { WebkitTextStroke: "16px #2a1a2e", paintOrder: "stroke fill" } as React.CSSProperties;
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900 }}>
      <div style={{ fontSize: 150, color: "#ffd23f", transform: `scale(${s}) rotate(-4deg)`, lineHeight: 1, ...stroke, textShadow: "0 14px 0 rgba(0,0,0,0.25)" }}>
        MOMO
        <span style={{ color: "#fff", fontSize: 110 }}> & </span>
        <span style={{ color: "#7cc0ff" }}>TOBI</span>
      </div>
      <div style={{ marginTop: 26, display: "inline-block", transform: `scale(${s2})`, background: "#ff4fa3", color: "#fff", fontSize: 54, padding: "12px 40px", borderRadius: 40, border: "8px solid #2a1a2e" }}>NEW CARTOON · EP.1</div>
    </div>
  );
};

const Sfx: React.FC<{ at: number; f: string; v?: number }> = ({ at, f, v = 1 }) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(`sfx/${f}.wav`)} volume={v} />
  </Sequence>
);

export const MomoTobi: React.FC = () => (
  <AbsoluteFill style={{ background: "#8fd8ff" }}>
    <ThreeCanvas width={W} height={H} camera={{ fov: 40, position: [0, 3, 10] }}>
      <Scene />
    </ThreeCanvas>
    <Hearts />
    <Title />
    <Audio src={staticFile("sfx/music.wav")} volume={0.5} />
    <Sfx at={0} f="whoosh" />
    <Sfx at={48} f="pop" />
    <Sfx at={70} f="sparkle" v={0.7} />
    <Sfx at={92} f="pop" v={0.6} />
    <Sfx at={106} f="ding" />
    <Sfx at={108} f="boom" v={0.4} />
    <Sfx at={118} f="pop" />
  </AbsoluteFill>
);

export const MyComposition = () => (
  <>
    <Composition id="MomoTobi" component={MomoTobi} durationInFrames={DUR} fps={FPS} width={W} height={H} />
  </>
);
