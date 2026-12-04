import React from "react";
import * as THREE from "three";
import { Composition, useCurrentFrame } from "remotion";
import { Ball, Cloud, Tree } from "../Panda3D";
import {
  ARM, basePose, blinkAt, bump, DizzyStars, Flowers, FPS, Grass, H, Hills, k, Lights, mixV, Music, pawWorld, rnd, Rig, RigT,
  Sfx, Shadow, Sparkles, Stage, V3, W,
} from "./Kit";

const DUR = 330;
const CLAP1 = 62;
const HOP = 76;
const CLAP2 = 90;
const GIANT_IN = 104;
const ENGULF = 150;
const POP = 232;
const FALL_END = 250;
const NOSE = 272;
const NOSE_POP = 296;

const A_CLAP_OPEN_L: V3 = [1.3, 0, 0.15];
const A_CLAP_OPEN_R: V3 = [1.3, 0, -0.15];
const A_CLAP_SHUT_L: V3 = [1.35, 0, -0.62];
const A_CLAP_SHUT_R: V3 = [1.35, 0, 0.62];

/* --------------------------------- bubble --------------------------------- */
const Bubble: React.FC<{ r: number; wob?: number }> = ({ r, wob = 0 }) => {
  const f = useCurrentFrame();
  const sx = 1 + Math.sin(f * 0.5) * wob;
  const sy = 1 - Math.sin(f * 0.5) * wob;
  return (
    <group scale={[r * sx, r * sy, r * sx]}>
      <mesh>
        <sphereGeometry args={[1, 40, 40]} />
        <meshPhysicalMaterial color="#e6f6ff" transparent opacity={0.16} roughness={0} clearcoat={1} iridescence={1} iridescenceIOR={1.4} depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.0, 40, 40]} />
        <meshBasicMaterial color="#b6f0ff" transparent opacity={0.12} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      {/* rainbow rim hints */}
      <mesh rotation={[0, 0, f * 0.01]}>
        <torusGeometry args={[0.985, 0.018, 8, 64]} />
        <meshBasicMaterial color="#ff9de6" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <Ball r={0.16} p={[-0.42, 0.5, 0.72]} s={[0.7, 1, 0.3]} rot={[0, 0, 0.6]}>
        <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
      </Ball>
      <Ball r={0.06} p={[-0.2, 0.68, 0.68]}>
        <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
      </Ball>
    </group>
  );
};

const PopBurst: React.FC<{ at: number; p: V3; s?: number }> = ({ at, p, s = 1 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 14) return null;
  return (
    <group position={p}>
      {new Array(14).fill(0).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const b = rnd(i + at) * Math.PI - Math.PI / 2;
        const d = (0.2 + t * 0.07) * s;
        return (
          <mesh key={i} position={[Math.cos(a) * Math.cos(b) * d, Math.sin(b) * d, Math.sin(a) * Math.cos(b) * d]} scale={[0.04 * s, 0.04 * s, 0.04 * s]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="#dff6ff" transparent opacity={1 - t / 14} />
          </mesh>
        );
      })}
    </group>
  );
};

/* -------------------------------- animation ------------------------------- */
const RISE = (f: number) => (f < ENGULF ? 0 : f < POP ? 2.0 * k(f, ENGULF + 6, POP - 20, 0, 1) + Math.sin((f - ENGULF) * 0.12) * 0.08 : 0);

