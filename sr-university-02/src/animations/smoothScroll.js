import Lenis from "lenis";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
  requestScrollRefresh
} from "./scrollTriggerManager";

import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

// ==========================================
// GLOBAL LENIS INSTANCE
// ==========================================

let lenisInstance = null;

let destroyInstance = null;

// ==========================================
// SCROLL CONFIGURATION
// ==========================================

const CONFIG = {

  duration: 1.2,

  wheelMultiplier: 1,

  touchMultiplier: 1,

  navigationOffset: -90,

};

// ==========================================
// GET ACTIVE LENIS INSTANCE
// ==========================================

export function getLenis() {

  return lenisInstance;

}

// ==========================================
// GLOBAL SCROLL FUNCTION
// ==========================================

export function scrollToTarget(
  target,
  options = {}
) {

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const element =
    typeof target === "string"
      ? document.getElementById(
          target.replace(/^#/, "")
        )
      : target;

  if (
    typeof target !== "number" &&
    !element
  ) {

    return;

  }

  const offset =
    options.offset ??
    CONFIG.navigationOffset;

  // ========================================
  // LENIS SMOOTH SCROLL
  // ========================================

  if (lenisInstance && !reducedMotion) {

    lenisInstance.scrollTo(

      typeof target === "number"
        ? target
        : element,

      {

        offset:
          typeof target === "number"
            ? 0
            : offset,

        duration: CONFIG.duration,

        ...options,

      }

    );

    return;

  }

  // ========================================
  // NATIVE SCROLL FALLBACK
  // ========================================

  const top =
    typeof target === "number"
      ? target
      : element.getBoundingClientRect().top +
        window.scrollY +
        offset;

  window.scrollTo({

    top: Math.max(0, top),

    behavior: reducedMotion
      ? "instant"
      : "smooth",

  });

}

// ==========================================
// INITIALIZE SMOOTH SCROLLING
// ==========================================

export function initSmoothScroll() {

  if (destroyInstance) {

    return destroyInstance;

  }

  let disposed = false;

  let tickerCallback = null;

  let scrollCallback = null;

  const motionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  // ========================================
  // SYNCHRONIZE NAVIGATION MENU
  // ========================================

  function syncMenuState() {

    if (!lenisInstance) return;

    const menuOpen =
      document.documentElement.classList
        .contains("menu-open");

    if (menuOpen) {

      lenisInstance.stop();

    } else {

      lenisInstance.start();

    }

  }

  // ========================================
  // CREATE LENIS
  // ========================================

  function createLenis() {

    if (
      disposed ||
      lenisInstance ||
      motionQuery.matches
    ) {

      return;

    }

    lenisInstance = new Lenis({

      duration: CONFIG.duration,

      easing: (t) =>
        Math.min(
          1,
          1.001 - Math.pow(2, -10 * t)
        ),

      smoothWheel: true,

      syncTouch: false,

      wheelMultiplier:
        CONFIG.wheelMultiplier,

      touchMultiplier:
        CONFIG.touchMultiplier,

      infinite: false,

      autoRaf: false,

      autoResize: true,

      anchors: false,

      prevent: (node) => {

        return Boolean(

          node instanceof Element &&

          node.closest(
            "#navigation-menu, [data-lenis-prevent]"
          )

        );

      },

    });

    // ======================================
    // LENIS + SCROLLTRIGGER SYNCHRONIZATION
    // ======================================

    scrollCallback = () => {

      ScrollTrigger.update();

    };

    lenisInstance.on(
      "scroll",
      scrollCallback
    );

    // ======================================
    // SINGLE GSAP TICKER
    // ======================================

    tickerCallback = (time) => {

      lenisInstance?.raf(time * 1000);

    };

    gsap.ticker.add(tickerCallback);

    syncMenuState();

    requestScrollRefresh();

    if (import.meta.env.DEV) {

      console.log(
        "LENIS SMOOTH SCROLL READY"
      );

    }

  }

  // ========================================
  // DESTROY LENIS
  // ========================================

  function destroyLenis() {

    if (tickerCallback) {

      gsap.ticker.remove(
        tickerCallback
      );

      tickerCallback = null;

    }

    if (lenisInstance) {

      if (scrollCallback) {

        lenisInstance.off(
          "scroll",
          scrollCallback
        );

      }

      lenisInstance.destroy();

      lenisInstance = null;

    }

    scrollCallback = null;

  }

  // ========================================
  // REDUCED MOTION HANDLER
  // ========================================

  function handleMotionChange() {

    if (motionQuery.matches) {

      destroyLenis();

    } else {

      createLenis();

    }

    requestScrollRefresh();

  }

  // ========================================
  // NAVIGATION MENU OBSERVER
  // ========================================

  const menuObserver =
    new MutationObserver(() => {

      syncMenuState();

    });

  menuObserver.observe(

    document.documentElement,

    {

      attributes: true,

      attributeFilter: ["class"],

    }

  );

  // ========================================
  // GLOBAL ANCHOR NAVIGATION
  // ========================================

  function handleAnchorClick(event) {

    if (

      event.defaultPrevented ||

      event.button !== 0 ||

      event.ctrlKey ||

      event.metaKey ||

      event.shiftKey ||

      event.altKey

    ) {

      return;

    }

    const anchor =
      event.target instanceof Element
        ? event.target.closest("a[href]")
        : null;

    if (!anchor) return;

    if (

      anchor.hasAttribute("download") ||

      (
        anchor.target &&
        anchor.target !== "_self"
      )

    ) {

      return;

    }

    const href =
      anchor.getAttribute("href");

    if (

      !href ||

      !href.startsWith("#") ||

      href === "#"

    ) {

      return;

    }

    let id;

    try {

      id = decodeURIComponent(
        href.slice(1)
      );

    } catch {

      return;

    }

    const target =
      document.getElementById(id);

    if (!target) return;

    // ======================================
    // WAIT FOR MENU TO CLOSE
    // ======================================

    if (

      document.documentElement.classList
        .contains("menu-open")

    ) {

      return;

    }

    event.preventDefault();

    syncMenuState();

    // ======================================
    // HOME / BACK TO TOP
    // ======================================

    if (id === "home") {

      scrollToTarget(0);

    } else {

      scrollToTarget(target);

    }

    // ======================================
    // UPDATE URL HASH
    // ======================================

    if (window.location.hash !== href) {

      window.history.pushState(
        null,
        "",
        href
      );

    }

  }

  // ========================================
  // EVENT LISTENERS
  // ========================================

  document.addEventListener(

    "click",

    handleAnchorClick

  );

  motionQuery.addEventListener(

    "change",

    handleMotionChange

  );

  // ========================================
  // START LENIS
  // ========================================

  createLenis();

  // ========================================
  // GLOBAL CLEANUP
  // ========================================

  destroyInstance = () => {

    if (disposed) return;

    disposed = true;

    menuObserver.disconnect();

    document.removeEventListener(

      "click",

      handleAnchorClick

    );

    motionQuery.removeEventListener(

      "change",

      handleMotionChange

    );

    destroyLenis();

    destroyInstance = null;

    if (import.meta.env.DEV) {

      console.log(
        "LENIS SMOOTH SCROLL DESTROYED"
      );

    }

  };

  return destroyInstance;

}