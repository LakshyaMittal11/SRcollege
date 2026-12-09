import { useLayoutEffect } from "react";

import { useThree } from "@react-three/fiber";

import * as THREE from "three";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
  requestScrollRefresh
} from "../animations/scrollTriggerManager";

gsap.registerPlugin(ScrollTrigger);

// ==========================================
// CAMERA CONTROLLER
// ==========================================

export default function CameraController() {

  const { camera, invalidate } = useThree();

  useLayoutEffect(() => {

    const section = document.querySelector("#home");

    if (!section) return;

    // ========================================
    // SELECT ANIMATION ELEMENTS
    // ========================================

    const heroContent =
      section.querySelector(".hero-content");

    const storyContent =
      section.querySelector(".story-content");

    const circle =
      section.querySelector(".visual-circle");

    const circleRing =
      section.querySelector(".visual-ring");

    const chapterNumber =
      section.querySelector(".hero-background span");

    const progressBar =
      section.querySelector(".progress-fill");

    const visualCaption =
      section.querySelector(".visual-caption");

    // ========================================
    // SAFETY CHECK
    // ========================================

    if (
      !heroContent ||
      !storyContent ||
      !circle ||
      !circleRing ||
      !chapterNumber ||
      !progressBar ||
      !visualCaption
    ) {

      console.warn(
        "Hero animation elements are missing."
      );

      return;

    }

    // ========================================
    // CAMERA CONFIGURATION
    // ========================================

    const target = new THREE.Vector3(
      0,
      0.9,
      0
    );

    const cameraState = {

      angle: 0,

      distance: 4.5,

      height: 1.1,

      targetY: 0.9,

    };

    // ========================================
    // UPDATE CAMERA POSITION
    // ========================================

    const updateCamera = () => {

      camera.position.set(

        Math.sin(cameraState.angle) *
          cameraState.distance,

        cameraState.height,

        Math.cos(cameraState.angle) *
          cameraState.distance

      );

      target.y = cameraState.targetY;

      camera.lookAt(target);

      invalidate();

    };

    updateCamera();

    // ========================================
    // RESPONSIVE ANIMATION
    // ========================================

    const mm = gsap.matchMedia();

    mm.add(

      "(min-width: 901px) and " +
      "(min-height: 650px) and " +
      "(prefers-reduced-motion: no-preference)",

      () => {

        // ====================================
        // INITIAL STATES
        // ====================================

        gsap.set(heroContent, {

          autoAlpha: 1,

          y: 0,

        });

        gsap.set(storyContent, {

          autoAlpha: 0,

          y: 60,

        });

        gsap.set(progressBar, {

          scaleX: 0,

          transformOrigin: "left center",

        });

        gsap.set(circleRing, {

          scale: 0.92,

          opacity: 0.3,

        });

        // ====================================
        // MASTER SCROLL TIMELINE
        // ====================================

        const tl = gsap.timeline({

          defaults: {

            ease: "none",

          },

          scrollTrigger: {

            id: "student-camera",

            trigger: section,

            start: "top top",

            end: () =>
              `+=${window.innerHeight * 2.5}`,

            pin: true,

            pinSpacing: true,

            scrub: 1,

            anticipatePin: 1,

            invalidateOnRefresh: true,

            markers: false,

          },

          onUpdate: updateCamera,

        });

        // ====================================
        // PHASE 01 — CINEMATIC APPROACH
        // ====================================

        tl.addLabel("approach", 0);

        tl.to(cameraState, {

          angle: Math.PI / 8,

          distance: 4.1,

          height: 1.15,

          duration: 1.2,

        }, "approach");

        tl.to(circle, {

          scale: 1.05,

          duration: 1.2,

        }, "approach");

        tl.to(circleRing, {

          scale: 1.08,

          opacity: 0.65,

          duration: 1.2,

        }, "approach");

        // ====================================
        // PHASE 02 — CHARACTER ROTATION
        // ====================================

        tl.addLabel("rotation", 1.2);

        tl.to(cameraState, {

          angle: Math.PI / 3,

          distance: 3.9,

          height: 1.25,

          targetY: 0.95,

          duration: 1.4,

        }, "rotation");

        tl.to(heroContent, {

          autoAlpha: 0,

          y: -70,

          duration: 0.8,

        }, "rotation");

        tl.to(circle, {

          scale: 1.12,

          duration: 1.4,

        }, "rotation");

        tl.to(visualCaption, {

          autoAlpha: 0,

          y: 10,

          duration: 0.6,

        }, "rotation");

        // ====================================
        // PHASE 03 — STORY REVEAL
        // ====================================

        tl.addLabel("story", 2.1);

        tl.to(storyContent, {

          autoAlpha: 1,

          y: 0,

          duration: 0.9,

        }, "story");

        tl.to(chapterNumber, {

          opacity: 0.45,

          duration: 1,

        }, "story");

        tl.to(cameraState, {

          angle: -Math.PI / 6,

          distance: 3.7,

          height: 1.3,

          targetY: 1,

          duration: 1.6,

        }, 2.6);

        tl.to(circleRing, {

          scale: 1.16,

          opacity: 0.4,

          duration: 1.6,

        }, 2.6);

        // ====================================
        // PHASE 04 — FINAL CAMERA TRANSITION
        // ====================================

        tl.addLabel("finish", 4.2);

        tl.to(cameraState, {

          angle: 0,

          distance: 4.5,

          height: 1.1,

          targetY: 0.9,

          duration: 1.2,

        }, "finish");

        tl.to(circle, {

          scale: 1,

          duration: 1.2,

        }, "finish");

        tl.to(circleRing, {

          scale: 1,

          opacity: 0.3,

          duration: 1.2,

        }, "finish");

        tl.to(visualCaption, {

          autoAlpha: 1,

          y: 0,

          duration: 0.8,

        }, "finish");

        // ====================================
        // SCROLL PROGRESS INDICATOR
        // ====================================

        const totalDuration = tl.duration();

        tl.to(progressBar, {

          scaleX: 1,

          duration: totalDuration,

          ease: "none",

        }, 0);

        // ====================================
        // CENTRALIZED SCROLL REFRESH
        // ====================================

        requestScrollRefresh();

        if (import.meta.env.DEV) {

          console.log(
            "STUDENT CAMERA ANIMATION READY"
          );

        }

        // ====================================
        // RESPONSIVE CLEANUP
        // ====================================

        return () => {

          // Reset camera configuration.
          // GSAP MatchMedia automatically
          // reverts its timeline and triggers.

          Object.assign(cameraState, {

            angle: 0,

            distance: 4.5,

            height: 1.1,

            targetY: 0.9,

          });

          updateCamera();

          // Recalculate layout after pin removal

          requestScrollRefresh();

        };

      }

    );

    // ========================================
    // COMPONENT CLEANUP
    // ========================================

    return () => {

      mm.revert();

    };

  }, [camera, invalidate]);

  return null;

}
