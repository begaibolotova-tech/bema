import React from "react";

// Old blue notebook. `open` 0 = closed, 1 = cover fully open.
export const Notebook: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  open?: number;
  glow?: number;
  scale?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], open = 0, glow = 0, scale = 1 }) => {
  const w = 0.3;
  const d = 0.4;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Pages block */}
      <mesh position={[0, 0.015, 0]}>
        <boxGeometry args={[w - 0.01, 0.03, d - 0.01]} />
        <meshStandardMaterial
          color="#f3ead4"
          emissive="#ffd58a"
          emissiveIntensity={glow * 0.9}
        />
      </mesh>
      {/* Back cover */}
      <mesh position={[0, -0.003, 0]}>
        <boxGeometry args={[w, 0.006, d]} />
        <meshStandardMaterial color="#1f4f8f" roughness={0.7} />
      </mesh>
      {/* Front cover pivots on the spine (left edge) */}
      <group position={[-w / 2, 0.033, 0]} rotation={[0, 0, open * Math.PI * 0.97]}>
        <mesh position={[w / 2, 0, 0]}>
          <boxGeometry args={[w, 0.006, d]} />
          <meshStandardMaterial color="#24599e" roughness={0.65} />
        </mesh>
        {/* Faded label */}
        <mesh position={[w / 2, 0.004, -0.05]}>
          <boxGeometry args={[0.14, 0.002, 0.07]} />
          <meshStandardMaterial color="#d8cfb8" />
        </mesh>
      </group>
      {/* Handwriting lines appear when open */}
      {open > 0.6
        ? Array.from({ length: 9 }).map((_, i) => (
            <mesh key={i} position={[0, 0.031, -0.15 + i * 0.035]}>
              <boxGeometry args={[0.2 - (i % 3) * 0.03, 0.001, 0.006]} />
              <meshStandardMaterial color="#3b4a6b" transparent opacity={(open - 0.6) * 2.5} />
            </mesh>
          ))
        : null}
      {glow > 0 ? (
        <pointLight position={[0, 0.25, 0]} color="#ffcf7d" intensity={glow * 2.5} distance={2.5} />
      ) : null}
    </group>
  );
};
