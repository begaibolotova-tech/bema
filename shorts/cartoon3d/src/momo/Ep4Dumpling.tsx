import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { Ball, Cloud, Tree } from "../Panda3D";
import {
  ARM, basePose, blinkAt, bump, Flowers, FPS, Grass, H, Hills, k, Lights, mixV, Music, pawWorld, rnd, Rig, RigT,
  Sfx, Sparkles, Stage, V3, W, headWorld,
} from "./Kit";

const DUR = 330;
const REACH = 34;
const LIFT = 56;
const BITE = 76;
const CHEW = 86;
const FREEZE = 110;
const HOT = 124;
const FIRE = 196;
const RELIEF = 214;
const BLOW = 244;
const NIBBLE = 284;

const STUMP: V3 = [0, 0, 1.15];
const PLATE_Y = 0.8;

const A_REACH_L: V3 = [1.62, 0, -0.5];
const A_REACH_R: V3 = [1.62, 0, 0.5];
const A_MOUTH_L: V3 = [1.95, 0, -0.72];
const A_MOUTH_R: V3 = [1.95, 0, 0.72];

/* ---------------------------------- props --------------------------------- */
const Bao: React.FC<{ bite?: number }> = ({ bite = 0 }) => (
  <group>
    <Ball r={0.26} p={[0, 0.12, 0]} s={[1 - bite * 0.18, 0.72, 1 - bite * 0.05]}>
      <meshPhysicalMaterial color="#fffaf0" roughness={0.55} sheen={0.6} sheenColor="#ffffff" />
    </Ball>
    {new Array(8).fill(0).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.09, 0.27, Math.sin(a) * 0.09]} rotation={[Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7]}>
          <capsuleGeometry args={[0.018, 0.1, 6, 10]} />
          <meshStandardMaterial color="#f3e9d6" roughness={0.7} />
        </mesh>
      );
    })}
    <Ball r={0.035} p={[0, 0.31, 0]}>
      <meshStandardMaterial color="#efe2c8" />
    </Ball>
    {bite > 0 ? (
      <Ball r={0.11 * bite} p={[0.19, 0.17, 0.08]}>
        <meshStandardMaterial color="#c98b52" roughness={0.9} />
      </Ball>
    ) : null}
  </group>
);

