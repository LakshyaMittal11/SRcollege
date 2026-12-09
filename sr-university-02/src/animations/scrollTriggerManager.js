import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ==========================================
// REFRESH CONFIGURATION
// ==========================================

const REFRESH_DELAY = 150;

let refreshTimer = null;

let refreshFrame = null;

let initialized = false;

let pendingRefresh = false;

let destroyed = false;

// ==========================================
// EXECUTE REFRESH
// ==========================================

function executeRefresh() {

  if (destroyed) return;

  // Avoid layout refresh during active scrolling

  if (ScrollTrigger.isScrolling()) {

    pendingRefresh = true;

    return;

  }

  pendingRefresh = false;

  if (refreshFrame !== null) {

    cancelAnimationFrame(refreshFrame);

  }

  refreshFrame = requestAnimationFrame(() => {

    refreshFrame = null;

    if (destroyed) return;

    if (ScrollTrigger.isScrolling()) {

      pendingRefresh = true;

      return;

    }

    ScrollTrigger.sort();

    ScrollTrigger.refresh();

  });

}

// ==========================================
// REQUEST REFRESH
// ==========================================

export function requestScrollRefresh() {

  if (destroyed) return;

  clearTimeout(refreshTimer);

  refreshTimer = setTimeout(() => {

    refreshTimer = null;

    executeRefresh();

  }, REFRESH_DELAY);

}

// ==========================================
// SCROLL END HANDLER
// ==========================================

function handleScrollEnd() {

  if (pendingRefresh) {

    requestScrollRefresh();

  }

}

// ==========================================
// INITIALIZE MANAGER
// ==========================================

export function initializeScrollTriggerManager() {

  if (initialized) {

    return destroyScrollTriggerManager;

  }

  initialized = true;

  destroyed = false;

  // Refresh after scrolling stops

  ScrollTrigger.addEventListener(

    "scrollEnd",

    handleScrollEnd

  );

  // Refresh after preloader completes

  window.addEventListener(

    "preloader:complete",

    requestScrollRefresh

  );

  document.addEventListener(

    "preloader:complete",

    requestScrollRefresh

  );

  // Refresh after fonts are loaded

  document.fonts.ready.then(() => {

    if (!destroyed) {

      requestScrollRefresh();

    }

  });

  // Initial refresh

  requestScrollRefresh();

  return destroyScrollTriggerManager;

}

// ==========================================
// CLEANUP
// ==========================================

export function destroyScrollTriggerManager() {

  destroyed = true;

  initialized = false;

  pendingRefresh = false;

  clearTimeout(refreshTimer);

  refreshTimer = null;

  if (refreshFrame !== null) {

    cancelAnimationFrame(refreshFrame);

    refreshFrame = null;

  }

  ScrollTrigger.removeEventListener(

    "scrollEnd",

    handleScrollEnd

  );

  window.removeEventListener(

    "preloader:complete",

    requestScrollRefresh

  );

  document.removeEventListener(

    "preloader:complete",

    requestScrollRefresh

  );

}