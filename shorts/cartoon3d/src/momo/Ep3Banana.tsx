import React from "react";
import { Composition, Easing, useCurrentFrame } from "remotion";
import { Ball } from "../Panda3D";
import {
  ARM, basePose, blinkAt, bump, DizzyStars, Flowers, FPS, Grass, H, Hills, k, Lights, mixV, Music, rnd, Rig, RigT,
  Sfx, Shadow, Sparkles, Stage, V3, W, walk, headWorld,
} from "./Kit";
import { Tree, Cloud } from "../Panda3D";

const DUR = 330;
// beats
const STEP_ON = 70;
const LAND1 = 108;
const PEEL_HEAD = 126;
const SHAKE = 172;
const STAND = 196;
const SNEAK = 214;
const CHEER = 250;
const JUMP = 268;
const LAND2 = 290;
const PEEL2_HEAD = 306;

const PEEL1: V3 = [0, 0.02, -0.35];
const PEEL2: V3 = [-0.95, 0.02, -0.05];

/* ---------------------------------- peel ---------------------------------- */
const Peel: React.FC<{ droop?: number }> = ({ droop = 0 }) => (
  <group scale={[1.5, 1.5, 1.5]}>
    <Ball r={0.11} p={[0, 0.06, 0]} s={[1, 0.8, 1]}>
      <meshPhysicalMaterial color="#ffd43b" roughness={0.35} clearcoat={0.6} />
    </Ball>
    <mesh position={[0, 0.17, 0]}>
      <cylinderGeometry args={[0.025, 0.04, 0.12, 10]} />
      <meshStandardMaterial color="#6b4a22" />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} rotation={[0, (i * Math.PI) / 2 + 0.3, 0]}>
        <group position={[0, 0.04, 0.05]} rotation={[1.35 - droop * 0.9, 0, 0]}>
          <mesh position={[0, 0.2, 0]} scale={[0.09, 0.22, 0.025]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshPhysicalMaterial color="#ffcf2e" roughness={0.4} clearcoat={0.5} />
          </mesh>
          <mesh position={[0, 0.2, 0.012]} scale={[0.075, 0.2, 0.02]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshStandardMaterial color="#fff6d6" roughness={0.8} />
          </mesh>
        </group>
      </group>
    ))}
  </group>
);

