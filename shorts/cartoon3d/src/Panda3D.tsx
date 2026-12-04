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
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";

/* =========================================================
   Momo the baby panda — fully procedural 3D (Three.js),
   no images. Story: a blue balloon lifts Momo off the park.
   ========================================================= */

const FPS = 30;
const W = 1080;
const H = 1920;
const DUR = 8 * FPS;
const LIFT = 50;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type V3 = [number, number, number];
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ------------------------------- materials -------------------------------- */
export const Fur: React.FC<{ c: string; sheen?: string }> = ({ c, sheen = "#ffffff" }) => (
  <meshPhysicalMaterial color={c} roughness={0.85} sheen={1} sheenRoughness={0.5} sheenColor={sheen} emissive={c} emissiveIntensity={c === "#2a2421" ? 0 : 0.14} />
);
export const Gloss: React.FC<{ c: string }> = ({ c }) => <meshPhysicalMaterial color={c} roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} />;
export const Matte: React.FC<{ c: string; r?: number }> = ({ c, r = 0.8 }) => <meshStandardMaterial color={c} roughness={r} />;

export const Ball: React.FC<{ r: number; p?: V3; s?: V3; rot?: V3; children: React.ReactNode }> = ({ r, p, s, rot, children }) => (
  <mesh position={p} scale={s} rotation={rot}>
    <sphereGeometry args={[r, 48, 48]} />
    {children}
  </mesh>
);
export const Caps: React.FC<{ r: number; l: number; p?: V3; s?: V3; rot?: V3; children: React.ReactNode }> = ({ r, l, p, s, rot, children }) => (
  <mesh position={p} scale={s} rotation={rot}>
    <capsuleGeometry args={[r, l, 16, 32]} />
    {children}
  </mesh>
);

export const WHITE = "#ffffff";
export const BLACK = "#2a2421";

/* ---------------------------------- star ---------------------------------- */
const useStarGeo = () =>
  useMemo(() => {
    const sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 0.045 : 0.11;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) sh.moveTo(x, y);
      else sh.lineTo(x, y);
    }
    sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
  }, []);

/* ---------------------------------- panda --------------------------------- */
export type Pose = {
  legL: number;
  legR: number;
  surprise: number;
  blink: number;
  stretch: number;
  armL?: V3; // euler of left arm (offset points up the arm)
  armR?: V3;
  head?: V3;
  effort?: number;
  laugh?: number;
  lookIn?: number;
  lookUp?: number;
  flush?: number;
};
export const SHOULDER_L: V3 = [-0.62, 1.45, 0.1];
export const SHOULDER_R: V3 = [0.62, 1.45, 0.1];
// hand (raised paw) in panda-local coordinates: pivot for hanging
const HAND: V3 = [-0.95, 2.28, 0.12];

const Eye: React.FC<{ x: number; surprise: number; blink: number; lookIn?: number; lookUp?: number }> = ({ x, surprise, blink, lookIn = 0, lookUp = 0 }) => {
  const s = 1 + surprise * 0.22;
  const look = (x < 0 ? 0.012 : -0.012) * (1 + lookIn * 3.2);
  const ly = lookUp * 0.03;
  return (
    <group position={[x, 2.07, 0.63]} rotation={[0, x * 0.9, 0]} scale={[s, s * (1 - blink * 0.9), s]}>
      <Ball r={0.13} s={[1, 1.08, 0.75]}>
        <meshPhysicalMaterial color="#ffffff" roughness={0.1} clearcoat={1} />
      </Ball>
      <Ball r={0.095} p={[look, -0.005 + ly, 0.07]} s={[1, 1.05, 0.55]}>
        <meshPhysicalMaterial color="#6b3a1f" roughness={0.2} clearcoat={1} />
      </Ball>
      <Ball r={0.062 - surprise * 0.012} p={[look, -0.005 + ly, 0.105]} s={[1, 1, 0.5]}>
        <meshPhysicalMaterial color="#0d0806" roughness={0.1} clearcoat={1} />
      </Ball>
      <Ball r={0.026} p={[look + 0.03, 0.04 + ly, 0.125]}>
        <meshBasicMaterial color="#ffffff" />
      </Ball>
      <Ball r={0.012} p={[look - 0.03, -0.035 + ly, 0.12]}>
        <meshBasicMaterial color="#ffffff" />
      </Ball>
    </group>
  );
};

