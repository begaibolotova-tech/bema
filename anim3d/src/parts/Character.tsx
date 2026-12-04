import React from "react";

// Stylized low-poly character built from primitives.
// All motion comes from props computed with useCurrentFrame() by the caller.

export type CharacterLook = {
  skin: string;
  dress: string;
  scarf?: string; // headscarf (jooluk). Omit for visible hair
  hair: string;
  apron?: string;
  elderly?: boolean;
};

export const LOOKS = {
  asel: {
    skin: "#e8b991",
    dress: "#2f5d8a",
    scarf: "#f4f1ea",
    hair: "#2a1a12",
    apron: "#c9473b",
  },
  gulnara: {
    skin: "#d9a57f",
    dress: "#4a2e3a",
    scarf: "#6b4f2a",
    hair: "#bdb6ad",
    elderly: true,
  },
  dinara: { skin: "#e6b48c", dress: "#b23a48", hair: "#1c120d" },
  zhyldyz: { skin: "#e3b089", dress: "#3f7d5a", hair: "#3b2416" },
  saltanat: { skin: "#e9bb95", dress: "#7a4fa3", hair: "#24160f" },
} satisfies Record<string, CharacterLook>;

type Props = {
  look: CharacterLook;
  position?: [number, number, number];
  rotationY?: number;
  sitting?: boolean;
  headTilt?: number; // radians, forward nod
  headTurn?: number; // radians, left/right
  blink?: number; // 0 open .. 1 closed
  leftArm?: number; // radians raise forward
  rightArm?: number;
  holdingPhone?: boolean;
  phoneGlow?: number;
  breathe?: number; // 0..1 cycle value
};

const Limb: React.FC<{
  color: string;
  length: number;
  radius: number;
}> = ({ color, length, radius }) => (
  <mesh position={[0, -length / 2, 0]} castShadow>
    <capsuleGeometry args={[radius, length, 6, 12]} />
    <meshStandardMaterial color={color} roughness={0.8} />
  </mesh>
);

