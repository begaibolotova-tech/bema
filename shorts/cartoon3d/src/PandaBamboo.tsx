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
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Ball, Matte, Panda, Pose, rnd, SHOULDER_L, SHOULDER_R } from "./Panda3D";

/* =========================================================
   Momo vs. the bamboo — procedural 3D, 10 seconds, no text.
   ========================================================= */

const FPS = 30;
const W = 1080;
const H = 1920;
const DUR = 300;
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sm = Easing.inOut(Easing.cubic);
const k = (f: number, a: number, b: number, from: number, to: number, e = sm) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });
const mixV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// timeline
const HOP = 26;
const GRAB = 40;
const PULL = 56;
const NIBBLE = 104;
const SLIP = 126;
const SIT = 138;
const NOSE = 206;
const SNEEZE = 246;
const LAUGH = 256;

const ARM_UP_L: V3 = [0.25, 0, -0.12];
const ARM_UP_R: V3 = [0.25, 0, 0.12];
const ARM_FWD_L: V3 = [1.4, 0, -0.45];
const ARM_FWD_R: V3 = [1.4, 0, 0.45];
const ARM_REST_L: V3 = [0.5, 0, -(Math.PI + 0.55)];
const ARM_REST_R: V3 = [0.5, 0, Math.PI + 0.55];
const ARM_FLAIL_L: V3 = [0.3, 0, 1.0];
const ARM_FLAIL_R: V3 = [0.3, 0, -1.0];

const BASE = new THREE.Vector3(1.3, 0, -0.55);
const P_REST = new THREE.Vector3(0.02, 3.3, 0.34);

