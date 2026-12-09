import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText
);

export function initializeAbout(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  // ========================================
  // SCROLL ANIMATIONS
  // ========================================

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {

      const heading =
        section.querySelector(".about-heading");

      const intro =
        section.querySelector(".about-intro");

      const media =
        section.querySelector(".about-media");

      const image =
        media.querySelector("img");

      const content =
        section.querySelector(".about-content");

      const points =
        section.querySelectorAll(".about-point");

      const cards =
        section.querySelectorAll(".highlight-wrapper");

      const orb =
        section.querySelector(".about-orb");

      // ====================================
      // SPLIT TEXT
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
      // CINEMATIC IMAGE MASKING
      // ====================================

      gsap.fromTo(

        media,

        {
          clipPath:
            "inset(0% 100% 0% 0% round 25px)",
        },

        {

          clipPath:
            "inset(0% 0% 0% 0% round 25px)",

          duration: 1.5,

          ease: "power4.inOut",

          scrollTrigger: {

            trigger: media,

            start: "top 85%",

            once: true,

          },

        }

      );

      // ====================================
      // IMAGE PARALLAX
      // ====================================

      gsap.fromTo(

        image,

        {
          yPercent: -5,
        },

        {

          yPercent: 5,

          ease: "none",

          scrollTrigger: {

            trigger: media,

            start: "top bottom",

            end: "bottom top",

            scrub: 1.2,

          },

        }

      );

      // ====================================
      // CONTENT REVEAL
      // ====================================

      gsap.from(

        content.querySelectorAll(
          ".eyebrow, h3, p"
        ),

        {

          opacity: 0,

          y: 35,

          stagger: 0.12,

          duration: 0.9,

          ease: "power3.out",

          scrollTrigger: {

            trigger: content,

            start: "top 85%",

            once: true,

          },

        }

      );

      // ====================================
      // INFORMATION POINTS
      // ====================================

      points.forEach((point) => {

        gsap.from(point, {

          opacity: 0,

          x: 25,

          duration: 0.8,

          ease: "power3.out",

          scrollTrigger: {

            trigger: point,

            start: "top 90%",

            once: true,

          },

        });

      });

      // ====================================
      // GLASS CARDS
      // ====================================

      cards.forEach((card) => {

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
      // AMBIENT BACKGROUND
      // ====================================

      gsap.to(orb, {

        yPercent: 25,

        xPercent: -15,

        ease: "none",

        scrollTrigger: {

          trigger: section,

          start: "top bottom",

          end: "bottom top",

          scrub: 1.5,

        },

      });

      return () => {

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
        section.querySelectorAll(".highlight-card");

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

        const wrapper = card.parentElement;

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

  return () => {

    mm.revert();

  };

}