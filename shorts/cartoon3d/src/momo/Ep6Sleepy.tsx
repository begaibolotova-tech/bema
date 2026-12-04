import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { Ball, Cloud, Tree } from "../Panda3D";
import {
  ARM, basePose, bump, Flowers, FPS, Grass, H, Hills, k, mixV, Music, rnd, Rig, RigT, Sfx, Shadow, Sparkles, Stage, V3, W, headWorld,
} from "./Kit";

const DUR = 330;
const YAWN = 6;
const NOD1 = 44;
const WAKE1 = 92;
const NOD2 = 122;
const WAKE2 = 168;
const SLEEP = 184;
const BUTTERFLY_IN = 196;
const POP = 252;
const LAND = 272;
const NOSE_LAND = 288;
const WAVE = 306;

/* -------------------------------- butterfly ------------------------------- */
const Butterfly: React.FC<{ flap: number }> = ({ flap }) => (
  <group scale={[0.55, 0.55, 0.55]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <capsuleGeometry args={[0.03, 0.22, 6, 10]} />
      <meshStandardMaterial color="#3a2a40" />
    </mesh>
    {[-1, 1].map((s) => (
      <group key={s} rotation={[0, 0, s * (0.2 + flap)]}>
        <mesh position={[s * 0.2, 0.0, 0.06]} scale={[0.2, 0.02, 0.17]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#ff8ac8" side={THREE.DoubleSide} emissive="#ff4fa0" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[s * 0.15, 0.0, -0.12]} scale={[0.14, 0.02, 0.11]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#ffc24a" side={THREE.DoubleSide} />
        </mesh>
      </group>
    ))}
  </group>
);

/* -------------------------------- animation ------------------------------- */
const breath = (f: number) => 0.5 + 0.5 * Math.sin((f - SLEEP) * 0.16);

const useAnim = (f: number) => {
  const pose = basePose();
  const rig: RigT = { p: [0, 0, 0] };

  // big yawn & stretch
  const yawn = bump(f, YAWN, NOD1 - 2);
  pose.surprise = yawn;
  pose.laugh = yawn * 1.1;
  pose.blink = yawn > 0.2 ? 1 : 0;
  pose.head = [-0.28 * yawn, 0, 0];
  pose.armL = mixV(ARM.REST_L, ARM.HIGH_L, yawn);
  pose.armR = mixV(ARM.REST_R, ARM.HIGH_R, yawn);
  pose.stretch = 0.8 * yawn;

  const nod = (a: number, b: number, depth: number) => k(f, a, b, 0, depth, (t) => t * t);
  let n = 0;
  if (f >= NOD1 && f < WAKE1) n = nod(NOD1, WAKE1, 1);
  if (f >= NOD2 && f < WAKE2) n = nod(NOD2, WAKE2, 1.4);
  if (n > 0) {
    pose.blink = Math.min(1, 0.6 + n * 0.4);
    pose.head = [0.38 * n, 0, Math.sin(f * 0.1) * 0.05 * n];
    rig.lean = 0.2 * n;
    rig.roll = Math.sin(f * 0.07) * 0.06 * n;
    pose.armL = [ARM.REST_L[0] + 0.3 * n, 0, ARM.REST_L[2]];
    pose.armR = [ARM.REST_R[0] + 0.3 * n, 0, ARM.REST_R[2]];
  }
  // jolts awake
  for (const w of [WAKE1, WAKE2]) {
    if (f >= w && f < w + 28) {
      const j = bump(f, w, w + 10);
      pose.surprise = k(f, w, w + 2, 0, 1) * k(f, w + 18, w + 28, 1, 0);
      pose.blink = 0;
      rig.p = [0, j * 0.3, 0];
      pose.head = [-0.15 * j, Math.sin((f - w) * 0.35) * 0.4 * k(f, w + 6, w + 12, 0, 1), 0];
      pose.armL = mixV(ARM.REST_L, ARM.FLAIL_L, j);
      pose.armR = mixV(ARM.REST_R, ARM.FLAIL_R, j);
      pose.legL = pose.legR = j * 0.3;
    }
  }
  // asleep standing up
  if (f >= SLEEP && f < POP) {
    const s = k(f, SLEEP, SLEEP + 10, 0, 1);
    pose.blink = 1;
    pose.head = [0.22 * s, 0, 0.22 * s + Math.sin(f * 0.05) * 0.03];
    rig.roll = 0.05 * s + Math.sin(f * 0.08) * 0.02;
    pose.stretch = 0.12 * breath(f) * s;
    pose.laugh = 0.15;
  }
  // POP → panic jump
  if (f >= POP && f < LAND + 12) {
    const t = (f - POP) / (LAND - POP);
    pose.surprise = 1;
    pose.blink = 0;
    rig.p = [0, t < 1 ? Math.sin(t * Math.PI) * 1.1 : 0, 0];
    pose.armL = ARM.FLAIL_L;
    pose.armR = ARM.FLAIL_R;
    pose.legL = t < 1 ? Math.sin(f * 0.8) * 0.6 : 0;
    pose.legR = t < 1 ? -Math.sin(f * 0.8) * 0.6 : 0;
    pose.stretch = -0.8 * bump(f, LAND, LAND + 10);
    if (f >= LAND) {
      pose.armL = mixV(ARM.FLAIL_L, ARM.REST_L, k(f, LAND, LAND + 10, 0, 1));
      pose.armR = mixV(ARM.FLAIL_R, ARM.REST_R, k(f, LAND, LAND + 10, 0, 1));
    }
  }
  // butterfly on the nose → giggle and wave
  if (f >= LAND + 12) {
    pose.lookIn = k(f, NOSE_LAND, NOSE_LAND + 6, 0, 1) * k(f, WAVE - 4, WAVE + 2, 1, 0);
    pose.surprise = k(f, LAND + 12, LAND + 20, 1, 0.3);
    const g = k(f, WAVE - 4, WAVE + 4, 0, 1);
    pose.laugh = 0.3 + 0.7 * g;
    pose.blink = 0.65 * g;
    pose.armR = mixV(ARM.REST_R, [0.15, 0, -0.35 + Math.sin(f * 0.6) * 0.35], g);
    rig.roll = Math.sin(f * 0.2) * 0.04 * g;
    pose.head = [0, 0, Math.sin(f * 0.2) * 0.1 * g];
  }
  return { pose, rig };
};

const NOSE: V3 = [0, 1.95, 0.86];

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { pose, rig } = useAnim(f);

  // snot bubble size (head-local, at the nose)
  const snot = f >= SLEEP + 6 && f < POP ? (0.07 + 0.22 * breath(f)) * k(f, SLEEP + 6, SLEEP + 20, 0, 1) : 0;

  // butterfly path: flies in, hovers, bumps the bubble, flutters, lands on the nose, flies away
  const noseW = headWorld(rig, pose, [NOSE[0], NOSE[1] + 0.02, NOSE[2] + 0.12]);
  const bubbleW = headWorld(useAnim(POP - 1).rig, useAnim(POP - 1).pose, [0, NOSE[1] - 0.05, NOSE[2] + 0.22]);
  let bp: V3 = [-4, 4, 1];
  let flap = Math.abs(Math.sin(f * 0.9)) * 0.9;
  if (f >= BUTTERFLY_IN && f < POP) {
    const t = (f - BUTTERFLY_IN) / (POP - BUTTERFLY_IN);
    const e = t * t * (3 - 2 * t);
    bp = [-3.2 + (bubbleW.x + 3.2) * e + Math.sin(t * 9) * 0.35 * (1 - t), 3.6 + (bubbleW.y - 3.6) * e + Math.sin(t * 13) * 0.25 * (1 - t), 1.6 + (bubbleW.z + 0.2 - 1.6) * e];
  } else if (f >= POP && f < NOSE_LAND) {
    const t = (f - POP) / (NOSE_LAND - POP);
    bp = [bubbleW.x + Math.sin(t * 8) * 0.7 * (1 - t) + (noseW.x - bubbleW.x) * t, bubbleW.y + 0.9 * Math.sin(t * Math.PI) + (noseW.y - bubbleW.y) * t, bubbleW.z + 0.3 * (1 - t) + (noseW.z - bubbleW.z) * t];
  } else if (f >= NOSE_LAND && f < WAVE + 4) {
    bp = [noseW.x, noseW.y, noseW.z];
    flap = 0.25 + 0.25 * Math.abs(Math.sin(f * 0.25));
  } else if (f >= WAVE + 4) {
    const t = (f - WAVE - 4) / 20;
    bp = [noseW.x + t * 2.5, noseW.y + t * 2.2 + Math.sin(t * 10) * 0.2, noseW.z + t * 0.5];
  }

  const zzz = f >= SLEEP && f < POP;
  const shake = bump(f, POP, POP + 8) * Math.sin(f * 4) * 0.04;
  const close = k(f, SLEEP - 6, SLEEP + 20, 0, 1) * k(f, POP, POP + 6, 1, 0.4);
  const cam = {
    pos: [0.9 - close * 0.4 + shake, 2.3 - close * 0.1, 8.4 - close * 2.2 - k(f, NOSE_LAND - 6, NOSE_LAND + 8, 0, 1.2)] as V3,
    look: [0, 1.75 + close * 0.25, 0] as V3,
  };

  return (
    <Stage
      bg="linear-gradient(180deg, #6db0ec 0%, #f7c58c 62%, #ffe6b8 100%)"
      fog={["#ffe2bd", 16, 55]}
      cam={cam}
      overlay={
        <>
          {zzz ? <Zzz f={f} /> : null}
          <Sparkles from={WAVE} n={8} />
        </>
      }
    >
      <hemisphereLight args={["#ffe9cc", "#86a85e", 1.15]} />
      <directionalLight position={[-6, 6, 6]} intensity={2.4} color="#ffd29a" />
      <directionalLight position={[6, 4, -6]} intensity={0.9} color="#a8c8ff" />
      <ambientLight intensity={0.25} />
      <Grass color="#8ccf5c" />
      <Hills />
      <Flowers n={30} seed={11} />
      <Tree p={[-3.3, 0, -3.8]} s={1.25} c="#4fae4a" />
      <Tree p={[3.5, 0, -5.2]} s={1.35} c="#5bbb52" />
      <Tree p={[-5.8, 0, -10]} s={1.5} c="#62c058" />
      {[0, 1, 2].map((i) => (
        <Cloud key={i} p={[(rnd(i + 19) - 0.5) * 14, 7 + rnd(i + 1) * 3, -12 - i * 3]} s={1 + rnd(i + 2)} />
      ))}
      <Shadow x={0} z={0.1} s={Math.max(0.35, 1 - Math.max(0, rig.p[1]) * 0.4)} />
      <Rig rig={rig} pose={pose}>
        {snot > 0 ? (
          <group position={[NOSE[0] + 0.02, NOSE[1] - 0.05 + snot * 0.2, NOSE[2] + snot * 0.8]}>
            <mesh scale={[snot, snot, snot]}>
              <sphereGeometry args={[1, 32, 32]} />
              <meshPhysicalMaterial color="#bfeaff" emissive="#7fd0ff" emissiveIntensity={0.35} transparent opacity={0.6} roughness={0.05} clearcoat={1} depthWrite={false} />
            </mesh>
            <Ball r={snot * 0.25} p={[-snot * 0.35, snot * 0.45, snot * 0.75]}>
              <meshBasicMaterial color="#ffffff" />
            </Ball>
          </group>
        ) : null}
      </Rig>
      <group position={bp} rotation={[0.3, f * 0.02, 0.2]}>
        <Butterfly flap={flap} />
      </group>
      {f >= POP && f < POP + 12 ? (
        <group position={[bubbleW.x, bubbleW.y, bubbleW.z]}>
          {new Array(10).fill(0).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const d = 0.1 + (f - POP) * 0.04;
            return (
              <mesh key={i} position={[Math.cos(a) * d, Math.sin(a) * d, 0.05]} scale={[0.025, 0.025, 0.025]}>
                <sphereGeometry args={[1, 8, 8]} />
                <meshBasicMaterial color="#e8f8ff" transparent opacity={1 - (f - POP) / 12} />
              </mesh>
            );
          })}
        </group>
      ) : null}
    </Stage>
  );
};

