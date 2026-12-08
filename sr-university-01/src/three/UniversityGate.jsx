import ImagePlane from "./ImagePlane";
import RealisticMaterial from "./RealisticMaterial";

import campusAssets from "../data/campusAssets";

// ==========================================
// GATE CONFIGURATION
// ==========================================

const GATE_WIDTH = 3.2;
const GATE_HEIGHT = 3.3;

// ==========================================
// SUPPORTING 3D PILLAR
// ==========================================

function GatePillar({ position }) {
  return (
    <group position={position}>

      {/* Stone pillar depth */}

      <mesh
        position={[0, 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.8, 4, 0.9]} />

        <RealisticMaterial
          texture="stone.png"
          repeatX={1}
          repeatY={4}
          roughness={0.9}
        />
      </mesh>

      {/* Pillar cap */}

      <mesh
        position={[0, 4.1, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 0.25, 1.1]} />

        <RealisticMaterial
          texture="stone.png"
          roughness={0.8}
        />
      </mesh>

      {/* Pillar base */}

      <mesh
        position={[0, 0.2, 0]}
        receiveShadow
      >
        <boxGeometry args={[1, 0.4, 1.1]} />

        <RealisticMaterial
          texture="concrete.png"
          roughness={0.95}
        />
      </mesh>

    </group>
  );
}

// ==========================================
// PHOTOREALISTIC GATE PANEL
// ==========================================

function GatePanel({ direction }) {
  const isLeft = direction === 1;

  return (
    <group>

      {/* ==================================
          REALISTIC GATE IMAGE
      ================================== */}

      <ImagePlane
        src={campusAssets.gateRight}
        width={GATE_WIDTH}
        height={GATE_HEIGHT}
        position={[
          direction * (GATE_WIDTH / 2),
          GATE_HEIGHT / 2,
          0.035,
        ]}
        crop={[
          0.495,
          0.105,
          0.37,
          0.83,
        ]}
        flipX={isLeft}
        transparent
        alphaTest={0.15}
      />

      {/* ==================================
          SUPPORTING HINGE FRAME
      ================================== */}

      <mesh
        position={[
          direction * 0.035,
          GATE_HEIGHT / 2,
          0,
        ]}
        castShadow
      >
        <boxGeometry
          args={[0.07, GATE_HEIGHT, 0.07]}
        />

        <RealisticMaterial
          texture="metal.png"
          color="#343a36"
          metalness={0.7}
          roughness={0.45}
        />
      </mesh>

      {/* ==================================
          BOTTOM SUPPORT FRAME
      ================================== */}

      <mesh
        position={[
          direction * (GATE_WIDTH / 2),
          0.08,
          0,
        ]}
        castShadow
      >
        <boxGeometry
          args={[GATE_WIDTH, 0.08, 0.07]}
        />

        <meshStandardMaterial
          color="#26332d"
          metalness={0.7}
          roughness={0.4}
        />
      </mesh>

    </group>
  );
}

// ==========================================
// UNIVERSITY ENTRANCE GATE
// ==========================================

export default function UniversityGate({
  leftGate,
  rightGate,
}) {
  return (
    <group position={[0, 0, 8]}>

      {/* ==================================
          SUPPORTING 3D PILLARS
      ================================== */}

      <GatePillar position={[-3.7, 0, 0]} />

      <GatePillar position={[3.7, 0, 0]} />

      {/* ==================================
          SIGNBOARD DEPTH
      ================================== */}

      <mesh
        position={[0, 4.3, 0]}
        castShadow
      >
        <boxGeometry args={[8.2, 0.8, 0.55]} />

        <meshStandardMaterial
          color="#102d26"
          metalness={0.25}
          roughness={0.5}
        />
      </mesh>

      {/* ==================================
          REALISTIC ENTRANCE IMAGE

          Includes:
          - Left stone pillar
          - Right stone pillar
          - College signboard
          - Decorative lamps
      ================================== */}

      <ImagePlane
        src={campusAssets.pillar}
        width={8.6}
        height={4.7}
        position={[0, 2.35, 0.57]}
        crop={[
          0.035,
          0.175,
          0.945,
          0.78,
        ]}
        transparent
        alphaTest={0.15}
      />

      {/* ==================================
          LEFT GATE
          ORIGINAL GSAP HINGE
      ================================== */}

      <group
        ref={leftGate}
        position={[-3.2, 0, 0]}
      >
        <GatePanel direction={1} />
      </group>

      {/* ==================================
          RIGHT GATE
          ORIGINAL GSAP HINGE
      ================================== */}

      <group
        ref={rightGate}
        position={[3.2, 0, 0]}
      >
        <GatePanel direction={-1} />
      </group>

    </group>
  );
}