/* ------------------------------ animation state ---------------------------- */
const useMomo = (f: number) => {
  // root
  const hopT = (f - HOP) / 26;
  const hop = hopT > 0 && hopT < 1 ? 4 * 1.0 * hopT * (1 - hopT) : 0;
  const sitDrop = k(f, SLIP + 4, SIT, 0, -0.34, Easing.in(Easing.quad));
  const ry = hop + sitDrop;
  let lean = k(f, PULL, PULL + 50, 0, -0.3) + k(f, SLIP, SLIP + 8, 0, -0.25) + k(f, SIT, SIT + 14, 0, 0.47, Easing.out(Easing.back(2)));
  let sway = 0;
  const pulling = f >= PULL && f < SLIP;
  if (pulling) {
    sway += Math.sin(f * 2.1) * 0.03 * k(f, PULL, PULL + 10, 0, 1);
    lean += Math.sin(f * 1.7) * 0.02;
  }
  if (f >= LAUGH) sway += Math.sin((f - LAUGH) * 0.55) * 0.07;

  // arms
  const reach = k(f, GRAB + 4, PULL + 4, 0, 1);
  const upAmt = k(f, HOP - 6, HOP + 4, 0, 1);
  let armL = mixV(ARM_REST_L, mixV(ARM_UP_L, ARM_FWD_L, reach), upAmt);
  let armR = mixV(ARM_REST_R, mixV(ARM_UP_R, ARM_FWD_R, reach), upAmt);
  const flail = k(f, SLIP, SLIP + 5, 0, 1) * k(f, SIT + 6, SIT + 26, 1, 0);
  armL = mixV(armL, ARM_FLAIL_L, flail);
  armR = mixV(armR, ARM_FLAIL_R, flail);
  const down = k(f, SIT + 6, SIT + 26, 0, 1);
  armL = mixV(armL, ARM_REST_L, down * (1 - flail));
  armR = mixV(armR, ARM_REST_R, down * (1 - flail));
  if (pulling) {
    armL = [armL[0] + Math.sin(f * 2.3) * 0.04, armL[1], armL[2]];
    armR = [armR[0] + Math.sin(f * 2.3 + 1) * 0.04, armR[1], armR[2]];
  }
  // laugh: paws pat the belly
  if (f >= LAUGH) {
    const pat = Math.sin((f - LAUGH) * 0.55) * 0.18;
    armL = [armL[0] + pat, armL[1], armL[2]];
    armR = [armR[0] - pat, armR[1], armR[2]];
  }

  // legs
  const brace = pulling ? k(f, PULL, PULL + 20, 0, -0.35) : 0;
  const sitLegs = k(f, SLIP + 4, SIT, 0, -1.35);
  const kick = f >= LAUGH ? Math.sin((f - LAUGH) * 0.5) * 0.25 : 0;
  const hopLegs = hopT > 0 && hopT < 1 ? Math.sin(hopT * Math.PI) * 0.3 : 0;
  const legL = brace + sitLegs + kick + hopLegs;
  const legR = brace + sitLegs - kick + hopLegs;

  // squash on landings
  const land1 = k(f, HOP + 26, HOP + 29, 0, 1) * k(f, HOP + 29, HOP + 36, 1, 0);
  const land2 = k(f, SIT, SIT + 3, 0, 1) * k(f, SIT + 3, SIT + 12, 1, 0);
  const antic = k(f, HOP - 6, HOP - 1, 0, 1) * k(f, HOP - 1, HOP + 2, 1, 0);
  const stretch = -0.9 * (land1 + land2 + antic) + (hopT > 0 && hopT < 0.5 ? 0.8 * (1 - hopT * 2) : 0);

  // face
  const effort = pulling ? k(f, PULL, PULL + 8, 0, 1) * k(f, NIBBLE - 4, NIBBLE + 4, 1, 0.2) : 0;
  const nibble = f >= NIBBLE && f < SLIP ? Math.abs(Math.sin((f - NIBBLE) * 0.4)) : 0;
  const surprise = k(f, SLIP, SLIP + 4, 0, 1) * k(f, SIT + 30, SIT + 50, 1, 0.2) + (f >= SNEEZE - 14 && f < SNEEZE ? k(f, SNEEZE - 14, SNEEZE - 2, 0, 0.8) : 0);
  const laugh = k(f, LAUGH, LAUGH + 8, 0, 1) * (0.7 + 0.3 * Math.abs(Math.sin((f - LAUGH) * 0.55))) + nibble * 0.8;
  let blink = 0;
  for (const b of [14, 176, 190]) if (f > b && f < b + 6) blink = Math.sin(((f - b) / 6) * Math.PI);
  if (effort > 0) blink = Math.max(blink, 0.72 * effort);
  if (f >= SNEEZE - 1 && f < SNEEZE + 8) blink = 1;
  if (f >= LAUGH) blink = Math.max(blink, 0.75 * k(f, LAUGH, LAUGH + 6, 0, 1));
  const lookUp = k(f, 0, 12, 0, 1) * k(f, HOP, HOP + 8, 1, 0) + k(f, SIT + 20, SIT + 34, 0, 1) * k(f, NOSE - 6, NOSE, 1, 0);
  const lookIn = k(f, NOSE + 4, NOSE + 14, 0, 1) * k(f, SNEEZE - 2, SNEEZE + 2, 1, 0);

  // head
  let hx = -0.3 * k(f, 0, 12, 0, 1) * k(f, HOP, HOP + 8, 1, 0) - 0.25 * k(f, SIT + 20, SIT + 34, 0, 1) * k(f, NOSE - 6, NOSE, 1, 0);
  let hz = 0;
  if (f > SIT + 14 && f < NOSE) hz += Math.sin((f - SIT) * 0.18) * 0.09; // dazed wobble
  if (f >= SNEEZE - 14 && f < SNEEZE) hx -= k(f, SNEEZE - 14, SNEEZE - 2, 0, 0.3); // inhale
  if (f >= SNEEZE && f < SNEEZE + 14) hx += Math.sin(((f - SNEEZE) / 14) * Math.PI) * 0.45; // achoo!
  if (f >= LAUGH) {
    hz += Math.sin((f - LAUGH) * 0.27) * 0.1;
    hx -= 0.12;
  }
  if (pulling) hx += 0.12 * effort + Math.sin(f * 2.3) * 0.02;

  const pose: Pose = {
    legL,
    legR,
    surprise,
    blink,
    stretch,
    armL,
    armR,
    head: [hx, 0, hz],
    effort,
    laugh,
    lookIn,
    lookUp,
  };
  return { pose, root: { y: ry, lean, sway } };
};

