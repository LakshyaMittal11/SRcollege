import { useFrame } from "@react-three/fiber";

import * as THREE from "three";

// ==========================================
// BOOK CAMERA CONFIGURATION
// ==========================================

const CONFIG = {

  startX: 0.6,
  startY: 0.3,
  startZ: 5.2,

  endX: 0,
  endY: 0.9,
  endZ: 7,

};

// ==========================================
// BOOK CAMERA COMPONENT
// ==========================================

export default function BookCamera({ progress }) {

  useFrame(({ camera }) => {

    // Scroll progress between 0 and 1

    const p = THREE.MathUtils.clamp(
      progress.current,
      0,
      1
    );

    // Smooth camera transition

    const movement = THREE.MathUtils.smoothstep(
      p,
      0,
      1
    );

    // ======================================
    // CAMERA POSITION
    // ======================================

    const x = THREE.MathUtils.lerp(
      CONFIG.startX,
      CONFIG.endX,
      movement
    );

    const y = THREE.MathUtils.lerp(
      CONFIG.startY,
      CONFIG.endY,
      movement
    );

    const z = THREE.MathUtils.lerp(
      CONFIG.startZ,
      CONFIG.endZ,
      movement
    );

    camera.position.set(x, y, z);

    // ======================================
    // CAMERA FOCUS
    // ======================================

    camera.lookAt(0, 0, 0);

  });

  return null;

}