export const Panda: React.FC<{ pose: Pose; children?: React.ReactNode }> = ({ pose, children }) => {
  const star = useStarGeo();
  const f = useCurrentFrame();
  const effort = pose.effort ?? 0;
  const laugh = pose.laugh ?? 0;
  const mouthOpen = Math.max(0.25, 0.75 + pose.surprise * 0.5 - effort * 0.45 + laugh * 0.45);
  const mouthW = 1.15 + effort * 0.45 + laugh * 0.15;
  const hd = pose.head ?? [0, 0, 0];
  return (
    <group>
      {/* body */}
      <group scale={[1 - pose.stretch * 0.04, 1 + pose.stretch * 0.07, 1 - pose.stretch * 0.04]}>
        <Ball r={0.8} p={[0, 0.92, 0]} s={[1, 0.97, 0.92]}>
          <Fur c={WHITE} />
        </Ball>
        {/* legs (pivot at hips) */}
        {[
          [-0.36, pose.legL],
          [0.36, pose.legR],
        ].map(([x, a], i) => (
          <group key={i} position={[x, 0.52, 0.08]} rotation={[a, 0, x * 0.15]}>
            <Caps r={0.24} l={0.2} p={[0, -0.25, 0]}>
              <Fur c={BLACK} sheen="#8a7a70" />
            </Caps>
            <Ball r={0.13} p={[0, -0.5, 0.16]} s={[1, 0.6, 0.5]} rot={[-0.6, 0, 0]}>
              <Matte c="#e9a7a3" r={0.6} />
            </Ball>
          </group>
        ))}
        {/* shoulders band */}
        <Ball r={0.62} p={[0, 1.42, -0.02]} s={[1.18, 0.5, 0.95]}>
          <Fur c={BLACK} sheen="#8a7a70" />
        </Ball>
        {/* raised arm (holding the string) */}
        <group position={SHOULDER_L} rotation={pose.armL ?? [0.1, 0, 0.36]}>
          <Caps r={0.2} l={0.5} p={[0, 0.42, 0]}>
            <Fur c={BLACK} sheen="#8a7a70" />
          </Caps>
          <Ball r={0.11} p={[0.02, 0.78, 0.15]} s={[1, 1, 0.5]}>
            <Matte c="#e9a7a3" r={0.6} />
          </Ball>
        </group>
        {/* other arm */}
        {pose.armR ? (
          <group position={SHOULDER_R} rotation={pose.armR}>
            <Caps r={0.2} l={0.5} p={[0, 0.42, 0]}>
              <Fur c={BLACK} sheen="#8a7a70" />
            </Caps>
            <Ball r={0.11} p={[-0.02, 0.78, 0.15]} s={[1, 1, 0.5]}>
              <Matte c="#e9a7a3" r={0.6} />
            </Ball>
          </group>
        ) : (
          <group position={[0.64, 1.38, 0.15]} rotation={[0.5, 0, 0.55]}>
            <Caps r={0.2} l={0.42} p={[0, -0.36, 0]}>
              <Fur c={BLACK} sheen="#8a7a70" />
            </Caps>
          </group>
        )}
        {/* scarf */}
        <mesh position={[0, 1.52, 0.02]} rotation={[Math.PI / 2 + 0.12, 0, 0]} scale={[1, 0.92, 1]}>
          <torusGeometry args={[0.5, 0.15, 24, 64]} />
          <Matte c="#e3232c" r={0.95} />
        </mesh>
        <group position={[0.24, 1.42, 0.55]} rotation={[0.25, 0, -0.12 + Math.sin(f * 0.15) * 0.06 * 1]}>
          <mesh position={[0, -0.3, 0]}>
            <boxGeometry args={[0.24, 0.62, 0.08]} />
            <Matte c="#d91f28" r={0.95} />
          </mesh>
          {new Array(6).fill(0).map((_, i) => (
            <mesh key={i} position={[-0.1 + i * 0.04, -0.68, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.14, 8]} />
              <Matte c="#d91f28" />
            </mesh>
          ))}
        </group>
        <mesh geometry={star} position={[0.24, 1.42, 0.66]} rotation={[0.25, 0, Math.sin(f * 0.1) * 0.05]}>
          <meshPhysicalMaterial color="#ffd21f" roughness={0.25} clearcoat={1} emissive="#5a4200" />
        </mesh>
      </group>

      {/* head */}
      <group position={[0, 1.7, 0.02]} rotation={[-0.05 + pose.surprise * -0.06 + hd[0], hd[1], hd[2]]}>
        <group position={[0, -1.7, -0.02]}>
          <Ball r={0.72} p={[0, 2.05, 0]} s={[1.05, 0.95, 0.95]}>
            <Fur c={WHITE} />
          </Ball>
          {/* ears */}
          {[-1, 1].map((sx) => (
            <Ball key={sx} r={0.25} p={[sx * 0.55, 2.6, -0.05]} s={[1, 1, 0.65]} rot={[0, 0, sx * -0.3]}>
              <Fur c={BLACK} sheen="#8a7a70" />
            </Ball>
          ))}
          {/* eye patches */}
          {[-1, 1].map((sx) => (
            <Ball key={sx} r={0.23} p={[sx * 0.26, 2.04, 0.5]} s={[1, 1.25, 0.75]} rot={[0, sx * 0.45, sx * -0.5]}>
              <Fur c={BLACK} sheen="#8a7a70" />
            </Ball>
          ))}
          <Eye x={-0.245} surprise={pose.surprise} blink={pose.blink} lookIn={pose.lookIn} lookUp={pose.lookUp} />
          <Eye x={0.245} surprise={pose.surprise} blink={pose.blink} lookIn={pose.lookIn} lookUp={pose.lookUp} />
          {/* brows */}
          {[-1, 1].map((sx) => (
            <Caps key={sx} r={0.022} l={0.12} p={[sx * 0.26, 2.33 + pose.surprise * 0.06 - effort * 0.05, 0.6]} rot={[0, 0, Math.PI / 2 - sx * (0.2 + pose.surprise * 0.15 - effort * 0.75)]}>
              <Matte c={BLACK} />
            </Caps>
          ))}
          {/* muzzle, nose, mouth */}
          <Ball r={0.24} p={[0, 1.83, 0.56]} s={[1.25, 0.85, 0.85]}>
            <Fur c="#fffaf5" />
          </Ball>
          <Ball r={0.07} p={[0, 1.93, 0.77]} s={[1.35, 0.85, 0.8]}>
            <Gloss c="#1a1412" />
          </Ball>
          <Ball r={0.1} p={[0, 1.72, 0.73]} s={[mouthW, mouthOpen, 0.45]}>
            <Matte c="#5a1620" />
          </Ball>
          <Ball r={0.07} p={[0, 1.68, 0.76]} s={[1.2, 0.6 + pose.surprise * 0.2, 0.4]}>
            <Matte c="#f07f8f" r={0.5} />
          </Ball>
          {/* cheeks */}
          {[-1, 1].map((sx) => (
            <Ball key={sx} r={0.09 + (pose.flush ?? 0) * 0.05} p={[sx * 0.42, 1.82, 0.52]} s={[1.2, 0.7, 0.4]}>
              <meshStandardMaterial color={(pose.flush ?? 0) > 0.05 ? "#ff5a5a" : "#ffb3b8"} transparent opacity={0.45 + (pose.flush ?? 0) * 0.5} roughness={1} />
            </Ball>
          ))}
          {(pose.flush ?? 0) > 0.01 ? (
            <Ball r={0.735} p={[0, 2.05, 0.005]} s={[1.05, 0.95, 0.95]}>
              <meshStandardMaterial color="#ff2a2a" transparent opacity={(pose.flush ?? 0) * 0.32} roughness={1} depthWrite={false} />
            </Ball>
          ) : null}
          {children}
        </group>
      </group>
    </group>
  );
};

