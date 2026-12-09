import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin
);

export function initializeCompassion(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {

      const heading =
        section.querySelector(".compassion-heading");

      const intro =
        section.querySelector(".compassion-intro");

      const hero =
        section.querySelector(".hospital-hero");

      const heartbeat =
        section.querySelector(".heartbeat-path");

      const stats =
        section.querySelectorAll(".stat-item");

      const facilities =
        section.querySelectorAll(".facility-row");

      // ======================================
      // SPLIT TEXT
      // ======================================

      const split = SplitText.create(heading, {
        type: "words",
        aria: "auto",
      });

      // ======================================
      // HEADING ANIMATION
      // ======================================

      const introTimeline = gsap.timeline({

        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },

      });

      introTimeline.from(split.words, {

        y: 60,
        opacity: 0,
        rotateX: -30,
        stagger: 0.08,
        duration: 1,
        ease: "power4.out",

      });

      introTimeline.from(intro, {

        y: 25,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",

      }, "-=0.5");

      // ======================================
      // HEARTBEAT SVG ANIMATION
      // ======================================

      gsap.from(heartbeat, {

        drawSVG: "0%",

        ease: "none",

        scrollTrigger: {

          trigger: ".heartbeat-container",
          start: "top 90%",
          end: "bottom 50%",
          scrub: 1,

        },

      });

      // ======================================
      // HOSPITAL HERO IMAGE REVEAL
      // ======================================

      gsap.from(hero, {

        clipPath: "inset(12% 10% 12% 10% round 30px)",

        opacity: 0,

        duration: 1.5,

        ease: "power3.out",

        scrollTrigger: {

          trigger: hero,
          start: "top 85%",
          once: true,

        },

      });

      // ======================================
      // GLASS PANEL REVEAL
      // ======================================

      gsap.from(stats, {

        y: 35,

        opacity: 0,

        stagger: 0.15,

        duration: 0.9,

        ease: "power3.out",

        scrollTrigger: {

          trigger: section.querySelector(".hospital-stats"),

          start: "top 90%",

          once: true,

        },

      });

      // ======================================
      // ANIMATED COUNTERS
      // ======================================

      section.querySelectorAll("[data-count]")
        .forEach((element) => {

          const value = Number(element.dataset.count);

          const counter = {
            number: 0,
          };

          gsap.to(counter, {

            number: value,

            duration: 2,

            ease: "power2.out",

            scrollTrigger: {

              trigger: element,
              start: "top 90%",
              once: true,

            },

            onUpdate() {

              element.textContent =
                Math.round(counter.number);

            },

          });

        });

      // ======================================
      // FACILITY ANIMATIONS
      // ======================================

      facilities.forEach((facility) => {

        const media =
          facility.querySelector(".facility-media");

        const image =
          facility.querySelector("img");

        const content =
          facility.querySelector(".facility-content");

        const elements =
          content.querySelectorAll(
            ".facility-number, h3, p, .facility-tag"
          );

        const timeline = gsap.timeline({

          scrollTrigger: {

            trigger: facility,

            start: "top 80%",

            once: true,

          },

        });

        timeline.from(media, {

          clipPath: "inset(0% 100% 0% 0% round 24px)",

          duration: 1.3,

          ease: "power4.inOut",

        });

        timeline.from(elements, {

          opacity: 0,

          y: 35,

          stagger: 0.12,

          duration: 0.8,

          ease: "power3.out",

        }, "-=0.6");

        // Image parallax

        gsap.fromTo(

          image,

          {
            yPercent: -5,
          },

          {

            yPercent: 5,

            ease: "none",

            scrollTrigger: {

              trigger: facility,

              start: "top bottom",

              end: "bottom top",

              scrub: 1.2,

            },

          }

        );

      });

      // ======================================
      // CLEANUP
      // ======================================

      return () => {

        split.revert();

        section.querySelectorAll("[data-count]")
          .forEach((element) => {

            element.textContent =
              element.dataset.count;

          });

      };

    }
  );

  return () => {

    mm.revert();

  };

}