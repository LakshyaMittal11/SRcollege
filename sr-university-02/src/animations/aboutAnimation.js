import {
  gsap,
  ScrollTrigger,
  SplitText,
  Flip,
  DrawSVGPlugin,
} from "./gsap.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

const activeSections = new WeakMap();

// ==========================================
// ABOUT ANIMATION
// ==========================================

export function initializeAbout(section) {

  if (!section) return () => {};

  if (activeSections.has(section)) {
    return activeSections.get(section);
  }

  const mm = gsap.matchMedia();

  let disposed = false;

  let expanded = false;

  let flipAnimation = null;

  // ========================================
  // DOM ELEMENTS
  // ========================================

  const heading =
    section.querySelector(".about-heading");

  const intro =
    section.querySelector(".about-intro");

  const media =
    section.querySelector(".about-media");

  const image =
    media?.querySelector("img");

  const layout =
    section.querySelector(".about-layout");

  const content =
    section.querySelector(".about-content");

  const glass =
    section.querySelector(".campus-glass");

  const points =
    section.querySelectorAll(".about-point");

  const cards =
    section.querySelectorAll(".highlight-wrapper");

  const orb =
    section.querySelector(".about-orb");

  const highlightsHeading =
    section.querySelector(".highlights-heading h2");

  const closing =
    section.querySelector(".about-closing");

  const expandButton =
    section.querySelector(".campus-expand");

  const expandLabel =
    expandButton?.querySelector(".expand-label");

  // ========================================
  // MAIN SCROLL ANIMATIONS
  // ========================================

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {

      const splits = [];

      // ====================================
      // HEADING SPLIT TEXT
      // ====================================

      if (heading) {

        const split = SplitText.create(heading, {
          type: "words",
          aria: "auto",
        });

        splits.push(split);

        const headingTimeline = gsap.timeline({

          scrollTrigger: {

            id: "about-heading",

            trigger: heading,

            start: "top 88%",

            once: true,

          },

        });

        headingTimeline.from(split.words, {

          autoAlpha: 0,

          y: 60,

          rotationX: -35,

          transformOrigin: "50% 100%",

          stagger: 0.075,

          duration: 1.1,

          ease: "premium",

        });

        if (intro) {

          headingTimeline.from(intro, {

            autoAlpha: 0,

            y: 25,

            duration: 0.8,

            ease: "power3.out",

          }, "-=0.5");

        }

      }

      // ====================================
      // CINEMATIC CAMPUS IMAGE REVEAL
      // ====================================

      if (media && image) {

        const mediaTimeline = gsap.timeline({

          scrollTrigger: {

            id: "about-campus-reveal",

            trigger: media,

            start: "top 88%",

            once: true,

          },

        });

        mediaTimeline.fromTo(

          media,

          {
            clipPath: "inset(0% 100% 0% 0%)",
          },

          {
            clipPath: "inset(0% 0% 0% 0%)",

            duration: 1.5,

            ease: "cinematic",
          }

        );

        mediaTimeline.from(

          image,

          {
            scale: 1.16,

            duration: 1.8,

            ease: "power3.out",
          },

          0

        );

        if (glass) {

          mediaTimeline.from(

            glass,

            {
              autoAlpha: 0,

              y: 35,

              duration: 0.9,

              ease: "premium",
            },

            0.85

          );

        }

      }

      // ====================================
      // CONTENT REVEAL
      // ====================================

      if (content) {

        gsap.from(

          content.querySelectorAll(
            ":scope > .eyebrow, :scope > h3, :scope > p"
          ),

          {

            autoAlpha: 0,

            y: 30,

            stagger: 0.12,

            duration: 0.9,

            ease: "premium",

            scrollTrigger: {

              id: "about-content",

              trigger: content,

              start: "top 88%",

              once: true,

            },

          }

        );

      }

      // ====================================
      // INFORMATION POINTS
      // ====================================

      points.forEach((point, index) => {

        const timeline = gsap.timeline({

          scrollTrigger: {

            id: `about-point-${index}`,

            trigger: point,

            start: "top 92%",

            once: true,

          },

        });

        timeline.from(point, {

          autoAlpha: 0,

          x: 20,

          duration: 0.75,

          ease: "power3.out",

        });

        const number =
          point.querySelector(".point-number");

        if (number) {

          timeline.from(number, {

            scale: 0.75,

            duration: 0.6,

            ease: "back.out(1.4)",

          }, 0);

        }

      });

      // ====================================
      // HIGHLIGHTS HEADING
      // ====================================

      if (highlightsHeading) {

        const split = SplitText.create(
          highlightsHeading,
          {
            type: "words",
            aria: "auto",
          }
        );

        splits.push(split);

        gsap.from(split.words, {

          autoAlpha: 0,

          y: 35,

          duration: 0.85,

          stagger: 0.065,

          ease: "premium",

          scrollTrigger: {

            id: "about-highlights-heading",

            trigger: highlightsHeading,

            start: "top 88%",

            once: true,

          },

        });

      }

      // ====================================
      // CARD REVEAL + DRAW SVG
      // ====================================

      cards.forEach((wrapper, index) => {

        const paths = wrapper.querySelectorAll(
          ".highlight-icon svg path, .highlight-icon svg rect"
        );

        const timeline = gsap.timeline({

          scrollTrigger: {

            id: `about-highlight-${index}`,

            trigger: wrapper,

            start: "top 92%",

            once: true,

          },

        });

        timeline.from(wrapper, {

          autoAlpha: 0,

          y: 40,

          scale: 0.96,

          duration: 0.9,

          delay: (index % 4) * 0.08,

          ease: "premium",

        });

        if (paths.length) {

          timeline.from(paths, {

            drawSVG: "0%",

            duration: 1,

            stagger: 0.08,

            ease: "power2.inOut",

          }, "-=0.5");

        }

        const line =
          wrapper.querySelector(".highlight-line");

        if (line) {

          timeline.from(line, {

            scaleX: 0,

            transformOrigin: "left center",

            duration: 0.7,

            ease: "power3.out",

          }, "-=0.5");

        }

      });

      // ====================================
      // CLOSING STATEMENT
      // ====================================

      if (closing) {

        const timeline = gsap.timeline({

          scrollTrigger: {

            id: "about-closing",

            trigger: closing,

            start: "top 90%",

            once: true,

          },

        });

        timeline.from(

          closing.querySelectorAll(".closing-line"),

          {

            scaleX: 0,

            duration: 1,

            ease: "power3.inOut",

          }

        );

        const paragraph =
          closing.querySelector("p");

        if (paragraph) {

          timeline.from(paragraph, {

            autoAlpha: 0,

            y: 25,

            duration: 0.9,

            ease: "premium",

          }, "-=0.6");

        }

      }

      return () => {

        splits.forEach((split) => {
          split.revert();
        });

      };

    }

  );

  // ========================================
  // DESKTOP PARALLAX
  // ========================================

  mm.add(

    "(min-width: 901px) and (prefers-reduced-motion: no-preference)",

    () => {

      if (image && media) {

        gsap.fromTo(

          image,

          {
            yPercent: -5,
          },

          {

            yPercent: 5,

            ease: "none",

            scrollTrigger: {

              id: "about-image-parallax",

              trigger: media,

              start: "top bottom",

              end: "bottom top",

              scrub: 1.2,

              invalidateOnRefresh: true,

            },

          }

        );

      }

      if (orb) {

        gsap.to(orb, {

          yPercent: 20,

          xPercent: -10,

          ease: "none",

          scrollTrigger: {

            id: "about-orb-parallax",

            trigger: section,

            start: "top bottom",

            end: "bottom top",

            scrub: 1.5,

          },

        });

      }

    }

  );

  // ========================================
  // FLIP IMAGE EXPANSION
  // ========================================

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function toggleCampusView() {

    if (
      disposed ||
      !layout ||
      !media ||
      !expandButton
    ) return;

    if (flipAnimation?.isActive()) return;

    const targets = [media];

    if (content) {
      targets.push(content);
    }

    const state = Flip.getState(targets);

    expanded = !expanded;

    layout.classList.toggle(
      "is-expanded",
      expanded
    );

    expandButton.setAttribute(
      "aria-expanded",
      String(expanded)
    );

    if (expandLabel) {

      expandLabel.textContent = expanded
        ? "Reduce view"
        : "Expand view";

    }

    if (reducedMotion.matches) {

      requestScrollRefresh();

      return;

    }

    flipAnimation = Flip.from(state, {

      duration: 1.05,

      ease: "premium",

      scale: true,

      nested: true,

      onComplete: () => {

        if (!disposed) {

          requestScrollRefresh();

        }

      },

    });

  }

  expandButton?.addEventListener(
    "click",
    toggleCampusView
  );

  // ========================================
  // INTERACTIVE GLASS CARD TILT
  // ========================================

  mm.add(

    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",

    () => {

      const cleanups = [];

      cards.forEach((wrapper) => {

        const card = wrapper.querySelector(
          ".highlight-card"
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

        cleanups.forEach((cleanup) => {

          cleanup();

        });

      };

    }

  );

  // ========================================
  // IMAGE LOAD REFRESH
  // ========================================

  function refreshLayout() {

    if (!disposed) {

      requestScrollRefresh();

    }

  }

  image?.addEventListener(
    "load",
    refreshLayout
  );

  image?.addEventListener(
    "error",
    refreshLayout
  );

  refreshLayout();

  // ========================================
  // CLEANUP
  // ========================================

  function cleanup() {

    if (disposed) return;

    disposed = true;

    flipAnimation?.progress(1).kill();

    expandButton?.removeEventListener(
      "click",
      toggleCampusView
    );

    image?.removeEventListener(
      "load",
      refreshLayout
    );

    image?.removeEventListener(
      "error",
      refreshLayout
    );

    mm.revert();

    layout?.classList.remove(
      "is-expanded"
    );

    expandButton?.setAttribute(
      "aria-expanded",
      "false"
    );

    if (expandLabel) {

      expandLabel.textContent = "Expand view";

    }

    activeSections.delete(section);

  }

  activeSections.set(
    section,
    cleanup
  );

  if (import.meta.env.DEV) {

    console.log(
      "ROYAL SAPPHIRE ABOUT ANIMATION READY"
    );

  }

  return cleanup;

}

export default initializeAbout;