const useAnim = (f: number) => {
  const pose = basePose();
  const rig: RigT = { p: [0, 0, 0] };
  pose.blink = blinkAt(f, [18, 120, 262]);

  // watching bubbles
  const watch = k(f, 0, 12, 0, 1) * k(f, CLAP1 - 16, CLAP1 - 10, 1, 0);
  pose.head = [-0.08 * watch, Math.sin(f * 0.05) * 0.35 * watch, 0];
  pose.surprise = 0.4 * watch;
  pose.laugh = 0.25 * watch;

  // clap 1 (standing) and clap 2 (in a hop)
  const clap = (c: number) => {
    const open = k(f, c - 16, c - 8, 0, 1);
    const shut = k(f, c - 4, c, 0, 1) * k(f, c + 8, c + 18, 1, 0);
    const back = k(f, c + 8, c + 18, 0, 1);
    return { open, shut, back };
  };
  for (const c of [CLAP1, CLAP2]) {
    const { open, shut, back } = clap(c);
    if (f >= c - 16 && f < c + 18) {
      pose.armL = mixV(mixV(mixV(ARM.REST_L, A_CLAP_OPEN_L, open), A_CLAP_SHUT_L, shut), ARM.REST_L, back);
      pose.armR = mixV(mixV(mixV(ARM.REST_R, A_CLAP_OPEN_R, open), A_CLAP_SHUT_R, shut), ARM.REST_R, back);
      pose.surprise = 0.3;
      pose.laugh = f > c ? 1 : 0.3;
      pose.blink = f > c && f < c + 14 ? 0.7 : pose.blink;
    }
  }
  // hop for clap 2
  const hopT = (f - HOP) / (CLAP2 + 12 - HOP);
  if (hopT > 0 && hopT < 1) {
    rig.p = [0, Math.sin(hopT * Math.PI) * 0.9, 0];
    pose.legL = pose.legR = Math.sin(hopT * Math.PI) * 0.35;
  }
  pose.stretch = -0.8 * (bump(f, HOP - 5, HOP + 1) + bump(f, CLAP2 + 11, CLAP2 + 19));

  // giant bubble arrives
  if (f >= GIANT_IN && f < ENGULF) {
    const l = k(f, GIANT_IN, GIANT_IN + 14, 0, 1);
    pose.lookUp = 1.3 * l;
    pose.head = [-0.3 * l, 0, 0];
    pose.surprise = 0.8 * l;
    pose.laugh = 0.2;
  }
  // inside the bubble, floating up
  if (f >= ENGULF && f < POP) {
    const t = f - ENGULF;
    rig.p = [0, RISE(f), 0];
    const scared = k(f, ENGULF, ENGULF + 8, 0, 1) * k(f, ENGULF + 40, ENGULF + 50, 1, 0);
    const fun = k(f, ENGULF + 44, ENGULF + 54, 0, 1);
    pose.surprise = scared;
    pose.armL = mixV(ARM.SIDE_L, ARM.HIGH_L, 0.5 + 0.5 * Math.sin(t * 0.3));
    pose.armR = mixV(ARM.SIDE_R, ARM.HIGH_R, 0.5 + 0.5 * Math.sin(t * 0.3 + 1));
    pose.legL = Math.sin(t * 0.5) * 0.6 * scared + -0.4 * fun;
    pose.legR = -Math.sin(t * 0.5) * 0.6 * scared + -0.4 * fun;
    pose.laugh = fun;
    pose.blink = 0.7 * fun;
    rig.roll = Math.sin(t * 0.08) * 0.25 * fun;
    rig.lean = -0.15 * fun;
    pose.head = [0, 0, Math.sin(t * 0.15) * 0.1 * fun];
  }
  // pop → hang → fall → sit
  if (f >= POP) {
    const hang = f < POP + 5;
    const fallT = k(f, POP + 5, FALL_END, 0, 1, (t) => t * t);
    const y = hang ? RISE(POP - 1) : RISE(POP - 1) * (1 - fallT) - 0.34 * fallT;
    rig.p = [0, f >= FALL_END ? -0.34 : y, 0];
    pose.surprise = f < FALL_END + 20 ? 1 : k(f, FALL_END + 20, FALL_END + 30, 1, 0.2);
    pose.armL = f < FALL_END ? ARM.FLAIL_L : mixV(ARM.FLAIL_L, ARM.REST_L, k(f, FALL_END, FALL_END + 12, 0, 1));
    pose.armR = f < FALL_END ? ARM.FLAIL_R : mixV(ARM.FLAIL_R, ARM.REST_R, k(f, FALL_END, FALL_END + 12, 0, 1));
    pose.legL = pose.legR = f < FALL_END ? -0.6 - fallT * 0.75 : -1.35;
    pose.stretch = -0.9 * bump(f, FALL_END, FALL_END + 10);
    pose.lookIn = k(f, NOSE + 2, NOSE + 10, 0, 1) * k(f, NOSE_POP, NOSE_POP + 4, 1, 0);
    if (f >= NOSE_POP) {
      const g = k(f, NOSE_POP + 6, NOSE_POP + 12, 0, 1);
      pose.surprise = 0.6 * (1 - g);
      pose.laugh = g;
      pose.blink = Math.max(f < NOSE_POP + 5 ? 1 : 0, 0.7 * g);
      const c = Math.abs(Math.sin((f - NOSE_POP) * 0.5)) * g;
      pose.armL = mixV(A_CLAP_OPEN_L, A_CLAP_SHUT_L, c);
      pose.armR = mixV(A_CLAP_OPEN_R, A_CLAP_SHUT_R, c);
      rig.roll = Math.sin(f * 0.25) * 0.05 * g;
    }
  }
  return { pose, rig };
};

