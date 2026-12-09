import {
  gsap,
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin,
  MotionPathPlugin,
  CustomEase,
} from "./gsap.js";

import {
  initializeMedicalUniverse,
} from "./medicalUniverse.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

// ==========================================
// CUSTOM EASING
// ==========================================

CustomEase.create(
  "hospitalCinematic",
  "0.76, 0, 0.24, 1"
);

// ==========================================
// INITIALIZE COMPASSION
// ==========================================

export function initializeCompassion(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  const destroyUniverse =
    initializeMedicalUniverse(section);

  const heading =
    section.querySelector(".compassion-heading");

  const intro =
    section.querySelector(".compassion-intro");

  const hero =
    section.querySelector(".hospital-hero");

  const heroImage =
    hero?.querySelector("img");

  const heartbeat =
    section.querySelector(".heartbeat-path");

  const heartbeatContainer =
    section.querySelector(".heartbeat-container");

  const heartbeatDot =
    section.querySelector(".heartbeat-dot");

  const stats =
    section.querySelectorAll(".stat-item");

  const statsContainer =
    section.querySelector(".hospital-stats");

  const gallery =
    section.querySelector(".hospital-gallery");

  const cards = gsap.utils.toArray(
    ".hospital-card",
    section
  );

  const contents = gsap.utils.toArray(
    ".hospital-story",
    section
  );

  const progress =
    section.querySelector(".hospital-progress-fill");

  const closing =
    section.querySelector(".compassion-closing");

  let disposed = false;

  // ========================================
  // COMMON SCROLL ANIMATIONS
  // ========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      let split = null;

      const counters = [];

      // ====================================
      // HEADING REVEAL
      // ====================================

      if (heading) {

        split = SplitText.create(heading, {

          type: "words",

          aria: "auto",

        });

        const headingTimeline =
          gsap.timeline({

            scrollTrigger: {

              trigger: heading,

              start: "top 85%",

              once: true,

            },

          });

        headingTimeline.from(split.words, {

          yPercent: 100,

          rotationX: -45,

          opacity: 0,

          transformOrigin: "50% 100%",

          stagger: 0.075,

          duration: 1.15,

          ease: "hospitalCinematic",

        });

        if (intro) {

          headingTimeline.from(intro, {

            y: 25,

            opacity: 0,

            duration: 0.8,

            ease: "power3.out",

          }, "-=0.4");

        }

      }

      // ====================================
      // DRAW HEARTBEAT
      // ====================================

      if (heartbeat && heartbeatContainer) {

        gsap.fromTo(

          heartbeat,

          {
            drawSVG: "0%",
          },

          {

            drawSVG: "100%",

            ease: "none",

            scrollTrigger: {

              trigger: heartbeatContainer,

              start: "top 90%",

              end: "bottom 45%",

              scrub: 1,

            },

          }

        );

      }

      // ====================================
      // HEARTBEAT MOTION PATH
      // ====================================

      let pulseAnimation = null;

      let pulseTrigger = null;

      function syncPulse() {

        if (
          pulseTrigger?.isActive &&
          !document.hidden
        ) {

          pulseAnimation?.play();

        } else {

          pulseAnimation?.pause();

        }

      }

      if (heartbeatDot && heartbeat) {

        pulseAnimation = gsap.to(

          heartbeatDot,

          {

            motionPath: {

              path: heartbeat,

              align: heartbeat,

              alignOrigin: [0.5, 0.5],

              autoRotate: false,

            },

            duration: 5,

            repeat: -1,

            ease: "none",

            paused: true,

          }

        );

        pulseTrigger = ScrollTrigger.create({

          trigger: heartbeatContainer,

          start: "top bottom",

          end: "bottom top",

          onToggle: syncPulse,

        });

        document.addEventListener(

          "visibilitychange",

          syncPulse

        );

        syncPulse();

      }

      // ====================================
      // CINEMATIC HOSPITAL HERO
      // ====================================

      if (hero) {

        gsap.fromTo(

          hero,

          {

            clipPath:
              "inset(8% 12% 8% 12% round 100px)",

          },

          {

            clipPath:
              "inset(0% 0% 0% 0% round 24px)",

            duration: 1.7,

            ease: "hospitalCinematic",

            scrollTrigger: {

              trigger: hero,

              start: "top 85%",

              once: true,

            },

          }

        );

      }

      if (heroImage) {

        gsap.fromTo(

          heroImage,

          {
            scale: 1.15,
          },

          {

            scale: 1,

            ease: "none",

            scrollTrigger: {

              trigger: hero,

              start: "top bottom",

              end: "bottom top",

              scrub: 1.3,

            },

          }

        );

      }

      // ====================================
      // STATISTICS REVEAL
      // ====================================

      if (stats.length && statsContainer) {

        gsap.from(stats, {

          y: 30,

          opacity: 0,

          stagger: 0.12,

          duration: 0.85,

          ease: "power3.out",

          scrollTrigger: {

            trigger: statsContainer,

            start: "top 95%",

            once: true,

          },

        });

      }

      // ====================================
      // ANIMATED COUNTERS
      // ====================================

      section.querySelectorAll("[data-count]")
        .forEach((element) => {

          const value =
            Number(element.dataset.count);

          if (!Number.isFinite(value)) return;

          const original =
            element.textContent;

          counters.push({
            element,
            original,
          });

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

      // ====================================
      // CLOSING QUOTE
      // ====================================

      if (closing) {

        gsap.from(

          closing.querySelectorAll(
            ".quote-mark, p, .closing-label"
          ),

          {

            y: 35,

            opacity: 0,

            stagger: 0.18,

            duration: 1,

            ease: "power3.out",

            scrollTrigger: {

              trigger: closing,

              start: "top 85%",

              once: true,

            },

          }

        );

      }

      return () => {

        split?.revert();

        pulseAnimation?.kill();

        pulseTrigger?.kill();

        document.removeEventListener(
          "visibilitychange",
          syncPulse
        );

        counters.forEach(
          ({ element, original }) => {

            element.textContent = original;

          }
        );

      };

    }

  );

  // ========================================
  // DESKTOP 3D STACKED GALLERY
  // ========================================

  mm.add(

    "(min-width: 901px) and " +
    "(min-height: 720px) and " +
    "(prefers-reduced-motion: no-preference)",

    () => {

      if (
        !gallery ||
        !cards.length ||
        cards.length !== contents.length
      ) return;

      gallery.classList.add("is-cinematic");

      const count = cards.length;

      // ====================================
      // INITIAL 3D STACK
      // ====================================

      gsap.set(cards, {

        transformPerspective: 1400,

        transformOrigin: "left center",

        rotation: gsap.utils.distribute({

          base: -4,

          amount: 12,

          from: "start",

        }),

        y: (index) => index * 12,

        x: (index) => index * 8,

        scale: (index) => 1 - index * 0.035,

        zIndex: (index) => count - index,

        autoAlpha: 1,

      });

      gsap.set(contents, {

        autoAlpha: 0,

        y: 35,

      });

      gsap.set(contents[0], {

        autoAlpha: 1,

        y: 0,

      });

      if (progress) {

        gsap.set(progress, {

          scaleX: 1 / count,

          transformOrigin: "left center",

        });

      }

      // ====================================
      // MASTER SCROLL TIMELINE
      // ====================================

      const timeline = gsap.timeline({

        defaults: {

          ease: "none",

        },

        scrollTrigger: {

          id: "hospital-cinematic-gallery",

          trigger: gallery,

          start: "top top",

          end: () =>

            `+=${window.innerHeight * count * 0.85}`,

          pin: true,

          pinSpacing: true,

          scrub: 1,

          anticipatePin: 1,

          invalidateOnRefresh: true,

          markers: false,

        },

      });

      // ====================================
      // PEEL EACH HOSPITAL CARD
      // ====================================

      cards.forEach((card, index) => {

        const position = index * 2;

        const image =
          card.querySelector("img");

        // Bring current image into focus

        timeline.to(card, {

          rotation: 0,

          rotationX: 0,

          rotationY: 0,

          x: 0,

          y: 0,

          scale: 1,

          duration: 0.45,

          ease: "power2.out",

        }, position);

        if (image) {

          timeline.fromTo(

            image,

            {
              scale: 1.12,
            },

            {
              scale: 1,
              duration: 1.5,
              ease: "none",
            },

            position

          );

        }

        if (index < count - 1) {

          // Peel current card away

          timeline.to(card, {

            keyframes: [

              {

                rotationY: -30,

                rotationZ: -8,

                xPercent: -12,

                scale: 0.96,

                duration: 0.45,

              },

              {

                rotationY: -65,

                rotationZ: -22,

                xPercent: -55,

                yPercent: -12,

                scale: 0.85,

                autoAlpha: 0,

                duration: 0.65,

              },

            ],

            ease: "hospitalCinematic",

          }, position + 0.9);

          // Old content exits

          timeline.to(contents[index], {

            autoAlpha: 0,

            y: -35,

            duration: 0.4,

          }, position + 0.9);

          // New content enters

          timeline.fromTo(

            contents[index + 1],

            {

              autoAlpha: 0,

              y: 35,

            },

            {

              autoAlpha: 1,

              y: 0,

              duration: 0.6,

              ease: "power3.out",

            },

            position + 1.4

          );

          if (progress) {

            timeline.to(progress, {

              scaleX: (index + 2) / count,

              duration: 0.8,

            }, position + 1);

          }

        }

      });

      // ====================================
      // FINAL CARD EXPANSION
      // ====================================

      const finalCard = cards[count - 1];

      timeline.to(finalCard, {

        scale: 1.035,

        duration: 0.8,

        ease: "power2.inOut",

      }, count * 2 - 1);

      // Short final hold

      timeline.to({}, {

        duration: 0.35,

      });

      requestScrollRefresh();

      return () => {

        gallery.classList.remove(
          "is-cinematic"
        );

        requestScrollRefresh();

      };

    }

  );

  // ========================================
  // MOBILE AND SHORT SCREEN EXPERIENCE
  // ========================================

  mm.add(

    "(max-width: 900px) and " +
    "(prefers-reduced-motion: no-preference), " +
    "(max-height: 719px) and " +
    "(prefers-reduced-motion: no-preference)",

    () => {

      cards.forEach((card) => {

        const image =
          card.querySelector("img");

        gsap.from(card, {

          rotation: -3,

          y: 45,

          opacity: 0,

          duration: 1,

          ease: "power3.out",

          scrollTrigger: {

            trigger: card,

            start: "top 90%",

            once: true,

          },

        });

        if (image) {

          gsap.fromTo(

            image,

            {
              scale: 1.1,
            },

            {

              scale: 1,

              ease: "none",

              scrollTrigger: {

                trigger: card,

                start: "top bottom",

                end: "bottom top",

                scrub: 1,

              },

            }

          );

        }

      });

    }

  );

  requestScrollRefresh();

  if (import.meta.env.DEV) {

    console.log(
      "CINEMATIC HOSPITAL EXPERIENCE READY"
    );

  }

  // ========================================
  // COMPLETE CLEANUP
  // ========================================

  return () => {

    if (disposed) return;

    disposed = true;

    destroyUniverse();

    mm.revert();

    gallery?.classList.remove(
      "is-cinematic"
    );

    requestScrollRefresh();

  };

}