import { useEffect, useMemo, useRef } from "react";

import { useFrame } from "@react-three/fiber";

import * as THREE from "three";

import BookPage from "./BookPage";

import {

  createCoverTexture,
  createPageTexture,
  medicalChapters,

} from "./BookTextures";

// ==========================================
// ACTUAL 3D BOOK
// ==========================================

export default function BookModel({ progress }) {

  const bookRef = useRef(null);

  const coverRef = useRef(null);

  const coverTexture = useMemo(
    () => createCoverTexture(),
    []
  );

  const pageTextures = useMemo(
    () => medicalChapters.map(createPageTexture),
    []
  );

  const coverMaterials = useMemo(() => {

    return Array.from({ length: 6 }, (_, index) =>

      new THREE.MeshStandardMaterial({

        color: index === 4 ? "#ffffff" : "#142b40",

        map: index === 4 ? coverTexture : null,

        roughness: 0.65,

        metalness: 0.08,

      })

    );

  }, [coverTexture]);

  // ========================================
  // BOOK OPENING
  // ========================================

  useFrame(() => {

    if (!bookRef.current || !coverRef.current) {
      return;
    }

    const p = progress.current;

    const opening = THREE.MathUtils.smoothstep(
      p,
      0.12,
      0.38
    );

    coverRef.current.rotation.y =
      -Math.PI * opening;

    bookRef.current.position.x =
      -0.75 * (1 - opening);

    bookRef.current.rotation.x =
      -0.08 - opening * 0.12;

    bookRef.current.rotation.y =
      -0.28 + opening * 0.20;

    bookRef.current.rotation.z =
      -0.16 + opening * 0.16;

  });

  // ========================================
  // RESOURCE CLEANUP
  // ========================================

  useEffect(() => {

    return () => {

      coverTexture.dispose();

      pageTextures.forEach((texture) => {
        texture.dispose();
      });

      coverMaterials.forEach((material) => {
        material.dispose();
      });

    };

  }, [coverTexture, pageTextures, coverMaterials]);

  return (

    <group ref={bookRef} position={[-0.75, 0, 0]}>

      {/* ====================================
          BACK COVER
      ===================================== */}

      <mesh position={[0.78, 0, -0.15]}>

        <boxGeometry args={[1.65, 2.3, 0.09]} />

        <meshStandardMaterial
          color="#142b40"
          roughness={0.7}
        />

      </mesh>

      {/* ====================================
          BURGUNDY SPINE
      ===================================== */}

      <mesh position={[0, 0, 0.01]}>

        <boxGeometry args={[0.14, 2.3, 0.35]} />

        <meshStandardMaterial
          color="#651e32"
          roughness={0.7}
        />

      </mesh>

      {/* ====================================
          CREAM PAPER BLOCK
      ===================================== */}

      <mesh position={[0.75, 0, -0.015]}>

        <boxGeometry args={[1.5, 2.15, 0.22]} />

        <meshStandardMaterial
          color="#e3cda7"
          roughness={0.9}
        />

      </mesh>

      {/* Paper edge details */}

      {Array.from({ length: 24 }, (_, index) => (

        <mesh
          key={index}
          position={[
            1.502,
            0,
            -0.12 + index * 0.009
          ]}
        >

          <boxGeometry
            args={[0.003, 2.14, 0.0015]}
          />

          <meshStandardMaterial
            color="#bda47d"
          />

        </mesh>

      ))}

      {/* ====================================
          FLEXIBLE MEDICAL PAGES
      ===================================== */}

      {pageTextures.map((texture, index) => (

        <BookPage

          key={index}

          frontTexture={texture}

          backTexture={
            pageTextures[
              (index + 1) % pageTextures.length
            ]
          }

          progress={progress}

          start={0.40 + index * 0.13}

          end={0.52 + index * 0.13}

          index={index}

        />

      ))}

      {/* ====================================
          FRONT COVER — HINGE
      ===================================== */}

      <group
        ref={coverRef}
        position={[0, 0, 0.19]}
      >

        <mesh
          position={[0.78, 0, 0]}
          material={coverMaterials}
        >

          <boxGeometry
            args={[1.65, 2.3, 0.09]}
          />

        </mesh>

      </group>

      {/* ====================================
          RIBBON BOOKMARKS
      ===================================== */}

      <mesh
        position={[0.32, -1.22, 0]}
        rotation={[0.12, 0, -0.12]}
      >

        <boxGeometry args={[0.10, 0.4, 0.012]} />

        <meshStandardMaterial
          color="#651e32"
          roughness={0.9}
        />

      </mesh>

      <mesh
        position={[0.50, -1.19, -0.03]}
        rotation={[-0.12, 0, 0.12]}
      >

        <boxGeometry args={[0.09, 0.35, 0.012]} />

        <meshStandardMaterial
          color="#244c75"
          roughness={0.9}
        />

      </mesh>

    </group>

  );

}