import { useEffect, useMemo } from "react";

import { useTexture } from "@react-three/drei";

import {
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

// ==========================================
// REUSABLE REALISTIC MATERIAL
// ==========================================

export default function RealisticMaterial({
  texture,
  repeatX = 1,
  repeatY = 1,
  color = "#ffffff",
  roughness = 0.85,
  metalness = 0,
  ...props
}) {
  // ========================================
  // LOAD PHOTOGRAPHIC TEXTURE
  // ========================================

  const source = useTexture(
    `${import.meta.env.BASE_URL}textures/${texture}`
  );

  // ========================================
  // CONFIGURE TEXTURE
  // ========================================

  const map = useMemo(() => {
    const clonedTexture = source.clone();

    clonedTexture.wrapS = RepeatWrapping;

    clonedTexture.wrapT = RepeatWrapping;

    clonedTexture.repeat.set(
      repeatX,
      repeatY
    );

    clonedTexture.colorSpace = SRGBColorSpace;

    clonedTexture.anisotropy = 8;

    clonedTexture.needsUpdate = true;

    return clonedTexture;

  }, [source, repeatX, repeatY]);

  // ========================================
  // MEMORY CLEANUP
  // ========================================

  useEffect(() => {
    return () => {
      map.dispose();
    };
  }, [map]);

  // ========================================
  // THREE.JS MATERIAL
  // ========================================

  return (
    <meshStandardMaterial
      {...props}
      map={map}
      color={color}
      roughness={roughness}
      metalness={metalness}
    />
  );
}