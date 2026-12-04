import React from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Ball, Panda, Pose, rnd, SHOULDER_L, SHOULDER_R } from "../Panda3D";

export type V3 = [number, number, number];
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const sm = Easing.inOut(Easing.cubic);
export const k = (f: number, a: number, b: number, from: number, to: number, e: (t: number) => number = sm) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });
/** 0→1→0 bump between a and b */
export const bump = (f: number, a: number, b: number) => (f <= a || f >= b ? 0 : Math.sin(((f - a) / (b - a)) * Math.PI));
export const mixV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export { rnd };

/* ------------------------------- arm presets ------------------------------- */
export const ARM = {
  REST_L: [0.5, 0, -(Math.PI + 0.55)] as V3,
  REST_R: [0.5, 0, Math.PI + 0.55] as V3,
  UP_L: [0.25, 0, -0.12] as V3,
  UP_R: [0.25, 0, 0.12] as V3,
  HIGH_L: [0.05, 0, 0.35] as V3, // cheer / balance (out & up)
  HIGH_R: [0.05, 0, -0.35] as V3,
  FWD_L: [1.4, 0, -0.45] as V3,
  FWD_R: [1.4, 0, 0.45] as V3,
  FLAIL_L: [0.3, 0, 1.0] as V3,
  FLAIL_R: [0.3, 0, -1.0] as V3,
  SIDE_L: [0.2, 0, 1.6] as V3, // straight out sideways
  SIDE_R: [0.2, 0, -1.6] as V3,
  MOUTH_R: [1.9, 0, 0.75] as V3, // paw in front of mouth
};

export const basePose = (): Pose => ({
  legL: 0,
  legR: 0,
  surprise: 0,
  blink: 0,
  stretch: 0,
  armL: ARM.REST_L,
  armR: ARM.REST_R,
  head: [0, 0, 0],
  effort: 0,
  laugh: 0,
  lookIn: 0,
  lookUp: 0,
  flush: 0,
});

/** walking cycle: returns leg angles, arm swing and body bob */
export const walk = (phase: number, amt: number) => ({
  legL: Math.sin(phase) * 0.55 * amt,
  legR: -Math.sin(phase) * 0.55 * amt,
  arm: Math.sin(phase) * 0.35 * amt,
  bob: Math.abs(Math.cos(phase)) * 0.08 * amt,
  roll: Math.sin(phase) * 0.05 * amt,
});

export const blinkAt = (f: number, list: number[]) => {
  let b = 0;
  for (const t of list) if (f > t && f < t + 6) b = Math.sin(((f - t) / 6) * Math.PI);
  return b;
};

/* --------------------------------- the rig --------------------------------- */
export type RigT = { p: V3; yaw?: number; lean?: number; roll?: number; scale?: V3 };
export const Rig: React.FC<{ rig: RigT; pose: Pose; children?: React.ReactNode; world?: React.ReactNode }> = ({ rig, pose, children, world }) => (
  <group position={rig.p} rotation={[0, rig.yaw ?? 0, 0]}>
    <group rotation={[rig.lean ?? 0, 0, rig.roll ?? 0]} scale={rig.scale ?? [1, 1, 1]}>
      <Panda pose={pose}>{children}</Panda>
      {world}
    </group>
  </group>
);

