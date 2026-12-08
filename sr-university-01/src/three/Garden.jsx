import {
  useRef,
  useMemo,
  useLayoutEffect,
} from "react";

import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";

import {
  Box3,
  Vector3,
  Matrix4,
  Object3D,
  Color,
} from "three";

import RealisticMaterial from "./RealisticMaterial";

// ==========================================
// MODEL CONFIGURATION
// ==========================================

const TREE_MODEL =
  `${import.meta.env.BASE_URL}models/jacaranda/jacaranda_tree_1k.gltf`;

const TREE_POSITIONS = [
  5,
  0,
  -5,
  -10,
  -15,
];

const HEDGE_POSITIONS = [
  4,
  -1,
  -6,
  -11,
];

// Wind animation update rate

const WIND_FPS = 30;

const WIND_INTERVAL = 1 / WIND_FPS;

// ==========================================
// CAMPUS LAWN
// ==========================================

function Lawn({ position }) {
  return (
    <mesh
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[7, 28]} />

      <RealisticMaterial
        texture="grass.png"
        repeatX={7}
        repeatY={28}
        roughness={1}
      />
    </mesh>
  );
}

// ==========================================
// GENERATE TREE POSITIONS
// ==========================================

function createTreePositions() {
  const trees = [];

  TREE_POSITIONS.forEach((z, index) => {

    // Left side tree

    trees.push({
      position: [-8, 0, z],
      height: 5 + (index % 3) * 0.5,
      rotation: index * 0.8,
      phase: index * 1.2,
      animated: true,
      shadow: true,
    });

    // Right side tree

    trees.push({
      position: [8, 0, z],
      height: 5.3 + (index % 2) * 0.5,
      rotation: index * 1.3 + 1,
      phase: index * 1.5 + 2,
      animated: true,
      shadow: true,
    });
  });

  // ========================================
  // BACKGROUND TREES
  // ========================================

  [-13, -9, 9, 13].forEach((x, index) => {
    trees.push({
      position: [x, 0, -23],
      height: 6 + (index % 2),
      rotation: index * 1.4,
      phase: index * 0.7,
      animated: false,
      shadow: false,
    });
  });

  return trees;
}

// ==========================================
// PREPARE SHARED TREE GEOMETRY
// ==========================================

function useTreeModel() {
  const { scene } = useGLTF(TREE_MODEL);

  

  return useMemo(() => {

    const model = scene.clone(true);

    model.updateMatrixWorld(true);

    // Calculate model dimensions only once

    const box = new Box3().setFromObject(model);

    const size = box.getSize(new Vector3());

    const center = box.getCenter(new Vector3());

    const baseHeight = Math.max(size.y, 0.001);

    const parts = [];

    // Extract shared geometry and materials

    model.traverse((child) => {
      if (!child.isMesh) return;

      if (!child.geometry || !child.material) {
        return;
      }

      parts.push({
        geometry: child.geometry,
        material: child.material,
        matrix: child.matrixWorld.clone(),
      });
    });

    // Normalize model size and ground position

    const normalizeMatrix = new Matrix4()
      .makeScale(
        1 / baseHeight,
        1 / baseHeight,
        1 / baseHeight
      )
      .multiply(
        new Matrix4().makeTranslation(
          -center.x,
          -box.min.y,
          -center.z
        )
      );

    return {
      parts,
      normalizeMatrix,
    };

  }, [scene]);
}

// ==========================================
// INSTANCED TREE PART
// ==========================================

