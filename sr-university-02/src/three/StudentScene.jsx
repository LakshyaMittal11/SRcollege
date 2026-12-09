import { Suspense, useRef } from "react";

import { Canvas } from "@react-three/fiber";

import * as THREE from "three";

import CharacterMovement from "./CharacterMovement";

import SceneLighting from "./SceneLighting";

import CameraController from "./CameraController";

import AdaptivePerformance from "./AdaptivePerformance";

import useSceneVisibility from "../hooks/useSceneVisibility";

// ==========================================
// STUDENT 3D SCENE
// ==========================================

export default function StudentScene() {

  const containerRef = useRef(null);

  // ========================================
  // SCENE VISIBILITY
  // ========================================

  const isVisible =
    useSceneVisibility(containerRef);

  return (

    <div

      ref={containerRef}

      style={{

        width: "100%",

        height: "100%",

        position: "relative",

      }}

    >

      <Canvas

        // ==================================
        // SHADOW CONFIGURATION
        // ==================================

        shadows={{

          type: THREE.PCFShadowMap,

        }}

        // ==================================
        // INITIAL PIXEL RATIO
        // AdaptivePerformance will update it
        // ==================================

        dpr={1}

        // ==================================
        // VISIBILITY BASED RENDERING
        // ==================================

        frameloop={

          isVisible ? "always" : "never"

        }

        // ==================================
        // CAMERA CONFIGURATION
        // ==================================

        camera={{

          position: [0, 1.1, 4.5],

          fov: 32,

          near: 0.1,

          far: 50,

        }}

        // ==================================
        // WEBGL CONFIGURATION
        // ==================================

        gl={{

          antialias: true,

          alpha: true,

          powerPreference: "high-performance",

        }}

        style={{

          width: "100%",

          height: "100%",

          background: "transparent",

        }}

        fallback={

          <div>

            Your browser does not support
            3D rendering.

          </div>

        }

      >

        {/* ================================
            ADAPTIVE GPU PERFORMANCE
        ================================= */}

        <AdaptivePerformance
          isVisible={isVisible}
        />

        {/* ================================
            SCENE LIGHTING
        ================================= */}

        <SceneLighting />

        {/* ================================
            GSAP CAMERA CONTROLLER
        ================================= */}

        <CameraController />

        {/* ================================
            STUDENT CHARACTER
        ================================= */}

        <Suspense fallback={null}>

          <CharacterMovement />

        </Suspense>

        {/* ================================
            GROUND SHADOW
        ================================= */}

        <mesh

          rotation={[
            -Math.PI / 2,
            0,
            0
          ]}

          position={[
            0,
            -0.005,
            0
          ]}

          receiveShadow

        >

          <planeGeometry
            args={[5, 5]}
          />

          <shadowMaterial

            transparent

            opacity={0.18}

          />

        </mesh>

      </Canvas>

    </div>

  );

}