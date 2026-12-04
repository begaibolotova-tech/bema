import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Character, LOOKS } from "../parts/Character";
import { CameraRig, Caption, Captions, Vignette, clamp, ease, useBlink, useBreathe } from "../parts/common";

export const DAUGHTERS_DURATION = 300;

const captions: Caption[] = [
  { from: 5, to: 85, text: "…her three daughters said they were busy." },
  { from: 90, to: 160, speaker: "Dinara", text: "This week? I have a big project at work." },
  { from: 160, to: 230, speaker: "Zhyldyz", text: "You're the kelin. That's literally your job." },
  { from: 230, to: 295, speaker: "Saltanat", text: "…Is the house in her name?" },
];

const DAUGHTERS = [
  { look: LOOKS.dinara, x: -1.9, from: 90, to: 160 },
  { look: LOOKS.zhyldyz, x: 0, from: 160, to: 230 },
  { look: LOOKS.saltanat, x: 1.9, from: 230, to: 300 },
];

// City window grid behind the daughters (Bishkek at night).
const WINDOWS = Array.from({ length: 70 }).map((_, i) => ({
  x: -7 + (i % 14) * 1.05,
  y: 0.6 + Math.floor(i / 14) * 0.9,
  lit: (i * 37) % 5 < 2,
}));

export const DaughtersScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const blink = useBlink(20);
  const breathe = useBreathe();

  const camX = interpolate(frame, [0, DAUGHTERS_DURATION], [-1.2, 1.2], { ...clamp, easing: ease });

  return (
    <AbsoluteFill style={{ backgroundColor: "#07070d" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <CameraRig position={[camX, 1.6, 6.2]} lookAt={[camX * 0.4, 1.2, 0]} fov={38} />
        <fog attach="fog" args={["#07070d", 7, 18]} />
        <ambientLight intensity={0.12} color="#8090ff" />

        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#15151c" roughness={0.4} />
        </mesh>

        {WINDOWS.map((w, i) => (
          <mesh key={i} position={[w.x, w.y, -6]}>
            <planeGeometry args={[0.32, 0.42]} />
            <meshStandardMaterial
              color="#111"
              emissive={w.lit ? "#ffb85c" : "#1b2338"}
              emissiveIntensity={w.lit ? 0.6 : 0.15}
            />
          </mesh>
        ))}

        {DAUGHTERS.map((d, i) => {
          const speaking = frame >= d.from && frame < d.to;
          const spot = speaking
            ? interpolate(frame, [d.from, d.from + 10], [0.2, 1], clamp)
            : 0.2;
          const lift = interpolate(frame, [d.from - 10, d.from + 5], [0.9, 1.5], clamp);
          return (
            <group key={i}>
              <spotLight
                position={[d.x, 5, 2.5]}
                angle={0.32}
                penumbra={0.6}
                intensity={40 * spot}
                color="#ffe7c2"
                castShadow
              />
              <Character
                look={d.look}
                position={[d.x, 0, 0]}
                rotationY={-d.x * 0.08}
                headTilt={speaking ? -0.05 : 0.15}
                headTurn={speaking ? Math.sin(frame / 9) * 0.08 : 0}
                blink={blink}
                rightArm={lift}
                leftArm={0.15}
                holdingPhone
                phoneGlow={speaking ? 1 : 0.3}
                breathe={breathe}
              />
            </group>
          );
        })}
      </ThreeCanvas>
      <Vignette />
      <Captions items={captions} />
    </AbsoluteFill>
  );
};