/* -------------------------------- animation ------------------------------- */
const useAnim = (f: number) => {
  const pose = basePose();
  const rig: RigT = { p: [0, 0, 0] };

  // walk in toward camera
  const wz = k(f, 0, STEP_ON, -4.6, PEEL1[2] - 0.05, (t) => t);
  const phase = (wz + 4.6) * 3.1;
  const wAmt = f < STEP_ON ? 1 : 0;
  const w = walk(phase, wAmt);

  let x = 0;
  let z = f < STEP_ON ? wz : PEEL1[2] - 0.05 + k(f, STEP_ON, LAND1, 0, 0.55);
  let y = w.bob;
  let lean = 0;
  let roll = w.roll;
  pose.legL = w.legL;
  pose.legR = w.legR;
  pose.armL = [ARM.REST_L[0] - w.arm, ARM.REST_L[1], ARM.REST_L[2]];
  pose.armR = [ARM.REST_R[0] + w.arm, ARM.REST_R[1], ARM.REST_R[2]];
  pose.laugh = f < STEP_ON ? 0.45 : 0;
  pose.blink = blinkAt(f, [22, 150, 226]);

  // slip & back-flip (pivot = body centre)
  if (f >= STEP_ON && f < LAND1) {
    const t = (f - STEP_ON) / (LAND1 - STEP_ON);
    const ang = -Math.PI * 2 * Easing.inOut(Easing.quad)(t);
    const cy = 1.2 + Math.sin(t * Math.PI) * 1.5 - t * 0.34;
    lean = ang;
    y = cy - 1.2 * Math.cos(ang);
    z = z - 1.2 * Math.sin(ang);
    pose.legL = -0.9 * Math.sin(t * Math.PI) - t * 0.45;
    pose.legR = -1.1 * Math.sin(t * Math.PI) - t * 0.45;
    pose.armL = mixV(ARM.REST_L, ARM.FLAIL_L, Math.min(1, t * 4));
    pose.armR = mixV(ARM.REST_R, ARM.FLAIL_R, Math.min(1, t * 4));
    pose.surprise = 1;
  }

  // sitting after first fall
  const sit1 = f >= LAND1 && f < STAND + 14;
  if (sit1) {
    y = -0.34 * (1 - k(f, STAND, STAND + 14, 0, 1));
    pose.legL = pose.legR = -1.35 * (1 - k(f, STAND, STAND + 14, 0, 1));
    pose.stretch = -0.9 * bump(f, LAND1, LAND1 + 10);
    pose.surprise = k(f, LAND1, LAND1 + 20, 1, 0.3);
    pose.armL = mixV(ARM.FLAIL_L, ARM.REST_L, k(f, LAND1, LAND1 + 16, 0, 1));
    pose.armR = mixV(ARM.FLAIL_R, ARM.REST_R, k(f, LAND1, LAND1 + 16, 0, 1));
    pose.lookIn = k(f, LAND1 + 6, LAND1 + 16, 0, 0.7) * k(f, SHAKE - 8, SHAKE, 1, 0);
    pose.head = [0, 0, f < SHAKE ? Math.sin(f * 0.2) * 0.12 * k(f, LAND1, LAND1 + 10, 0, 1) : 0];
    if (f >= SHAKE && f < SHAKE + 22) pose.head = [0, Math.sin((f - SHAKE) * 1.5) * 0.5 * (1 - (f - SHAKE) / 22), 0];
  }

  // sneak around the second peel
  if (f >= STAND + 14 && f < JUMP) {
    const look = k(f, STAND + 14, SNEAK, 0, 1) * k(f, SNEAK + 30, SNEAK + 36, 1, 0);
    pose.lookUp = -1.4 * look;
    pose.head = [0.3 * look, 0, 0];
    pose.effort = 0.5 * look;
    const sx = k(f, SNEAK, CHEER - 4, 0, -0.95, (t) => t);
    x = sx;
    z = PEEL1[2] + 0.5 + k(f, SNEAK, CHEER - 4, 0, 0.25);
    const ph = (f - SNEAK) * 0.22;
    const tip = f >= SNEAK && f < CHEER - 4 ? 1 : 0;
    pose.legL = Math.max(0, Math.sin(ph)) * -0.9 * tip;
    pose.legR = Math.max(0, -Math.sin(ph)) * -0.9 * tip;
    y = Math.abs(Math.sin(ph)) * 0.12 * tip;
    roll = Math.sin(ph) * 0.12 * tip;
    pose.armL = mixV(ARM.REST_L, ARM.SIDE_L, tip);
    pose.armR = mixV(ARM.REST_R, ARM.SIDE_R, tip);
    if (f >= CHEER - 4) {
      const c = k(f, CHEER - 4, CHEER + 6, 0, 1);
      pose.armL = mixV(ARM.REST_L, ARM.HIGH_L, c);
      pose.armR = mixV(ARM.REST_R, ARM.HIGH_R, c);
      pose.laugh = c;
      pose.blink = 0.7 * c;
      roll = Math.sin(f * 0.5) * 0.06 * c;
    }
  }

  // victory hop... onto peel #2
  if (f >= JUMP) {
    x = -0.95;
    z = PEEL1[2] + 0.75;
    const t = (f - JUMP) / (LAND2 - JUMP);
    if (f < LAND2) {
      y = Math.sin(t * Math.PI) * 1.0;
      pose.armL = ARM.HIGH_L;
      pose.armR = ARM.HIGH_R;
      pose.laugh = 1;
      pose.blink = 0.7;
      pose.legL = pose.legR = Math.sin(t * Math.PI) * 0.4;
      if (t > 0.8) {
        // slip again
        const s = (t - 0.8) / 0.2;
        lean = -0.9 * s;
        pose.legL = -1.2 * s;
        pose.legR = -1.4 * s;
        pose.surprise = s;
        pose.laugh = 1 - s;
        pose.blink = 0.7 * (1 - s);
      }
    } else {
      const s = k(f, LAND2, LAND2 + 6, 0, 1);
      lean = -0.9 * (1 - s);
      y = -0.34 * s;
      pose.legL = pose.legR = -1.35;
      pose.stretch = -0.9 * bump(f, LAND2 + 3, LAND2 + 13);
      pose.armL = mixV(ARM.FLAIL_L, ARM.REST_L, k(f, LAND2, LAND2 + 12, 0, 1));
      pose.armR = mixV(ARM.FLAIL_R, ARM.REST_R, k(f, LAND2, LAND2 + 12, 0, 1));
      // deadpan
      pose.surprise = k(f, LAND2, LAND2 + 10, 1, 0);
      pose.blink = k(f, PEEL2_HEAD + 2, PEEL2_HEAD + 10, 0, 0.55);
      pose.effort = k(f, PEEL2_HEAD + 2, PEEL2_HEAD + 10, 0, 0.25);
    }
  }

  rig.p = [x, y, z];
  rig.lean = lean;
  rig.roll = roll;
  return { pose, rig };
};

