import { useEffect, useMemo } from "react";

import { useTexture } from "@react-three/drei";

import {
  DoubleSide,
  SRGBColorSpace,
  ClampToEdgeWrapping,
} from "three";

// ==========================================
// REUSABLE PHOTOGRAPHIC 3D IMAGE PLANE
// ==========================================

export default function ImagePlane({
  src,
  width = 1,
  height = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  crop = null,
  transparent = true,
  opacity = 1,
  alphaTest = 0.1,
  flipX = false,
  renderOrder = 0,
}) {
  // ========================================
  // LOAD ORIGINAL IMAGE
  // ========================================

  const source = useTexture(src);

  const cropX = crop?.[0] ?? 0;
  const cropY = crop?.[1] ?? 0;
  const cropWidth = crop?.[2] ?? 1;
  const cropHeight = crop?.[3] ?? 1;

  // ========================================
  // CREATE INDEPENDENT TEXTURE
  // ========================================

  const texture = useMemo(() => {
    const cloned = source.clone();

    cloned.colorSpace = SRGBColorSpace;

    cloned.wrapS = ClampToEdgeWrapping;
    cloned.wrapT = ClampToEdgeWrapping;

    cloned.anisotropy = 8;

    // Crop image using texture coordinates

    cloned.repeat.set(
      flipX ? -cropWidth : cropWidth,
      cropHeight
    );

    cloned.offset.set(
      flipX ? cropX + cropWidth : cropX,
      1 - cropY - cropHeight
    );

    cloned.needsUpdate = true;

    return cloned;
  }, [
    source,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    flipX,
  ]);

  // ========================================
  // MEMORY CLEANUP
  // ========================================

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  // ========================================
  // RENDER IMAGE IN 3D WORLD
  // ========================================

  return (
    <mesh
      position={position}
      rotation={rotation}
      renderOrder={renderOrder}
    >
      <planeGeometry args={[width, height]} />

      <meshBasicMaterial
        map={texture}
        transparent={transparent}
        opacity={opacity}
        alphaTest={alphaTest}
        side={DoubleSide}
        depthTest={true}
        depthWrite={true}
        toneMapped={false}
      />
    </mesh>
  );
}