import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Character, LOOKS } from "../parts/Character";
import { Notebook } from "../parts/Notebook";
import { CameraRig, Captions, Vignette, clamp, ease, useBlink, useBreathe } from "../parts/common";

export const CORRIDOR_DURATION = 360;

const captions = [
  { from: 15, to: 120, text: "For five years, my mother-in-law called me useless." },
  { from: 125, to: 210, text: "She never said my name. Not once." },
  { from: 215, to: 350, text: "So when the doctor asked, “Who is her family?”" },
];

const LAMP_Z = [6, 2, -2, -6, -10];

export const CorridorScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const blink = useBlink();
  const breathe = useBreathe();

  const camX = interpolate(frame, [0, CORRIDOR_DURATION], [0.6, 0.2], { ...clamp, easing: ease });
  const camY = interpolate(frame, [0, CORRIDOR_DURATION], [1.7, 1.35], { ...clamp, easing: ease });
  const camZ = interpolate(frame, [0, CORRIDOR_DURATION], [9, 2.6], { ...clamp, easing: ease });

  // One tired fluorescent lamp flickers.
  const flicker = frame % 47 < 3 || frame % 131 < 2 ? 0.15 : 1;
  const headTilt = interpolate(frame, [0, 200, 360], [0.35, 0.45, 0.3], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f14" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <CameraRig position={[camX, camY, camZ]} lookAt={[-1.3, 1.0, 0]} fov={42} />
        <fog attach="fog" args={["#0b0f14", 6, 22]} />
        <ambientLight intensity={0.35} color="#bfd6ff" />

        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
          <planeGeometry args={[4.4, 30]} />
          <meshStandardMaterial color="#7d837c" roughness={0.35} metalness={0.1} />
        </mesh>
        {/* Walls */}
        {[-2.2, 2.2].map((x) => (
          <mesh key={x} position={[x, 1.5, -4]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[30, 3]} />
            <meshStandardMaterial color="#9fbcae" roughness={0.9} />
          </mesh>
        ))}
        {/* Wall stripe */}
        {[-2.19, 2.19].map((x) => (
          <mesh key={`s${x}`} position={[x, 0.9, -4]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <planeGeometry args={[30, 0.08]} />
            <meshStandardMaterial color="#5f7f73" />
          </mesh>
        ))}
        {/* Ceiling */}
        <mesh position={[0, 3, -4]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.4, 30]} />
          <meshStandardMaterial color="#cfd6d2" />
        </mesh>
        {/* Doors */}
        {[-5, -9, 4].map((z) => (
          <group key={z}>
            <mesh position={[2.18, 1.05, z]}>
              <boxGeometry args={[0.05, 2.1, 1]} />
              <meshStandardMaterial color="#6e8fa8" />
            </mesh>
            <mesh position={[-2.18, 1.05, z - 1.5]}>
              <boxGeometry args={[0.05, 2.1, 1]} />
              <meshStandardMaterial color="#6e8fa8" />
            </mesh>
          </group>
        ))}
        {/* End window with moonlight */}
        <mesh position={[0, 1.6, -18.9]}>
          <planeGeometry args={[2, 1.4]} />
          <meshStandardMaterial color="#9cc4ff" emissive="#5d8fd6" emissiveIntensity={1.2} />
        </mesh>

        {/* Ceiling lamps */}
        {LAMP_Z.map((z, i) => {
          const on = i === 1 ? flicker : 1;
          return (
            <group key={z}>
              <mesh position={[0, 2.97, z]}>
                <boxGeometry args={[1.2, 0.04, 0.3]} />
                <meshStandardMaterial color="#ffffff" emissive="#eaf6ff" emissiveIntensity={1.6 * on} />
              </mesh>
              {i < 3 ? (
                <pointLight position={[0, 2.6, z]} intensity={5 * on} distance={7} color="#e6f2ff" castShadow={i === 2} />
              ) : null}
            </group>
          );
        })}

        {/* Bench */}
        <mesh position={[-1.75, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.08, 2.4]} />
          <meshStandardMaterial color="#5a4636" roughness={0.6} />
        </mesh>
        {[-1, 1].map((z) => (
          <mesh key={z} position={[-1.75, 0.2, z]}>
            <boxGeometry args={[0.5, 0.4, 0.06]} />
            <meshStandardMaterial color="#3d3d3d" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}

        {/* Asel, alone, holding the notebook */}
        <Character
          look={LOOKS.asel}
          position={[-1.75, 0, 0]}
          rotationY={Math.PI / 2}
          sitting
          headTilt={headTilt}
          blink={blink}
          leftArm={1.0}
          rightArm={1.0}
          breathe={breathe}
        />
        <Notebook position={[-1.2, 0.84, 0]} rotation={[0, Math.PI / 2, 0.25]} />
      </ThreeCanvas>
      <Vignette />
      <Captions items={captions} />
    </AbsoluteFill>
  );
};
