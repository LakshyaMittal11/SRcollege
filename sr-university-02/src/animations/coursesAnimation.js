import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  Flip
);

export function initializeCourses(section) {

  if (!section) return () => {};

  const mm = gsap.matchMedia();

  const tabs = Array.from(
    section.querySelectorAll(".course-tab")
  );

  const panels = Array.from(
    section.querySelectorAll(".course-panel")
  );

  const indicator =
    section.querySelector(".tab-indicator");

  const tabContainer =
    section.querySelector(".course-tabs");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  let activeIndex = 0;

  let indicatorAnimation = null;

  let panelAnimation = null;

  let refreshFrame = 0;

  let disposed = false;

  const cleanups = [];

  // ========================================
  // REFRESH SCROLL TRIGGER
  // ========================================

  function refreshLayout() {

    cancelAnimationFrame(refreshFrame);

    refreshFrame = requestAnimationFrame(() => {

      if (!disposed) {

        ScrollTrigger.refresh();

      }

    });

  }

  // ========================================
  // TAB INDICATOR POSITION
  // ========================================

  function positionIndicator(tab) {

    if (!indicator || !tab) return;

    indicator.style.left =
      `${tab.offsetLeft}px`;

    indicator.style.top =
      `${tab.offsetTop}px`;

    indicator.style.width =
      `${tab.offsetWidth}px`;

    indicator.style.height =
      `${tab.offsetHeight}px`;

  }

  // ========================================
  // INTERACTIVE COURSE TABS
  // ========================================

  function activateTab(index, focus = false) {

    if (
      index < 0 ||
      index >= tabs.length ||
      !panels[index]
    ) return;

    if (index === activeIndex) {

      if (focus) tabs[index].focus();

      return;

    }

    indicatorAnimation?.kill();

    panelAnimation?.kill();

    if (indicator) {

      gsap.set(indicator, {

        clearProps: "transform",

      });

    }

    // Save previous indicator position

    const previousState =
      indicator && !reducedMotion.matches
        ? Flip.getState(indicator)
        : null;

    activeIndex = index;

    // Update selected tab

    tabs.forEach((tab, tabIndex) => {

      const isActive = tabIndex === index;

      tab.classList.toggle(
        "active",
        isActive
      );

      tab.setAttribute(
        "aria-selected",
        String(isActive)
      );

      tab.tabIndex = isActive ? 0 : -1;

    });

    // Show selected panel

    panels.forEach((panel, panelIndex) => {

      panel.hidden = panelIndex !== index;

      gsap.set(panel, {

        clearProps: "opacity,transform,visibility",

      });

    });

    positionIndicator(tabs[index]);

    // ======================================
    // GSAP FLIP ANIMATION
    // ======================================

    if (previousState) {

      indicatorAnimation = Flip.from(
        previousState,
        {

          duration: 0.5,

          ease: "power3.inOut",

          scale: true,

          absolute: false,

        }
      );

    }

    // ======================================
    // PANEL CONTENT REVEAL
    // ======================================

    if (!reducedMotion.matches) {

      panelAnimation = gsap.fromTo(

        panels[index],

        {

          opacity: 0,

          y: 15,

        },

        {

          opacity: 1,

          y: 0,

          duration: 0.45,

          ease: "power3.out",

          clearProps: "opacity,transform",

        }

      );

    }

    if (focus) {

      tabs[index].focus();

    }

    refreshLayout();

  }

  // ========================================
  // TAB EVENTS
  // ========================================

  tabs.forEach((tab, index) => {

    function handleClick() {

      activateTab(index);

    }

    function handleKeyDown(event) {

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

    }

    tab.addEventListener(
      "click",
      handleClick
    );

    tab.addEventListener(
      "keydown",
      handleKeyDown
    );

    cleanups.push(() => {

      tab.removeEventListener(
        "click",
        handleClick
      );

      tab.removeEventListener(
        "keydown",
        handleKeyDown
      );

    });

  });

  // Initial indicator position

  positionIndicator(tabs[0]);

  // ========================================
  // RESPONSIVE TAB INDICATOR
  // ========================================

  let resizeObserver = null;

  if (
    tabContainer &&
    typeof ResizeObserver !== "undefined"
  ) {

    resizeObserver = new ResizeObserver(() => {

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

      const heading =
        section.querySelector(".courses-heading");

      const intro =
        section.querySelector(".courses-intro");

      const media =
        section.querySelector(".course-media");

      const image =
        media.querySelector("img");

      const content =
        section.querySelector(".course-content");

      const stats =
        section.querySelectorAll(".course-stat");

      const departmentCards =
        section.querySelectorAll(
          ".department-wrapper"
        );

      const curriculumItems =
        section.querySelectorAll(
          ".curriculum-item"
        );

      // ====================================
      // SPLIT TEXT HEADING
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

        rotateX: -30,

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
      // CINEMATIC IMAGE REVEAL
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
      // COURSE CONTENT REVEAL
      // ====================================

      gsap.from(

        content.querySelectorAll(
          ".course-eyebrow, h3, .course-description, .course-action"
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
      // GLASS STAT CARDS
      // ====================================

      gsap.from(stats, {

        opacity: 0,

        y: 35,

        stagger: 0.12,

        duration: 0.8,

        ease: "power3.out",

        scrollTrigger: {

          trigger: section.querySelector(
            ".course-stats"
          ),

          start: "top 90%",

          once: true,

        },

      });

      // ====================================
      // ANIMATED COUNTERS
      // ====================================

      const counterElements =
        section.querySelectorAll("[data-count]");

      counterElements.forEach((element) => {

        const finalValue = Number(
          element.dataset.count
        );

        const decimals = Number(
          element.dataset.decimals || 0
        );

        if (!Number.isFinite(finalValue)) return;

        const counter = {

          value: 0,

        };

        gsap.to(counter, {

          value: finalValue,

          duration: 1.8,

          ease: "power2.out",

          scrollTrigger: {

            trigger: element,

            start: "top 90%",

            once: true,

          },

          onUpdate: () => {

            element.textContent =
              counter.value.toFixed(decimals);

          },

          onComplete: () => {

            element.textContent =
              finalValue.toFixed(decimals);

          },

        });

      });

      // ====================================
      // CURRICULUM TIMELINE
      // ====================================

      const timelineLine =
        section.querySelector(
          ".curriculum-line-fill"
        );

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

            trigger: section.querySelector(
              ".curriculum-timeline"
            ),

            start: "top 80%",

            end: "bottom 65%",

            scrub: 1,

          },

        }

      );

      curriculumItems.forEach((item) => {

        gsap.from(

          item.querySelector(
            ".curriculum-content"
          ),

          {

            opacity: 0,

            x: 35,

            duration: 0.9,

            ease: "power3.out",

            scrollTrigger: {

              trigger: item,

              start: "top 88%",

              once: true,

            },

          }

        );

      });

      // ====================================
      // DEPARTMENT CARDS
      // ====================================

      departmentCards.forEach((card) => {

        gsap.from(card, {

          opacity: 0,

          y: 50,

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

      return () => {

        split.revert();

        counterElements.forEach((element) => {

          element.textContent = Number(
            element.dataset.count
          ).toFixed(
            Number(element.dataset.decimals || 0)
          );

        });

      };

    }

  );

  // ========================================
  // DEPARTMENT CARD MOUSE TILT
  // ========================================

  mm.add(

    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",

    () => {

      const cards =
        section.querySelectorAll(
          ".department-card"
        );

      const tiltCleanups = [];

      cards.forEach((card) => {

        const wrapper = card.parentElement;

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

        tiltCleanups.push(() => {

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

          gsap.set(card, {

            clearProps: "transform",

          });

          card.style.removeProperty("--mouse-x");

          card.style.removeProperty("--mouse-y");

          card.style.removeProperty("--glow-opacity");

        });

      });

      return () => {

        tiltCleanups.forEach(
          (cleanup) => cleanup()
        );

      };

    }

  );

  // ========================================
  // FINAL CLEANUP
  // ========================================

  return () => {

    disposed = true;

    cancelAnimationFrame(refreshFrame);

    indicatorAnimation?.kill();

    panelAnimation?.kill();

    resizeObserver?.disconnect();

    cleanups.forEach(
      (cleanup) => cleanup()
    );

    mm.revert();

  };

}