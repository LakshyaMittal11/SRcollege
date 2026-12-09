import {
  gsap,
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin,
  MorphSVGPlugin,
  MotionPathPlugin,
} from "./gsap.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

const activeSections = new WeakMap();

// ==========================================
// MEDICAL SYMBOL PATHS
// ==========================================

const SYMBOLS = {

  heart: `
    M200 285
    C170 255 110 220 115 175
    C120 125 175 120 200 160
    C225 120 280 125 285 175
    C290 220 230 255 200 285
    Z
  `,

  cross: `
    M175 115
    H225
    V175
    H285
    V225
    H225
    V285
    H175
    V225
    H115
    V175
    H175
    Z
  `,

  shield: `
    M200 105
    L285 140
    V205
    C285 255 245 290 200 310
    C155 290 115 255 115 205
    V140
    Z
  `,

};

// ==========================================
// INITIALIZE VISION
// ==========================================

export function initializeVision(section) {

  if (!section) return () => {};

  if (activeSections.has(section)) {

    return activeSections.get(section);

  }

  const mm = gsap.matchMedia();

  let disposed = false;

  // ========================================
  // DOM ELEMENTS
  // ========================================

  const heading =
    section.querySelector(".vision-heading");

  const intro =
    section.querySelector(".vision-intro");

  const symbol =
    section.querySelector(".purpose-symbol");

  const heart =
    section.querySelector(".heart-path");

  const heartbeat =
    section.querySelector(".heartbeat-path");

  const rings =
    section.querySelectorAll(".symbol-ring");

  const orbit =
    section.querySelector(".symbol-orbit");

  const orbitPath =
    section.querySelector(".motion-orbit-path");

  const particles =
    section.querySelectorAll(".motion-particle");

  const symbolLabel =
    section.querySelector(".symbol-state-label");

  const purposeCards =
    section.querySelectorAll(".purpose-card");

  const missionCards =
    section.querySelectorAll(".mission-wrapper");

  const valueCards =
    section.querySelectorAll(".core-value");

  const missionStatement =
    section.querySelector(".mission-statement");

  const closing =
    section.querySelector(".vision-closing");

  const orbs =
    section.querySelectorAll(".vision-orb");

  // ========================================
  // MAIN ANIMATION SYSTEM
  // ========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      const splits = [];

      const ambientAnimations = [];

      // ====================================
      // REUSABLE HEADING REVEAL
      // ====================================

      function revealHeading(element, id) {

        if (!element) return null;

        const split = SplitText.create(

          element,

          {

            type: "words",

            aria: "auto",

          }

        );

        splits.push(split);

        const timeline = gsap.timeline({

          scrollTrigger: {

            id,

            trigger: element,

            start: "top 88%",

            once: true,

          },

        });

        timeline.from(split.words, {

          autoAlpha: 0,

          y: 55,

          rotationX: -30,

          transformOrigin: "50% 100%",

          stagger: 0.075,

          duration: 1.1,

          ease: "premium",

        });

        return timeline;

      }

      // ====================================
      // MAIN HEADING
      // ====================================

      const headingTimeline = revealHeading(

        heading,

        "vision-main-heading"

      );

      if (headingTimeline && intro) {

        headingTimeline.from(

          intro,

          {

            autoAlpha: 0,

            y: 25,

            duration: 0.85,

            ease: "premium",

          },

          "-=0.5"

        );

      }

      // ====================================
      // MEDICAL SYMBOL INTRO
      // ====================================

      if (symbol) {

        const symbolTimeline = gsap.timeline({

          scrollTrigger: {

            id: "vision-symbol-intro",

            trigger: symbol,

            start: "top 88%",

            once: true,

          },

        });

        if (rings.length) {

          symbolTimeline.from(rings, {

            autoAlpha: 0,

            scale: 0.65,

            transformOrigin: "50% 50%",

            stagger: 0.12,

            duration: 1.2,

            ease: "premium",

          });

        }

        if (heartbeat) {

          symbolTimeline.fromTo(

            heartbeat,

            {

              drawSVG: "0%",

            },

            {

              drawSVG: "100%",

              duration: 1.5,

              ease: "power2.inOut",

            },

            0.3

          );

        }

        if (heart) {

          symbolTimeline.fromTo(

            heart,

            {

              opacity: 0,

            },

            {

              opacity: 1,

              duration: 1.2,

              ease: "power2.out",

            },

            0.2

          );

        }

        if (orbit) {

          symbolTimeline.from(

            orbit,

            {

              autoAlpha: 0,

              duration: 0.8,

            },

            0.7

          );

        }

      }

      // ====================================
      // SCROLL CONTROLLED MORPH SVG
      // ====================================

      if (symbol && heart) {

        let currentState = "";

        function updateSymbolLabel(text) {

          if (
            !symbolLabel ||
            currentState === text
          ) return;

          currentState = text;

          symbolLabel.textContent = text;

        }

        const morphTimeline = gsap.timeline({

          defaults: {

            ease: "none",

          },

          scrollTrigger: {

            id: "vision-medical-morph",

            trigger: symbol,

            start: "top 75%",

            end: "bottom 25%",

            scrub: 1.2,

            invalidateOnRefresh: true,

          },

          onUpdate: function () {

            const progress = this.progress();

            if (progress < 0.33) {

              updateSymbolLabel("COMPASSION");

            } else if (progress < 0.66) {

              updateSymbolLabel("HEALTHCARE");

            } else {

              updateSymbolLabel("RESPONSIBILITY");

            }

          },

        });

        // Heart → Medical Cross

        morphTimeline.to(heart, {

          morphSVG: {

            shape: SYMBOLS.cross,

          },

          duration: 1.5,

        });

        // Medical Cross → Shield

        morphTimeline.to(heart, {

          morphSVG: {

            shape: SYMBOLS.shield,

          },

          duration: 1.5,

        });

        // Shield → Heart

        morphTimeline.to(heart, {

          morphSVG: {

            shape: SYMBOLS.heart,

          },

          duration: 1.5,

        });

        updateSymbolLabel("COMPASSION");

      }

      // ====================================
      // ORBIT ROTATION
      // ====================================

      if (orbit) {

        const orbitAnimation = gsap.to(

          orbit,

          {

            rotation: 360,

            svgOrigin: "200 200",

            duration: 45,

            repeat: -1,

            ease: "none",

            paused: true,

          }

        );

        ambientAnimations.push(orbitAnimation);

      }

      // ====================================
      // MOTION PATH PARTICLES
      // ====================================

      if (orbitPath && particles.length) {

        particles.forEach((particle, index) => {

          const particleAnimation = gsap.to(

            particle,

            {

              duration: 16,

              repeat: -1,

              ease: "none",

              paused: true,

              motionPath: {

                path: orbitPath,

                align: orbitPath,

                alignOrigin: [0.5, 0.5],

                autoRotate: false,

                start: index / particles.length,

                end: 1 + index / particles.length,

              },

            }

          );

          ambientAnimations.push(

            particleAnimation

          );

        });

      }

      // ====================================
      // HEARTBEAT PULSE
      // ====================================

      if (heartbeat) {

        const heartbeatAnimation = gsap.to(

          heartbeat,

          {

            strokeOpacity: 0.45,

            duration: 1.2,

            repeat: -1,

            yoyo: true,

            ease: "sine.inOut",

            paused: true,

          }

        );

        ambientAnimations.push(

          heartbeatAnimation

        );

      }

      // ====================================
      // OFFSCREEN ANIMATION MANAGEMENT
      // ====================================

      let symbolVisible = false;

      function updateAmbientAnimations() {

        const shouldPlay =

          symbolVisible &&
          !document.hidden;

        ambientAnimations.forEach((animation) => {

          if (shouldPlay) {

            animation.play();

          } else {

            animation.pause();

          }

        });

      }

      if (symbol) {

        ScrollTrigger.create({

          id: "vision-symbol-visibility",

          trigger: symbol,

          start: "top bottom",

          end: "bottom top",

          onToggle(self) {

            symbolVisible = self.isActive;

            updateAmbientAnimations();

          },

          onRefresh(self) {

            symbolVisible = self.isActive;

            updateAmbientAnimations();

          },

        });

      }

      document.addEventListener(

        "visibilitychange",

        updateAmbientAnimations

      );

      // ====================================
      // VISION AND MISSION CARDS
      // ====================================

      purposeCards.forEach((card, index) => {

        const timeline = gsap.timeline({

          scrollTrigger: {

            id: `vision-purpose-${index}`,

            trigger: card,

            start: "top 90%",

            once: true,

          },

        });

        timeline.from(card, {

          autoAlpha: 0,

          x: index === 0 ? -30 : 30,

          y: 25,

          duration: 1.1,

          ease: "premium",

        });

        const paths = card.querySelectorAll(

          ".purpose-icon svg path, .purpose-icon svg circle"

        );

        if (paths.length) {

          timeline.from(

            paths,

            {

              drawSVG: "0%",

              duration: 1,

              stagger: 0.1,

              ease: "power2.inOut",

            },

            "-=0.65"

          );

        }

      });

      // ====================================
      // MISSION HEADING
      // ====================================

      revealHeading(

        section.querySelector(".mission-heading h2"),

        "vision-mission-heading"

      );

      // ====================================
      // MISSION CARDS
      // ====================================

      missionCards.forEach((wrapper, index) => {

        const timeline = gsap.timeline({

          scrollTrigger: {

            id: `vision-mission-card-${index}`,

            trigger: wrapper,

            start: "top 92%",

            once: true,

          },

        });

        timeline.from(wrapper, {

          autoAlpha: 0,

          y: 45,

          scale: 0.96,

          duration: 0.9,

          delay: (index % 3) * 0.08,

          ease: "premium",

        });

        const paths = wrapper.querySelectorAll(

          ".mission-icon svg path, .mission-icon svg circle, .mission-icon svg rect"

        );

        if (paths.length) {

          timeline.from(

            paths,

            {

              drawSVG: "0%",

              duration: 0.9,

              stagger: 0.08,

              ease: "power2.inOut",

            },

            "-=0.5"

          );

        }

        const line = wrapper.querySelector(

          ".mission-line"

        );

        if (line) {

          timeline.from(

            line,

            {

              scaleX: 0,

              transformOrigin: "left center",

              duration: 0.7,

              ease: "premium",

            },

            "-=0.4"

          );

        }

      });

      // ====================================
      // FINAL MISSION STATEMENT
      // ====================================

      if (missionStatement) {

        gsap.from(missionStatement, {

          autoAlpha: 0,

          y: 40,

          duration: 1,

          ease: "premium",

          scrollTrigger: {

            id: "vision-mission-statement",

            trigger: missionStatement,

            start: "top 90%",

            once: true,

          },

        });

      }

      // ====================================
      // CORE VALUES HEADING
      // ====================================

      revealHeading(

        section.querySelector(".core-values-heading h2"),

        "vision-core-heading"

      );

      // ====================================
      // CORE VALUES
      // ====================================

      valueCards.forEach((card, index) => {

        const timeline = gsap.timeline({

          scrollTrigger: {

            id: `vision-core-value-${index}`,

            trigger: card,

            start: "top 90%",

            once: true,

          },

        });

        timeline.from(card, {

          autoAlpha: 0,

          y: 35,

          duration: 0.9,

          ease: "premium",

        });

        const icon = card.querySelector(".core-icon");

        if (icon) {

          timeline.from(

            icon,

            {

              scale: 0.65,

              rotation: -15,

              duration: 0.8,

              ease: "back.out(1.4)",

            },

            0

          );

        }

      });

      // ====================================
      // CLOSING STATEMENT
      // ====================================

      if (closing) {

        const timeline = revealHeading(

          closing.querySelector("h2"),

          "vision-closing-heading"

        );

        const link = closing.querySelector(

          ".vision-link"

        );

        if (timeline && link) {

          timeline.from(

            link,

            {

              autoAlpha: 0,

              y: 20,

              duration: 0.7,

              ease: "premium",

            },

            "-=0.4"

          );

        }

      }

      // ====================================
      // CLEANUP
      // ====================================

      return () => {

        document.removeEventListener(

          "visibilitychange",

          updateAmbientAnimations

        );

        ambientAnimations.forEach((animation) => {

          animation.kill();

        });

        splits.forEach((split) => {

          split.revert();

        });

        if (symbolLabel) {

          symbolLabel.textContent = "COMPASSION";

        }

      };

    }

  );

  // ========================================
  // DESKTOP BACKGROUND PARALLAX
  // ========================================

  mm.add(

    "(min-width: 901px) and (prefers-reduced-motion: no-preference)",

    () => {

      orbs.forEach((orb, index) => {

        gsap.to(orb, {

          yPercent: index === 0 ? 20 : -20,

          xPercent: index === 0 ? 10 : -10,

          ease: "none",

          scrollTrigger: {

            id: `vision-orb-${index}`,

            trigger: section,

            start: "top bottom",

            end: "bottom top",

            scrub: 1.5,

          },

        });

      });

    }

  );

  // ========================================
  // INTERACTIVE GLASS CARD TILT
  // ========================================

  mm.add(

    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",

    () => {

      const cleanups = [];

      missionCards.forEach((wrapper) => {

        const card = wrapper.querySelector(

          ".mission-card"

        );

        if (!card) return;

        const rotateX = gsap.quickTo(

          card,

          "rotationX",

          {

            duration: 0.5,

            ease: "power3.out",

          }

        );

        const rotateY = gsap.quickTo(

          card,

          "rotationY",

          {

            duration: 0.5,

            ease: "power3.out",

          }

        );

        const scale = gsap.quickTo(

          card,

          "scale",

          {

            duration: 0.5,

            ease: "power3.out",

          }

        );

        function handleMove(event) {

          if (event.pointerType !== "mouse") {

            return;

          }

          const rect =

            wrapper.getBoundingClientRect();

          if (!rect.width || !rect.height) {

            return;

          }

          const x = gsap.utils.clamp(

            0,

            1,

            (event.clientX - rect.left) /

              rect.width

          );

          const y = gsap.utils.clamp(

            0,

            1,

            (event.clientY - rect.top) /

              rect.height

          );

          rotateX((0.5 - y) * 8);

          rotateY((x - 0.5) * 8);

          scale(1.025);

          card.style.setProperty(

            "--mouse-x",

            `${x * 100}%`

          );

          card.style.setProperty(

            "--mouse-y",

            `${y * 100}%`

          );

          card.style.setProperty(

            "--glow-opacity",

            "1"

          );

        }

        function handleLeave() {

          rotateX(0);

          rotateY(0);

          scale(1);

          card.style.setProperty(

            "--glow-opacity",

            "0"

          );

        }

        wrapper.addEventListener(

          "pointermove",

          handleMove

        );

        wrapper.addEventListener(

          "pointerleave",

          handleLeave

        );

        cleanups.push(() => {

          wrapper.removeEventListener(

            "pointermove",

            handleMove

          );

          wrapper.removeEventListener(

            "pointerleave",

            handleLeave

          );

          rotateX.tween.kill();

          rotateY.tween.kill();

          scale.tween.kill();

          gsap.set(card, {

            clearProps: "transform",

          });

          card.style.removeProperty("--mouse-x");

          card.style.removeProperty("--mouse-y");

          card.style.removeProperty("--glow-opacity");

        });

      });

      return () => {

        cleanups.forEach((cleanup) => cleanup());

      };

    }

  );

  // ========================================
  // REFRESH
  // ========================================

  requestScrollRefresh();

  // ========================================
  // FINAL CLEANUP
  // ========================================

  function cleanup() {

    if (disposed) return;

    disposed = true;

    mm.revert();

    activeSections.delete(section);

  }

  activeSections.set(section, cleanup);

  if (import.meta.env.DEV) {

    console.log(

      "ROYAL SAPPHIRE VISION ANIMATION READY"

    );

  }

  return cleanup;

}

export default initializeVision;