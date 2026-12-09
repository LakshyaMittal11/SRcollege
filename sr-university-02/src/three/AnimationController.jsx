import * as THREE from "three";

// ==========================================
// FIND CHARACTER BONE
// ==========================================

export function findBone(model, name) {

  let result = null;

  model.traverse((child) => {

    if (child.isBone && child.name === name) {

      result = child;

    }

  });

  return result;

}

// ==========================================
// ALIGN BONE TOWARDS TARGET DIRECTION
// ==========================================

function alignBone(bone, nextBone, direction) {

  if (!bone || !nextBone || !bone.parent) return;

  bone.updateWorldMatrix(true, true);

  const start = bone.getWorldPosition(
    new THREE.Vector3()
  );

  const end = nextBone.getWorldPosition(
    new THREE.Vector3()
  );

  const currentDirection = end
    .sub(start)
    .normalize();

  const targetDirection = direction
    .clone()
    .normalize();

  const correction = new THREE.Quaternion()
    .setFromUnitVectors(
      currentDirection,
      targetDirection
    );

  const worldRotation = bone.getWorldQuaternion(
    new THREE.Quaternion()
  );

  worldRotation.premultiply(correction);

  const parentRotation =
    bone.parent.getWorldQuaternion(
      new THREE.Quaternion()
    );

  bone.quaternion.copy(
    parentRotation.invert().multiply(worldRotation)
  );

  bone.updateWorldMatrix(true, true);

}

// ==========================================
// NATURAL IDLE POSE
// ==========================================

export function applyIdlePose(model) {

  model.updateWorldMatrix(true, true);

  const leftArm = findBone(
    model,
    "Bip01_L_UpperArm"
  );

  const rightArm = findBone(
    model,
    "Bip01_R_UpperArm"
  );

  const leftForearm = findBone(
    model,
    "Bip01_L_Forearm"
  );

  const rightForearm = findBone(
    model,
    "Bip01_R_Forearm"
  );

  const leftHand = findBone(
    model,
    "Bip01_L_Hand"
  );

  const rightHand = findBone(
    model,
    "Bip01_R_Hand"
  );

  // Lower both upper arms

  alignBone(
    leftArm,
    leftForearm,
    new THREE.Vector3(0.12, -1, 0)
  );

  alignBone(
    rightArm,
    rightForearm,
    new THREE.Vector3(-0.12, -1, 0)
  );

  // Slightly bend forearms

  alignBone(
    leftForearm,
    leftHand,
    new THREE.Vector3(0.03, -1, 0.08)
  );

  alignBone(
    rightForearm,
    rightHand,
    new THREE.Vector3(-0.03, -1, 0.08)
  );

  console.log("Natural idle pose applied");

}