function InstancedTreePart({
  part,
  trees,
  normalizeMatrix,
  animated = true,
  castShadow = true,
}) {
  const meshRef = useRef(null);

  const lastUpdate = useRef(0);

  // Reusable objects to avoid creating
  // new objects during every animation frame

  const dummy = useMemo(
    () => new Object3D(),
    []
  );

  const matrix = useMemo(
    () => new Matrix4(),
    []
  );

  const modelMatrix = useMemo(() => {
    return normalizeMatrix
      .clone()
      .multiply(part.matrix);
  }, [normalizeMatrix, part.matrix]);

  // ========================================
  // INITIAL INSTANCE TRANSFORMS
  // ========================================

  useLayoutEffect(() => {
    const mesh = meshRef.current;

    if (!mesh) return;

    trees.forEach((tree, index) => {

      dummy.position.set(
        ...tree.position
      );

      dummy.rotation.set(
        0,
        tree.rotation,
        0
      );

      dummy.scale.setScalar(tree.height);

      dummy.updateMatrix();

      matrix.multiplyMatrices(
        dummy.matrix,
        modelMatrix
      );

      mesh.setMatrixAt(index, matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;

    mesh.computeBoundingSphere();

  }, [
    trees,
    dummy,
    matrix,
    modelMatrix,
  ]);

  // ========================================
  // OPTIMIZED WIND ANIMATION
  // ========================================

  useFrame(({ clock }) => {
    const mesh = meshRef.current;

    if (!animated || !mesh) return;

    const time = clock.elapsedTime;

    // Limit tree movement updates to 30 FPS

    if (
      time - lastUpdate.current <
      WIND_INTERVAL
    ) {
      return;
    }

    lastUpdate.current = time;

    trees.forEach((tree, index) => {

      const windX =
        Math.cos(
          time * 0.6 + tree.phase
        ) * 0.005;

      const windZ =
        Math.sin(
          time * 0.8 + tree.phase
        ) * 0.008;

      dummy.position.set(
        ...tree.position
      );

      dummy.rotation.set(
        windX,
        tree.rotation,
        windZ
      );

      dummy.scale.setScalar(
        tree.height
      );

      dummy.updateMatrix();

      matrix.multiplyMatrices(
        dummy.matrix,
        modelMatrix
      );

      mesh.setMatrixAt(index, matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[
        part.geometry,
        part.material,
        trees.length,
      ]}
      castShadow={castShadow}
      receiveShadow={false}
      frustumCulled={!animated}
      dispose={null}
    />
  );
}

// ==========================================
// OPTIMIZED JACARANDA TREE COLLECTION
// ==========================================

function InstancedTrees() {
  const {
    parts,
    normalizeMatrix,
  } = useTreeModel();

  const trees = useMemo(
    () => createTreePositions(),
    []
  );

  // Separate nearby and background trees

  const foregroundTrees = useMemo(
    () => trees.filter(
      (tree) => tree.animated
    ),
    [trees]
  );

  const backgroundTrees = useMemo(
    () => trees.filter(
      (tree) => !tree.animated
    ),
    [trees]
  );

  return (
    <group>

      {/* ==================================
          FOREGROUND TREES
          WIND + SHADOWS
      ================================== */}

      {parts.map((part, index) => (
        <InstancedTreePart
          key={`foreground-${index}`}
          part={part}
          trees={foregroundTrees}
          normalizeMatrix={normalizeMatrix}
          animated
          castShadow
        />
      ))}

      {/* ==================================
          BACKGROUND TREES
          STATIC + NO SHADOWS
      ================================== */}

      {parts.map((part, index) => (
        <InstancedTreePart
          key={`background-${index}`}
          part={part}
          trees={backgroundTrees}
          normalizeMatrix={normalizeMatrix}
          animated={false}
          castShadow={false}
        />
      ))}

    </group>
  );
}

// ==========================================
// HEDGE BOUNDARY
// ==========================================

function HedgeBoundary({ position }) {
  return (
    <mesh
      position={position}
      receiveShadow
    >
      <boxGeometry
        args={[0.95, 0.18, 4.6]}
      />

      <RealisticMaterial
        texture="concrete.png"
        repeatX={1}
        repeatY={5}
        roughness={0.95}
      />
    </mesh>
  );
}

// ==========================================
// GENERATE HEDGE POSITIONS
// ==========================================

function createHedgePositions() {
  const bushes = [];

  HEDGE_POSITIONS.forEach((z) => {

    [-4.8, 4.8].forEach((x) => {

      for (let i = 0; i < 12; i++) {

        bushes.push({
          position: [
            x + Math.sin(i * 2) * 0.06,
            0.52,
            z - 2 + i * 0.36,
          ],

          scale: [
            0.48,
            0.48,
            0.46,
          ],

          color:
            i % 2 === 0
              ? "#49652c"
              : "#597638",
        });
      }
    });
  });

  return bushes;
}

// ==========================================
// INSTANCED GARDEN HEDGES
// ==========================================

function InstancedHedges() {
  const meshRef = useRef(null);

  const bushes = useMemo(
    () => createHedgePositions(),
    []
  );

  const dummy = useMemo(
    () => new Object3D(),
    []
  );

  const color = useMemo(
    () => new Color(),
    []
  );

  // ========================================
  // INITIALIZE ALL BUSH INSTANCES
  // ========================================

  useLayoutEffect(() => {
    const mesh = meshRef.current;

    if (!mesh) return;

    bushes.forEach((bush, index) => {

      dummy.position.set(
        ...bush.position
      );

      dummy.scale.set(
        ...bush.scale
      );

      dummy.rotation.set(
        0,
        index * 0.7,
        0
      );

      dummy.updateMatrix();

      mesh.setMatrixAt(
        index,
        dummy.matrix
      );

      color.set(bush.color);

      mesh.setColorAt(
        index,
        color
      );
    });

    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    mesh.computeBoundingSphere();

  }, [bushes, dummy, color]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[
        undefined,
        undefined,
        bushes.length,
      ]}
      receiveShadow
    >
      {/* Lightweight bush geometry */}

      <icosahedronGeometry
        args={[1, 1]}
      />

      <meshStandardMaterial
        color="#ffffff"
        roughness={0.95}
      />
    </instancedMesh>
  );
}

// ==========================================
// OPTIMIZED UNIVERSITY CAMPUS GARDEN
// ==========================================

export default function Garden() {
  return (
    <group>

      {/* ==================================
          CAMPUS LAWNS
      ================================== */}

      <Lawn
        position={[-7.5, 0.02, -4]}
      />

      <Lawn
        position={[7.5, 0.02, -4]}
      />

      {/* ==================================
          ALL 14 REALISTIC 3D TREES
      ================================== */}

     { /*<InstancedTrees />*/}

      {/* ==================================
          GARDEN CONCRETE BOUNDARIES
      ================================== */}

      {HEDGE_POSITIONS.map((z) => (
        <group key={z}>

          <HedgeBoundary
            position={[-4.8, 0.09, z]}
          />

          <HedgeBoundary
            position={[4.8, 0.09, z]}
          />

        </group>
      ))}

      {/* ==================================
          ALL 96 OPTIMIZED HEDGE BUSHES
      ================================== */}

      <InstancedHedges />

    </group>
  );
}

// ==========================================
// PRELOAD JACARANDA TREE MODEL
// ==========================================

useGLTF.preload(TREE_MODEL);