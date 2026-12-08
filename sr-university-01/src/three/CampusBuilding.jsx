import ImagePlane from "./ImagePlane";
import RealisticMaterial from "./RealisticMaterial";

import campusAssets from "../data/campusAssets";

// ==========================================
// BUILDING CONFIGURATION
// ==========================================

const BUILDING_WIDTH = 30;
const BUILDING_HEIGHT = 5.5;
const BUILDING_DEPTH = 7;

// ==========================================
// SUPPORTING 3D BUILDING STRUCTURE
// ==========================================

function BuildingStructure() {
  return (
    <group>

      {/* Main building depth */}

      <mesh
        position={[
          0,
          2.5,
          -BUILDING_DEPTH / 2 - 0.1,
        ]}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[
            BUILDING_WIDTH - 0.3,
            5,
            BUILDING_DEPTH,
          ]}
        />

        <RealisticMaterial
          texture="wall.png"
          repeatX={10}
          repeatY={3}
          color="#e8d9c7"
          roughness={0.85}
        />
      </mesh>

      {/* Building roof */}

      <mesh
        position={[
          0,
          5.05,
          -BUILDING_DEPTH / 2 - 0.1,
        ]}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[
            BUILDING_WIDTH - 0.2,
            0.15,
            BUILDING_DEPTH,
          ]}
        />

        <RealisticMaterial
          texture="concrete.png"
          repeatX={12}
          repeatY={3}
          roughness={0.9}
        />
      </mesh>

    </group>
  );
}

// ==========================================
// PHOTOREALISTIC BUILDING FRONT
// ==========================================

function BuildingFacade() {
  return (
    <ImagePlane
      src={campusAssets.building}
      width={BUILDING_WIDTH}
      height={BUILDING_HEIGHT}
      position={[
        0,
        BUILDING_HEIGHT / 2,
        0.05,
      ]}
      crop={[
        0.048,
        0.37,
        0.905,
        0.305,
      ]}
      transparent
      alphaTest={0.15}
    />
  );
}

// ==========================================
// REALISTIC ENTRANCE STEPS
// ==========================================

function EntranceSteps() {
  return (
    <group>

      {[0, 1, 2].map((index) => {
        const height = 0.12 + index * 0.12;

        return (
          <mesh
            key={index}
            position={[
              0,
              height / 2,
              1.8 - index * 0.6,
            ]}
            castShadow
            receiveShadow
          >
            <boxGeometry
              args={[
                8,
                height,
                0.6,
              ]}
            />

            <RealisticMaterial
              texture="concrete.png"
              repeatX={5}
              repeatY={1}
              roughness={0.9}
            />
          </mesh>
        );
      })}

    </group>
  );
}

// ==========================================
// BUILDING SIDE WINDOWS
// ==========================================

function SideWindows() {
  return (
    <group>

      {[-1, 1].map((side) =>
        [1.2, 2.8, 4.2].map((height) =>
          [-1.2, -3.3, -5.5].map((z) => (
            <group
              key={`${side}-${height}-${z}`}
              position={[
                side * (BUILDING_WIDTH / 2 - 0.12),
                height,
                z,
              ]}
              rotation={[
                0,
                side * Math.PI / 2,
                0,
              ]}
            >

              {/* Window frame */}

              <mesh>
                <boxGeometry
                  args={[1.25, 1.1, 0.08]}
                />

                <meshStandardMaterial
                  color="#e7dccc"
                  roughness={0.75}
                />
              </mesh>

              {/* Window glass */}

              <mesh position={[0, 0, 0.05]}>
                <boxGeometry
                  args={[1.05, 0.9, 0.04]}
                />

                <meshPhysicalMaterial
                  color="#40545d"
                  metalness={0.25}
                  roughness={0.2}
                  clearcoat={1}
                  clearcoatRoughness={0.1}
                  envMapIntensity={1.2}
                />
              </mesh>

              {/* Vertical window divider */}

              <mesh position={[0, 0, 0.08]}>
                <boxGeometry
                  args={[0.04, 0.9, 0.04]}
                />

                <meshStandardMaterial
                  color="#b6b4ad"
                  metalness={0.3}
                  roughness={0.5}
                />
              </mesh>

            </group>
          ))
        )
      )}

    </group>
  );
}

// ==========================================
// HYBRID PHOTOREALISTIC CAMPUS BUILDING
// ==========================================

export default function CampusBuilding() {
  return (
    <group position={[0, 0, -19]}>

      {/* Real 3D building depth */}

      <BuildingStructure />

      {/* AI-generated realistic building image */}

      <BuildingFacade />

      {/* Realistic side windows */}

      <SideWindows />

      {/* Real 3D entrance steps */}

      <EntranceSteps />

    </group>
  );
}