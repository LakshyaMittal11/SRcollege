export function createViewerVisibility(
  element,
  onChange
) {

  if (!element) {
    return () => {};
  }

  let isIntersecting = true;
  let previousVisibility = null;
  let disposed = false;

  // ========================================
  // CHECK VIEWER VISIBILITY
  // ========================================

  function updateVisibility() {

    if (disposed) return;

    const isVisible =
      isIntersecting && !document.hidden;

    if (previousVisibility === isVisible) {
      return;
    }

    previousVisibility = isVisible;

    onChange(isVisible);

  }

  // ========================================
  // INTERSECTION OBSERVER
  // ========================================

  let observer = null;

  if ("IntersectionObserver" in window) {

    observer = new IntersectionObserver(

      ([entry]) => {

        isIntersecting = entry.isIntersecting;

        updateVisibility();

      },

      {
        root: null,
        rootMargin: "150px",
        threshold: 0,
      }

    );

    observer.observe(element);

  }

  // ========================================
  // BROWSER TAB VISIBILITY
  // ========================================

  document.addEventListener(
    "visibilitychange",
    updateVisibility
  );

  updateVisibility();

  // ========================================
  // CLEANUP
  // ========================================

  return () => {

    disposed = true;

    observer?.disconnect();

    document.removeEventListener(
      "visibilitychange",
      updateVisibility
    );

  };

}