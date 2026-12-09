import { useEffect, useState } from "react";

// ==========================================
// SCENE VISIBILITY HOOK
// ==========================================

export default function useSceneVisibility(ref) {

  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {

    const element = ref.current;

    if (!element) return;

    let isIntersecting = true;

    let observer = null;

    // ======================================
    // UPDATE VISIBILITY
    // ======================================

    function updateVisibility() {

      setIsVisible(
        isIntersecting && !document.hidden
      );

    }

    // ======================================
    // INTERSECTION OBSERVER
    // ======================================

    if (typeof IntersectionObserver !== "undefined") {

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

    // ======================================
    // BROWSER TAB VISIBILITY
    // ======================================

    document.addEventListener(
      "visibilitychange",
      updateVisibility
    );

    updateVisibility();

    // ======================================
    // CLEANUP
    // ======================================

    return () => {

      observer?.disconnect();

      document.removeEventListener(
        "visibilitychange",
        updateVisibility
      );

    };

  }, [ref]);

  return isVisible;

}