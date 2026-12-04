import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Character, LOOKS } from "../parts/Character";
import { Notebook } from "../parts/Notebook";
import { CameraRig, Captions, Vignette, clamp, ease, useBlink, useBreathe } from "../parts/common";

export const NOTEBOOK_DURATION = 300;

const captions = [
  { from: 5, to: 80, text: "And I was the only one who stayed." },
  { from: 85, to: 170, text: "That night, I opened her old blue notebook." },
  { from: 175, to: 235, text: "And what I read on the last page…" },
  { from: 240, to: 298, text: "I still can't say it out loud without crying." },
];

export const NotebookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const blink = useBlink(40);
  const breathe = useBreathe();

  const open = interpolate(frame, [95, 165], [0, 1], { ...clamp, easing: ease });
  const glow = interpolate(frame, [150, 260], [0, 1], clamp);
  const camZ = interpolate(frame, [0, NOTEBOOK_DURATION], [2.6, 1.75], { ...clamp, easing: ease });
  const camY = interpolate(frame, [0, NOTEBOOK_DURATION], [1.75, 1.5], { ...clamp, easing: ease });
  const headTilt = interpolate(frame, [80, 140], [0.3, 0.55], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#090b10" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <CameraRig position={[0.6, camY, camZ]} lookAt={[0, 0.85, 0.35]} fov={40} />
        <fog attach="fog" args={["#090b10", 2, 7]} />
        <ambientLight intensity={0.25} color="#a8c0ff" />
        <directionalLight position={[-2, 3, 2]} intensity={0.6} color="#9fb8ff" />

        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#4f544e" />
        </mesh>
        <mesh position={[0, 1.5, -0.6]}>
          <planeGeometry args={[10, 3]} />
          <meshStandardMaterial color="#7e978a" />
        </mesh>
        <mesh position={[0, 0.44, 0.05]} receiveShadow>
          <boxGeometry args={[2.4, 0.08, 0.6]} />
          <meshStandardMaterial color="#5a4636" />
        </mesh>

        <Character
          look={LOOKS.asel}
          position={[0, 0, 0]}
          sitting
          headTilt={headTilt}
          blink={blink}
          leftArm={1.05}
          rightArm={1.05}
          breathe={breathe}
        />
        <Notebook position={[0, 0.82, 0.48]} rotation={[0.35, 0, 0]} open={open} glow={glow} />
      </ThreeCanvas>
      <Vignette />
      <Captions items={captions} />
    </AbsoluteFill>
  );
};
