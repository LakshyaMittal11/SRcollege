import * as THREE from "three";

// ==========================================
// FIND SKELETON BONES
// ==========================================

function findBone(model, name) {
  let result = null;

  model.traverse((child) => {
    if (child.isBone && child.name === name) {
      result = child;
    }
  });

  return result;
}

// ==========================================
// CREATE PROCEDURAL ANIMATION CONTROLLER
// ==========================================

export function createProceduralMotion(model) {

  model.updateWorldMatrix(true, true);

  const boneNames = {

    pelvis: "Bip01_Pelvis",

    spine: "Bip01_Spine",

    chest: "Bip01_Spine1",

    head: "Bip01_Head",

    neck: "Bip01_Neck",

    leftArm: "Bip01_L_UpperArm",

    rightArm: "Bip01_R_UpperArm",

    leftForearm: "Bip01_L_Forearm",

    rightForearm: "Bip01_R_Forearm",

    leftThigh: "Bip01_L_Thigh",

    rightThigh: "Bip01_R_Thigh",

    leftCalf: "Bip01_L_Calf",

    rightCalf: "Bip01_R_Calf",

    leftFoot: "Bip01_L_Foot",

    rightFoot: "Bip01_R_Foot",

  };

  const bones = {};

  const restPose = {};

  const axes = {};

  // ========================================
  // STORE ORIGINAL BONE TRANSFORMATIONS
  // ========================================

  Object.entries(boneNames).forEach(([key, name]) => {

    const bone = findBone(model, name);

    if (!bone) return;

    bones[key] = bone;

    restPose[key] = bone.quaternion.clone();

    const worldRotation = bone.getWorldQuaternion(
      new THREE.Quaternion()
    );

    worldRotation.invert();

    axes[key] = {

      x: new THREE.Vector3(1, 0, 0)
        .applyQuaternion(worldRotation),

      y: new THREE.Vector3(0, 1, 0)
        .applyQuaternion(worldRotation),

      z: new THREE.Vector3(0, 0, 1)
        .applyQuaternion(worldRotation),

    };

  });

  const rotation = new THREE.Quaternion();

  let walkWeight = 0;

  let walkPhase = 0;

  let elapsed = 0;

  // ========================================
  // ROTATE BONE WITHOUT ACCUMULATING ROTATION
  // ========================================

  function rotateBone(key, x = 0, y = 0, z = 0) {

    const bone = bones[key];

    if (!bone) return;

    bone.quaternion.copy(restPose[key]);

    if (x !== 0) {

      rotation.setFromAxisAngle(axes[key].x, x);

      bone.quaternion.multiply(rotation);

    }

    if (y !== 0) {

      rotation.setFromAxisAngle(axes[key].y, y);

      bone.quaternion.multiply(rotation);

    }

    if (z !== 0) {

      rotation.setFromAxisAngle(axes[key].z, z);

      bone.quaternion.multiply(rotation);

    }

  }

  // ========================================
  // UPDATE ANIMATION
  // ========================================

  function update(delta, animation = "idle") {

    const dt = Math.min(delta, 0.05);

    elapsed += dt;

    // Smooth transition between idle and walk

    const targetWeight =
      animation === "walk" ? 1 : 0;

    walkWeight = THREE.MathUtils.damp(
      walkWeight,
      targetWeight,
      5,
      dt
    );

    const idleWeight = 1 - walkWeight;

    walkPhase += dt * 7;

    const breathing = Math.sin(elapsed * 1.8);

    const sway = Math.sin(elapsed * 0.8);

    const step = Math.sin(walkPhase);

    // ======================================
    // BREATHING AND BODY MOVEMENT
    // ======================================

    rotateBone(
      "spine",
      breathing * 0.012 * idleWeight,
      0,
      sway * 0.012 * idleWeight
    );

    rotateBone(
      "chest",
      breathing * 0.018 * idleWeight,
      step * 0.025 * walkWeight,
      0
    );

    rotateBone(
      "pelvis",
      0,
      step * 0.025 * walkWeight,
      sway * 0.008 * idleWeight
    );

    // ======================================
    // NATURAL HEAD MOVEMENT
    // ======================================

    rotateBone(
      "head",
      Math.sin(elapsed * 0.7) * 0.025,
      Math.sin(elapsed * 0.5) * 0.06,
      sway * 0.015
    );

    // ======================================
    // ARM MOVEMENT
    // ======================================

    rotateBone(
      "leftArm",
      sway * 0.015 * idleWeight
        - step * 0.28 * walkWeight,
      0,
      0
    );

    rotateBone(
      "rightArm",
      -sway * 0.015 * idleWeight
        + step * 0.28 * walkWeight,
      0,
      0
    );

    rotateBone(
      "leftForearm",
      -Math.max(0, -step) * 0.15 * walkWeight,
      0,
      0
    );

    rotateBone(
      "rightForearm",
      -Math.max(0, step) * 0.15 * walkWeight,
      0,
      0
    );

    // ======================================
    // WALKING LEG MOVEMENT
    // ======================================

    rotateBone(
      "leftThigh",
      step * 0.32 * walkWeight
    );

    rotateBone(
      "rightThigh",
      -step * 0.32 * walkWeight
    );

    // Knee bending

    rotateBone(
      "leftCalf",
      Math.max(0, -step) * 0.45 * walkWeight
    );

    rotateBone(
      "rightCalf",
      Math.max(0, step) * 0.45 * walkWeight
    );

    // Foot movement

    rotateBone(
      "leftFoot",
      -step * 0.09 * walkWeight
    );

    rotateBone(
      "rightFoot",
      step * 0.09 * walkWeight
    );

  }

  // ========================================
  // RESTORE ORIGINAL POSE
  // ========================================

  function reset() {

    Object.entries(bones).forEach(([key, bone]) => {

      bone.quaternion.copy(restPose[key]);

    });

  }

  console.log(
    "Procedural animation bones:",
    Object.keys(bones)
  );

  return {

    update,

    reset,

  };

}