/* --------------------------------- balloon -------------------------------- */
const Balloon: React.FC<{ hand: THREE.Vector3; tug: number }> = ({ hand, tug }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f * 0.06 + 1) * 0.25;
  const knot = new THREE.Vector3(hand.x - 0.15 + sway, hand.y + 2.5 - tug * 0.12 + Math.sin(f * 0.09) * 0.06, hand.z - 0.1);
  const curve = useMemo(() => {
    const mid1 = hand.clone().lerp(knot, 0.33).add(new THREE.Vector3(0.12 - sway * 0.3, 0, 0));
    const mid2 = hand.clone().lerp(knot, 0.66).add(new THREE.Vector3(-0.1 + sway * 0.2, 0, 0));
    return new THREE.CatmullRomCurve3([hand.clone(), mid1, mid2, knot.clone()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, hand.x, hand.y, hand.z, tug]);
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 40, 0.012, 6, false]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.6} />
      </mesh>
      <group position={knot} rotation={[0, 0, sway * 0.2]}>
        <mesh position={[0, 0.05, 0]}>
          <coneGeometry args={[0.07, 0.12, 16]} />
          <meshPhysicalMaterial color="#1a5fd0" roughness={0.2} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0.82, 0]} scale={[0.68, 0.82, 0.68]}>
          <sphereGeometry args={[1, 64, 64]} />
          <meshPhysicalMaterial color="#2f8cff" roughness={0.12} clearcoat={1} clearcoatRoughness={0.03} sheen={0.4} sheenColor="#9fd8ff" />
        </mesh>
      </group>
    </group>
  );
};

