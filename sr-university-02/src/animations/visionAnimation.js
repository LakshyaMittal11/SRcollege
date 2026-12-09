import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin
);

export function initializeVision(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  // ========================================
  // SCROLL ANIMATIONS
  // ========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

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

      const purposeCards =
        section.querySelectorAll(".purpose-card");

      const missionCards =
        section.querySelectorAll(".mission-wrapper");

      const valueCards =
        section.querySelectorAll(".core-value");

      const closing =
        section.querySelector(".vision-closing");

      // ====================================
      // HEADING SPLIT TEXT
      // ====================================

      const split = SplitText.create(heading, {

        type: "words",

        aria: "auto",

      });

      const headingTimeline = gsap.timeline({

        scrollTrigger: {

          trigger: heading,

          start: "top 85%",

          once: true,

        },

      });

      headingTimeline.from(split.words, {

        opacity: 0,

        y: 65,

        rotateX: -35,

        stagger: 0.09,

        duration: 1.1,

        ease: "power4.out",

      });

      headingTimeline.from(intro, {

        opacity: 0,

        y: 25,

        duration: 0.8,

        ease: "power3.out",

      }, "-=0.5");

      // ====================================
      // MEDICAL SYMBOL ANIMATION
      // ====================================

      const symbolTimeline = gsap.timeline({

        scrollTrigger: {

          trigger: symbol,

          start: "top 85%",

          once: true,

        },

      });

      symbolTimeline.from(rings, {

        opacity: 0,

        scale: 0.7,

        transformOrigin: "50% 50%",

        stagger: 0.15,

        duration: 1.1,

        ease: "power3.out",

      });

      // Draw heart outline

      symbolTimeline.fromTo(

        heart,

        {
          drawSVG: "0%",
        },

        {
          drawSVG: "100%",

          duration: 1.5,

          ease: "power2.inOut",
        },

        "-=0.6"

      );

      // Draw heartbeat line

      symbolTimeline.fromTo(

        heartbeat,

        {
          drawSVG: "0%",
        },

        {
          drawSVG: "100%",

          duration: 1.3,

          ease: "power2.inOut",
        },

        "-=0.7"

      );

      symbolTimeline.from(orbit, {

        opacity: 0,

        duration: 0.8,

      }, "-=0.5");

      // ====================================
      // ORBIT ROTATION
      // Only plays while symbol is visible
      // ====================================

      const orbitAnimation = gsap.to(orbit, {

        rotation: 360,

        svgOrigin: "200 200",

        duration: 45,

        repeat: -1,

        ease: "none",

        paused: true,

      });

      ScrollTrigger.create({

        trigger: symbol,

        start: "top bottom",

        end: "bottom top",

        onToggle: (self) => {

          if (self.isActive) {

            orbitAnimation.play();

          } else {

            orbitAnimation.pause();

          }

        },

      });

      // ====================================
      // VISION & MISSION CARDS
      // ====================================

      purposeCards.forEach((card, index) => {

        gsap.from(card, {

          opacity: 0,

          x: index === 0 ? -45 : 45,

          y: 25,

          duration: 1,

          ease: "power3.out",

          scrollTrigger: {

            trigger: card,

            start: "top 88%",

            once: true,

          },

        });

      });

      // ====================================
      // MISSION OBJECTIVES
      // ====================================

      missionCards.forEach((card) => {

        gsap.from(card, {

          opacity: 0,

          y: 45,

          scale: 0.96,

          duration: 0.9,

          ease: "power3.out",

          scrollTrigger: {

            trigger: card,

            start: "top 90%",

            once: true,

          },

        });

      });

      // ====================================
      // CORE VALUES
      // ====================================

      gsap.from(valueCards, {

        opacity: 0,

        y: 40,

        stagger: 0.15,

        duration: 0.9,

        ease: "power3.out",

        scrollTrigger: {

          trigger: section.querySelector(
            ".core-values-grid"
          ),

          start: "top 85%",

          once: true,

        },

      });

      // ====================================
      // CLOSING STATEMENT
      // ====================================

      gsap.from(closing, {

        opacity: 0,

        y: 35,

        duration: 1,

        ease: "power3.out",

        scrollTrigger: {

          trigger: closing,

          start: "top 88%",

          once: true,

        },

      });

      return () => {

        orbitAnimation.kill();

        split.revert();

      };

    }

  );

  // ========================================
  // INTERACTIVE GLASS CARD TILT
  // ========================================

  mm.add(

    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",

    () => {

      const cards =
        section.querySelectorAll(".mission-card");

      const cleanups = [];

      cards.forEach((card) => {

        const wrapper = card.parentElement;

        const rotateX = gsap.quickTo(

          card,

          "rotationX",

          {
            duration: 0.45,

            ease: "power3.out",
          }

        );

        const rotateY = gsap.quickTo(

          card,

          "rotationY",

          {
            duration: 0.45,

            ease: "power3.out",
          }

        );

        function handleMove(event) {

          const rect =
            wrapper.getBoundingClientRect();

          const x =
            (event.clientX - rect.left) /
            rect.width;

          const y =
            (event.clientY - rect.top) /
            rect.height;

          rotateX((0.5 - y) * 8);

          rotateY((x - 0.5) * 8);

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

  return () => {

    mm.revert();

  };

}