const grabWorld = (f: number) => {
  const { pose, root } = useMomoStatic(f);
  const grip = new THREE.Vector3(0, 0.8, 0.05);
  const hL = grip.clone().applyEuler(new THREE.Euler(...(pose.armL as V3))).add(new THREE.Vector3(...SHOULDER_L));
  const hR = grip.clone().applyEuler(new THREE.Euler(...(pose.armR as V3))).add(new THREE.Vector3(...SHOULDER_R));
  const g = hL.add(hR).multiplyScalar(0.5);
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(0, root.y, 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(root.lean, 0, root.sway)),
    new THREE.Vector3(1, 1, 1),
  );
  return g.applyMatrix4(m);
};
const useMomoStatic = useMomo; // pure function of frame

/* ------------------------------- bamboo stalk ------------------------------ */
const stalkP = (f: number) => {
  const sway = new THREE.Vector3(Math.sin(f * 0.05) * 0.06, Math.sin(f * 0.07) * 0.03, 0);
  if (f < GRAB) return P_REST.clone().add(sway);
  if (f < SLIP) {
    const g = grabWorld(f);
    const t = k(f, GRAB, GRAB + 4, 0, 1);
    return P_REST.clone().lerp(g, t);
  }
  const rel = grabWorld(SLIP - 1);
  const t = f - SLIP + 1;
  const osc = Math.exp(-0.085 * t) * Math.cos(0.42 * t);
  return P_REST.clone().add(rel.sub(P_REST).multiplyScalar(osc)).add(sway);
};

const Stalk: React.FC<{ f: number }> = ({ f }) => {
  const P = stalkP(f);
  const curve = useMemo(() => {
    const B1 = BASE.clone().add(new THREE.Vector3(0, 1.6, 0));
    const M = B1.clone().add(new THREE.Vector3(0, 0.9, 0)).lerp(P, 0.5).add(new THREE.Vector3(0.3, 0.45, 0));
    const d = P.clone().sub(M).normalize();
    const T = P.clone().add(d.multiplyScalar(0.9)).add(new THREE.Vector3(0, -0.2, 0));
    return new THREE.CatmullRomCurve3([BASE.clone(), B1, M, P.clone(), T], false, "centripetal");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [P.x, P.y, P.z]);
  const nodes = new Array(9).fill(0).map((_, i) => 0.08 + i * 0.095);
  const leafT = [0.78, 0.82, 0.86, 0.9, 0.93, 0.96, 1.0, 1.0, 0.88];
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 80, 0.075, 16, false]} />
        <meshPhysicalMaterial color="#7cc444" roughness={0.35} clearcoat={0.6} />
      </mesh>
      {nodes.map((t, i) => {
        const p = curve.getPointAt(t);
        const tg = curve.getTangentAt(t);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg);
        return (
          <mesh key={i} position={p} quaternion={q}>
            <cylinderGeometry args={[0.088, 0.088, 0.045, 20]} />
            <meshStandardMaterial color="#4f9a2c" roughness={0.5} />
          </mesh>
        );
      })}
      {leafT.map((t, i) => {
        const p = curve.getPointAt(Math.min(t, 1));
        const flutter = Math.sin(f * 0.25 + i * 1.3) * 0.15;
        return (
          <group key={i} position={p} rotation={[0.9 + rnd(i + 3) * 0.9 + flutter, (i / leafT.length) * Math.PI * 2, 0.4 + rnd(i) * 0.8]}>
            <Leaf />
          </group>
        );
      })}
    </group>
  );
};

const Leaf: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <mesh position={[0, 0.34 * s, 0]} scale={[0.075 * s, 0.36 * s, 0.014 * s]}>
    <sphereGeometry args={[1, 16, 16]} />
    <meshStandardMaterial color="#5fb83a" roughness={0.6} side={THREE.DoubleSide} />
  </mesh>
);

/* ---------------------------- background bamboo --------------------------- */
const GROVE = new Array(16).fill(0).map((_, i) => ({
  x: (rnd(i + 60) - 0.5) * 16,
  z: -3.2 - rnd(i + 61) * 12,
  h: 9 + rnd(i + 62) * 4,
  r: 0.08 + rnd(i + 63) * 0.06,
  c: ["#86c94e", "#74b843", "#9bd364", "#6aa83c"][i % 4],
}));