/* ---------------------------------- world --------------------------------- */
export const Tree: React.FC<{ p: V3; s: number; c: string }> = ({ p, s, c }) => (
  <group position={p} scale={[s, s, s]}>
    <mesh position={[0, 0.8, 0]}>
      <cylinderGeometry args={[0.16, 0.22, 1.6, 16]} />
      <Matte c="#8a5a3a" />
    </mesh>
    {[
      [0, 2.2, 0, 1.0],
      [-0.6, 1.8, 0.1, 0.7],
      [0.6, 1.85, -0.1, 0.72],
      [0.1, 2.8, 0, 0.7],
    ].map(([x, y, z, r], i) => (
      <Ball key={i} r={r} p={[x, y, z]}>
        <meshStandardMaterial color={c} roughness={0.9} />
      </Ball>
    ))}
  </group>
);

export const Cloud: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={[s, s, s]}>
    {[
      [0, 0, 0, 1],
      [-1, -0.2, 0.1, 0.75],
      [1.05, -0.15, 0, 0.8],
      [0.4, 0.45, -0.1, 0.7],
      [-0.5, 0.35, 0, 0.6],
    ].map(([x, y, z, r], i) => (
      <Ball key={i} r={r} p={[x, y, z]}>
        <meshStandardMaterial color="#ffffff" roughness={1} emissive="#cfe6ff" emissiveIntensity={0.25} />
      </Ball>
    ))}
  </group>
);

const CLOUDS = new Array(18).fill(0).map((_, i) => ({
  p: [(rnd(i) - 0.5) * 16, 5 + i * 1.9 + rnd(i + 3) * 1.5, -6 - rnd(i + 5) * 10] as V3,
  s: 0.8 + rnd(i + 7) * 1.1,
}));
const NEAR_CLOUDS = new Array(5).fill(0).map((_, i) => ({
  p: [(i % 2 ? -1 : 1) * (4.3 + rnd(i + 30) * 1.0), 9 + i * 4.2, 2.5 + rnd(i + 31) * 1.2] as V3,
  s: 0.7 + rnd(i + 32) * 0.4,
}));

