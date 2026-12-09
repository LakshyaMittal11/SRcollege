import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export function initializeDiscovery(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {

      const heading =
        section.querySelector(".discovery-heading");

      const cards =
        section.querySelectorAll(".glass-card");

      const intro =
        section.querySelector(".discovery-intro");

      const orb =
        section.querySelector(".discovery-orb");

      const label =
        section.querySelector(".discovery-label");

      const listeners = [];

      // =====================================
      // SPLIT TEXT
      // =====================================

      const split = SplitText.create(heading, {
        type: "words",
        aria: "auto",
      });

      // =====================================
      // HEADING REVEAL TIMELINE
      // =====================================

      const tl = gsap.timeline({

        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },

      });

      tl.from(label, {
        opacity: 0,
        x: -30,
        duration: 0.7,
        ease: "power3.out",
      });

      tl.from(split.words, {
        opacity: 0,
        y: 65,
        rotateX: -35,
        stagger: 0.09,
        duration: 1,
        ease: "power4.out",
      }, "-=0.3");

      tl.from(intro, {
        opacity: 0,
        y: 25,
        duration: 0.8,
        ease: "power3.out",
      }, "-=0.5");

      // =====================================
      // BACKGROUND PARALLAX
      // =====================================

      gsap.to(orb, {

        yPercent: 35,
        xPercent: -15,
        ease: "none",

        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
        },

      });

      // =====================================
      // GLASS CARD REVEAL
      // =====================================

      ScrollTrigger.batch(cards, {

        start: "top 88%",
        once: true,

        onEnter(batch) {

          gsap.from(batch, {

            opacity: 0,
            y: 70,
            scale: 0.96,
            stagger: 0.15,
            duration: 1.1,
            ease: "power3.out",

          });

        },

      });

      // =====================================
      // IMAGE REVEAL + PARALLAX
      // =====================================

      cards.forEach((card) => {

        const media =
          card.querySelector(".card-media");

        const image =
          card.querySelector("img");

        gsap.from(media, {

          clipPath: "inset(15% 8% 15% 8% round 16px)",

          duration: 1.3,

          ease: "power3.out",

          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true,
          },

        });

        gsap.fromTo(image,

          { yPercent: -5 },

          {
            yPercent: 5,
            ease: "none",

            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          }

        );

      });

      // =====================================
      // CLEANUP
      // =====================================

      return () => {

        split.revert();

        listeners.forEach((cleanup) => {
          cleanup();
        });

      };

    }
  );

  // =========================================
  // DESKTOP MOUSE INTERACTION
  // =========================================

  mm.add(

    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",

    () => {

      const cards =
        section.querySelectorAll(".glass-card");

      const cleanups = [];

      cards.forEach((card) => {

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

          const rect =
            card.getBoundingClientRect();

          const x =
            (event.clientX - rect.left) /
            rect.width;

          const y =
            (event.clientY - rect.top) /
            rect.height;

          rotateX((0.5 - y) * 8);

          rotateY((x - 0.5) * 8);

          scale(1.015);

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

        card.addEventListener(
          "pointermove",
          handleMove
        );

        card.addEventListener(
          "pointerleave",
          handleLeave
        );

        cleanups.push(() => {

          card.removeEventListener(
            "pointermove",
            handleMove
          );

          card.removeEventListener(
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

        cleanups.forEach((cleanup) => {
          cleanup();
        });

      };

    }

  );

  return () => {
    mm.revert();
  };

}