const Grove: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {GROVE.map((g, i) => {
      const sw = Math.sin(f * 0.04 + i) * 0.02;
      return (
        <group key={i} position={[g.x, 0, g.z]} rotation={[0, 0, sw]}>
          <mesh position={[0, g.h / 2, 0]}>
            <cylinderGeometry args={[g.r * 0.8, g.r, g.h, 14]} />
            <meshStandardMaterial color={g.c} roughness={0.5} />
          </mesh>
          {new Array(Math.floor(g.h / 0.9)).fill(0).map((_, j) => (
            <mesh key={j} position={[0, 0.9 * (j + 1), 0]}>
              <cylinderGeometry args={[g.r * 1.12, g.r * 1.12, 0.05, 14]} />
              <meshStandardMaterial color="#4e8f2a" roughness={0.6} />
            </mesh>
          ))}
          {new Array(7).fill(0).map((_, j) => (
            <group key={"l" + j} position={[0, 3.2 + j * 0.9 + rnd(i * 7 + j) * 0.5, 0]} rotation={[1.1 + rnd(j + i) * 0.6, rnd(i * 3 + j) * 6.28, 0.6]}>
              <Leaf s={1.3} />
            </group>
          ))}
        </group>
      );
    })}
  </group>
);

/* ------------------------------- falling leaves ---------------------------- */
const SHOWER = new Array(46).fill(0).map((_, i) => ({
  x: (rnd(i + 100) - 0.5) * 3.6,
  y: 3.3 + rnd(i + 101) * 1.8,
  z: Math.abs((rnd(i + 100) - 0.5) * 3.6) < 1 ? -0.7 - rnd(i + 102) : (rnd(i + 102) - 0.5) * 2 + 0.3,
  v: 0.042 + rnd(i + 103) * 0.03,
  d: SLIP + 2 + Math.floor(rnd(i + 104) * 18),
}));

const Shower: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {SHOWER.map((l, i) => {
      const t = f - l.d;
      if (t < 0) return null;
      let y = l.y - l.v * t;
      const landed = y < 0.03;
      if (landed) y = 0.03;
      const x = l.x + Math.sin(t * 0.12 + i) * 0.35;
      const z = l.z + Math.cos(t * 0.1 + i) * 0.2;
      const rot: V3 = landed ? [Math.PI / 2, 0, i] : [Math.sin(t * 0.2 + i) * 1.2, t * 0.05 + i, Math.cos(t * 0.17 + i) * 0.9];
      return (
        <group key={i} position={[x, y, z]} rotation={rot}>
          <group position={[0, -0.34, 0]}>
            <Leaf />
          </group>
        </group>
      );
    })}
  </group>
);

// leaves that land on Momo (head-local targets) — falling part in world space
const HEAD_LEAVES: { at: number; p: V3; r: V3 }[] = [
  { at: 166, p: [0.05, 2.76, 0.0], r: [1.3, 0.4, 0.2] },
  { at: 182, p: [-0.38, 2.64, 0.12], r: [1.0, 1.2, 0.9] },
  { at: 197, p: [0.4, 2.62, 0.1], r: [1.1, -0.9, -0.8] },
  { at: NOSE, p: [0.12, 1.96, 0.88], r: [0.3, 0, 1.25] },
];
const SIT_OFFSET = -0.34;

const LandingLeaves: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {HEAD_LEAVES.map((l, i) => {
      const t0 = l.at - 60;
      if (f < t0 || f >= l.at) return null;
      const p = (f - t0) / 60;
      const x = l.p[0] + Math.sin(p * 9 + i) * 0.4 * (1 - p);
      const y = l.p[1] + SIT_OFFSET + (1 - p) * 3.2;
      const z = l.p[2] + 0.2 * (1 - p);
      return (
        <group key={i} position={[x, y, z]} rotation={[Math.sin(p * 12) * 1.1, p * 8, l.r[2] * p]}>
          <group position={[0, -0.34, 0]}>
            <Leaf />
          </group>
        </group>
      );
    })}
  </group>
);

