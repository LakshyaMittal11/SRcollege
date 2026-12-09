
import {
  gsap,
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin,
  MotionPathPlugin,
  MorphSVGPlugin,
  Draggable,
  InertiaPlugin,
  Flip,
} from "./gsap.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

const activeSections = new WeakMap();

export function initializeFuture(section) {
  if (!section) return () => {};

  activeSections.get(section)?.();

  const mm = gsap.matchMedia();

  // ==========================================
  // MAIN SCROLL ANIMATIONS
  // ==========================================

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {
      const heading = section.querySelector(".future-heading");
      const intro = section.querySelector(".future-intro");
      const hero = section.querySelector(".future-hero");
      const image = hero?.querySelector("img");

      const scanner = section.querySelector(".medical-scanner");
      const scannerGrid = section.querySelector(".scanner-grid");

      const roadmap = section.querySelector(".roadmap");
      const path = section.querySelector(".journey-path");
      const capsule = section.querySelector(".journey-capsule");

      const symbol = section.querySelector(".medical-morph");
      const symbolContainer = section.querySelector(".symbol-container");

      const particles = section.querySelectorAll(".medical-particle");
      const rings = section.querySelectorAll(".medical-orbit");

      const orb = section.querySelector(".future-orb");
      const steps = section.querySelectorAll(".roadmap-card");

      const cleanups = [];

      // ==========================================
      // 01. SPLIT TEXT
      // ==========================================

      if (heading) {
        const split = SplitText.create(heading, {
          type: "words,chars",
          aria: "auto",
        });

        gsap.set(split.chars, {
          display: "inline-block",
        });

        const introTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: heading,
            start: "top 85%",
            once: true,
          },
        });

        introTimeline.from(split.chars, {
          yPercent: 90,
          rotationX: -70,
          opacity: 0,
          transformOrigin: "50% 100%",
          stagger: 0.018,
          duration: 1.2,
          ease: "premium",
        });

        if (intro) {
          introTimeline.from(
            intro,
            {
              y: 30,
              opacity: 0,
              duration: 0.9,
              ease: "reveal",
            },
            "-=0.6"
          );
        }

        cleanups.push(() => split.revert());
      }

      // ==========================================
      // 02. CINEMATIC MEDICAL SCANNER
      // ==========================================

      if (hero && image && scanner) {
        gsap.set(image, {
          clipPath: "inset(0% 0% 100% 0%)",
          scale: 1.08,
        });

        gsap.set(scanner, {
          top: "0%",
          autoAlpha: 0,
        });

        const scanTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top 82%",
            once: true,
          },
        });

        scanTimeline.to(scanner, {
          autoAlpha: 1,
          duration: 0.3,
        });

        scanTimeline.to(
          image,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.8,
            ease: "power2.inOut",
          },
          "scan"
        );

        scanTimeline.to(
          scanner,
          {
            top: "100%",
            duration: 1.8,
            ease: "power2.inOut",
          },
          "scan"
        );

        if (scannerGrid) {
          scanTimeline.to(
            scannerGrid,
            {
              opacity: 0,
              duration: 0.7,
            },
            "-=0.4"
          );
        }

        scanTimeline.to(scanner, {
          autoAlpha: 0,
          duration: 0.3,
        });

        scanTimeline.to(
          image,
          {
            scale: 1,
            duration: 1.2,
            ease: "premium",
          },
          "-=0.5"
        );

        const panel = hero.querySelector(".future-glass-panel");

        if (panel) {
          scanTimeline.from(
            panel,
            {
              y: 50,
              autoAlpha: 0,
              duration: 1,
              ease: "premium",
            },
            "-=0.8"
          );
        }
      }

      // ==========================================
      // 03. IMAGE PARALLAX
      // ==========================================

      if (hero && image) {
        gsap.fromTo(
          image,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          }
        );
      }

      // ==========================================
      // 04. MORPHING MEDICAL SYMBOL
      // ==========================================

      if (symbol && symbolContainer) {
        const heartbeatShape = section.querySelector("#future-heartbeat-shape");
        const graduationShape = section.querySelector("#future-graduation-shape");
        const crossShape = section.querySelector("#future-cross-shape");

        if (heartbeatShape && graduationShape && crossShape) {
          const morphTimeline = gsap.timeline({
            repeat: -1,
            paused: true,
            repeatDelay: 0.8,
          });

          morphTimeline.to(symbol, {
            morphSVG: heartbeatShape,
            duration: 1.6,
            ease: "cinematic",
          });

          morphTimeline.to(
            symbol,
            {
              morphSVG: graduationShape,
              duration: 1.6,
              ease: "cinematic",
            },
            "+=1.2"
          );

          morphTimeline.to(
            symbol,
            {
              morphSVG: crossShape,
              duration: 1.6,
              ease: "cinematic",
            },
            "+=1.2"
          );

          const morphTrigger = ScrollTrigger.create({
            trigger: symbolContainer,
            start: "top bottom",
            end: "bottom top",
            onToggle(self) {
              if (self.isActive && !document.hidden) {
                morphTimeline.play();
              } else {
                morphTimeline.pause();
              }
            },
          });

          function handleVisibility() {
            if (document.hidden) {
              morphTimeline.pause();
            } else if (morphTrigger.isActive) {
              morphTimeline.play();
            }
          }

          document.addEventListener(
            "visibilitychange",
            handleVisibility
          );

          handleVisibility();

          cleanups.push(() => {
            document.removeEventListener(
              "visibilitychange",
              handleVisibility
            );

            morphTimeline.kill();
          });
        }
      }

      // ==========================================
      // 05. AMBIENT MEDICAL UNIVERSE
      // ==========================================

      const ambientTimeline = gsap.timeline({
        paused: true,
      });

      particles.forEach((particle, index) => {
        ambientTimeline.to(
          particle,
          {
            x: gsap.utils.random(-45, 45),
            y: gsap.utils.random(-70, 70),
            rotation: gsap.utils.random(-35, 35),
            opacity: gsap.utils.random(0.12, 0.4),
            duration: gsap.utils.random(5, 9),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          },
          index * 0.08
        );
      });

      rings.forEach((ring, index) => {
        ambientTimeline.to(
          ring,
          {
            rotation: index % 2 === 0 ? 360 : -360,
            transformOrigin: "50% 50%",
            duration: 35 + index * 10,
            repeat: -1,
            ease: "none",
          },
          0
        );
      });

      const ambientTrigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle(self) {
          if (self.isActive && !document.hidden) {
            ambientTimeline.play();
          } else {
            ambientTimeline.pause();
          }
        },
      });

      function handleAmbientVisibility() {
        if (document.hidden) {
          ambientTimeline.pause();
        } else if (ambientTrigger.isActive) {
          ambientTimeline.play();
        }
      }

      document.addEventListener(
        "visibilitychange",
        handleAmbientVisibility
      );

      handleAmbientVisibility();

      cleanups.push(() => {
        document.removeEventListener(
          "visibilitychange",
          handleAmbientVisibility
        );

        ambientTimeline.kill();
      });

      if (orb) {
        gsap.to(orb, {
          yPercent: 25,
          xPercent: 20,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5,
          },
        });
      }

      // ==========================================
      // 06. SCROLL CONTROLLED MEDICAL CAPSULE
      // ==========================================

      if (roadmap && path && capsule) {
        const journeyTimeline = gsap.timeline({
          scrollTrigger: {
            id: "admission-roadmap",
            trigger: roadmap,
            start: "top 75%",
            end: "bottom 45%",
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

        journeyTimeline.to(
          capsule,
          {
            motionPath: {
              path,
              align: path,
              alignOrigin: [0.5, 0.5],
              autoRotate: true,
            },
            duration: 1,
            ease: "none",
          },
          0
        );
      }

      // ==========================================
      // 07. ROADMAP CARD ACTIVATION
      // ==========================================

      steps.forEach((card, index) => {
        const row = card.closest(".roadmap-row");
        const marker = row?.querySelector(".roadmap-marker");

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
            once: true,
          },
        });

        timeline.from(card, {
          x: index % 2 === 0 ? -35 : 35,
          y: 20,
          opacity: 0,
          duration: 0.9,
          ease: "premium",
        });

        if (marker) {
          timeline.to(
            marker,
            {
              backgroundColor: "#aab5ff",
              scale: 1.4,
              boxShadow: "0 0 22px #737fe0",
              duration: 0.5,
            },
            "-=0.5"
          );
        }
      });

      // ==========================================
      // 08. GENERAL CONTENT REVEAL
      // ==========================================

      section.querySelectorAll(".future-reveal").forEach((element) => {
        gsap.from(element, {
          y: 35,
          opacity: 0,
          duration: 0.9,
          ease: "premium",
          scrollTrigger: {
            trigger: element,
            start: "top 90%",
            once: true,
          },
        });
      });

      return () => {
        cleanups.forEach((cleanup) => cleanup());
      };
    }
  );

  // ==========================================
  // 09. DRAGGABLE CAREER CARDS + INERTIA
  // ==========================================

  mm.add(
    "(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    () => {
      const viewport = section.querySelector(".career-viewport");
      const track = section.querySelector(".career-track");

      if (!viewport || !track) return;

      const previous = section.querySelector(".career-prev");
      const next = section.querySelector(".career-next");
      const progress = section.querySelector(".career-progress-fill");

      const cards = Array.from(
        track.querySelectorAll(".career-card")
      );

      if (!cards.length) return;

      let minX = 0;
      let slideTween = null;
      let flipAnimation = null;

      viewport.classList.add("is-draggable");

      function calculateBounds() {
        minX = Math.min(
          0,
          viewport.clientWidth - track.scrollWidth
        );
      }

      function updateProgress() {
        const x = Number(gsap.getProperty(track, "x"));

        const value = minX === 0
          ? 1
          : gsap.utils.clamp(0, 1, x / minX);

        if (progress) {
          gsap.set(progress, {
            scaleX: value,
          });
        }

        if (previous) {
          previous.disabled = x >= -1;
        }

        if (next) {
          next.disabled = x <= minX + 1;
        }
      }

      function getSnapPoints() {
        return [
          0,
          ...cards.map((card) =>
            gsap.utils.clamp(
              minX,
              0,
              -card.offsetLeft
            )
          ),
          minX,
        ];
      }

      calculateBounds();

      const [draggable] = Draggable.create(track, {
        type: "x",
        trigger: viewport,

        bounds: {
          minX,
          maxX: 0,
        },

        inertia: true,
        dragResistance: 0.06,
        edgeResistance: 0.85,
        minimumMovement: 7,

        allowNativeTouchScrolling: true,
        dragClickables: false,

        cursor: "grab",
        activeCursor: "grabbing",

        snap: {
          x(value) {
            return gsap.utils.snap(
              getSnapPoints(),
              value
            );
          },
        },

        onPress() {
          slideTween?.kill();
          draggable.update();
        },

        onDrag: updateProgress,
        onThrowUpdate: updateProgress,
        onThrowComplete: updateProgress,
      });

      function refreshBounds() {
        calculateBounds();

        draggable.applyBounds({
          minX,
          maxX: 0,
        });

        draggable.update();

        updateProgress();
      }

      function moveTrack(direction) {
        slideTween?.kill();
        draggable.tween?.kill();

        const x = Number(gsap.getProperty(track, "x"));

        const distance = cards[0].offsetWidth + 20;

        const destination = gsap.utils.clamp(
          minX,
          0,
          x + direction * distance
        );

        slideTween = gsap.to(track, {
          x: destination,
          duration: 0.85,
          ease: "premium",
          onUpdate: updateProgress,
          onComplete() {
            draggable.update();
          },
        });
      }

      const handlePrevious = () => moveTrack(1);
      const handleNext = () => moveTrack(-1);

      previous?.addEventListener("click", handlePrevious);
      next?.addEventListener("click", handleNext);

      // ========================================
      // 10. FLIP CARD EXPANSION
      // ========================================

      const cardCleanups = [];

      cards.forEach((card) => {
        const button = card.querySelector(".career-expand");

        if (!button) return;

        function expandCard() {
          if (draggable.isDragging) return;

          slideTween?.kill();
          draggable.tween?.kill();

          flipAnimation?.progress(1).kill();

          const state = Flip.getState(cards);

          const wasExpanded = card.classList.contains("is-expanded");

          cards.forEach((item) => {
            item.classList.remove("is-expanded");

            item.querySelector(".career-expand")
              ?.setAttribute("aria-expanded", "false");
          });

          if (!wasExpanded) {
            card.classList.add("is-expanded");
            button.setAttribute("aria-expanded", "true");
          }

          draggable.disable();

          flipAnimation = Flip.from(state, {
            duration: 0.85,
            ease: "premium",
            scale: true,
            absolute: false,

            onComplete() {
              draggable.enable();

              refreshBounds();

              requestScrollRefresh();
            },
          });
        }

        button.addEventListener("click", expandCard);

        cardCleanups.push(() => {
          button.removeEventListener("click", expandCard);
          button.setAttribute("aria-expanded", "false");
          card.classList.remove("is-expanded");
        });
      });

      window.addEventListener("resize", refreshBounds);

      updateProgress();

      return () => {
        slideTween?.kill();
        flipAnimation?.kill();

        draggable.tween?.kill();
        draggable.kill();

        previous?.removeEventListener("click", handlePrevious);
        next?.removeEventListener("click", handleNext);

        window.removeEventListener("resize", refreshBounds);

        cardCleanups.forEach((cleanup) => cleanup());

        viewport.classList.remove("is-draggable");

        gsap.set(track, {
          clearProps: "transform",
        });

        if (progress) {
          gsap.set(progress, {
            clearProps: "transform",
          });
        }

        if (previous) previous.disabled = false;
        if (next) next.disabled = false;
      };
    }
  );

  // ==========================================
  // 11. MOBILE CAROUSEL + REDUCED MOTION
  // ==========================================

  mm.add(
    "(max-width: 900px), (hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)",
    () => {
      const viewport = section.querySelector(".career-viewport");
      const previous = section.querySelector(".career-prev");
      const next = section.querySelector(".career-next");

      if (!viewport) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const move = (direction) => {
        viewport.scrollBy({
          left: direction * viewport.clientWidth * 0.75,
          behavior: reducedMotion ? "instant" : "smooth",
        });
      };

      const handlePrevious = () => move(-1);
      const handleNext = () => move(1);

      previous?.addEventListener("click", handlePrevious);
      next?.addEventListener("click", handleNext);

      return () => {
        previous?.removeEventListener("click", handlePrevious);
        next?.removeEventListener("click", handleNext);
      };
    }
  );

  // ==========================================
  // 12. MAGNETIC BUTTON + RIPPLE EFFECT
  // ==========================================

  mm.add(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    () => {
      const buttons = section.querySelectorAll(".magnetic-button");

      const cleanups = [];

      buttons.forEach((button) => {
        const inner = button.querySelector(".magnetic-inner");
        const ripple = button.querySelector(".button-ripple");

        if (!inner) return;

        const moveX = gsap.quickTo(inner, "x", {
          duration: 0.5,
          ease: "power3.out",
        });

        const moveY = gsap.quickTo(inner, "y", {
          duration: 0.5,
          ease: "power3.out",
        });

        let rippleTween = null;

        function handleMove(event) {
          const rect = button.getBoundingClientRect();

          const x = event.clientX - rect.left - rect.width / 2;
          const y = event.clientY - rect.top - rect.height / 2;

          moveX(x * 0.18);
          moveY(y * 0.25);
        }

        function handleEnter() {
          if (!ripple) return;

          rippleTween?.kill();

          rippleTween = gsap.fromTo(
            ripple,
            {
              scale: 0.9,
              opacity: 0.8,
            },
            {
              scale: 1.5,
              opacity: 0,
              duration: 1.2,
              ease: "power2.out",
            }
          );
        }

        function handleLeave() {
          moveX(0);
          moveY(0);
        }

        button.addEventListener("pointermove", handleMove);
        button.addEventListener("pointerenter", handleEnter);
        button.addEventListener("pointerleave", handleLeave);

        cleanups.push(() => {
          button.removeEventListener("pointermove", handleMove);
          button.removeEventListener("pointerenter", handleEnter);
          button.removeEventListener("pointerleave", handleLeave);

          rippleTween?.kill();

          moveX.tween.kill();
          moveY.tween.kill();

          gsap.set(inner, {
            clearProps: "transform",
          });

          if (ripple) {
            gsap.set(ripple, {
              clearProps: "transform,opacity",
            });
          }
        });
      });

      return () => {
        cleanups.forEach((cleanup) => cleanup());
      };
    }
  );

  // ==========================================
  // 13. FAQ ANIMATION
  // ==========================================

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {
      const cleanups = [];

      section.querySelectorAll(".faq-item").forEach((item) => {
        const answer = item.querySelector(".faq-answer");

        if (!answer) return;

        let tween = null;

        function handleToggle() {
          tween?.kill();

          if (item.open) {
            tween = gsap.fromTo(
              answer,
              {
                opacity: 0,
                y: -10,
              },
              {
                opacity: 1,
                y: 0,
                duration: 0.45,
                ease: "premium",
              }
            );
          }

          requestScrollRefresh();
        }

        item.addEventListener("toggle", handleToggle);

        cleanups.push(() => {
          item.removeEventListener("toggle", handleToggle);
          tween?.kill();

          gsap.set(answer, {
            clearProps: "opacity,transform",
          });
        });
      });

      return () => {
        cleanups.forEach((cleanup) => cleanup());
      };
    }
  );

  requestScrollRefresh();

  if (import.meta.env.DEV) {
    console.log("INTERACTIVE MEDICAL ADMISSIONS READY");
  }

  let disposed = false;

  function cleanup() {
    if (disposed) return;

    disposed = true;

    mm.revert();

    activeSections.delete(section);

    requestScrollRefresh();
  }

  activeSections.set(section, cleanup);

  return cleanup;
}
