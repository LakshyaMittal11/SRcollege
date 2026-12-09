import { useEffect, useMemo, useRef } from "react";

import { useFrame } from "@react-three/fiber";

import {
  useGLTF,
  useAnimations,
} from "@react-three/drei";

import * as THREE from "three";

import { clone } from "three/addons/utils/SkeletonUtils.js";

import { applyIdlePose } from "./AnimationController";

import { createProceduralMotion } from "./ProceduralMotion";

const MODEL_PATH = "/models/student/student.glb";

// ==========================================
// MAIN STUDENT MODEL
// ==========================================

export default function StudentModel({

  animation = "idle",

  animationRef = null,

}) {

  const group = useRef(null);

  const motionController = useRef(null);

  const reducedMotion = useRef(false);

  const { scene, animations } = useGLTF(MODEL_PATH);

  // ==========================================
  // CLONE AND NORMALIZE MODEL
  // ==========================================

  const { character, normalizedModel } = useMemo(() => {

    const character = clone(scene);

    const model = new THREE.Group();

    model.add(character);

    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);

    const size = box.getSize(new THREE.Vector3());

    const center = box.getCenter(new THREE.Vector3());

    const targetHeight = 1.8;

    const scale =
      size.y > 0 ? targetHeight / size.y : 1;

    model.scale.setScalar(scale);

    model.position.set(

      -center.x * scale,

      -box.min.y * scale,

      -center.z * scale

    );

    return {

      character,

      normalizedModel: model,

    };

  }, [scene]);

  // ==========================================
  // EMBEDDED SKELETAL ANIMATIONS
  // ==========================================

  const { actions, names } = useAnimations(

    animations,

    group

  );

  // ==========================================
  // REDUCED MOTION ACCESSIBILITY
  // ==========================================

  useEffect(() => {

    const media = window.matchMedia(

      "(prefers-reduced-motion: reduce)"

    );

    const updatePreference = () => {

      reducedMotion.current = media.matches;

      if (media.matches) {

        motionController.current?.reset();

      }

    };

    updatePreference();

    media.addEventListener(

      "change",

      updatePreference

    );

    return () => {

      media.removeEventListener(

        "change",

        updatePreference

      );

    };

  }, []);

  // ==========================================
  // MODEL INSPECTION
  // ==========================================

  useEffect(() => {

    let meshCount = 0;

    let boneCount = 0;

    let skinnedMeshCount = 0;

    let triangleCount = 0;

    character.traverse((child) => {

      if (child.isMesh) {

        meshCount++;

        child.castShadow = true;

        child.receiveShadow = false;

        const geometry = child.geometry;

        if (geometry?.index) {

          triangleCount +=
            geometry.index.count / 3;

        } else if (geometry?.attributes?.position) {

          triangleCount +=
            geometry.attributes.position.count / 3;

        }

      }

      if (child.isBone) {

        boneCount++;

      }

      if (child.isSkinnedMesh) {

        skinnedMeshCount++;

      }

    });

    console.table({

      "Total Meshes": meshCount,

      "Total Bones": boneCount,

      "Skinned Meshes": skinnedMeshCount,

      "Total Triangles": Math.floor(triangleCount),

      "Total Animations": animations.length,

      "Is Rigged":
        boneCount > 0 && skinnedMeshCount > 0,

    });

  }, [character, animations]);

  // ==========================================
  // INITIALIZE PROCEDURAL ANIMATION
  // ==========================================

  useEffect(() => {

    if (animations.length > 0) return;

    const originalPose = [];

    character.traverse((child) => {

      if (child.isBone) {

        originalPose.push({

          bone: child,

          quaternion: child.quaternion.clone(),

        });

      }

    });

    if (originalPose.length === 0) {

      console.warn("No skeleton found.");

      return;

    }

    // Convert original pose into natural standing pose

    applyIdlePose(character);

    character.updateWorldMatrix(true, true);

    // Initialize procedural bone movement

    const controller =
      createProceduralMotion(character);

    motionController.current = controller;

    console.log(
      "Procedural motion initialized"
    );

    // ========================================
    // CLEANUP
    // ========================================

    return () => {

      controller.reset();

      motionController.current = null;

      originalPose.forEach(({ bone, quaternion }) => {

        bone.quaternion.copy(quaternion);

      });

      character.updateWorldMatrix(true, true);

    };

  }, [character, animations]);

  // ==========================================
  // PLAY EMBEDDED ANIMATION IF AVAILABLE
  // ==========================================

  useEffect(() => {

    if (names.length === 0) return;

    const selectedAnimation = names.find((name) =>

      name.toLowerCase().includes(

        animation.toLowerCase()

      )

    );

    if (!selectedAnimation) return;

    const action = actions[selectedAnimation];

    if (!action) return;

    action.reset().fadeIn(0.4).play();

    return () => {

      action.stop();

    };

  }, [animation, actions, names]);

  // ==========================================
  // REAL-TIME PROCEDURAL ANIMATION
  // ==========================================

  useFrame((state, delta) => {

    if (reducedMotion.current) return;

    if (!motionController.current) return;

    // Get current animation from CharacterMovement

    const currentAnimation =

      animationRef?.current ?? animation;

    // Update skeleton bones

    motionController.current.update(

      delta,

      currentAnimation

    );

  });

  // ==========================================
  // RENDER CHARACTER
  // ==========================================

  return (

    <group ref={group}>

      <primitive object={normalizedModel} />

    </group>

  );

}

// ==========================================
// PRELOAD AND CACHE GLB MODEL
// ==========================================

useGLTF.preload(MODEL_PATH);