const StuckLeaves: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {HEAD_LEAVES.map((l, i) =>
      f >= l.at && f < SNEEZE ? (
        <group key={i} position={l.p} rotation={l.r}>
          <group position={[0, i === 3 ? -0.17 : -0.3, 0]}>
            <Leaf s={i === 3 ? 0.5 : 0.85} />
          </group>
        </group>
      ) : null,
    )}
  </group>
);

const BlownLeaves: React.FC<{ f: number }> = ({ f }) => {
  const t = f - SNEEZE;
  if (t < 0 || t > 50) return null;
  return (
    <group>
      {HEAD_LEAVES.map((l, i) => {
        const dir: V3 = i === 3 ? [0.1, 0.6, 1.6] : [(rnd(i) - 0.5) * 1.2, 1.4, 0.4 + rnd(i + 1)];
        return (
          <group
            key={i}
            position={[l.p[0] + dir[0] * t * 0.05, l.p[1] + SIT_OFFSET + dir[1] * t * 0.05 - 0.0012 * t * t, l.p[2] + dir[2] * t * 0.05]}
            rotation={[t * 0.3 + i, t * 0.2, t * 0.25]}
          >
            <Leaf s={0.85} />
          </group>
        );
      })}
    </group>
  );
};

/* ---------------------------------- world --------------------------------- */
const Ground: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[60, 64]} />
      <meshStandardMaterial color="#7fcf5c" roughness={1} />
    </mesh>
    {[
      [-1.9, 0.1, 0.8, 0.35],
      [2.3, 0.08, 1.2, 0.28],
      [-2.6, 0.12, -1.5, 0.45],
    ].map(([x, y, z, r], i) => (
      <Ball key={i} r={r} p={[x, y, z]} s={[1.3, 0.6, 1]}>
        <meshStandardMaterial color="#a7a39b" roughness={0.9} />
      </Ball>
    ))}
    {new Array(40).fill(0).map((_, i) => {
      const x = (rnd(i + 200) - 0.5) * 9;
      const z = 2.5 - rnd(i + 201) * 8;
      if (Math.abs(x) < 1.1 && z > -1 && z < 1.5) return null;
      return (
        <mesh key={i} position={[x, 0.12, z]} rotation={[0, i, (rnd(i) - 0.5) * 0.4]}>
          <coneGeometry args={[0.07, 0.3, 5]} />
          <Matte c="#5fb043" />
        </mesh>
      );
    })}
    {[
      [-14, -2, -30, 12, "#a4dc86"],
      [12, -3, -32, 14, "#93d276"],
    ].map(([x, y, z, r, c], i) => (
      <Ball key={i} r={r as number} p={[x as number, y as number, z as number]} s={[1.6, 0.55, 1]}>
        <meshStandardMaterial color={c as string} roughness={1} />
      </Ball>
    ))}
  </group>
);

const CamRig: React.FC<{ f: number }> = ({ f }) => {
  const { camera } = useThree();
  const t = k(f, 0, DUR, 0, 1, Easing.inOut(Easing.sin));
  const shake = f >= SLIP && f < SLIP + 16 ? Math.sin((f - SLIP) * 3.1) * 0.06 * (1 - (f - SLIP) / 16) : 0;
  const shake2 = f >= SIT && f < SIT + 8 ? Math.sin((f - SIT) * 4) * 0.04 : 0;
  const push = k(f, NOSE - 10, NOSE + 20, 0, 1);
  camera.position.set(1.7 - t * 0.9, 2.35 - push * 0.35 + shake2, 8.8 - t * 0.9 - push * 1.1);
  camera.lookAt(0.1 + shake, 2.05 - push * 0.3, 0);
  return null;
};

