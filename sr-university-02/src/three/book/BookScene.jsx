import { useRef, useLayoutEffect } from "react";

import { Canvas } from "@react-three/fiber";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import BookModel from "./BookModel.jsx";

import BookCamera from "./BookCamera.jsx";

import AdaptivePerformance from "../AdaptivePerformance.jsx";

import useSceneVisibility from "../../hooks/useSceneVisibility.js";

import {
  requestScrollRefresh,
} from "../../animations/scrollTriggerManager.js";

gsap.registerPlugin(ScrollTrigger);

// ==========================================
// MAIN BOOK SCENE
// ==========================================

export default function BookScene() {

  const containerRef = useRef(null);

  const progress = useRef(0);

  const isVisible = useSceneVisibility(containerRef);

  // ========================================
  // GSAP SCROLL ANIMATION
  // ========================================

  useLayoutEffect(() => {

    const section = document.querySelector("#home");

    if (!section) return;

    const heroContent =
      section.querySelector(".hero-content");

    const storyContent =
      section.querySelector(".story-content");

    const circle =
      section.querySelector(".visual-circle");

    const ring =
      section.querySelector(".visual-ring");

    const progressFill =
      section.querySelector(".progress-fill");

    // ======================================
    // REQUIRED ELEMENT VALIDATION
    // ======================================

    if (
      !heroContent ||
      !storyContent ||
      !circle ||
      !ring ||
      !progressFill
    ) {

      console.warn(
        "BOOK SCENE: Required elements not found"
      );

      return;

    }

    const mm = gsap.matchMedia();

    // ======================================
    // DESKTOP CINEMATIC ANIMATION
    // ======================================

    mm.add(

      "(min-width: 901px) and " +
      "(min-height: 650px) and " +
      "(prefers-reduced-motion: no-preference)",

      () => {

        progress.current = 0;

        // ==================================
        // INITIAL HERO CONTENT
        // ==================================

        gsap.set(heroContent, {
          autoAlpha: 1,
          y: 0,
        });

        // ==================================
        // INITIAL SECOND STORY
        // ==================================

        gsap.set(storyContent, {
          autoAlpha: 0,
          y: 50,
        });

        // ==================================
        // INITIAL PROGRESS BAR
        // ==================================

        gsap.set(progressFill, {
          scaleX: 0,
        });

        const state = {
          progress: 0,
        };

        // ==================================
        // MASTER TIMELINE
        // ==================================

        const timeline = gsap.timeline({

          defaults: {
            ease: "none",
          },

          scrollTrigger: {

            id: "book-camera",

            trigger: section,

            start: "top top",

            end: () =>
              `+=${window.innerHeight * 3}`,

            pin: true,

            pinSpacing: true,

            scrub: 1,

            anticipatePin: 1,

            invalidateOnRefresh: true,

            markers: false,

          },

        });

        // ==================================
        // BOOK OPENING AND PAGE TURNING
        // ==================================

        timeline.to(

          state,

          {
            progress: 1,

            duration: 10,

            onUpdate: () => {

              progress.current = state.progress;

            },
          },

          0

        );

        // ==================================
        // BACKGROUND CIRCLE ANIMATION
        // ==================================

        timeline.to(

          circle,

          {
            scale: 1.08,
            duration: 4,
          },

          0

        );

        // ==================================
        // DECORATIVE RING ANIMATION
        // ==================================

        timeline.to(

          ring,

          {
            scale: 1.12,
            opacity: 0.65,
            duration: 4,
          },

          0

        );

        // ==================================
        // FIRST HEADING EXIT
        // ==================================

        timeline.to(

          heroContent,

          {
            autoAlpha: 0,
            y: -60,
            duration: 1,
            ease: "power2.inOut",
          },

          3.5

        );

        // ==================================
        // SECOND HEADING ENTRANCE
        // ==================================

        timeline.to(

          storyContent,

          {
            autoAlpha: 1,
            y: 0,
            duration: 1.2,
            ease: "power2.out",
          },

          4.5

        );

        // ==================================
        // FINAL CIRCLE STATE
        // ==================================

        timeline.to(

          circle,

          {
            scale: 1,
            duration: 2,
          },

          8

        );

        // ==================================
        // FINAL RING STATE
        // ==================================

        timeline.to(

          ring,

          {
            scale: 1,
            opacity: 0.3,
            duration: 2,
          },

          8

        );

        // ==================================
        // SCROLL PROGRESS BAR
        // ==================================

        timeline.to(

          progressFill,

          {
            scaleX: 1,
            duration: 10,
          },

          0

        );

        // ==================================
        // CENTRALIZED SCROLL REFRESH
        // ==================================

        requestScrollRefresh();

        if (import.meta.env.DEV) {

          console.log(
            "3D BOOK ANIMATION READY"
          );

        }

        // ==================================
        // RESPONSIVE CLEANUP
        // ==================================

        return () => {

          progress.current = 0;

          requestScrollRefresh();

        };

      }

    );

    // ======================================
    // MOBILE AND REDUCED MOTION
    // ======================================

    mm.add(

      "(max-width: 900px), " +
      "(max-height: 649px), " +
      "(prefers-reduced-motion: reduce)",

      () => {

        // Display an opened book

        progress.current = 0.38;

        if (import.meta.env.DEV) {

          console.log(
            "3D BOOK STATIC MODE READY"
          );

        }

        return () => {

          progress.current = 0;

        };

      }

    );

    // ======================================
    // COMPONENT CLEANUP
    // ======================================

    return () => {

      mm.revert();

      requestScrollRefresh();

    };

  }, []);

  // ========================================
  // THREE.JS CANVAS
  // ========================================

  return (

    <div

      ref={containerRef}

      style={{
        width: "100%",
        height: "100%",
      }}

    >

      <Canvas

        dpr={1}

        frameloop={
          isVisible ? "always" : "never"
        }

        camera={{
          position: [0.6, 0.3, 5.2],
          fov: 34,
          near: 0.1,
          far: 50,
        }}

        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}

        fallback={

          <p>
            3D book requires WebGL support.
          </p>

        }

        onCreated={() => {

          if (import.meta.env.DEV) {

            console.log(
              "3D BOOK CANVAS CREATED"
            );

          }

        }}

      >

        {/* =================================
            ADAPTIVE PERFORMANCE
        ================================== */}

        <AdaptivePerformance
          isVisible={isVisible}
        />

        {/* =================================
            AMBIENT LIGHT
        ================================== */}

        <ambientLight intensity={0.8} />

        {/* =================================
            HEMISPHERE LIGHT
        ================================== */}

        <hemisphereLight

          args={[
            "#fff1dc",
            "#3c2030",
            1.5
          ]}

        />

        {/* =================================
            MAIN KEY LIGHT
        ================================== */}

        <directionalLight

          position={[4, 5, 6]}

          intensity={3}

          color="#fff0d6"

        />

        {/* =================================
            FILL LIGHT
        ================================== */}

        <directionalLight

          position={[-4, 2, 3]}

          intensity={1.4}

          color="#d6e5ff"

        />

        {/* =================================
            RIM LIGHT
        ================================== */}

        <directionalLight

          position={[1, 3, -4]}

          intensity={2}

          color="#ffbd80"

        />

        {/* =================================
            BOOK CAMERA CONTROLLER
        ================================== */}

        <BookCamera
          progress={progress}
        />

        {/* =================================
            ACTUAL 3D BOOK MODEL
        ================================== */}

        <BookModel
          progress={progress}
        />

      </Canvas>

    </div>

  );

}