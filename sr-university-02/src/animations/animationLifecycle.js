import {

  initializeScrollTriggerManager

} from "./scrollTriggerManager";

// ==========================================
// ANIMATION LIFECYCLE
// ==========================================

let cleanup = null;

export function initializeAnimationLifecycle() {

  if (cleanup) {

    return cleanup;

  }

  const destroyManager =
    initializeScrollTriggerManager();

  cleanup = () => {

    destroyManager();

    cleanup = null;

  };

  return cleanup;

}