const Zzz: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    {[0, 1, 2].map((i) => {
      const t = ((f - SLEEP + i * 16) % 48) / 48;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 640 + t * 160 + Math.sin(t * 6) * 20,
            top: 640 - t * 260,
            fontFamily: "Inter, DejaVu Sans, sans-serif",
            fontWeight: 900,
            fontSize: 70 + t * 50,
            color: "#ffffff",
            WebkitTextStroke: "4px #5a6bb0",
            opacity: Math.sin(t * Math.PI),
            transform: `rotate(${-15 + t * 20}deg)`,
          }}
        >
          z
        </div>
      );
    })}
  </AbsoluteFill>
);

const Ep6: React.FC = () => (
  <>
    <Scene />
    <Music dur={DUR} v={0.38} />
    <Sfx at={YAWN + 4} s="wind" v={0.5} />
    <Sfx at={WAKE1} s="boing" v={0.6} dur={14} />
    <Sfx at={WAKE2} s="boing" v={0.6} dur={14} />
    {[SLEEP + 8, SLEEP + 48].map((s) => (
      <Sfx key={s} at={s} s="snore" v={0.9} />
    ))}
    <Sfx at={POP} s="pop" v={1} dur={10} />
    <Sfx at={POP + 1} s="whoosh" v={0.6} />
    <Sfx at={LAND} s="thump" v={0.7} />
    <Sfx at={NOSE_LAND} s="ding" v={0.4} />
    <Sfx at={WAVE} s="sparkle" v={0.6} />
  </>
);

export const Ep6Composition: React.FC = () => (
  <Composition id="MomoEp6Sleepy" component={Ep6} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
