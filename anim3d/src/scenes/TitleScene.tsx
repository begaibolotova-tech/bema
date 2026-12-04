import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, Vignette, clamp, ease } from "../parts/common";

export const TITLE_DURATION = 150;

const PEAKS = [
  { x: -6, z: -8, h: 5, r: 3.2, c: "#2c3550" },
  { x: -1.5, z: -10, h: 7, r: 4, c: "#262d47" },
  { x: 3.5, z: -9, h: 6, r: 3.6, c: "#2c3550" },
  { x: 8, z: -11, h: 5.5, r: 3.8, c: "#232a42" },
  { x: -3.5, z: -5, h: 3, r: 2.6, c: "#1b2134" },
  { x: 2, z: -4.5, h: 2.6, r: 2.4, c: "#1b2134" },
];

export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const camY = interpolate(frame, [0, TITLE_DURATION], [1.2, 1.8], { ...clamp, easing: ease });
  const titleOpacity = interpolate(frame, [15, 45], [0, 1], clamp);
  const titleY = interpolate(frame, [15, 60], [30, 0], { ...clamp, easing: ease });
  const subOpacity = interpolate(frame, [50, 80], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#e7915f 0%, #6b4a7a 45%, #1a1d33 100%)" }}>
      <ThreeCanvas width={width} height={height} gl={{ alpha: true }}>
        <CameraRig position={[0, camY, 6]} lookAt={[0, 2, -8]} fov={50} />
        <ambientLight intensity={0.6} color="#ffd1b0" />
        <directionalLight position={[-5, 4, -3]} intensity={0.8} color="#ffb27a" />
        <directionalLight position={[2, 3, 6]} intensity={0.9} color="#c9a8ff" />
        {PEAKS.map((p, i) => (
          <group key={i} position={[p.x, p.h / 2, p.z]}>
            <mesh>
              <coneGeometry args={[p.r, p.h, 6]} />
              <meshStandardMaterial color={p.c} flatShading />
            </mesh>
            {p.h > 4 ? (
              <mesh position={[0, p.h / 2 - 0.6, 0]}>
                <coneGeometry args={[p.r * 0.26, 1.2, 6]} />
                <meshStandardMaterial color="#f2ece6" flatShading />
              </mesh>
            ) : null}
          </group>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
          <planeGeometry args={[40, 20]} />
          <meshStandardMaterial color="#2a2f4a" />
        </mesh>
      </ThreeCanvas>
      <Vignette />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            opacity: titleOpacity,
            translate: `0px ${titleY}px`,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 140,
            letterSpacing: 6,
            color: "#fff6e8",
            textShadow: "0 6px 30px rgba(0,0,0,0.6)",
          }}
        >
          THE USELESS BRIDE
        </div>
        <div
          style={{
            opacity: subOpacity,
            marginTop: 20,
            fontFamily: "Georgia, serif",
            fontSize: 44,
            color: "#ffd27a",
            letterSpacing: 4,
          }}
        >
          A story from the mountains of Kyrgyzstan
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