const rigMatrix = (rig: RigT) => {
  const outer = new THREE.Matrix4().compose(new THREE.Vector3(...rig.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rig.yaw ?? 0, 0)), new THREE.Vector3(1, 1, 1));
  const inner = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rig.lean ?? 0, 0, rig.roll ?? 0));
  return outer.multiply(inner);
};
/** world position of a point given in panda-local coordinates */
export const localToWorld = (rig: RigT, v: V3) => new THREE.Vector3(...v).applyMatrix4(rigMatrix(rig));
/** world position of a paw (side -1 = left, 1 = right, 0 = between both) */
export const pawWorld = (rig: RigT, pose: Pose, side: -1 | 0 | 1 = 0) => {
  const grip = new THREE.Vector3(0, 0.8, 0.05);
  const hL = grip.clone().applyEuler(new THREE.Euler(...((pose.armL ?? ARM.REST_L) as V3))).add(new THREE.Vector3(...SHOULDER_L));
  const hR = grip.clone().applyEuler(new THREE.Euler(...((pose.armR ?? ARM.REST_R) as V3))).add(new THREE.Vector3(...SHOULDER_R));
  const local = side === -1 ? hL : side === 1 ? hR : hL.add(hR).multiplyScalar(0.5);
  return local.applyMatrix4(rigMatrix(rig));
};
/** head-local → panda-local (head pivots at the neck) */
export const headToLocal = (pose: Pose, v: V3): V3 => {
  const hd = pose.head ?? [0, 0, 0];
  const e = new THREE.Euler(-0.05 + pose.surprise * -0.06 + hd[0], hd[1], hd[2]);
  const p = new THREE.Vector3(v[0], v[1] - 1.7, v[2] - 0.02).applyEuler(e).add(new THREE.Vector3(0, 1.7, 0.02));
  return [p.x, p.y, p.z];
};
export const headWorld = (rig: RigT, pose: Pose, v: V3) => localToWorld(rig, headToLocal(pose, v));

/* -------------------------------- camera ----------------------------------- */
export const Cam: React.FC<{ pos: V3; look: V3; fov?: number }> = ({ pos, look, fov }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  if (fov && (camera as THREE.PerspectiveCamera).fov !== fov) {
    (camera as THREE.PerspectiveCamera).fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(...look);
  return null;
};

/* --------------------------------- world ----------------------------------- */
export const Lights: React.FC<{ warm?: number }> = ({ warm = 1 }) => (
  <>
    <hemisphereLight args={["#eaf7ff", "#7fb86a", 1.2]} />
    <directionalLight position={[5, 10, 7]} intensity={2.3 * warm} color="#fff0d2" />
    <directionalLight position={[-6, 4, -6]} intensity={1.1} color="#a8d8ff" />
    <ambientLight intensity={0.25} />
  </>
);

export const Grass: React.FC<{ color?: string; tufts?: number; clear?: number }> = ({ color = "#7fcf5c", tufts = 40, clear = 1.4 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[60, 64]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
    {new Array(tufts).fill(0).map((_, i) => {
      const x = (rnd(i + 200) - 0.5) * 11;
      const z = 3 - rnd(i + 201) * 10;
      if (Math.abs(x) < clear && z > -1.2 && z < 2) return null;
      return (
        <mesh key={i} position={[x, 0.12, z]} rotation={[0, i, (rnd(i) - 0.5) * 0.4]}>
          <coneGeometry args={[0.07, 0.3, 5]} />
          <meshStandardMaterial color="#5fb043" roughness={0.9} />
        </mesh>
      );
    })}
  </group>
);

export const Hills: React.FC = () => (
  <group>
    {[
      [-14, -2, -30, 12, "#a4dc86"],
      [12, -3, -32, 14, "#93d276"],
      [0, -5, -40, 14, "#b4e59b"],
    ].map(([x, y, z, r, c], i) => (
      <Ball key={i} r={r as number} p={[x as number, y as number, z as number]} s={[1.6, 0.55, 1]}>
        <meshStandardMaterial color={c as string} roughness={1} />
      </Ball>
    ))}
  </group>
);

export const Flowers: React.FC<{ n?: number; seed?: number; clear?: number }> = ({ n = 30, seed = 0, clear = 1.6 }) => {
  const f = useCurrentFrame();
  return (
    <group>
      {new Array(n).fill(0).map((_, i) => {
        const x = (rnd(i + 40 + seed) - 0.5) * 10;
        const z = 2.5 - rnd(i + 41 + seed) * 9;
        if (Math.abs(x) < clear && z > -1.5 && z < 2.2) return null;
        const c = ["#ff6fa8", "#ffffff", "#ffb02e", "#b58cff"][i % 4];
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, 0, Math.sin(f * 0.08 + i) * 0.08]}>
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
              <meshStandardMaterial color="#3f9a3a" />
            </mesh>
            <Ball r={0.07} p={[0, 0.32, 0]} s={[1, 0.6, 1]}>
              <meshStandardMaterial color={c} roughness={0.7} />
            </Ball>
            <Ball r={0.03} p={[0, 0.35, 0]}>
              <meshStandardMaterial color="#ffd23f" />
            </Ball>
          </group>
        );
      })}
    </group>
  );
};