/* ------------------------------- bubble paths ----------------------------- */
const target = (c: number) => {
  const a = useAnim(c);
  const p = pawWorld(a.rig, a.pose, 0);
  return [p.x, p.y, p.z + 0.05] as V3;
};

const SmallBubble: React.FC<{ f: number; end: number; tgt: V3; from: V3; r?: number }> = ({ f, end, tgt, from, r = 0.22 }) => {
  if (f >= end) return null;
  const t = Math.min(1, Math.max(0, (f - (end - 70)) / 70));
  if (f < end - 70) return <group position={from}><Bubble r={r} /></group>;
  const p: V3 = [from[0] + (tgt[0] - from[0]) * t + Math.sin(t * 7) * 0.2 * (1 - t), from[1] + (tgt[1] - from[1]) * t + Math.sin(t * 5) * 0.15 * (1 - t), from[2] + (tgt[2] - from[2]) * t];
  return <group position={p}><Bubble r={r} /></group>;
};

const Ambient: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {new Array(12).fill(0).map((_, i) => {
      const sp = 0.012 + rnd(i) * 0.012;
      const x = ((rnd(i + 1) * 12 + f * sp) % 12) - 6;
      const y = 1.2 + rnd(i + 2) * 4 + Math.sin(f * 0.04 + i) * 0.3;
      const z = -1.5 - rnd(i + 3) * 5;
      return (
        <group key={i} position={[x, y, z]}>
          <Bubble r={0.12 + rnd(i + 4) * 0.2} />
        </group>
      );
    })}
  </group>
);

