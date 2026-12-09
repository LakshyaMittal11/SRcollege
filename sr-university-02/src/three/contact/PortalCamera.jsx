import { useFrame } from "@react-three/fiber";

import * as THREE from "three";

export default function PortalCamera({
  visible,
  reducedMotion,
  pointer,
}) {
  useFrame(({ camera }, delta) => {
    if (!visible || reducedMotion) return;

    const targetX =
      pointer.current.x * 0.45;

    const targetY =
      pointer.current.y * 0.3;

    const dt = Math.min(delta, 0.05);

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      targetX,
      3,
      dt
    );

    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      targetY,
      3,
      dt
    );

    camera.lookAt(0, 0, 0);
  });

  return null;
}