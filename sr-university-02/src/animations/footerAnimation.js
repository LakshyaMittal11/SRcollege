import {
  gsap,
  ScrollTrigger,
  DrawSVGPlugin,
} from "./gsap.js";

import {
  createFooterWaveEngine,
} from "./footerWaveEngine.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

const activeSections = new WeakMap();

// ==========================================
// CINEMATIC FOOTER
// ==========================================

export function initializeFooter(footer) {

  if (!footer) return () => {};

  activeSections.get(footer)?.();

  const mm = gsap.matchMedia();

  const cleanups = [];

  let disposed = false;

  // ==========================================
  // ELEMENTS
  // ==========================================

  const canvas =
    footer.querySelector(".footer-canvas");

  const heading =
    footer.querySelector(".footer-heading");

  const headingLines =
    footer.querySelectorAll(".heading-line");

  const links =
    footer.querySelectorAll(".footer-links");

  const brand =
    footer.querySelector(".brand-text");

  const brandContainer =
    footer.querySelector(".footer-brand");

  const heartbeat =
    footer.querySelector(".footer-heartbeat-path");

  const heartbeatDot =
    footer.querySelector(".heartbeat-dot");

  const marquee =
    footer.querySelector(".footer-marquee-track");

  const backButton =
    footer.querySelector(".back-to-top");

  const vortex =
    footer.querySelector(".vortex-ring");

  const vortexParticles =
    footer.querySelectorAll(".vortex-particle");

  const arrow =
    footer.querySelector(".back-arrow-icon");

  const buttonPulse =
    footer.querySelector(".button-pulse");

  // ==========================================
  // EVENT HELPER
  // ==========================================

  function listen(element, event, handler) {

    if (!element) return;

    element.addEventListener(
      event,
      handler
    );

    cleanups.push(() => {

      element.removeEventListener(
        event,
        handler
      );

    });

  }

  // ==========================================
  // MAIN ANIMATIONS
  // ==========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      const engine =
        createFooterWaveEngine(canvas);

      let visible = false;

      let marqueeTween = null;

      let velocityReset = null;

      let heartbeatTween = null;

      let vortexTween = null;

      let pulseTween = null;

      let buttonTween = null;

      let marqueeResizeObserver = null;

      const localCleanups = [];

      // ======================================
      // SCROLL VELOCITY TYPOGRAPHY
      // ======================================

      const clampSkew =
        gsap.utils.clamp(-7, 7);

      const clampStretch =
        gsap.utils.clamp(1, 1.07);

      const velocityToSkew =
        gsap.utils.pipe(

          (velocity) => velocity / 500,

          clampSkew

        );

      const velocityToScale =
        gsap.utils.pipe(

          Math.abs,

          (velocity) =>
            1 + velocity / 45000,

          clampStretch

        );

      const skewTo = brand

        ? gsap.quickTo(
            brand,
            "skewX",
            {
              duration: 0.65,
              ease: "power3.out",
            }
          )

        : null;

      const scaleTo = brand

        ? gsap.quickTo(
            brand,
            "scaleY",
            {
              duration: 0.65,
              ease: "power3.out",
            }
          )

        : null;

      // ======================================
      // DYNAMIC COLOR INTERPOLATION
      // ======================================

      const interpolateColor =
        gsap.utils.interpolate(

          "#d6d9f4",

          "#ffffff"

        );

      const normalizeVelocity =
        gsap.utils.normalize(0, 3000);

      function resetVelocity() {

        skewTo?.(0);

        scaleTo?.(1);

        engine?.setVelocity(0);

        if (marqueeTween) {

          marqueeTween.timeScale(1);

        }

        if (brand) {

          gsap.to(brand, {

            "--brand-light": "#d6d9f4",

            duration: 0.6,

            overwrite: "auto",

          });

        }

      }

      // ======================================
      // INFINITE MARQUEE
      // ======================================

      function buildMarquee() {

        if (!marquee) return;

        marqueeTween?.kill();

        gsap.set(marquee, {
          x: 0,
        });

        const group =
          marquee.querySelector(
            ".marquee-group"
          );

        if (!group) return;

        const distance =
          group.getBoundingClientRect().width;

        if (!distance) return;

        const wrapPosition =
          gsap.utils.wrap(
            -distance,
            0
          );

        marqueeTween = gsap.to(

          marquee,

          {

            x: -distance,

            duration: distance / 42,

            ease: "none",

            repeat: -1,

            paused: true,

            modifiers: {

              x: gsap.utils.unitize(

                wrapPosition,

                "px"

              ),

            },

          }

        );

        if (
          visible &&
          !document.hidden
        ) {

          marqueeTween.play();

        }

      }

      buildMarquee();

      if (marquee) {

        marqueeResizeObserver =
          new ResizeObserver(
            buildMarquee
          );

        marqueeResizeObserver.observe(
          marquee
        );

      }

      // ======================================
      // HEARTBEAT LIGHT SWEEP
      // ======================================

      if (heartbeat) {

        const pulseState = {
          position: 0,
        };

        const pathLength =
          heartbeat.getTotalLength();

        heartbeatTween =
          gsap.timeline({

            repeat: -1,

            repeatDelay: 0.7,

            paused: true,

          });

        heartbeatTween.fromTo(

          heartbeat,

          {
            drawSVG: "0% 0%",
          },

          {

            drawSVG: "0% 100%",

            duration: 2.4,

            ease: "none",

          },

          0

        );

        heartbeatTween.to(

          pulseState,

          {

            position: 1,

            duration: 2.4,

            ease: "none",

            onUpdate() {

              if (!heartbeatDot) return;

              const point =

                heartbeat.getPointAtLength(

                  pulseState.position *
                  pathLength

                );

              heartbeatDot.setAttribute(
                "cx",
                String(point.x)
              );

              heartbeatDot.setAttribute(
                "cy",
                String(point.y)
              );

            },

          },

          0

        );

        if (brand) {

          heartbeatTween.fromTo(

            brand,

            {
              "--light-position": "-40%",
            },

            {

              "--light-position": "140%",

              duration: 2.4,

              ease: "none",

            },

            0

          );

        }

        heartbeatTween.to(

          heartbeat,

          {

            opacity: 0.25,

            duration: 0.4,

          }

        );

        heartbeatTween.set(

          heartbeat,

          {
            opacity: 1,
          }

        );

      }

      // ======================================
      // PARTICLE VORTEX
      // ======================================

      if (vortex) {

        vortexTween = gsap.to(vortex, {

          rotation: 360,

          transformOrigin: "50% 50%",

          duration: 16,

          repeat: -1,

          ease: "none",

          paused: true,

        });

      }

      if (vortexParticles.length) {

        gsap.set(vortexParticles, {

          opacity: (index) =>

            gsap.utils.wrapYoyo(
              0.25,
              1,
              index * 0.2
            ),

        });

      }

      // ======================================
      // FOOTER HEADING
      // ======================================

      if (heading && headingLines.length) {

        gsap.from(headingLines, {

          yPercent: 110,

          rotation: 3,

          duration: 1.4,

          stagger: 0.15,

          ease: "cinematic",

          scrollTrigger: {

            trigger: heading,

            start: "top 90%",

            once: true,

          },

        });

      }

      // ======================================
      // FOOTER NAVIGATION REVEAL
      // ======================================

      if (links.length) {

        gsap.from(links, {

          opacity: 0,

          y: 30,

          duration: 0.9,

          ease: "premium",

          stagger: gsap.utils.distribute({

            amount: 0.4,

            from: "edges",

          }),

          scrollTrigger: {

            trigger: links[0],

            start: "top 92%",

            once: true,

          },

        });

      }

      // ======================================
      // LARGE BRAND REVEAL
      // ======================================

      const brandMask =
        footer.querySelector(".brand-mask");

      if (brandMask && brandContainer) {

        gsap.fromTo(

          brandMask,

          {

            clipPath:
              "inset(0% 0% 100% 0%)",

          },

          {

            clipPath:
              "inset(0% 0% 0% 0%)",

            duration: 1.6,

            ease: "cinematic",

            scrollTrigger: {

              trigger: brandContainer,

              start: "top 95%",

              once: true,

            },

          }

        );

      }

      // ======================================
      // PERFORMANCE VISIBILITY CONTROL
      // ======================================

      function synchronizePlayback() {

        const shouldPlay =

          visible &&
          !document.hidden;

        if (shouldPlay) {

          engine?.start();

          marqueeTween?.play();

          heartbeatTween?.play();

          vortexTween?.play();

        } else {

          engine?.stop();

          marqueeTween?.pause();

          heartbeatTween?.pause();

          vortexTween?.pause();

          velocityReset?.kill();

          resetVelocity();

        }

      }

      const visibilityTrigger =
        ScrollTrigger.create({

          id: "footer-living-background",

          trigger: footer,

          start: "top bottom",

          end: "bottom top",

          onToggle(self) {

            visible = self.isActive;

            synchronizePlayback();

          },

          onUpdate(self) {

            if (
              !visible ||
              document.hidden
            ) return;

            const velocity =
              self.getVelocity();

            engine?.setVelocity(
              velocity
            );

            skewTo?.(
              velocityToSkew(velocity)
            );

            scaleTo?.(
              velocityToScale(velocity)
            );

            const strength =

              gsap.utils.clamp(

                0,

                1,

                normalizeVelocity(
                  Math.abs(velocity)
                )

              );

            if (brand) {

              gsap.set(brand, {

                "--brand-light":
                  interpolateColor(strength),

              });

            }

            if (marqueeTween) {

              marqueeTween.timeScale(

                1 + strength * 2.5

              );

            }

            velocityReset?.kill();

            velocityReset =
              gsap.delayedCall(

                0.15,

                resetVelocity

              );

          },

        });

      visible =
        visibilityTrigger.isActive;

      synchronizePlayback();

      // ======================================
      // TAB VISIBILITY
      // ======================================

      document.addEventListener(

        "visibilitychange",

        synchronizePlayback

      );

      localCleanups.push(() => {

        document.removeEventListener(

          "visibilitychange",

          synchronizePlayback

        );

      });

      // ======================================
      // POINTER RESPONSIVE BACKGROUND
      // ======================================

      function handlePointer(event) {

        if (
          !visible ||
          event.pointerType !== "mouse"
        ) return;

        const rect =
          footer.getBoundingClientRect();

        if (
          !rect.width ||
          !rect.height
        ) return;

        const x =

          ((event.clientX - rect.left) /
          rect.width - 0.5) * 2;

        const y =

          ((event.clientY - rect.top) /
          rect.height - 0.5) * 2;

        engine?.setPointer(x, y);

      }

      function resetPointer() {

        engine?.setPointer(0, 0);

      }

      footer.addEventListener(

        "pointermove",

        handlePointer

      );

      footer.addEventListener(

        "pointerleave",

        resetPointer

      );

      localCleanups.push(() => {

        footer.removeEventListener(

          "pointermove",

          handlePointer

        );

        footer.removeEventListener(

          "pointerleave",

          resetPointer

        );

      });

      // ======================================
      // VORTEX BUTTON HOVER
      // ======================================

      function handleButtonEnter() {

        vortexTween?.timeScale(3);

        if (arrow) {

          gsap.to(arrow, {

            y: -5,

            duration: 0.6,

            ease: "elastic.out(1, 0.4)",

            overwrite: "auto",

          });

        }

      }

      function handleButtonLeave() {

        vortexTween?.timeScale(1);

        if (arrow) {

          gsap.to(arrow, {

            y: 0,

            duration: 0.6,

            ease: "elastic.out(1, 0.4)",

            overwrite: "auto",

          });

        }

      }

      backButton?.addEventListener(

        "pointerenter",

        handleButtonEnter

      );

      backButton?.addEventListener(

        "pointerleave",

        handleButtonLeave

      );

      localCleanups.push(() => {

        backButton?.removeEventListener(

          "pointerenter",

          handleButtonEnter

        );

        backButton?.removeEventListener(

          "pointerleave",

          handleButtonLeave

        );

      });

      // ======================================
      // BACK TO TOP ENERGY CONTRACTION
      // ======================================

      function handleBackClick(event) {

        if (

          event.ctrlKey ||

          event.metaKey ||

          event.shiftKey ||

          event.altKey

        ) return;

        // Do not prevent default.
        // Global Lenis handles #home.

        buttonTween?.kill();

        if (vortex) {

          buttonTween =
            gsap.timeline();

          buttonTween.to(vortex, {

            scale: 0.65,

            duration: 0.18,

            ease: "power3.in",

          });

          buttonTween.to(vortex, {

            scale: 1,

            duration: 0.8,

            ease: "elastic.out(1, 0.4)",

          });

        }

        if (
          buttonPulse &&
          gsap.effects.energyPulse
        ) {

          pulseTween?.kill();

          pulseTween =
            gsap.effects.energyPulse(

              buttonPulse,

              {

                duration: 1.2,

                scale: 2.4,

              }

            );

        }

      }

      backButton?.addEventListener(

        "click",

        handleBackClick

      );

      localCleanups.push(() => {

        backButton?.removeEventListener(

          "click",

          handleBackClick

        );

      });

      // ======================================
      // CLEANUP
      // ======================================

      return () => {

        velocityReset?.kill();

        marqueeTween?.kill();

        heartbeatTween?.kill();

        vortexTween?.kill();

        buttonTween?.kill();

        pulseTween?.kill();

        skewTo?.tween.kill();

        scaleTo?.tween.kill();

        visibilityTrigger.kill();

        marqueeResizeObserver?.disconnect();

        engine?.destroy();

        localCleanups.forEach(
          (cleanup) => cleanup()
        );

        if (arrow) {

          gsap.killTweensOf(arrow);

          gsap.set(arrow, {

            clearProps: "transform",

          });

        }

        if (brand) {

          gsap.killTweensOf(brand);

          gsap.set(brand, {

            clearProps:
              "transform,--brand-light,--light-position",

          });

        }

        if (marquee) {

          gsap.set(marquee, {

            clearProps: "transform",

          });

        }

      };

    }

  );

  // ==========================================
  // INITIALIZE
  // ==========================================

  requestScrollRefresh();

  if (import.meta.env.DEV) {

    console.log(
      "CINEMATIC MEDICAL FOOTER READY"
    );

  }

  // ==========================================
  // COMPLETE CLEANUP
  // ==========================================

  function cleanup() {

    if (disposed) return;

    disposed = true;

    mm.revert();

    cleanups.forEach(
      (fn) => fn()
    );

    activeSections.delete(footer);

    requestScrollRefresh();

  }

  activeSections.set(
    footer,
    cleanup
  );

  return cleanup;

}