const NOSE_TIP: V3 = [0, 1.95, 0.86];

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { pose, rig } = useAnim(f);
  const t1 = target(CLAP1);
  const t2 = target(CLAP2);

  // giant bubble
  let giant: React.ReactNode = null;
  if (f >= GIANT_IN - 30 && f < POP) {
    const d = k(f, GIANT_IN - 30, ENGULF, 0, 1, (t) => 1 - (1 - t) * (1 - t));
    const c: V3 = f < ENGULF ? [0.6 * (1 - d), 6.5 - (6.5 - 1.3) * d, -0.2 * (1 - d)] : [0, 1.3 + RISE(f), 0];
    const r = f < ENGULF ? 0.9 + 0.8 * d : 1.7;
    const wob = f >= ENGULF && f < ENGULF + 20 ? 0.06 * (1 - (f - ENGULF) / 20) : 0.015;
    giant = <group position={c}><Bubble r={r} wob={wob} /></group>;
  }

  // nose bubble (head-local once landed)
  const noseLanded = f >= NOSE && f < NOSE_POP;

  const rise = Math.max(0, f < POP ? RISE(f) : rig.p[1]);
  const shake = bump(f, FALL_END, FALL_END + 8) * Math.sin(f * 4) * 0.05;
  const cam = {
    pos: [0.8 - k(f, NOSE - 10, NOSE + 10, 0, 0.6), 2.3 + rise * 0.85 + shake - k(f, NOSE - 10, NOSE + 10, 0, 0.4), 8.4 - k(f, NOSE - 10, NOSE + 10, 0, 2.6)] as V3,
    look: [0, 1.7 + rise * 0.9 - k(f, NOSE - 10, NOSE + 10, 0, 0.1), 0] as V3,
  };
  const dizzy = k(f, FALL_END + 2, FALL_END + 10, 0, 1) * k(f, NOSE - 10, NOSE, 1, 0);

  return (
    <Stage cam={cam} overlay={<Sparkles from={NOSE_POP + 6} n={10} />}>
      <Lights />
      <Grass />
      <Hills />
      <Flowers n={34} seed={3} />
      <Tree p={[-3.3, 0, -3.8]} s={1.2} c="#4fae4a" />
      <Tree p={[3.5, 0, -5.2]} s={1.35} c="#5bbb52" />
      <Tree p={[-5.8, 0, -10]} s={1.5} c="#62c058" />
      <Tree p={[6.2, 0, -11]} s={1.6} c="#4fae4a" />
      {[0, 1, 2, 3].map((i) => (
        <Cloud key={i} p={[(rnd(i + 9) - 0.5) * 14, 7 + rnd(i + 1) * 3, -12 - i * 3]} s={1 + rnd(i + 2)} />
      ))}
      <Ambient f={f} />
      <Shadow x={0} z={0.1} s={Math.max(0.3, 1 - Math.max(0, rig.p[1]) * 0.35)} />
      <SmallBubble f={f} end={CLAP1} tgt={t1} from={[-2.5, 2.2, 0.6]} r={0.24} />
      <SmallBubble f={f} end={CLAP2} tgt={t2} from={[2.6, 3.4, 0.4]} r={0.26} />
      {f < NOSE ? <SmallBubble f={f} end={NOSE} tgt={[0, 1.95 - 0.34, 0.92]} from={[-1.8, 4.6, 0.8]} r={0.11} /> : null}
      <PopBurst at={CLAP1} p={t1} />
      <PopBurst at={CLAP2} p={t2} />
      <PopBurst at={POP} p={[0, 1.3 + RISE(POP - 1), 0]} s={4} />
      {giant}
      <Rig rig={rig} pose={pose}>
        {noseLanded ? (
          <group position={[NOSE_TIP[0], NOSE_TIP[1] + 0.06, NOSE_TIP[2] + 0.04]}>
            <Bubble r={0.11 + Math.sin(f * 0.3) * 0.006} />
          </group>
        ) : null}
        <DizzyStars on={dizzy} />
      </Rig>
      <group position={[0, 1.95 - 0.34, 0.95]}>
        <PopBurst at={NOSE_POP} p={[0, 0, 0]} s={0.6} />
      </group>
    </Stage>
  );
};

const Ep5: React.FC = () => (
  <>
    <Scene />
    <Music dur={DUR} />
    <Sfx at={CLAP1} s="pop" v={0.8} dur={10} />
    <Sfx at={CLAP1 + 2} s="sparkle" v={0.4} />
    <Sfx at={HOP} s="boing" v={0.5} dur={14} />
    <Sfx at={CLAP2} s="pop" v={0.8} dur={10} />
    <Sfx at={GIANT_IN} s="wind" v={0.5} />
    <Sfx at={ENGULF} s="boing" v={0.7} dur={14} />
    <Sfx at={ENGULF + 10} s="whoosh" v={0.5} />
    <Sfx at={POP} s="pop" v={1} dur={10} />
    <Sfx at={POP + 1} s="boom" v={0.3} />
    <Sfx at={POP + 6} s="whoosh" v={0.6} />
    <Sfx at={FALL_END} s="thump" v={0.9} />
    <Sfx at={NOSE} s="ding" v={0.4} />
    <Sfx at={NOSE_POP} s="pop" v={0.6} dur={10} />
    <Sfx at={NOSE_POP + 8} s="sparkle" v={0.6} />
  </>
);

export const Ep5Composition: React.FC = () => (
  <Composition id="MomoEp5Bubbles" component={Ep5} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
