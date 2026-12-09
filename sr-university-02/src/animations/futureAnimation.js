import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin,
  MotionPathPlugin
);

export function initializeFuture(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {

      const heading =
        section.querySelector(".future-heading");

      const intro =
        section.querySelector(".future-intro");

      const hero =
        section.querySelector(".future-hero");

      const image =
        hero.querySelector("img");

      const roadmap =
        section.querySelector(".roadmap");

      const path =
        section.querySelector(".journey-path");

      const dot =
        section.querySelector(".journey-dot");

      const steps =
        section.querySelectorAll(".roadmap-card");

      const split = SplitText.create(heading, {
        type: "words",
        aria: "auto",
      });

      // =====================================
      // HEADING REVEAL
      // =====================================

      const introTimeline = gsap.timeline({

        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },

      });

      introTimeline.from(split.words, {

        y: 70,
        opacity: 0,
        rotateX: -35,
        stagger: 0.1,
        duration: 1.1,
        ease: "power4.out",

      });

      introTimeline.from(intro, {

        opacity: 0,
        y: 25,
        duration: 0.8,
        ease: "power3.out",

      }, "-=0.5");

      // =====================================
      // CINEMATIC IMAGE REVEAL
      // =====================================

      gsap.from(hero, {

        clipPath: "inset(20% 15% 20% 15% round 150px)",

        duration: 1.6,

        ease: "power4.inOut",

        scrollTrigger: {
          trigger: hero,
          start: "top 85%",
          once: true,
        },

      });

      // =====================================
      // IMAGE PARALLAX
      // =====================================

      gsap.fromTo(
        image,

        {
          yPercent: -5,
        },

        {
          yPercent: 5,
          ease: "none",

          scrollTrigger: {
            trigger: hero,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        }
      );

      // =====================================
      // ADMISSION ROADMAP
      // =====================================

      const journeyTimeline = gsap.timeline({

        scrollTrigger: {
          trigger: roadmap,
          start: "top 80%",
          end: "bottom 65%",
          scrub: 1,
        },

      });

      journeyTimeline.fromTo(
        path,

        {
          drawSVG: "0%",
        },

        {
          drawSVG: "100%",
          duration: 1,
          ease: "none",
        },

        0
      );

      // =====================================
      // MOTION PATH
      // =====================================

      journeyTimeline.to(dot, {

        motionPath: {
          path: path,
          align: path,
          alignOrigin: [0.5, 0.5],
          autoRotate: false,
        },

        duration: 1,
        ease: "none",

      }, 0);

      // =====================================
      // ROADMAP CARDS
      // =====================================

      steps.forEach((card, index) => {

        gsap.from(card, {

          opacity: 0,

          x: index % 2 === 0 ? -40 : 40,

          y: 30,

          duration: 0.9,

          ease: "power3.out",

          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },

        });

      });

      // =====================================
      // CONTENT REVEAL
      // =====================================

      section.querySelectorAll(".future-reveal")
        .forEach((element) => {

          gsap.from(element, {

            opacity: 0,

            y: 40,

            duration: 1,

            ease: "power3.out",

            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },

          });

        });

      return () => {

        split.revert();

      };

    }
  );

  // =========================================
  // MAGNETIC BUTTONS
  // =========================================

  mm.add(

    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",

    () => {

      const buttons =
        section.querySelectorAll(".magnetic-button");

      const cleanups = [];

      buttons.forEach((button) => {

        const inner =
          button.querySelector(".magnetic-inner");

        if (!inner) return;

        const moveX = gsap.quickTo(inner, "x", {
          duration: 0.5,
          ease: "power3.out",
        });

        const moveY = gsap.quickTo(inner, "y", {
          duration: 0.5,
          ease: "power3.out",
        });

        function handleMove(event) {

          const rect =
            button.getBoundingClientRect();

          const x =
            event.clientX -
            rect.left -
            rect.width / 2;

          const y =
            event.clientY -
            rect.top -
            rect.height / 2;

          moveX(x * 0.18);

          moveY(y * 0.25);

        }

        function handleLeave() {

          moveX(0);

          moveY(0);

        }

        button.addEventListener(
          "pointermove",
          handleMove
        );

        button.addEventListener(
          "pointerleave",
          handleLeave
        );

        cleanups.push(() => {

          button.removeEventListener(
            "pointermove",
            handleMove
          );

          button.removeEventListener(
            "pointerleave",
            handleLeave
          );

          moveX.tween.kill();
          moveY.tween.kill();

          gsap.set(inner, {
            clearProps: "transform",
          });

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