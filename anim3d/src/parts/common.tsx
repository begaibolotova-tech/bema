import React, { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { interpolate, Easing, useCurrentFrame } from "remotion";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const ease = Easing.bezier(0.45, 0, 0.25, 1);

// Sets the default camera from frame-driven values.
export const CameraRig: React.FC<{
  position: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}> = ({ position, lookAt, fov = 40 }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.lookAt(...lookAt);
    if ("fov" in camera) {
      camera.fov = fov;
    }
    camera.updateProjectionMatrix();
  });
  return null;
};

// Deterministic blink: closed for a few frames every ~3.5 seconds.
export const useBlink = (offset = 0) => {
  const frame = useCurrentFrame() + offset;
  const t = frame % 105;
  return t < 3 ? 1 : t < 6 ? 0.5 : 0;
};

export const useBreathe = () => {
  const frame = useCurrentFrame();
  return (Math.sin(frame / 22) + 1) / 2;
};

export type Caption = { from: number; to: number; text: string; speaker?: string };

export const Captions: React.FC<{ items: Caption[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const current = items.find((c) => frame >= c.from && frame < c.to);
  if (!current) return null;
  const opacity = Math.min(
    interpolate(frame, [current.from, current.from + 8], [0, 1], clamp),
    interpolate(frame, [current.to - 8, current.to], [1, 0], clamp),
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 90,
        display: "flex",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1500,
          padding: "14px 32px",
          borderRadius: 14,
          background: "rgba(0,0,0,0.55)",
          color: "white",
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 52,
          lineHeight: 1.3,
          textAlign: "center",
          fontStyle: current.speaker ? "italic" : "normal",
        }}
      >
        {current.speaker ? (
          <span style={{ color: "#ffd27a", fontStyle: "normal" }}>
            {current.speaker}:{" "}
          </span>
        ) : null}
        {current.text}
      </div>
    </div>
  );
};

export const Vignette: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background:
        "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)",
      pointerEvents: "none",
    }}
  />
);