const Scene3D: React.FC = () => {
  const f = useCurrentFrame();
  const { pose, root } = useMomo(f);
  const shadowS = Math.max(0.35, 1 - root.y * 0.5);
  return (
    <>
      <CamRig f={f} />
      <fog attach="fog" args={["#d9f2ff", 16, 55]} />
      <hemisphereLight args={["#eaf7ff", "#7fb86a", 1.2]} />
      <directionalLight position={[5, 10, 7]} intensity={2.3} color="#fff0d2" />
      <directionalLight position={[-6, 4, -6]} intensity={1.1} color="#a8d8ff" />
      <ambientLight intensity={0.25} />
      <Ground />
      <Grove f={f} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.15]} scale={[shadowS * 1.1, shadowS * 0.85, 1]}>
        <circleGeometry args={[0.9, 40]} />
        <meshBasicMaterial color="#2f5f24" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[BASE.x, 0.02, BASE.z]}>
        <circleGeometry args={[0.35, 24]} />
        <meshBasicMaterial color="#2f5f24" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <Stalk f={f} />
      <group position={[0, root.y, 0]} rotation={[root.lean, 0, root.sway]}>
        <Panda pose={pose}>
          <StuckLeaves f={f} />
        </Panda>
      </group>
      <Shower f={f} />
      <LandingLeaves f={f} />
      <BlownLeaves f={f} />
    </>
  );
};

/* --------------------------------- overlays ------------------------------- */
const SunRays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: 0.35 + Math.sin(f * 0.05) * 0.05 }}>
      <div
        style={{
          position: "absolute",
          left: -300,
          top: -400,
          width: 1700,
          height: 1400,
          background:
            "repeating-linear-gradient(115deg, rgba(255,246,200,0.0) 0px, rgba(255,246,200,0.35) 60px, rgba(255,246,200,0) 160px, rgba(255,246,200,0) 260px)",
          filter: "blur(18px)",
          transform: "rotate(-8deg)",
          maskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0) 85%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Sparkles: React.FC = () => {
  const f = useCurrentFrame();
  if (f < LAUGH) return null;
  return (
    <>
      {new Array(10).fill(0).map((_, i) => {
        const period = 30 + Math.floor(rnd(i) * 20);
        const t = ((f - LAUGH + i * 9) % period) / period;
        const s = Math.sin(t * Math.PI);
        return (
          <svg key={i} width={46} height={46} viewBox="-23 -23 46 46" style={{ position: "absolute", left: 200 + rnd(i + 20) * 680, top: 520 + rnd(i + 30) * 700, opacity: s * 0.9, transform: `scale(${0.5 + s})` }}>
            <path d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5Z" fill="#fff6c0" />
          </svg>
        );
      })}
    </>
  );
};

const Effort: React.FC = () => {
  // little sweat drops + strain lines while pulling
  const f = useCurrentFrame();
  if (f < PULL + 6 || f >= SLIP) return null;
  return (
    <>
      {[0, 1].map((i) => {
        const t = ((f - PULL + i * 17) % 34) / 34;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i ? 690 : 330,
              top: 700 + t * 90,
              width: 26,
              height: 36,
              borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
              background: "radial-gradient(circle at 35% 35%, #ffffff, #8fd8ff 60%, #3aa7e8)",
              opacity: Math.sin(t * Math.PI),
            }}
          />
        );
      })}
    </>
  );
};

const PandaBamboo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #59b4f5 0%, #a6dcff 50%, #e7f7ff 100%)" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 34, position: [1.7, 2.35, 8.8], near: 0.1, far: 200 }} gl={{ antialias: true }}>
        <Scene3D />
      </ThreeCanvas>
      <SunRays />
      <Effort />
      <Sparkles />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(20,50,20,0.25) 100%)" }} />

      <Audio src={staticFile("sfx/music15.wav")} volume={(fr) => 0.5 * interpolate(fr, [DUR - 25, DUR], [1, 0], clamp)} />
      <Sequence from={HOP - 2} durationInFrames={14}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={GRAB} durationInFrames={10}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={PULL} durationInFrames={SLIP - PULL}>
        <Audio src={staticFile("sfx/creak.wav")} volume={0.55} loop />
      </Sequence>
      <Sequence from={SLIP}>
        <Audio src={staticFile("sfx/twang.wav")} volume={0.8} />
      </Sequence>
      <Sequence from={SLIP + 1}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={SIT}>
        <Audio src={staticFile("sfx/thump.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={SLIP + 6}>
        <Audio src={staticFile("sfx/rustle.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={NOSE} durationInFrames={10}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={SNEEZE}>
        <Audio src={staticFile("sfx/sneeze.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={LAUGH + 4}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.6} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const PandaBambooComposition: React.FC = () => (
  <Composition id="PandaBamboo" component={PandaBamboo} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