const Steam: React.FC<{ n?: number; spread?: number; h?: number; speed?: number }> = ({ n = 6, spread = 0.12, h = 0.9, speed = 1 }) => {
  const f = useCurrentFrame();
  return (
    <group>
      {new Array(n).fill(0).map((_, i) => {
        const t = (((f * speed) / 40 + i / n) % 1 + 1) % 1;
        return (
          <mesh key={i} position={[Math.sin(t * 6 + i) * spread, t * h, Math.cos(t * 5 + i) * spread * 0.5]} scale={[0.06 + t * 0.12, 0.06 + t * 0.12, 0.06 + t * 0.12]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.55 * Math.sin(t * Math.PI)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** steam jets out of the ears (head-local) */
const EarJets: React.FC<{ on: number }> = ({ on }) => {
  const f = useCurrentFrame();
  if (on < 0.02) return null;
  return (
    <group>
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 0.6, 2.72, -0.05]} rotation={[0, 0, sx * -0.5]}>
          {new Array(7).fill(0).map((_, i) => {
            const t = ((f / 9 + i / 7) % 1 + 1) % 1;
            const s = (0.07 + t * 0.16) * on;
            return (
              <mesh key={i} position={[0, t * 0.9 * on, 0]} scale={[s, s, s]}>
                <sphereGeometry args={[1, 10, 10]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.85 * (1 - t)} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

/** fire breath (head-local, from the mouth forward) */
const Fire: React.FC<{ f0: number; dur: number }> = ({ f0, dur }) => {
  const f = useCurrentFrame();
  const t = f - f0;
  if (t < 0 || t > dur + 14) return null;
  return (
    <group position={[0, 1.72, 0.8]}>
      {new Array(18).fill(0).map((_, i) => {
        const life = ((t + i * 2.2) % 14) / 14;
        const alive = t + i * 2.2 < dur + 14 && t > i * 0.6;
        if (!alive) return null;
        const d = life * 2.2;
        const s = 0.08 + life * 0.32;
        const c = life < 0.3 ? "#fff3a0" : life < 0.6 ? "#ffb020" : "#ff5a1a";
        return (
          <mesh key={i} position={[Math.sin(i * 3.1) * life * 0.25, Math.cos(i * 2.3) * life * 0.18 + life * 0.15, d]} scale={[s, s, s]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshBasicMaterial color={c} transparent opacity={(1 - life) * 0.95} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const SmokeRing: React.FC<{ f0: number }> = ({ f0 }) => {
  const f = useCurrentFrame();
  const t = f - f0;
  if (t < 0 || t > 50) return null;
  const p = t / 50;
  return (
    <mesh position={[0, 1.75 + p * 1.6, 0.9 + p * 0.3]} rotation={[Math.PI / 2 - 0.3, 0, 0]} scale={[0.6 + p * 1.4, 0.6 + p * 1.4, 0.6 + p * 1.4]}>
      <torusGeometry args={[0.12, 0.035, 10, 32]} />
      <meshBasicMaterial color="#8a8a8a" transparent opacity={0.8 * (1 - p)} depthWrite={false} />
    </mesh>
  );
};

const Breath: React.FC<{ f0: number; f1: number }> = ({ f0, f1 }) => {
  const f = useCurrentFrame();
  if (f < f0 || f > f1 + 12) return null;
  return (
    <group position={[0, 1.72, 0.82]}>
      {new Array(8).fill(0).map((_, i) => {
        const life = ((f - f0 + i * 1.6) % 12) / 12;
        if (f - f0 + i * 1.6 > f1 - f0 + 12) return null;
        return (
          <mesh key={i} position={[Math.sin(i) * 0.05, -life * 0.45, life * 0.55]} scale={[0.03 + life * 0.05, 0.03 + life * 0.05, 0.03 + life * 0.05]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="#e8f6ff" transparent opacity={0.8 * (1 - life)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const Stump: React.FC = () => (
  <group position={STUMP}>
    <mesh position={[0, 0.38, 0]}>
      <cylinderGeometry args={[0.5, 0.58, 0.76, 32]} />
      <meshStandardMaterial color="#9a6a42" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.765, 0]}>
      <cylinderGeometry args={[0.49, 0.49, 0.02, 32]} />
      <meshStandardMaterial color="#e2b984" roughness={0.8} />
    </mesh>
    {[0.15, 0.28, 0.4].map((r, i) => (
      <mesh key={i} position={[0, 0.777, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r, r + 0.012, 40]} />
        <meshStandardMaterial color="#b88a58" />
      </mesh>
    ))}
    <mesh position={[0, PLATE_Y - 0.0 + 0.0, 0]}>
      <cylinderGeometry args={[0.36, 0.3, 0.05, 40]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={1} />
    </mesh>
    <mesh position={[0, PLATE_Y + 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.3, 0.335, 48]} />
      <meshStandardMaterial color="#3d7be0" />
    </mesh>
  </group>
);

/* -------------------------------- animation ------------------------------- */
const useAnim = (f: number) => {
  const pose = basePose();
  const rig: RigT = { p: [0, -0.34, 0] };
  pose.legL = pose.legR = -1.35;
  pose.blink = blinkAt(f, [14, 236]);

  // eyeing the bao
  const eye = k(f, 0, 10, 0, 1) * k(f, LIFT, LIFT + 10, 1, 0);
  pose.lookUp = -1.3 * eye;
  pose.head = [0.25 * eye + Math.sin(f * 0.25) * 0.03 * eye, 0, Math.sin(f * 0.12) * 0.06 * eye];
  pose.laugh = 0.35 * eye;

  // reach, lift, bite
  const reach = k(f, REACH, REACH + 14, 0, 1);
  const lift = k(f, LIFT, LIFT + 16, 0, 1);
  pose.armL = mixV(mixV(ARM.REST_L, A_REACH_L, reach), A_MOUTH_L, lift);
  pose.armR = mixV(mixV(ARM.REST_R, A_REACH_R, reach), A_MOUTH_R, lift);
  const bite = bump(f, BITE - 6, BITE + 4);
  pose.laugh = Math.max(pose.laugh, bite);
  pose.surprise = bite * 0.5;
  if (f >= CHEW && f < FREEZE) {
    pose.laugh = 0.15 + 0.35 * Math.abs(Math.sin((f - CHEW) * 0.45));
    pose.blink = 0.6;
    pose.head = [0, 0, Math.sin((f - CHEW) * 0.2) * 0.08];
    const down = k(f, CHEW, CHEW + 10, 0, 1);
    pose.armL = mixV(A_MOUTH_L, A_REACH_L, down * 0.6);
    pose.armR = mixV(A_MOUTH_R, A_REACH_R, down * 0.6);
  }
  // freeze… it's hot!
  if (f >= FREEZE && f < HOT) {
    pose.armL = mixV(A_MOUTH_L, A_REACH_L, 0.6);
    pose.armR = mixV(A_MOUTH_R, A_REACH_R, 0.6);
    pose.surprise = k(f, FREEZE, FREEZE + 4, 0, 1);
    pose.blink = 0;
    pose.laugh = 0;
  }
  pose.flush = k(f, FREEZE + 4, HOT + 4, 0, 1) * k(f, RELIEF, RELIEF + 20, 1, 0);

  if (f >= HOT && f < FIRE) {
    const t = f - HOT;
    pose.laugh = 1;
    pose.surprise = 0.7;
    pose.blink = 0.35;
    // fan the mouth with the right paw, flail the left
    pose.armR = [1.75, 0, 0.75 + Math.sin(t * 1.2) * 0.35];
    pose.armL = [0.3 + Math.sin(t * 0.9) * 0.4, 0, 1.0 + Math.sin(t * 0.7) * 0.4];
    // bounce on the bottom
    rig.p = [Math.sin(t * 0.33) * 0.08, -0.34 + Math.abs(Math.sin(t * 0.5)) * 0.22, 0];
    rig.roll = Math.sin(t * 0.5) * 0.08;
    pose.legL = -1.35 + Math.sin(t * 0.9) * 0.4;
    pose.legR = -1.35 - Math.sin(t * 0.9) * 0.4;
    pose.head = [Math.sin(t * 0.6) * 0.06, Math.sin(t * 0.4) * 0.2, 0];
  }
  // inhale → fire!
  if (f >= FIRE - 10 && f < RELIEF) {
    const inh = k(f, FIRE - 10, FIRE - 1, 0, 1) * k(f, FIRE, FIRE + 3, 1, 0);
    pose.head = [-0.25 * inh + 0.12 * k(f, FIRE, FIRE + 3, 0, 1), 0, 0];
    pose.laugh = f >= FIRE ? 1.2 : 0.2;
    pose.surprise = f >= FIRE ? 1 : 0.3;
    pose.blink = f >= FIRE ? 0.9 : 0;
    pose.armL = ARM.FLAIL_L;
    pose.armR = ARM.FLAIL_R;
    rig.lean = -0.08 * inh;
  }
  // relief
  if (f >= RELIEF && f < BLOW) {
    const r = k(f, RELIEF, RELIEF + 12, 0, 1);
    pose.armL = mixV(ARM.FLAIL_L, ARM.REST_L, r);
    pose.armR = mixV(ARM.FLAIL_R, ARM.REST_R, r);
    pose.blink = 0.85 - 0.25 * r;
    pose.laugh = 0.3;
    rig.lean = 0.12 * bump(f, RELIEF, RELIEF + 24);
    pose.head = [0.1, 0, -0.15 * bump(f, RELIEF + 4, BLOW)];
  }
  // careful blowing
  if (f >= BLOW && f < NIBBLE) {
    const r = k(f, BLOW, BLOW + 10, 0, 1);
    pose.armL = mixV(ARM.REST_L, A_REACH_L, r);
    pose.armR = mixV(ARM.REST_R, A_REACH_R, r);
    pose.lookUp = -1.2 * r;
    pose.head = [0.28 * r, 0, 0];
    pose.surprise = 0.35;
    pose.laugh = 0;
    pose.effort = 0.25;
  }
  // tiny bite → bliss
  if (f >= NIBBLE) {
    const up = k(f, NIBBLE, NIBBLE + 8, 0, 1) * k(f, NIBBLE + 14, NIBBLE + 22, 1, 0.6);
    pose.armL = mixV(A_REACH_L, A_MOUTH_L, up);
    pose.armR = mixV(A_REACH_R, A_MOUTH_R, up);
    const bliss = k(f, NIBBLE + 14, NIBBLE + 22, 0, 1);
    pose.blink = 0.75 * bliss;
    pose.laugh = 0.3 + 0.5 * bliss;
    pose.head = [0, 0, Math.sin(f * 0.18) * 0.12 * bliss];
    rig.roll = Math.sin(f * 0.18) * 0.05 * bliss;
  }
  return { pose, rig };
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { pose, rig } = useAnim(f);

  // the bao: on the plate, or held between the paws
  const held = (f >= REACH + 12 && f < HOT + 2) || (f >= NIBBLE && f < NIBBLE + 26) || (f >= BLOW + 8 && f < NIBBLE);
  const onPlate: V3 = [STUMP[0], STUMP[1] + PLATE_Y + 0.03, STUMP[2]];
  let baoPos: V3 = onPlate;
  if (held) {
    const p = pawWorld(rig, pose, 0);
    baoPos = [p.x, p.y - 0.2, p.z + 0.12];
    let m = 0;
    if (f < HOT) m = k(f, LIFT, LIFT + 16, 0, 1) * (1 - 0.6 * k(f, CHEW, CHEW + 10, 0, 1));
    if (f >= NIBBLE) m = k(f, NIBBLE, NIBBLE + 8, 0, 1) * k(f, NIBBLE + 14, NIBBLE + 22, 1, 0.6);
    const mo = headWorld(rig, pose, [0, 1.72, 0.78]);
    const tgt: V3 = [mo.x, mo.y - 0.3, mo.z + 0.18];
    baoPos = [baoPos[0] + (tgt[0] - baoPos[0]) * m, baoPos[1] + (tgt[1] - baoPos[1]) * m, baoPos[2] + (tgt[2] - baoPos[2]) * m];
    if (f >= BLOW + 8 && f < NIBBLE) baoPos = [baoPos[0], Math.max(baoPos[1], 1.05), baoPos[2] + 0.05];
  }
  if (f >= HOT + 2 && f < HOT + 10) {
    // dropped back to the plate
    const t = (f - HOT - 2) / 8;
    const p = pawWorld(useAnim(HOT + 1).rig, useAnim(HOT + 1).pose, 0);
    baoPos = [p.x + (onPlate[0] - p.x) * t, p.y - 0.2 + (onPlate[1] - p.y + 0.2) * t + Math.sin(t * Math.PI) * 0.4, p.z + 0.12 + (onPlate[2] - p.z - 0.12) * t];
  }
  const biteAmt = f >= BITE ? (f >= NIBBLE + 10 ? 1.3 : 1) : 0;
  const steamOn = f < BITE || f >= HOT + 10;

  const shake = bump(f, HOT, HOT + 50) * Math.sin(f * 3.3) * 0.035 + bump(f, FIRE, FIRE + 16) * Math.sin(f * 4) * 0.05;
  const push = k(f, FREEZE, FREEZE + 8, 0, 1) * k(f, HOT, HOT + 6, 1, 0);
  const cam = {
    pos: [0.9 - push * 0.5 + shake, 2.25, 6.4 - push * 2.2 - k(f, BLOW, NIBBLE + 30, 0, 0.8)] as V3,
    look: [0, 1.45 + push * 0.25, 0.4] as V3,
  };

  return (
    <Stage
      cam={cam}
      overlay={
        <>
          <Hearts from={NIBBLE + 18} />
          <Sparkles from={NIBBLE + 16} n={8} />
        </>
      }
    >
      <Lights />
      <Grass clear={1.8} />
      <Hills />
      <Flowers n={26} seed={7} clear={2.2} />
      <Tree p={[-3.2, 0, -3.5]} s={1.2} c="#4fae4a" />
      <Tree p={[3.4, 0, -5]} s={1.35} c="#5bbb52" />
      <Tree p={[-6, 0, -11]} s={1.5} c="#62c058" />
      {[0, 1, 2].map((i) => (
        <Cloud key={i} p={[(rnd(i + 5) - 0.5) * 12, 7 + rnd(i + 1) * 2, -12 - i * 3]} s={1 + rnd(i + 2)} />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.2]}>
        <circleGeometry args={[1.0, 40]} />
        <meshBasicMaterial color="#2f5f24" transparent opacity={0.25} depthWrite={false} />
      </mesh>
      <Stump />
      <group position={baoPos}>
        <Bao bite={biteAmt} />
        {steamOn ? (
          <group position={[0, 0.3, 0]}>
            <Steam />
          </group>
        ) : null}
      </group>
      <Rig rig={rig} pose={pose}>
        <EarJets on={k(f, HOT - 2, HOT + 4, 0, 1) * k(f, FIRE - 2, FIRE + 6, 1, 0)} />
        <Fire f0={FIRE} dur={14} />
        <Breath f0={BLOW + 12} f1={NIBBLE - 6} />
      </Rig>
      <group position={rig.p}>
        <SmokeRing f0={RELIEF + 2} />
      </group>
    </Stage>
  );
};

const Hearts: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <AbsoluteFill>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = f - from - i * 6;
        if (t < 0) return null;
        const y = 820 - t * 7;
        const x = 380 + i * 80 + Math.sin(t * 0.15 + i) * 30;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 70, opacity: Math.max(0, 1 - t / 40), transform: `scale(${Math.min(1, t / 8)})`, fontFamily: "'Noto Color Emoji'" }}>
            ❤️
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Ep4: React.FC = () => (
  <>
    <Scene />
    <Music dur={DUR} />
    <Sfx at={REACH + 10} s="pop" v={0.4} dur={10} />
    <Sfx at={BITE} s="crunch" v={0.7} dur={10} />
    {[90, 98, 106].map((s) => (
      <Sfx key={s} at={s} s="crunch" v={0.3} dur={8} />
    ))}
    <Sfx at={FREEZE} s="ding" v={0.5} />
    <Sfx at={HOT} s="boom" v={0.4} />
    <Sfx at={HOT} s="wind" v={0.8} />
    <Sfx at={HOT + 30} s="shake" v={0.6} />
    <Sfx at={HOT + 2} s="pop" v={0.5} dur={10} />
    <Sfx at={FIRE} s="whoosh" v={0.9} />
    <Sfx at={FIRE + 1} s="boom" v={0.5} />
    <Sfx at={BLOW + 12} s="wind" v={0.35} />
    <Sfx at={NIBBLE + 8} s="crunch" v={0.4} dur={8} />
    <Sfx at={NIBBLE + 16} s="sparkle" v={0.6} />
  </>
);

export const Ep4Composition: React.FC = () => (
  <Composition id="MomoEp4Dumpling" component={Ep4} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
