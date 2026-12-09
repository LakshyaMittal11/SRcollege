import { useEffect, useMemo, useRef } from "react";

import { useFrame } from "@react-three/fiber";

import * as THREE from "three";

// ==========================================
// FLEXIBLE 3D BOOK PAGE
// ==========================================

export default function BookPage({

  frontTexture,
  backTexture,
  progress,
  start,
  end,
  index = 0,

}) {

  const pageRef = useRef(null);

  const lastTurn = useRef(-1);

  const width = 1.5;
  const height = 2.15;

  // ========================================
  // SEGMENTED PAGE GEOMETRY
  // ========================================

  const geometry = useMemo(() => {

    const geo = new THREE.PlaneGeometry(
      width,
      height,
      40,
      8
    );

    geo.translate(width / 2, 0, 0);

    return geo;

  }, []);

  const originalPositions = useMemo(() => {

    return geometry.attributes.position.array.slice();

  }, [geometry]);

  // ========================================
  // FRONT AND BACK MATERIALS
  // ========================================

  const materials = useMemo(() => [

    new THREE.MeshStandardMaterial({

      map: frontTexture,

      side: THREE.FrontSide,

      roughness: 0.85,

    }),

    new THREE.MeshStandardMaterial({

      map: backTexture,

      side: THREE.BackSide,

      roughness: 0.85,

    }),

  ], [frontTexture, backTexture]);

  // ========================================
  // PAGE TURNING
  // ========================================

  useFrame(() => {

    if (!pageRef.current) return;

    const turn = THREE.MathUtils.clamp(
      (progress.current - start) / (end - start),
      0,
      1
    );

    if (Math.abs(turn - lastTurn.current) < 0.0001) {
      return;
    }

    lastTurn.current = turn;

    const angle = Math.PI * turn;

    const bend = Math.sin(angle);

    const positions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {

      const offset = i * 3;

      const x = originalPositions[offset];
      const y = originalPositions[offset + 1];

      const ratio = x / width;

      const curve =
        Math.sin(ratio * Math.PI) *
        bend *
        0.28;

      positions.setXYZ(
        i,
        x,
        y,
        curve
      );

    }

    positions.needsUpdate = true;

    geometry.computeVertexNormals();

    pageRef.current.rotation.y = -angle;

    pageRef.current.position.z =
      0.09 +
      (1 - turn) * (0.07 - index * 0.015) +
      turn * index * 0.015;

  });

  // ========================================
  // CLEANUP
  // ========================================

  useEffect(() => {

    return () => {

      geometry.dispose();

      materials.forEach((material) => {
        material.dispose();
      });

    };

  }, [geometry, materials]);

  return (

    <group ref={pageRef}>

      <mesh
        geometry={geometry}
        material={materials[0]}
      />

      <mesh
        geometry={geometry}
        material={materials[1]}
      />

    </group>

  );

}