/* peel flight helper: from ground spot to the head, landing at `at` */
const peelFlight = (f: number, from: V3, start: number, at: number, target: V3) => {
  const t = (f - start) / (at - start);
  const p: V3 = [from[0] + (target[0] - from[0]) * t, from[1] + (target[1] - from[1]) * t + Math.sin(t * Math.PI) * 2.6, from[2] + (target[2] - from[2]) * t];
  return { p, rot: [t * 9, t * 5, t * 3] as V3 };
};

const HEAD_TOP: V3 = [0, 2.74, 0.02];

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { pose, rig } = useAnim(f);

  // peel #1: ground → head (land) → shaken off → ground
  const headAt1 = headWorld(useAnim(PEEL_HEAD).rig, useAnim(PEEL_HEAD).pose, HEAD_TOP);
  const headAtShake = headWorld(useAnim(SHAKE + 6).rig, useAnim(SHAKE + 6).pose, HEAD_TOP);
  let peel1: React.ReactNode = null;
  let peelOnHead = false;
  if (f < STEP_ON + 2) peel1 = <group position={PEEL1}><Peel /></group>;
  else if (f < PEEL_HEAD) {
    const fl = peelFlight(f, PEEL1, STEP_ON + 2, PEEL_HEAD, [headAt1.x, headAt1.y, headAt1.z]);
    peel1 = <group position={fl.p} rotation={fl.rot}><Peel /></group>;
  } else if (f < SHAKE + 6) peelOnHead = true;
  else {
    const t = Math.min(1, (f - SHAKE - 6) / 18);
    const p: V3 = [headAtShake.x + t * 1.1, headAtShake.y * (1 - t) + 0.02 * t + Math.sin(t * Math.PI) * 0.6, headAtShake.z + t * 0.6];
    peel1 = <group position={p} rotation={[0, t * 6, t < 1 ? t * 8 : 0]}><Peel /></group>;
  }

  // peel #2: lies on the ground, flips onto the head after the second fall
  const headAt2 = headWorld(useAnim(PEEL2_HEAD).rig, useAnim(PEEL2_HEAD).pose, HEAD_TOP);
  let peel2: React.ReactNode = null;
  let peel2OnHead = false;
  if (f < LAND2 - 4) peel2 = <group position={PEEL2}><Peel /></group>;
  else if (f < PEEL2_HEAD) {
    const fl = peelFlight(f, [PEEL2[0], PEEL2[1], PEEL2[2] + 0.4], LAND2 - 4, PEEL2_HEAD, [headAt2.x, headAt2.y, headAt2.z]);
    peel2 = <group position={fl.p} rotation={fl.rot}><Peel /></group>;
  } else peel2OnHead = true;

  const dizzy = k(f, LAND1 + 4, LAND1 + 14, 0, 1) * k(f, SHAKE - 6, SHAKE + 4, 1, 0) + k(f, PEEL2_HEAD + 4, PEEL2_HEAD + 14, 0, 0.8);

  // camera: follow Momo's walk, then hold
  const camZ = Math.max(rig.p[2], -1.2);
  const shake = bump(f, LAND1, LAND1 + 8) * Math.sin(f * 4) * 0.05 + bump(f, LAND2 + 3, LAND2 + 11) * Math.sin(f * 4) * 0.05;
  const cam = {
    pos: [1.2 - k(f, SNEAK, CHEER, 0, 0.6), 2.35 + shake, camZ + 8.2 - k(f, LAND1, LAND1 + 30, 0, 0.6)] as V3,
    look: [-k(f, SNEAK, CHEER, 0, 0.45), 1.75, camZ - 0.5] as V3,
  };

  return (
    <Stage
      cam={cam}
      overlay={
        <>
          <Sparkles from={CHEER} n={8} />
        </>
      }
    >
      <Lights />
      <Grass />
      <Hills />
      <Flowers n={34} />
      <Tree p={[-3.4, 0, -4]} s={1.2} c="#4fae4a" />
      <Tree p={[3.6, 0, -5.5]} s={1.35} c="#5bbb52" />
      <Tree p={[-5.5, 0, -10]} s={1.5} c="#62c058" />
      <Tree p={[6, 0, -12]} s={1.6} c="#4fae4a" />
      {[0, 1, 2, 3].map((i) => (
        <Cloud key={i} p={[(rnd(i) - 0.5) * 14, 7 + rnd(i + 1) * 3, -12 - i * 3]} s={1 + rnd(i + 2)} />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -2]} scale={[1, 5, 1]}>
        <circleGeometry args={[1.1, 48]} />
        <meshStandardMaterial color="#efd6a3" roughness={1} />
      </mesh>
      <Shadow x={rig.p[0]} z={rig.p[2] + 0.1} s={Math.max(0.35, 1 - Math.max(0, rig.p[1]) * 0.4)} />
      {peel1}
      {peel2}
      <Rig rig={rig} pose={pose}>
        {peelOnHead || peel2OnHead ? (
          <group position={HEAD_TOP} rotation={[0.1, 0.4, 0]}>
            <Peel droop={1} />
          </group>
        ) : null}
        <DizzyStars on={dizzy} />
      </Rig>
    </Stage>
  );
};

const Ep3: React.FC = () => (
  <>
    <Scene />
    <Music dur={DUR} />
    {[10, 24, 38, 52, 66].map((s) => (
      <Sfx key={s} at={s} s="crunch" v={0.25} dur={8} />
    ))}
    <Sfx at={STEP_ON} s="twang" v={0.7} />
    <Sfx at={STEP_ON + 2} s="whoosh" v={0.7} />
    <Sfx at={LAND1} s="thump" v={0.9} />
    <Sfx at={LAND1 + 6} s="sparkle" v={0.4} />
    <Sfx at={PEEL_HEAD} s="pop" v={0.6} dur={10} />
    <Sfx at={SHAKE} s="shake" v={0.6} />
    <Sfx at={CHEER} s="ding" v={0.6} />
    <Sfx at={JUMP} s="boing" v={0.6} dur={14} />
    <Sfx at={LAND2 - 4} s="twang" v={0.7} />
    <Sfx at={LAND2 + 3} s="thump" v={0.9} />
    <Sfx at={PEEL2_HEAD} s="pop" v={0.6} dur={10} />
  </>
);

export const Ep3Composition: React.FC = () => (
  <Composition id="MomoEp3Banana" component={Ep3} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
