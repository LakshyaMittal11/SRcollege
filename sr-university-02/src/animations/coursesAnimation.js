import {
  gsap,
  ScrollTrigger,
  SplitText,
  Flip,
  Draggable,
  InertiaPlugin,
  DrawSVGPlugin,
} from "./gsap.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

// ==========================================
// ACTIVE SECTIONS
// ==========================================

const activeSections = new WeakMap();

// ==========================================
// INITIALIZE COURSES
// ==========================================

export function initializeCourses(section) {

  if (!section) return () => {};

  if (activeSections.has(section)) {
    return activeSections.get(section);
  }

  const mm = gsap.matchMedia();

  const select = (selector) =>
    section.querySelector(selector);

  const selectAll = (selector) =>
    Array.from(section.querySelectorAll(selector));

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const cleanups = [];

  let disposed = false;

  // ========================================
  // EVENT LISTENER HELPER
  // ========================================

  function listen(target, event, handler) {

    if (!target) return;

    target.addEventListener(event, handler);

    cleanups.push(() => {
      target.removeEventListener(event, handler);
    });

  }

  // ========================================
  // COURSE TABS
  // ========================================

  const tabs = selectAll(".course-tab");

  const panels = selectAll(".course-panel");

  const indicator = select(".tab-indicator");

  const tabContainer = select(".course-tabs");

  let activeIndex = Math.max(
    0,
    tabs.findIndex((tab) =>
      tab.classList.contains("active")
    )
  );

  let indicatorAnimation = null;

  let panelAnimation = null;

  function positionIndicator(tab) {

    if (!indicator || !tab) return;

    gsap.set(indicator, {
      left: tab.offsetLeft,
      top: tab.offsetTop,
      width: tab.offsetWidth,
      height: tab.offsetHeight,
    });

  }

  // ========================================
  // ACTIVATE TAB
  // ========================================

  function activateTab(index, focus = false) {

    if (
      disposed ||
      !tabs[index] ||
      !panels[index]
    ) {
      return;
    }

    if (index === activeIndex) {

      if (focus) tabs[index].focus();

      return;

    }

    indicatorAnimation?.kill();

    panelAnimation?.kill();

    const previousState =
      indicator && !reducedMotion.matches
        ? Flip.getState(indicator)
        : null;

    activeIndex = index;

    tabs.forEach((tab, tabIndex) => {

      const active = tabIndex === index;

      tab.classList.toggle("active", active);

      tab.setAttribute(
        "aria-selected",
        String(active)
      );

      tab.tabIndex = active ? 0 : -1;

    });

    panels.forEach((panel, panelIndex) => {

      panel.hidden = panelIndex !== index;

      gsap.set(panel, {
        clearProps: "opacity,visibility,transform",
      });

    });

    if (indicator) {

      gsap.set(indicator, {
        clearProps: "transform",
      });

      positionIndicator(tabs[index]);

    }

    // FLIP indicator animation

    if (previousState) {

      indicatorAnimation = Flip.from(
        previousState,
        {
          duration: 0.55,
          ease: "power3.inOut",
          scale: true,
          absolute: false,
        }
      );

    }

    // Panel transition

    if (!reducedMotion.matches) {

      panelAnimation = gsap.fromTo(

        panels[index],

        {
          autoAlpha: 0,
          y: 18,
        },

        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: "premium",
          clearProps: "opacity,visibility,transform",
        }

      );

    }

    if (focus) tabs[index].focus();

    requestScrollRefresh();

  }

  // ========================================
  // TAB KEYBOARD AND CLICK EVENTS
  // ========================================

  tabs.forEach((tab, index) => {

    listen(tab, "click", () => {
      activateTab(index);
    });

    listen(tab, "keydown", (event) => {

      let nextIndex = index;

      switch (event.key) {

        case "ArrowRight":

          nextIndex =
            (index + 1) % tabs.length;

          break;

        case "ArrowLeft":

          nextIndex =
            (index - 1 + tabs.length) %
            tabs.length;

          break;

        case "Home":

          nextIndex = 0;

          break;

        case "End":

          nextIndex = tabs.length - 1;

          break;

        default:

          return;

      }

      event.preventDefault();

      activateTab(nextIndex, true);

    });

  });

  positionIndicator(tabs[activeIndex]);

  // ========================================
  // RESPONSIVE TAB INDICATOR
  // ========================================

  let resizeObserver = null;

  if (
    tabContainer &&
    typeof ResizeObserver !== "undefined"
  ) {

    resizeObserver = new ResizeObserver(() => {

      if (disposed) return;

      indicatorAnimation?.kill();

      if (indicator) {

        gsap.set(indicator, {
          clearProps: "transform",
        });

      }

      positionIndicator(tabs[activeIndex]);

    });

    resizeObserver.observe(tabContainer);

  }

  // ========================================
  // SCROLL ANIMATIONS
  // ========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      const splits = [];

      const counterCleanups = [];

      // ====================================
      // HEADING SPLIT TEXT
      // ====================================

      const headings = selectAll(

        ".courses-heading, " +
        ".details-heading h2, " +
        ".curriculum-heading h2, " +
        ".departments-heading h2, " +
        ".closing-content h2"

      );

      headings.forEach((heading) => {

        const split = SplitText.create(
          heading,
          {
            type: "words",
            aria: "auto",
          }
        );

        splits.push(split);

        gsap.from(split.words, {

          opacity: 0,

          y: 45,

          rotationX: -25,

          duration: 0.95,

          stagger: 0.065,

          ease: "premium",

          scrollTrigger: {

            trigger: heading,

            start: "top 87%",

            once: true,

          },

        });

      });

      // ====================================
      // INTRO REVEAL
      // ====================================

      const intro = select(".courses-intro");

      if (intro) {

        gsap.from(intro, {

          autoAlpha: 0,

          y: 25,

          duration: 0.85,

          ease: "premium",

          scrollTrigger: {

            trigger: intro,

            start: "top 90%",

            once: true,

          },

        });

      }

      // ====================================
      // CINEMATIC IMAGE MASK
      // ====================================

      const media = select(".course-media");

      const image = media?.querySelector("img");

      if (media) {

        gsap.fromTo(

          media,

          {
            clipPath:
              "inset(0% 100% 0% 0% round 25px)",
          },

          {
            clipPath:
              "inset(0% 0% 0% 0% round 25px)",

            duration: 1.4,

            ease: "cinematic",

            scrollTrigger: {

              trigger: media,

              start: "top 85%",

              once: true,

            },

          }

        );

      }

      // ====================================
      // IMAGE PARALLAX
      // ====================================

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

              trigger: media,

              start: "top bottom",

              end: "bottom top",

              scrub: 1,

            },

          }

        );

      }

      // ====================================
      // COURSE CONTENT REVEAL
      // ====================================

      const content = select(".course-content");

      if (content) {

        const elements =
          content.querySelectorAll(

            ".course-eyebrow, h3, " +
            ".course-description, .course-action"

          );

        if (elements.length) {

          gsap.from(elements, {

            autoAlpha: 0,

            y: 30,

            stagger: 0.1,

            duration: 0.85,

            ease: "premium",

            scrollTrigger: {

              trigger: content,

              start: "top 85%",

              once: true,

            },

          });

        }

      }

      // ====================================
      // STAT CARDS
      // ====================================

      const stats = selectAll(".course-stat");

      const statsContainer =
        select(".course-stats");

      if (stats.length && statsContainer) {

        gsap.from(stats, {

          autoAlpha: 0,

          y: 30,

          scale: 0.97,

          duration: 0.75,

          stagger: 0.12,

          ease: "premium",

          scrollTrigger: {

            trigger: statsContainer,

            start: "top 90%",

            once: true,

          },

        });

      }

      // ====================================
      // ANIMATED COUNTERS
      // ====================================

      selectAll("[data-count]").forEach(
        (element) => {

          const finalValue =
            Number(element.dataset.count);

          const decimals = Math.min(
            10,
            Math.max(
              0,
              Number(element.dataset.decimals || 0)
            )
          );

          if (!Number.isFinite(finalValue)) return;

          const originalText =
            element.textContent;

          const counter = {
            value: 0,
          };

          gsap.to(counter, {

            value: finalValue,

            duration: 1.6,

            ease: "power2.out",

            scrollTrigger: {

              trigger: element,

              start: "top 90%",

              once: true,

            },

            onUpdate() {

              element.textContent =
                counter.value.toFixed(decimals);

            },

            onComplete() {

              element.textContent =
                finalValue.toFixed(decimals);

            },

          });

          counterCleanups.push(() => {

            element.textContent = originalText;

          });

        }
      );

      // ====================================
      // CURRICULUM PROGRESS LINE
      // ====================================

      const curriculum =
        select(".curriculum-timeline");

      const timelineLine =
        select(".curriculum-line-fill");

      if (curriculum && timelineLine) {

        gsap.fromTo(

          timelineLine,

          {
            scaleY: 0,
            transformOrigin: "top center",
          },

          {
            scaleY: 1,

            ease: "none",

            scrollTrigger: {

              trigger: curriculum,

              start: "top 80%",

              end: "bottom 65%",

              scrub: 0.8,

            },

          }

        );

      }

      // ====================================
      // CURRICULUM CARDS
      // ====================================

      selectAll(".curriculum-item").forEach(
        (item) => {

          const card =
            item.querySelector(".curriculum-content");

          const marker =
            item.querySelector(".curriculum-marker");

          const timeline = gsap.timeline({

            scrollTrigger: {

              trigger: item,

              start: "top 88%",

              once: true,

            },

          });

          if (marker) {

            timeline.from(marker, {

              scale: 0.7,

              opacity: 0,

              duration: 0.6,

              ease: "back.out(1.4)",

            });

          }

          if (card) {

            timeline.from(card, {

              autoAlpha: 0,

              x: 25,

              duration: 0.85,

              ease: "premium",

            }, 0.1);

          }

        }
      );

      // ====================================
      // DEPARTMENT GALLERY REVEAL
      // ====================================

      const departmentGrid =
        select(".departments-grid");

      if (departmentGrid) {

        gsap.from(departmentGrid, {

          opacity: 0,

          y: 30,

          duration: 0.9,

          ease: "premium",

          scrollTrigger: {

            trigger: departmentGrid,

            start: "top 90%",

            once: true,

          },

        });

      }

      // ====================================
      // DRAW SVG MEDICAL SYMBOL
      // ====================================

      const closing = select(".courses-closing");

      const shapes = selectAll(

        ".closing-decoration circle, " +
        ".closing-decoration path"

      );

      if (closing && shapes.length) {

        gsap.from(shapes, {

          drawSVG: "0%",

          duration: 1.5,

          stagger: 0.18,

          ease: "power2.inOut",

          scrollTrigger: {

            trigger: closing,

            start: "top 85%",

            once: true,

          },

        });

      }

      // ====================================
      // SCROLL CLEANUP
      // ====================================

      return () => {

        splits.forEach((split) => {
          split.revert();
        });

        counterCleanups.forEach((cleanup) => {
          cleanup();
        });

      };

    }

  );

  // ========================================
  // DESKTOP DRAGGABLE DEPARTMENTS
  // ========================================

  mm.add(

    "(min-width: 901px)",

    () => {

      const viewport =
        select(".department-viewport");

      const controls =
        select(".department-controls");

      const previousButton =
        select("[data-department-prev]");

      const nextButton =
        select("[data-department-next]");

      if (
        !viewport ||
        !controls ||
        !previousButton ||
        !nextButton
      ) {
        return;
      }

      viewport.classList.add("gallery-enabled");

      controls.hidden = false;

      let drag = null;

      let scrollTween = null;

      // ====================================
      // UPDATE GALLERY BUTTONS
      // ====================================

      function updateButtons() {

        const maxScroll =
          viewport.scrollWidth -
          viewport.clientWidth;

        previousButton.disabled =
          viewport.scrollLeft <= 1;

        nextButton.disabled =
          viewport.scrollLeft >= maxScroll - 1;

      }

      // ====================================
      // BUTTON SCROLL
      // ====================================

      function moveGallery(direction) {

        scrollTween?.kill();

        drag?.tween?.kill();

        const card = viewport.querySelector(
          ".department-wrapper"
        );

        const distance =
          (card?.offsetWidth ||
            viewport.clientWidth) + 22;

        const maxScroll = Math.max(
          0,
          viewport.scrollWidth -
          viewport.clientWidth
        );

        const target = gsap.utils.clamp(

          0,

          maxScroll,

          viewport.scrollLeft +
            direction * distance

        );

        if (reducedMotion.matches) {

          viewport.scrollLeft = target;

          return;

        }

        scrollTween = gsap.to(viewport, {

          scrollLeft: target,

          duration: 0.65,

          ease: "premium",

          overwrite: "auto",

          onUpdate: updateButtons,

        });

      }

      const previous = () => moveGallery(-1);

      const next = () => moveGallery(1);

      previousButton.addEventListener(
        "click",
        previous
      );

      nextButton.addEventListener(
        "click",
        next
      );

      viewport.addEventListener(
        "scroll",
        updateButtons,
        { passive: true }
      );

      const observer =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(updateButtons)
          : null;

      observer?.observe(viewport);

      // ====================================
      // DRAGGABLE + INERTIA
      // ====================================

      const dragMedia = gsap.matchMedia();

      dragMedia.add(

        "(hover: hover) and (pointer: fine) " +
        "and (prefers-reduced-motion: no-preference)",

        () => {

          drag = Draggable.create(viewport, {

            type: "scrollLeft",

            inertia: true,

            allowNativeTouchScrolling: true,

            dragResistance: 0.08,

            edgeResistance: 0.9,

            onPress() {

              scrollTween?.kill();

            },

            onDragStart() {

              section.classList.add(
                "department-dragging"
              );

            },

            onDragEnd() {

              section.classList.remove(
                "department-dragging"
              );

            },

            onThrowUpdate: updateButtons,

          })[0];

          return () => {

            drag?.tween?.kill();

            drag?.kill();

            drag = null;

            section.classList.remove(
              "department-dragging"
            );

          };

        }

      );

      updateButtons();

      requestScrollRefresh();

      // ====================================
      // GALLERY CLEANUP
      // ====================================

      return () => {

        dragMedia.revert();

        scrollTween?.kill();

        observer?.disconnect();

        previousButton.removeEventListener(
          "click",
          previous
        );

        nextButton.removeEventListener(
          "click",
          next
        );

        viewport.removeEventListener(
          "scroll",
          updateButtons
        );

        viewport.scrollLeft = 0;

        viewport.classList.remove(
          "gallery-enabled"
        );

        controls.hidden = true;

        if (!disposed) {
          requestScrollRefresh();
        }

      };

    }

  );

  // ========================================
  // INTERACTIVE DEPARTMENT CARD TILT
  // ========================================

  mm.add(

    "(hover: hover) and (pointer: fine) " +
    "and (prefers-reduced-motion: no-preference)",

    () => {

      const tiltCleanups = [];

      selectAll(".department-card").forEach(
        (card) => {

          const wrapper = card.parentElement;

          if (!wrapper) return;

          const rotateX = gsap.quickTo(

            card,

            "rotationX",

            {
              duration: 0.45,
              ease: "power3.out",
            }

          );

          const rotateY = gsap.quickTo(

            card,

            "rotationY",

            {
              duration: 0.45,
              ease: "power3.out",
            }

          );

          function handleLeave() {

            rotateX(0);

            rotateY(0);

            card.style.setProperty(
              "--glow-opacity",
              "0"
            );

          }

          function handleMove(event) {

            if (
              section.classList.contains(
                "department-dragging"
              ) ||
              event.buttons
            ) {

              handleLeave();

              return;

            }

            const rect =
              wrapper.getBoundingClientRect();

            if (!rect.width || !rect.height) return;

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

            rotateX((0.5 - y) * 7);

            rotateY((x - 0.5) * 7);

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

          wrapper.addEventListener(
            "pointermove",
            handleMove
          );

          wrapper.addEventListener(
            "pointerleave",
            handleLeave
          );

          wrapper.addEventListener(
            "pointerdown",
            handleLeave
          );

          tiltCleanups.push(() => {

            wrapper.removeEventListener(
              "pointermove",
              handleMove
            );

            wrapper.removeEventListener(
              "pointerleave",
              handleLeave
            );

            wrapper.removeEventListener(
              "pointerdown",
              handleLeave
            );

            rotateX.tween.kill();

            rotateY.tween.kill();

            gsap.set(card, {
              clearProps: "transform",
            });

            card.style.removeProperty("--mouse-x");

            card.style.removeProperty("--mouse-y");

            card.style.removeProperty(
              "--glow-opacity"
            );

          });

        }
      );

      return () => {

        tiltCleanups.forEach((cleanup) => {
          cleanup();
        });

      };

    }

  );

  // ========================================
  // FINAL CLEANUP
  // ========================================

  function cleanup() {

    if (disposed) return;

    disposed = true;

    indicatorAnimation?.kill();

    panelAnimation?.kill();

    resizeObserver?.disconnect();

    cleanups.forEach((destroy) => {
      destroy();
    });

    mm.revert();

    activeSections.delete(section);

  }

  activeSections.set(section, cleanup);

  requestScrollRefresh();

  if (import.meta.env.DEV) {

    console.log(
      "ROYAL SAPPHIRE COURSES READY"
    );

  }

  return cleanup;

}

export default initializeCourses;