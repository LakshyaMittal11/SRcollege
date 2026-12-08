import { useRef, useMemo } from "react";

import { useFrame } from "@react-three/fiber";

import {
  Vector2,
  DynamicDrawUsage,
} from "three";

import RealisticMaterial from "./RealisticMaterial";

// ==========================================
// OPTIMIZED FOUNTAIN CONFIGURATION
// ==========================================

const PARTICLE_COUNT = 600;

const JET_COUNT = 240;

const FALL_COUNT = PARTICLE_COUNT - JET_COUNT;

const RIPPLE_COUNT = 3;

const BASIN_RADIUS = 1.85;

const WATER_LEVEL = 0.46;

const WATER_FPS = 30;

const WATER_INTERVAL = 1 / WATER_FPS;

// ==========================================
// REALISTIC STONE MATERIAL
// ==========================================

function StoneMaterial() {
  return (
    <RealisticMaterial
      texture="stone.png"
      color="#d8c9ad"
      repeatX={3}
      repeatY={2}
      roughness={0.65}
      metalness={0}
    />
  );
}

// ==========================================
// OPTIMIZED 3D FOUNTAIN STRUCTURE
// ==========================================

function FountainStructure() {
  const pedestalProfile = useMemo(
    () =>
      [
        [0, 0],
        [0.48, 0],
        [0.48, 0.12],
        [0.35, 0.2],
        [0.22, 0.4],
        [0.18, 0.65],
        [0.25, 0.85],
        [0.42, 0.95],
        [0.42, 1.05],
        [0, 1.05],
      ].map(([x, y]) => new Vector2(x, y)),
    []
  );

  const bowlProfile = useMemo(
    () =>
      [
        [0.08, 0],
        [0.25, 0.02],
        [0.48, 0.1],
        [0.72, 0.24],
        [0.88, 0.4],
        [0.9, 0.48],
        [0.8, 0.48],
        [0.72, 0.36],
        [0.45, 0.19],
        [0.08, 0.12],
      ].map(([x, y]) => new Vector2(x, y)),
    []
  );

  return (
    <group>

      {/* Bottom foundation */}

      <mesh
        position={[0, 0.09, 0]}
        receiveShadow
      >
        <cylinderGeometry
          args={[2.02, 2.08, 0.18, 48]}
        />

        <StoneMaterial />
      </mesh>

      {/* Basin floor */}

      <mesh
        position={[0, 0.2, 0]}
        receiveShadow
      >
        <cylinderGeometry
          args={[1.9, 1.9, 0.16, 48]}
        />

        <StoneMaterial />
      </mesh>

      {/* Circular basin wall */}

      <mesh
        position={[0, 0.38, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <torusGeometry
          args={[BASIN_RADIUS, 0.19, 12, 48]}
        />

        <StoneMaterial />
      </mesh>

      {/* Decorative upper border */}

      <mesh
        position={[0, 0.54, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <torusGeometry
          args={[BASIN_RADIUS, 0.075, 8, 48]}
        />

        <StoneMaterial />
      </mesh>

      {/* Central decorative pedestal */}

      <mesh
        position={[0, 0.25, 0]}
        castShadow
        receiveShadow
      >
        <latheGeometry
          args={[pedestalProfile, 32]}
        />

        <StoneMaterial />
      </mesh>

      {/* Upper fountain bowl */}

      <mesh
        position={[0, 1.3, 0]}
        castShadow
        receiveShadow
      >
        <latheGeometry
          args={[bowlProfile, 48]}
        />

        <StoneMaterial />
      </mesh>

      {/* Central water nozzle */}

      <mesh position={[0, 1.85, 0]}>
        <cylinderGeometry
          args={[0.065, 0.12, 0.24, 12]}
        />

        <meshStandardMaterial
          color="#8d7851"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

    </group>
  );
}

// ==========================================
// OPTIMIZED ANIMATED WATER SURFACE
// ==========================================

function WaterSurface({ animated }) {
  const waterRef = useRef(null);

  const lastUpdate = useRef(-Infinity);

  const waveDataRef = useRef(null);

  useFrame(({ clock }) => {
    if (!animated || !waterRef.current) return;

    const time = clock.elapsedTime;

    // ======================================
    // LIMIT WATER GEOMETRY UPDATES TO 30 FPS
    // ======================================

    if (
      time - lastUpdate.current <
      WATER_INTERVAL
    ) {
      return;
    }

    lastUpdate.current = time;

    const geometry = waterRef.current.geometry;

    const position = geometry.attributes.position;

    // ======================================
    // CACHE STATIC VERTEX CALCULATIONS
    // ======================================

    if (!waveDataRef.current) {
      const distances = new Float32Array(
        position.count
      );

      const xValues = new Float32Array(
        position.count
      );

      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i);

        const y = position.getY(i);

        distances[i] = Math.sqrt(
          x * x + y * y
        );

        xValues[i] = x;
      }

      waveDataRef.current = {
        distances,
        xValues,
      };

      position.setUsage(DynamicDrawUsage);
    }

    const {
      distances,
      xValues,
    } = waveDataRef.current;

    // ======================================
    // ANIMATED WATER WAVES
    // ======================================

    for (let i = 0; i < position.count; i++) {

      const wave =
        Math.sin(
          distances[i] * 18 - time * 3
        ) * 0.008 +

        Math.cos(
          xValues[i] * 8 + time * 2
        ) * 0.004;

      position.setZ(i, wave);
    }

    position.needsUpdate = true;

    geometry.computeVertexNormals();
  });

  return (
    <group>

      {/* ==================================
          OPTIMIZED LOWER BASIN WATER
      ================================== */}

      <mesh
        ref={waterRef}
        position={[0, WATER_LEVEL, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <ringGeometry
          args={[
            0,
            BASIN_RADIUS - 0.18,
            48,
            12,
          ]}
        />

        <meshPhysicalMaterial
          color="#659b9b"
          roughness={0.12}
          metalness={0.1}
          clearcoat={0.8}
          clearcoatRoughness={0.05}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* ==================================
          UPPER BOWL WATER
      ================================== */}

      <mesh
        position={[0, 1.73, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.76, 48]} />

        <meshPhysicalMaterial
          color="#83b5b8"
          roughness={0.12}
          metalness={0.1}
          clearcoat={0.8}
          envMapIntensity={1.2}
        />
      </mesh>

    </group>
  );
}

// ==========================================
// PRECOMPUTE PARTICLE DATA
// ==========================================

function createParticleData() {
  const positions = new Float32Array(
    PARTICLE_COUNT * 3
  );

  const cosAngles = new Float32Array(
    PARTICLE_COUNT
  );

  const sinAngles = new Float32Array(
    PARTICLE_COUNT
  );

  const offsets = new Float32Array(
    PARTICLE_COUNT
  );

  for (let i = 0; i < PARTICLE_COUNT; i++) {

    const isJet = i < JET_COUNT;

    const index = isJet
      ? i
      : i - JET_COUNT;

    const angle = index * 2.39996;

    cosAngles[i] = Math.cos(angle);

    sinAngles[i] = Math.sin(angle);

    offsets[i] = isJet
      ? index / JET_COUNT
      : index / FALL_COUNT;
  }

  return {
    positions,
    cosAngles,
    sinAngles,
    offsets,
  };
}

// ==========================================
// OPTIMIZED LIVE WATER PARTICLES
// ==========================================

function WaterParticles({ animated }) {
  const particlesRef = useRef(null);

  const particleData = useMemo(
    () => createParticleData(),
    []
  );

  useFrame(({ clock }) => {
    if (!animated || !particlesRef.current) {
      return;
    }

    const time = clock.elapsedTime;

    const position =
      particlesRef.current.geometry
        .attributes.position;

    const {
      cosAngles,
      sinAngles,
      offsets,
    } = particleData;

    const jetTime = time * 0.85;

    const fallTime = time * 0.75;

    for (let i = 0; i < PARTICLE_COUNT; i++) {

      let progress;

      let radius;

      let height;

      // ====================================
      // CENTRAL UPWARD WATER JETS
      // ====================================

      if (i < JET_COUNT) {

        progress =
          (jetTime + offsets[i]) % 1;

        radius = progress * 0.65;

        height =
          1.97 +
          4.8 * progress * (1 - progress) -
          0.24 * progress;
      }

      // ====================================
      // FALLING WATER FROM UPPER BOWL
      // ====================================

      else {

        progress =
          (fallTime + offsets[i]) % 1;

        radius =
          0.88 + progress * 0.55;

        height =
          1.78 -
          1.32 * progress * progress;
      }

      // Use precomputed sine and cosine values

      position.setXYZ(
        i,
        cosAngles[i] * radius,
        height,
        sinAngles[i] * radius
      );
    }

    position.needsUpdate = true;
  });

  if (!animated) return null;

  return (
    <points
      ref={particlesRef}
      frustumCulled={false}
    >
      <bufferGeometry>

        <bufferAttribute
          attach="attributes-position"
          args={[
            particleData.positions,
            3,
          ]}
          usage={DynamicDrawUsage}
        />

      </bufferGeometry>

      <pointsMaterial
        color="#e1f7ff"
        size={0.032}
        transparent
        opacity={0.75}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

// ==========================================
// OPTIMIZED WATER RIPPLES
// ==========================================

function WaterRipples({ animated }) {
  const rippleGroup = useRef(null);

  useFrame(({ clock }) => {
    if (!animated || !rippleGroup.current) {
      return;
    }

    const time = clock.elapsedTime;

    rippleGroup.current.children.forEach(
      (ripple, index) => {

        const progress =
          (
            time * 0.5 +
            index / RIPPLE_COUNT
          ) % 1;

        const radius =
          0.55 +
          progress * (BASIN_RADIUS - 0.77);

        ripple.scale.setScalar(radius);

        ripple.material.opacity =
          (1 - progress) * 0.22;
      }
    );
  });

  if (!animated) return null;

  return (
    <group ref={rippleGroup}>

      {Array.from(
        { length: RIPPLE_COUNT },
        (_, index) => (
          <mesh
            key={index}
            position={[
              0,
              WATER_LEVEL + 0.025,
              0,
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry
              args={[0.985, 1, 48]}
            />

            <meshBasicMaterial
              color="#d8f3ff"
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
        )
      )}

    </group>
  );
}

// ==========================================
// MAIN OPTIMIZED CAMPUS FOUNTAIN
// ==========================================

export default function Fountain({
  animated = true,
}) {
  return (
    <group position={[0, 0, -2]}>

      {/* Optimized 3D fountain structure */}

      <FountainStructure />

      {/* Animated circular water surface */}

      <WaterSurface animated={animated} />

      {/* Smooth flowing water particles */}

      <WaterParticles animated={animated} />

      {/* Animated circular water ripples */}

      <WaterRipples animated={animated} />

    </group>
  );
}