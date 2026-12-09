import {
  gsap,
  ScrollTrigger,
  SplitText,
  MorphSVGPlugin,
  MotionPathPlugin,
  DrawSVGPlugin,
  Draggable,
  InertiaPlugin,
  Observer,
  Flip,
  CustomEase,
} from "./gsap.js";

import { getLenis } from "./smoothScroll.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
  transitionDuration: 1.2,
  scrollDistance: 3,
  rotationStep: 90,
  desktopBreakpoint: 901,
};

CustomEase.create(
  "discoveryReveal",
  "0.76, 0, 0.24, 1"
);

// ==========================================
// INITIALIZE DISCOVERY
// ==========================================

export function initializeDiscovery(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  const heading =
    section.querySelector(".discovery-heading");

  const intro =
    section.querySelector(".discovery-intro");

  const portal =
    section.querySelector(".discovery-experience");

  const visual =
    section.querySelector(".portal-visual");

  const frame =
    section.querySelector(".portal-frame");

  const slides = gsap.utils.toArray(
    ".portal-slide",
    section
  );

  const contents = gsap.utils.toArray(
    ".portal-content",
    section
  );

  const buttons = gsap.utils.toArray(
    ".discovery-tab",
    section
  );

  const dial =
    section.querySelector(".discovery-dial");

  const symbol =
    section.querySelector(".medical-symbol");

  const symbolPaths = gsap.utils.toArray(
    ".symbol-target",
    section
  );

  const orbitPath =
    section.querySelector(".orbit-path");

  const particles = gsap.utils.toArray(
    ".orbit-particle",
    section
  );

  const expandButton =
    section.querySelector(".expand-button");

  const previousButton =
    section.querySelector(".discovery-prev");

  const nextButton =
    section.querySelector(".discovery-next");

  const currentNumber =
    section.querySelector(".current-number");

  const progress =
    section.querySelector(".discovery-progress-fill");

  const marquee =
    section.querySelector(".marquee-track");

  if (
    !portal ||
    !visual ||
    !frame ||
    !slides.length ||
    slides.length !== contents.length ||
    !dial ||
    !symbol ||
    symbolPaths.length !== slides.length
  ) {

    console.warn(
      "Discovery: Required elements missing"
    );

    return () => {};

  }

  const count = slides.length;

  const wrap = gsap.utils.wrap(0, count);

  let activeIndex = 0;

  let transition = null;

  let dialTween = null;

  let flipAnimation = null;

  let scrollController = null;

  let draggable = null;

  let expanded = false;

  let dragging = false;

  let disposed = false;

  let reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const cleanups = [];

  const initialContext = gsap.context(() => {

    gsap.set(slides, {
      autoAlpha: 0,
      clipPath: "circle(0% at 50% 50%)",
    });

    gsap.set(slides[0], {
      autoAlpha: 1,
      clipPath: "circle(75% at 50% 50%)",
    });

    gsap.set(contents, {
      autoAlpha: 0,
    });

    gsap.set(contents[0], {
      autoAlpha: 1,
    });

    if (progress) {

      gsap.set(progress, {
        scaleX: 1 / count,
        transformOrigin: "left center",
      });

    }

  }, section);

  // ========================================
  // EVENT LISTENER HELPER
  // ========================================

  function listen(
    element,
    event,
    handler,
    options
  ) {

    if (!element) return;

    element.addEventListener(
      event,
      handler,
      options
    );

    cleanups.push(() => {

      element.removeEventListener(
        event,
        handler,
        options
      );

    });

  }

  // ========================================
  // ACCESSIBILITY + ACTIVE STATE
  // ========================================

  function updateInterface(index) {

    buttons.forEach((button, i) => {

      button.classList.toggle(
        "active",
        i === index
      );

      button.setAttribute(
        "aria-pressed",
        String(i === index)
      );

    });

    slides.forEach((slide, i) => {

      slide.setAttribute(
        "aria-hidden",
        String(i !== index)
      );

    });

    contents.forEach((content, i) => {

      content.setAttribute(
        "aria-hidden",
        String(i !== index)
      );

    });

    if (currentNumber) {

      currentNumber.textContent =
        String(index + 1).padStart(2, "0");

    }

  }

  // ========================================
  // DIAL ROTATION
  // ========================================

  function rotateDial(index) {

    if (dragging) return;

    dialTween?.kill();

    const rotation =
      Number(gsap.getProperty(dial, "rotation")) || 0;

    const target =
      -index * CONFIG.rotationStep;

    const difference =
      gsap.utils.wrap(
        -180,
        180,
        target - rotation
      );

    dialTween = gsap.to(dial, {

      rotation: rotation + difference,

      duration: reducedMotion ? 0 : 0.85,

      ease: "power3.out",

      overwrite: true,

      onComplete() {

        draggable?.update();

      },

    });

  }

  // ========================================
  // MEDICAL SYMBOL MORPHING
  // ========================================

  function morphSymbol(index, timeline) {

    const target = symbolPaths[index];

    if (!target) return;

    timeline.to(symbol, {

      morphSVG: {
        shape: target,
        shapeIndex: "auto",
      },

      duration: reducedMotion ? 0 : 1.1,

      ease: "power3.inOut",

    }, 0.2);

  }

  // ========================================
  // RESET SLIDE STATE
  // ========================================

  function resetSlides(index) {

    gsap.set(slides, {

      autoAlpha: 0,

      clipPath: "circle(0% at 50% 50%)",

      scale: 1,

      rotation: 0,

      zIndex: 0,

    });

    gsap.set(contents, {

      autoAlpha: 0,

      y: 0,

      x: 0,

    });

    gsap.set(slides[index], {

      autoAlpha: 1,

      clipPath: "circle(75% at 50% 50%)",

      zIndex: 1,

    });

    gsap.set(contents[index], {

      autoAlpha: 1,

    });

  }

  // ========================================
  // CHANGE DISCOVERY CHAPTER
  // ========================================

  function showChapter(
    requestedIndex,
    direction = 1
  ) {

    if (disposed) return;

    const index = wrap(requestedIndex);

    if (index === activeIndex) {

      rotateDial(index);

      return;

    }

    const previousIndex = activeIndex;

    transition?.kill();

    resetSlides(previousIndex);

    activeIndex = index;

    const oldSlide = slides[previousIndex];

    const newSlide = slides[index];

    const oldContent = contents[previousIndex];

    const newContent = contents[index];

    const newImage =
      newSlide.querySelector("img");

    updateInterface(index);

    rotateDial(index);

    // Reduced motion: instant chapter switch

    if (reducedMotion) {

      resetSlides(index);

      gsap.set(symbol, {
        morphSVG: symbolPaths[index],
      });

      if (progress) {

        gsap.set(progress, {
          scaleX: (index + 1) / count,
        });

      }

      return;

    }

    // ======================================
    // CINEMATIC TRANSITION
    // ======================================

    transition = gsap.timeline({

      defaults: {
        ease: "discoveryReveal",
      },

      onComplete() {

        resetSlides(index);

      },

    });

    // Old text exits

    transition.to(oldContent, {

      autoAlpha: 0,

      x: -35 * direction,

      duration: 0.4,

    }, 0);

    // Old image closes

    transition.to(oldSlide, {

      clipPath: "circle(0% at 50% 50%)",

      scale: 0.88,

      rotation: -18 * direction,

      duration: 0.75,

    }, 0);

    // New image prepares

    transition.set(newSlide, {

      autoAlpha: 1,

      zIndex: 2,

      scale: 0.85,

      rotation: 18 * direction,

      clipPath: "circle(0% at 50% 50%)",

    }, 0.35);

    // New circular portal opens

    transition.to(newSlide, {

      clipPath: "circle(75% at 50% 50%)",

      scale: 1,

      rotation: 0,

      duration: CONFIG.transitionDuration,

    }, 0.35);

    // Cinematic image zoom

    if (newImage) {

      transition.fromTo(
        newImage,

        {
          scale: 1.25,
        },

        {
          scale: 1,
          duration: 1.5,
          ease: "power3.out",
        },

        0.35
      );

    }

    // New content enters

    transition.fromTo(
      newContent,

      {
        autoAlpha: 0,
        x: 35 * direction,
        y: 15,
      },

      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
      },

      0.65
    );

    // Morph medical icon

    morphSymbol(index, transition);

    // Progress animation

    if (progress) {

      transition.to(progress, {

        scaleX: (index + 1) / count,

        duration: 0.8,

        ease: "power3.out",

      }, 0.35);

    }

  }

  // ========================================
  // NAVIGATION
  // ========================================

  function navigateTo(requestedIndex) {

    const index = wrap(requestedIndex);

    const direction =
      requestedIndex > activeIndex ? 1 : -1;

    showChapter(index, direction);

    // Synchronize buttons with pinned scroll

    if (scrollController) {

      const start = scrollController.start;

      const end = scrollController.end;

      const target =
        start +
        (end - start) *
        ((index + 0.5) / count);

      const lenis = getLenis();

      if (lenis) {

        lenis.scrollTo(target, {
          immediate: true,
        });

      } else {

        window.scrollTo({
          top: target,
          behavior: "instant",
        });

      }

    }

  }

  // ========================================
  // CHAPTER BUTTONS
  // ========================================

  buttons.forEach((button, index) => {

    listen(button, "click", () => {

      navigateTo(index);

    });

  });

  listen(previousButton, "click", () => {

    navigateTo(activeIndex - 1);

  });

  listen(nextButton, "click", () => {

    navigateTo(activeIndex + 1);

  });

  // ========================================
  // FLIP IMAGE EXPANSION
  // ========================================

  function toggleExpansion(force) {

    if (disposed) return;

    const nextState =
      typeof force === "boolean"
        ? force
        : !expanded;

    if (nextState === expanded) return;

    flipAnimation?.progress(1);

    const state = Flip.getState(frame);

    expanded = nextState;

    portal.classList.toggle(
      "is-expanded",
      expanded
    );

    expandButton?.setAttribute(
      "aria-expanded",
      String(expanded)
    );

    if (expandButton) {

      expandButton.textContent =
        expanded
          ? "Close visual ↙"
          : "Expand visual ↗";

    }

    if (!reducedMotion) {

      flipAnimation = Flip.from(state, {

        duration: 0.9,

        ease: "discoveryReveal",

        absolute: false,

        scale: true,

      });

    }

  }

  listen(expandButton, "click", () => {

    toggleExpansion();

  });

  listen(document, "keydown", (event) => {

    if (
      event.key === "Escape" &&
      expanded
    ) {

      toggleExpansion(false);

      expandButton?.focus();

    }

  });

  // ========================================
  // MOTION PREFERENCES
  // ========================================

  const motionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  listen(motionQuery, "change", (event) => {

    reducedMotion = event.matches;

    transition?.kill();

    dialTween?.kill();

    flipAnimation?.progress(1);

    resetSlides(activeIndex);

    gsap.set(symbol, {
      morphSVG: symbolPaths[activeIndex],
    });

  });

  // ========================================
  // HEADING ANIMATION
  // ========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      let split = null;

      if (heading) {

        split = SplitText.create(heading, {

          type: "words",

          aria: "auto",

        });

        const tl = gsap.timeline({

          scrollTrigger: {

            trigger: heading,

            start: "top 85%",

            once: true,

          },

        });

        tl.from(split.words, {

          yPercent: 100,

          opacity: 0,

          rotateX: -45,

          transformOrigin: "50% 100%",

          duration: 1.1,

          stagger: 0.07,

          ease: "power4.out",

        });

        if (intro) {

          tl.from(intro, {

            y: 20,

            opacity: 0,

            duration: 0.7,

          }, "-=0.5");

        }

      }

      // ====================================
      // DRAW SVG MEDICAL SYMBOL
      // ====================================

      gsap.fromTo(
        symbol,

        {
          drawSVG: "0%",
        },

        {
          drawSVG: "100%",

          duration: 1.5,

          ease: "power2.inOut",

          scrollTrigger: {

            trigger: portal,

            start: "top 85%",

            once: true,

          },

        }

      );

      return () => {

        split?.revert();

      };

    }

  );

  // ========================================
  // DESKTOP SCROLL EXPERIENCE
  // ========================================

  mm.add(

    "(min-width: 901px) and " +
    "(min-height: 700px) and " +
    "(prefers-reduced-motion: no-preference)",

    () => {

      let lastScrollIndex = -1;

      portal.classList.add("is-cinematic");

      scrollController = ScrollTrigger.create({

        id: "medical-discovery-portal",

        trigger: portal,

        start: "top top",

        end: () =>
          `+=${window.innerHeight * CONFIG.scrollDistance}`,

        pin: true,

        pinSpacing: true,

        anticipatePin: 1,

        invalidateOnRefresh: true,

        markers: false,

        onUpdate(self) {

          const index = Math.min(

            count - 1,

            Math.floor(
              self.progress * count
            )

          );

          if (index === lastScrollIndex) {

            return;

          }

          lastScrollIndex = index;

          showChapter(index, self.direction);

        },

        onLeave() {

          toggleExpansion(false);

        },

        onLeaveBack() {

          toggleExpansion(false);

        },

      });

      requestScrollRefresh();

      return () => {

        scrollController?.kill();

        scrollController = null;

        portal.classList.remove(
          "is-cinematic"
        );

        requestScrollRefresh();

      };

    }

  );

  // ========================================
  // MOTION PATH ORBITING PARTICLES
  // ========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      if (
        !orbitPath ||
        !particles.length
      ) return;

      const animations = particles.map(
        (particle, index) => {

          return gsap.to(particle, {

            motionPath: {

              path: orbitPath,

              align: orbitPath,

              alignOrigin: [0.5, 0.5],

              autoRotate: false,

              start: index / particles.length,

              end:
                index / particles.length + 1,

            },

            duration: 24,

            repeat: -1,

            ease: "none",

            paused: true,

          });

        }
      );

      function updateOrbit(active) {

        animations.forEach((animation) => {

          if (active && !document.hidden) {

            animation.play();

          } else {

            animation.pause();

          }

        });

      }

      const visibilityTrigger =
        ScrollTrigger.create({

          trigger: portal,

          start: "top bottom",

          end: "bottom top",

          onToggle(self) {

            updateOrbit(self.isActive);

          },

        });

      updateOrbit(
        visibilityTrigger.isActive
      );

      function handleVisibility() {

        updateOrbit(
          visibilityTrigger.isActive
        );

      }

      document.addEventListener(
        "visibilitychange",
        handleVisibility
      );

      return () => {

        document.removeEventListener(
          "visibilitychange",
          handleVisibility
        );

        visibilityTrigger.kill();

        animations.forEach((animation) => {

          animation.kill();

        });

      };

    }

  );

  // ========================================
  // DRAGGABLE ROTATION + INERTIA
  // ========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      function selectFromRotation(rotation) {

        const index = wrap(

          Math.round(
            -rotation / CONFIG.rotationStep
          )

        );

        navigateTo(index);

      }

      [draggable] = Draggable.create(dial, {

        type: "rotation",

        inertia: true,

        throwResistance: 1600,

        minDuration: 0.2,

        maxDuration: 1,

        snap: {

          rotation(value) {

            return gsap.utils.snap(

              CONFIG.rotationStep,

              value

            );

          },

        },

        onPress() {

          dialTween?.kill();

          dragging = true;

        },

        onDragEnd() {

          if (!this.isThrowing) {

            dragging = false;

            selectFromRotation(
              this.rotation
            );

          }

        },

        onThrowComplete() {

          dragging = false;

          selectFromRotation(
            this.rotation
          );

        },

        onRelease() {

          if (!this.isDragging) {

            dragging = false;

          }

        },

      });

      return () => {

        draggable?.kill();

        draggable = null;

        dragging = false;

      };

    }

  );

  // ========================================
  // OBSERVER — HORIZONTAL SWIPE
  // ========================================

  mm.add(

    "(pointer: coarse) and " +
    "(prefers-reduced-motion: no-preference)",

    () => {

      const observer = Observer.create({

        target: visual,

        type: "touch",

        tolerance: 45,

        dragMinimum: 15,

        lockAxis: true,

        preventDefault: false,

        onLeft() {

          navigateTo(activeIndex + 1);

        },

        onRight() {

          navigateTo(activeIndex - 1);

        },

      });

      return () => {

        observer.kill();

      };

    }

  );

  // ========================================
  // MODIFIERS — INFINITE MARQUEE
  // ========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      if (!marquee) return;

      let animation = null;

      let visible = false;

      function rebuildMarquee() {

        animation?.kill();

        const distance =
          marquee.scrollWidth / 2;

        if (!distance) return;

        gsap.set(marquee, { x: 0 });

        animation = gsap.to(marquee, {

          x: -distance,

          duration: distance / 35,

          repeat: -1,

          ease: "none",

          paused:
            !visible || document.hidden,

          modifiers: {

            x(value) {

              const wrapped =
                gsap.utils.wrap(

                  -distance,

                  0,

                  parseFloat(value)

                );

              return `${wrapped}px`;

            },

          },

        });

      }

      function syncPlayback() {

        if (visible && !document.hidden) {

          animation?.play();

        } else {

          animation?.pause();

        }

      }

      const trigger = ScrollTrigger.create({

        trigger: marquee,

        start: "top bottom",

        end: "bottom top",

        onToggle(self) {

          visible = self.isActive;

          syncPlayback();

        },

      });

      visible = trigger.isActive;

      rebuildMarquee();

      const resizeObserver =
        new ResizeObserver(rebuildMarquee);

      resizeObserver.observe(marquee);

      document.addEventListener(
        "visibilitychange",
        syncPlayback
      );

      return () => {

        resizeObserver.disconnect();

        trigger.kill();

        animation?.kill();

        document.removeEventListener(
          "visibilitychange",
          syncPlayback
        );

        gsap.set(marquee, {
          clearProps: "transform",
        });

      };

    }

  );

  updateInterface(0);

  requestScrollRefresh();

  if (import.meta.env.DEV) {

    console.log(
      "INTERACTIVE MEDICAL DISCOVERY READY"
    );

  }

  // ========================================
  // COMPLETE CLEANUP
  // ========================================

  return () => {

    if (disposed) return;

    disposed = true;

    transition?.kill();

    dialTween?.kill();

    flipAnimation?.kill();

    cleanups.forEach((cleanup) => {

      cleanup();

    });

    mm.revert();

    initialContext.revert();

    portal.classList.remove(
      "is-expanded",
      "is-cinematic"
    );

    gsap.set(
      [...slides, ...contents, dial, symbol],
      {
        clearProps: "all",
      }
    );

    requestScrollRefresh();

  };

}