export const Character: React.FC<Props> = ({
  look,
  position = [0, 0, 0],
  rotationY = 0,
  sitting = false,
  headTilt = 0,
  headTurn = 0,
  blink = 0,
  leftArm = 0,
  rightArm = 0,
  holdingPhone = false,
  phoneGlow = 1,
  breathe = 0,
}) => {
  const stoop = look.elderly ? 0.18 : 0;
  const hipY = sitting ? 0.48 : 0.95;
  const chestScale = 1 + breathe * 0.025;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Legs */}
      {sitting ? (
        <>
          {[-0.11, 0.11].map((x) => (
            <group key={x} position={[x, hipY, 0.05]}>
              <group rotation={[-Math.PI / 2, 0, 0]}>
                <Limb color={look.dress} length={0.38} radius={0.085} />
              </group>
              <group position={[0, 0, 0.42]}>
                <Limb color="#3a2c26" length={0.36} radius={0.07} />
              </group>
            </group>
          ))}
        </>
      ) : (
        [-0.1, 0.1].map((x) => (
          <group key={x} position={[x, hipY, 0]}>
            <Limb color="#3a2c26" length={0.8} radius={0.07} />
          </group>
        ))
      )}

      {/* Skirt / dress body */}
      <mesh
        position={[0, hipY + (sitting ? 0.05 : -0.25), sitting ? 0.08 : 0]}
        castShadow
      >
        <cylinderGeometry args={[0.26, sitting ? 0.42 : 0.4, sitting ? 0.3 : 0.75, 18]} />
        <meshStandardMaterial color={look.dress} roughness={0.9} />
      </mesh>

      {/* Upper body pivots at hip so elderly can stoop */}
      <group position={[0, hipY, 0]} rotation={[stoop, 0, 0]}>
        {/* Torso */}
        <mesh position={[0, 0.38, 0]} scale={[1, chestScale, chestScale]} castShadow>
          <capsuleGeometry args={[0.22, 0.4, 6, 16]} />
          <meshStandardMaterial color={look.dress} roughness={0.85} />
        </mesh>
        {look.apron ? (
          <mesh position={[0, 0.3, 0.2]}>
            <boxGeometry args={[0.3, 0.42, 0.03]} />
            <meshStandardMaterial color={look.apron} roughness={0.9} />
          </mesh>
        ) : null}

        {/* Arms (pivot at shoulders) */}
        <group position={[-0.29, 0.66, 0]} rotation={[-leftArm, 0, 0.12]}>
          <Limb color={look.dress} length={0.5} radius={0.065} />
          <mesh position={[0, -0.6, 0]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color={look.skin} />
          </mesh>
        </group>
        <group position={[0.29, 0.66, 0]} rotation={[-rightArm, 0, -0.12]}>
          <Limb color={look.dress} length={0.5} radius={0.065} />
          <mesh position={[0, -0.6, 0]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color={look.skin} />
          </mesh>
          {holdingPhone ? (
            <mesh position={[0, -0.66, 0.06]} rotation={[0.3, 0, 0]}>
              <boxGeometry args={[0.1, 0.18, 0.02]} />
              <meshStandardMaterial
                color="#111"
                emissive="#8fd3ff"
                emissiveIntensity={1.5 * phoneGlow}
              />
            </mesh>
          ) : null}
        </group>

        {/* Neck */}
        <mesh position={[0, 0.82, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.12, 12]} />
          <meshStandardMaterial color={look.skin} />
        </mesh>

        {/* Head */}
        <group position={[0, 1.04, 0]} rotation={[headTilt, headTurn, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.21, 32, 32]} />
            <meshStandardMaterial color={look.skin} roughness={0.6} />
          </mesh>
          {/* Eyes */}
          {[-0.075, 0.075].map((x) => (
            <mesh
              key={x}
              position={[x, 0.02, 0.19]}
              scale={[1, Math.max(0.08, 1 - blink), 1]}
            >
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshStandardMaterial color="#1a1110" />
            </mesh>
          ))}
          {/* Brows (elderly: stern angle) */}
          {[-0.075, 0.075].map((x) => (
            <mesh
              key={`b${x}`}
              position={[x, 0.08, 0.195]}
              rotation={[0, 0, look.elderly ? (x < 0 ? -0.35 : 0.35) : 0]}
            >
              <boxGeometry args={[0.07, 0.012, 0.01]} />
              <meshStandardMaterial color={look.hair} />
            </mesh>
          ))}
          {/* Mouth */}
          <mesh position={[0, -0.08, 0.195]}>
            <boxGeometry args={[0.06, 0.01, 0.01]} />
            <meshStandardMaterial color="#8a3b34" />
          </mesh>
          {/* Cheeks */}
          {[-0.12, 0.12].map((x) => (
            <mesh key={`c${x}`} position={[x, -0.04, 0.16]}>
              <sphereGeometry args={[0.035, 10, 10]} />
              <meshStandardMaterial color="#e08a7a" transparent opacity={0.45} />
            </mesh>
          ))}

          {look.scarf ? (
            <>
              {/* Headscarf (jooluk) wraps top and back */}
              <mesh rotation={[-0.75, 0, 0]}>
                <sphereGeometry
                  args={[0.235, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]}
                />
                <meshStandardMaterial
                  color={look.scarf}
                  roughness={0.95}
                  side={2}
                />
              </mesh>
              <mesh position={[0, -0.12, -0.12]} rotation={[0.4, 0, 0]}>
                <coneGeometry args={[0.2, 0.32, 16]} />
                <meshStandardMaterial color={look.scarf} roughness={0.95} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[0, 0.03, -0.02]}>
                <sphereGeometry
                  args={[0.225, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]}
                />
                <meshStandardMaterial color={look.hair} roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.2, -0.12]}>
                <capsuleGeometry args={[0.13, 0.3, 6, 12]} />
                <meshStandardMaterial color={look.hair} roughness={0.7} />
              </mesh>
            </>
          )}
        </group>
      </group>
    </group>
  );
};