export const Shadow: React.FC<{ x: number; z: number; s?: number; o?: number }> = ({ x, z, s = 1, o = 0.3 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]} scale={[s * 1.1, s * 0.85, 1]}>
    <circleGeometry args={[0.9, 40]} />
    <meshBasicMaterial color="#2f5f24" transparent opacity={o} depthWrite={false} />
  </mesh>
);

/** cartoon stars orbiting a point (dizzy) — place inside head children */
export const DizzyStars: React.FC<{ on: number; y?: number }> = ({ on, y = 2.95 }) => {
  const f = useCurrentFrame();
  if (on <= 0.01) return null;
  return (
    <group position={[0, y, 0]} scale={[on, on, on]}>
      {[0, 1, 2, 3].map((i) => {
        const a = f * 0.2 + (i * Math.PI) / 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.7, Math.sin(a * 2) * 0.05, Math.sin(a) * 0.5]} rotation={[0, 0, a]}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshBasicMaterial color={i % 2 ? "#ffd84a" : "#ffffff"} />
          </mesh>
        );
      })}
    </group>
  );
};

/* -------------------------------- 2D layers -------------------------------- */
export const Stage: React.FC<{ bg?: string; cam: { pos: V3; look: V3 }; children: React.ReactNode; overlay?: React.ReactNode; fog?: [string, number, number] }> = ({
  bg = "linear-gradient(180deg, #59b4f5 0%, #a6dcff 50%, #e7f7ff 100%)",
  cam,
  children,
  overlay,
  fog = ["#d9f2ff", 16, 55],
}) => (
  <AbsoluteFill style={{ background: bg }}>
    <ThreeCanvas width={W} height={H} camera={{ fov: 34, position: cam.pos, near: 0.1, far: 200 }} gl={{ antialias: true }}>
      <Cam pos={cam.pos} look={cam.look} />
      <fog attach="fog" args={fog} />
      {children}
    </ThreeCanvas>
    {overlay}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(20,50,30,0.22) 100%)" }} />
  </AbsoluteFill>
);

export const Sparkles: React.FC<{ from: number; n?: number; area?: [number, number, number, number] }> = ({ from, n = 10, area = [200, 520, 680, 700] }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const period = 30 + Math.floor(rnd(i) * 20);
        const t = ((f - from + i * 9) % period) / period;
        const s = Math.sin(t * Math.PI);
        return (
          <svg key={i} width={46} height={46} viewBox="-23 -23 46 46" style={{ position: "absolute", left: area[0] + rnd(i + 20) * area[2], top: area[1] + rnd(i + 30) * area[3], opacity: s * 0.9, transform: `scale(${0.5 + s})` }}>
            <path d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5Z" fill="#fff6c0" />
          </svg>
        );
      })}
    </>
  );
};

export const Sfx: React.FC<{ at: number; s: string; v?: number; dur?: number; loop?: boolean }> = ({ at, s, v = 0.7, dur, loop }) => (
  <Sequence from={at} durationInFrames={dur}>
    <Audio src={staticFile(`sfx/${s}.wav`)} volume={v} loop={loop} />
  </Sequence>
);

export const Music: React.FC<{ dur: number; src?: string; v?: number }> = ({ dur, src = "music15", v = 0.45 }) => (
  <Audio src={staticFile(`sfx/${src}.wav`)} volume={(fr) => v * interpolate(fr, [dur - 25, dur], [1, 0], clamp)} />
);
