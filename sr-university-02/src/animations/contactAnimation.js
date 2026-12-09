import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText
);

export function initializeContact(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  // =========================================
  // SCROLL ANIMATIONS
  // =========================================

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {

      const heading =
        section.querySelector(".contact-heading");

      const intro =
        section.querySelector(".contact-intro");

      const details =
        section.querySelectorAll(".contact-item");

      const form =
        section.querySelector(".contact-form");

      const fields =
        section.querySelectorAll(".form-field");

      const map =
        section.querySelector(".contact-map");

      const orb =
        section.querySelector(".contact-orb");

      // =====================================
      // SPLIT TEXT
      // =====================================

      const split = SplitText.create(heading, {
        type: "words",
        aria: "auto",
      });

      const timeline = gsap.timeline({

        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },

      });

      timeline.from(split.words, {

        opacity: 0,
        y: 60,
        rotateX: -30,
        stagger: 0.08,
        duration: 1,
        ease: "power4.out",

      });

      timeline.from(intro, {

        opacity: 0,
        y: 25,
        duration: 0.8,
        ease: "power3.out",

      }, "-=0.5");

      // =====================================
      // CONTACT DETAILS
      // =====================================

      gsap.from(details, {

        opacity: 0,
        x: -35,
        stagger: 0.15,
        duration: 0.9,
        ease: "power3.out",

        scrollTrigger: {
          trigger: section.querySelector(
            ".contact-information"
          ),
          start: "top 85%",
          once: true,
        },

      });

      // =====================================
      // FORM REVEAL
      // =====================================

      const formTimeline = gsap.timeline({

        scrollTrigger: {
          trigger: form,
          start: "top 85%",
          once: true,
        },

      });

      formTimeline.from(form, {

        opacity: 0,
        y: 50,
        scale: 0.97,
        duration: 0.9,
        ease: "power3.out",

      });

      formTimeline.from(fields, {

        opacity: 0,
        y: 20,
        stagger: 0.08,
        duration: 0.6,
        ease: "power2.out",

      }, "-=0.4");

      // =====================================
      // GOOGLE MAP REVEAL
      // =====================================

      gsap.fromTo(

        map,

        {
          clipPath:
            "inset(15% 10% 15% 10% round 25px)",
        },

        {
          clipPath:
            "inset(0% 0% 0% 0% round 25px)",

          duration: 1.4,
          ease: "power4.inOut",

          scrollTrigger: {
            trigger: map,
            start: "top 85%",
            once: true,
          },

        }

      );

      // =====================================
      // BACKGROUND PARALLAX
      // =====================================

      gsap.to(orb, {

        yPercent: 25,
        xPercent: -10,
        ease: "none",

        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
        },

      });

      return () => {

        split.revert();

      };

    }
  );

  // =========================================
  // MAGNETIC BUTTON
  // =========================================

  mm.add(

    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",

    () => {

      const button =
        section.querySelector(".contact-submit");

      const inner =
        button?.querySelector(".submit-inner");

      if (!button || !inner) return;

      const moveX = gsap.quickTo(inner, "x", {
        duration: 0.45,
        ease: "power3.out",
      });

      const moveY = gsap.quickTo(inner, "y", {
        duration: 0.45,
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

        moveX(x * 0.12);

        moveY(y * 0.2);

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

      return () => {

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

      };

    }

  );

  return () => {

    mm.revert();

  };

}