import { useThree } from "@react-three/fiber";

import {
  gsap,
  useGSAP,
} from "../animations/gsapConfig";

import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

// ==========================================
// CAMERA CONFIGURATION
// ==========================================

const SCROLL_DISTANCE = 3200;

const INITIAL_FOV = 55;

const FINAL_FOV = 68;

const INITIAL_POSITION = {
  x: 0,
  y: 2.7,
  z: 18,
};

// ==========================================
// FOUNTAIN CAMERA PATH
// ==========================================

const FOUNTAIN_PATH = [
  { x: 0, z: 4 },
  { x: 1.8, z: 2.5 },
  { x: 3.2, z: 0.5 },
  { x: 3.3, z: -2 },
  { x: 3.2, z: -4.5 },
  { x: 2.2, z: -6.5 },
  { x: 0.8, z: -8 },
];

// ==========================================
// OPTIMIZED CINEMATIC CAMERA CONTROLLER
// ==========================================

export default function CameraController({
  triggerRef,
  leftGate,
  rightGate,
}) {

  // Subscribe only to required properties

  const camera = useThree(
    (state) => state.camera
  );

  const invalidate = useThree(
    (state) => state.invalidate
  );

  useGSAP(
    () => {

      const section = triggerRef.current;

      const left = leftGate.current;

      const right = rightGate.current;

      if (!section || !left || !right) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {

          // ==================================
          // CENTRAL CAMERA ANIMATION STATE
          // ==================================

          const cameraState = {
            x: INITIAL_POSITION.x,
            y: INITIAL_POSITION.y,
            z: INITIAL_POSITION.z,
            fov: INITIAL_FOV,
          };

          // Camera viewing direction

          const target = {
            x: 0,
            y: 2.5,
            z: 0,
          };

          let previousFov = null;

          // ==================================
          // INITIAL GATE SETTINGS
          // ==================================

          gsap.set(left.rotation, {
            y: 0,
          });

          gsap.set(right.rotation, {
            y: 0,
          });

          // ==================================
          // OPTIMIZED CAMERA UPDATE
          // ==================================

          const updateCamera = () => {

            camera.position.set(
              cameraState.x,
              cameraState.y,
              cameraState.z
            );

            camera.lookAt(
              target.x,
              target.y,
              target.z
            );

            // Update projection matrix only
            // when camera FOV actually changes

            if (
              previousFov !== cameraState.fov
            ) {
              camera.fov = cameraState.fov;

              camera.updateProjectionMatrix();

              previousFov = cameraState.fov;
            }

            invalidate();
          };

          // Apply initial camera position

          updateCamera();

          // ==================================
          // OPTIMIZED MASTER TIMELINE
          // ==================================

          const tl = gsap.timeline({
            defaults: {
              ease: "none",
            },

            onUpdate: updateCamera,

            scrollTrigger: {
              trigger: section,

              start: "top top",

              end: `+=${SCROLL_DISTANCE}`,

              pin: true,

              pinSpacing: true,

              // Responsive scroll smoothing

              scrub: 0.8,

              anticipatePin: 1,

              invalidateOnRefresh: true,

              markers: false,
            },
          });

          // ==================================
          // CHAPTER 1
          // NATURAL GATE OPENING
          // ==================================

          tl.addLabel("gateOpening", 0);

          // Open left gate

          tl.to(
            left.rotation,
            {
              y: Math.PI / 2,

              duration: 1.4,

              ease: "power2.inOut",
            },
            "gateOpening"
          );

          // Open right gate

          tl.to(
            right.rotation,
            {
              y: -Math.PI / 2,

              duration: 1.4,

              ease: "power2.inOut",
            },
            "gateOpening"
          );

          // Approach entrance smoothly

          tl.to(
            cameraState,
            {
              z: 15.5,

              duration: 1.4,

              ease: "sine.in",
            },
            "gateOpening"
          );

          // Look inside campus

          tl.to(
            target,
            {
              y: 2.3,

              z: -4,

              duration: 1.4,

              ease: "sine.inOut",
            },
            "gateOpening"
          );

          // ==================================
          // CHAPTER 2
          // ENTER THE CAMPUS
          // ==================================

          tl.addLabel("campusEntry", 1.4);

          // Continuous forward movement

          tl.to(
            cameraState,
            {
              z: 4,

              y: 2.35,

              duration: 2.3,

              ease: "none",
            },
            "campusEntry"
          );

          // Look toward fountain

          tl.to(
            target,
            {
              x: 0,

              y: 1.8,

              z: -2,

              duration: 2.3,

              ease: "sine.inOut",
            },
            "campusEntry"
          );

          // ==================================
          // CHAPTER 3
          // CURVED FOUNTAIN WALKTHROUGH
          // ==================================

          tl.addLabel(
            "fountainJourney",
            3.7
          );

          // Explicit X/Z motion path mapping

          tl.to(
            cameraState,
            {
              motionPath: {
                path: FOUNTAIN_PATH,

                x: "x",

                y: "z",

                curviness: 1,

                autoRotate: false,
              },

              duration: 3.4,

              ease: "none",
            },
            "fountainJourney"
          );

          // Maintain natural camera height

          tl.to(
            cameraState,
            {
              y: 2.45,

              duration: 3.4,

              ease: "sine.inOut",
            },
            "fountainJourney"
          );

          // Focus on fountain

          tl.to(
            target,
            {
              x: 0,

              y: 1.65,

              z: -2,

              duration: 1.3,

              ease: "sine.inOut",
            },
            "fountainJourney"
          );

          // Gradually look toward building

          tl.to(
            target,
            {
              x: 0,

              y: 2.8,

              z: -19,

              duration: 2.1,

              ease: "sine.inOut",
            },
            "fountainJourney+=1.3"
          );

          // ==================================
          // CHAPTER 4
          // UNIVERSITY BUILDING REVEAL
          // ==================================

          tl.addLabel(
            "buildingReveal",
            7.1
          );

          // Approach university building

          tl.to(
            cameraState,
            {
              x: 0,

              y: 3,

              z: -10.5,

              duration: 2.9,

              ease: "sine.out",
            },
            "buildingReveal"
          );

          // Look toward university entrance

          tl.to(
            target,
            {
              x: 0,

              y: 3.2,

              z: -19,

              duration: 2.9,

              ease: "sine.inOut",
            },
            "buildingReveal"
          );

          // Cinematic wide-angle building view

          tl.to(
            cameraState,
            {
              fov: FINAL_FOV,

              duration: 2.9,

              ease: "sine.inOut",
            },
            "buildingReveal"
          );

          // ==================================
          // JOURNEY COMPLETE
          // ==================================

          tl.addLabel(
            "journeyComplete",
            10
          );

        }
      );

      // ======================================
      // GSAP CLEANUP
      // ======================================

      return () => {
        mm.revert();
      };

    },
    {
      dependencies: [
        camera,
        invalidate,
        triggerRef,
        leftGate,
        rightGate,
      ],

      revertOnUpdate: true,
    }
  );

  return null;
}