const World: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[60, 64]} />
        <meshStandardMaterial color="#6cc957" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -0.15]} position={[0.6, 0.01, -3]} scale={[1, 6, 1]}>
        <circleGeometry args={[1.1, 48]} />
        <meshStandardMaterial color="#efd6a3" roughness={1} />
      </mesh>
      {/* hills */}
      {[
        [-14, -2, -30, 12, "#8fd97a"],
        [10, -3, -34, 14, "#7ccc69"],
        [0, -5, -40, 14, "#a4e08f"],
      ].map(([x, y, z, r, c], i) => (
        <Ball key={i} r={r as number} p={[x as number, y as number, z as number]} s={[1.6, 0.55, 1]}>
          <meshStandardMaterial color={c as string} roughness={1} />
        </Ball>
      ))}
      <Tree p={[-3.6, 0, -3]} s={1.2} c="#4fae4a" />
      <Tree p={[3.8, 0, -4.5]} s={1.35} c="#5bbb52" />
      <Tree p={[-6, 0, -9]} s={1.5} c="#62c058" />
      <Tree p={[6.5, 0, -11]} s={1.6} c="#4fae4a" />
      <Tree p={[-1, 0, -14]} s={1.4} c="#6fca62" />
      {/* flowers */}
      {new Array(40).fill(0).map((_, i) => {
        const x = (rnd(i + 40) - 0.5) * 9;
        const z = 2 - rnd(i + 41) * 9;
        if (Math.abs(x - 0.4) < 1.3 && z > -1.5) return null;
        const c = ["#ff6fa8", "#ffffff", "#ffb02e", "#b58cff"][i % 4];
        const sw = Math.sin(f * 0.08 + i) * 0.08;
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, 0, sw]}>
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
              <Matte c="#3f9a3a" />
            </mesh>
            <Ball r={0.07} p={[0, 0.32, 0]} s={[1, 0.6, 1]}>
              <meshStandardMaterial color={c} roughness={0.7} />
            </Ball>
            <Ball r={0.03} p={[0, 0.35, 0]}>
              <Matte c="#ffd23f" />
            </Ball>
          </group>
        );
      })}
      {CLOUDS.map((c, i) => (
        <Cloud key={i} p={[c.p[0] + f * 0.004 * (i % 2 ? 1 : -1), c.p[1], c.p[2]]} s={c.s} />
      ))}
      {NEAR_CLOUDS.map((c, i) => (
        <Cloud key={"n" + i} p={c.p} s={c.s} />
      ))}
      {/* birds */}
      {[0, 1, 2].map((i) => {
        const t = f - 130 - i * 5;
        if (t < 0) return null;
        const flap = Math.sin(t * 0.6 + i) * 0.5;
        return (
          <group key={i} position={[-6 + t * 0.09 + i * 0.6, 13 + i * 0.4 + t * 0.02, -5]}>
            <mesh position={[-0.18, 0, 0]} rotation={[0, 0, flap]}>
              <boxGeometry args={[0.36, 0.04, 0.1]} />
              <Matte c="#2c3e57" />
            </mesh>
            <mesh position={[0.18, 0, 0]} rotation={[0, 0, -flap]}>
              <boxGeometry args={[0.36, 0.04, 0.1]} />
              <Matte c="#2c3e57" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------ camera & scene ---------------------------- */
const useLift = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [LIFT, DUR], [0, 1], clamp);
  return 14 * Easing.bezier(0.45, 0, 0.6, 1)(p);
};

const CamRig: React.FC<{ lift: number }> = ({ lift }) => {
  const { camera } = useThree();
  const f = useCurrentFrame();
  const ang = interpolate(f, [0, DUR], [-0.32, 0.3], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const dist = interpolate(f, [0, 40], [13.5, 11.5], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ty = 2.9 + lift * 1.0;
  camera.position.set(Math.sin(ang) * dist, ty + 0.4 - interpolate(lift, [0, 6], [0, 0.8], clamp), Math.cos(ang) * dist);
  camera.lookAt(0, ty, 0);
  return null;
};

const Scene3D: React.FC = () => {
  const f = useCurrentFrame();
  const lift = useLift();

  const tug = interpolate(f, [28, 36, 46, 62], [0, 1, 1, 0.3], clamp);
  const stretch = interpolate(f, [30, 38, 46, 54, 64], [0, 1, 0.6, 1, 0], clamp);
  const air = interpolate(f, [LIFT, LIFT + 25], [0, 1], clamp);
  const surprise = interpolate(f, [32, 38, 120, 150], [0, 1, 1, 0.35], clamp);
  const blink = f > 16 && f < 22 ? Math.sin(((f - 16) / 6) * Math.PI) : f > 196 && f < 202 ? Math.sin(((f - 196) / 6) * Math.PI) : 0;
  const hop = f >= 38 && f < LIFT ? Math.sin(((f - 38) / (LIFT - 38)) * Math.PI) * 0.18 : 0;
  const jitter = f > 32 && f < 46 ? Math.sin(f * 2.3) * 0.025 : 0;
  const recoil = spring({ frame: f - LIFT, fps: FPS, config: { damping: 6, stiffness: 60 } });
  const swing = air * 0.13 * Math.sin(f * 0.11) + (f >= LIFT ? (1 - recoil) * -0.18 : 0) + jitter;
  const legL = air * 0.45 * Math.sin(f * 0.21) + stretch * 0.1;
  const legR = air * 0.45 * Math.sin(f * 0.21 + 2.6) + stretch * 0.1;

  const hand = new THREE.Vector3(HAND[0] + 0.35 + jitter, HAND[1] + lift + hop + air * Math.sin(f * 0.09) * 0.06, HAND[2]);

  return (
    <>
      <CamRig lift={lift} />
      <fog attach="fog" args={["#cdeeff", 22, 70]} />
      <hemisphereLight args={["#e8f6ff", "#7fb86a", 1.2]} />
      <directionalLight position={[5, 9, 7]} intensity={2.2} color="#fff1d6" />
      <directionalLight position={[-6, 4, -6]} intensity={1.2} color="#9fd2ff" />
      <ambientLight intensity={0.25} />
      <World />
      {/* contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.35, 0.02, 0.1]} scale={[1, 0.8, 1] .map((v) => v * Math.max(0.2, 1 - lift * 0.4)) as V3}>
        <circleGeometry args={[0.9, 40]} />
        <meshBasicMaterial color="#2c5a22" transparent opacity={0.35 * Math.max(0, 1 - lift * 0.5)} depthWrite={false} />
      </mesh>
      {/* panda hanging from its hand */}
      <group position={hand} rotation={[0, 0.12, swing]}>
        <group position={[-HAND[0], -HAND[1], -HAND[2]]}>
          <Panda pose={{ legL, legR, surprise, blink, stretch }} />
        </group>
      </group>
      <Balloon hand={new THREE.Vector3(hand.x + 0.03, hand.y + 0.05, hand.z + 0.12)} tug={tug} />
    </>
  );
};

const Sparkles: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 70) return null;
  return (
    <>
      {new Array(12).fill(0).map((_, i) => {
        const period = 40 + Math.floor(rnd(i) * 30);
        const t = ((f + i * 13) % period) / period;
        const s = Math.sin(t * Math.PI);
        return (
          <svg key={i} width={40} height={40} viewBox="-20 -20 40 40" style={{ position: "absolute", left: 60 + rnd(i + 20) * 960, top: 120 + rnd(i + 30) * 1500, opacity: s * 0.9, transform: `scale(${0.5 + s})` }}>
            <path d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4Z" fill="#fffbe0" />
          </svg>
        );
      })}
    </>
  );
};

const PandaBalloon3D: React.FC = () => {
  const f = useCurrentFrame();
  const lift = useLift();
  const t = interpolate(lift, [0, 12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${t > 0.5 ? "#3f9cf0" : "#5ab8f7"} 0%, #9ad8ff 55%, #dff4ff 100%)` }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 34, position: [0, 3, 12], near: 0.1, far: 200 }} gl={{ antialias: true }}>
        <Scene3D />
      </ThreeCanvas>
      <Sparkles />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(10,30,70,0.25) 100%)" }} />
      <Audio src={staticFile("sfx/music8.wav")} volume={0.55} />
      <Sequence from={32}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={LIFT - 2}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.8} />
      </Sequence>
      <Sequence from={LIFT + 10}>
        <Audio src={staticFile("sfx/wind.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={130}>
        <Audio src={staticFile("sfx/wind.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={205}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.6} />
      </Sequence>
      {f < 0 ? null : null}
    </AbsoluteFill>
  );
};

export const Panda3DComposition: React.FC = () => (
  <Composition id="PandaBalloon3D" component={PandaBalloon3D} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
