import gsap from "./gsap.js";

// ==========================================
// CURSOR CONFIGURATION
// ==========================================

const CONFIG = {
  dotDuration: 0.15,
  ringDuration: 0.45,

  magneticStrength: 0.25,
  magneticDuration: 0.5,

  ease: "power3.out",
};

let activeCleanup = null;

// ==========================================
// INITIALIZE CUSTOM CURSOR
// ==========================================

export function initializeCursorAnimation() {
  if (activeCleanup) {
    return activeCleanup;
  }

  const cursor = document.querySelector(".custom-cursor");
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  const label = document.querySelector(".cursor-label");

  if (!cursor || !dot || !ring || !label) {
    return () => {};
  }

  const mm = gsap.matchMedia();

  // ==========================================
  // DESKTOP + REDUCED MOTION SUPPORT
  // ==========================================

  mm.add(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    () => {
      let visible = false;
      let currentMode = "";

      const magneticElements = new Map();

      gsap.set(cursor, {
        autoAlpha: 0,
      });

      gsap.set([dot, ring], {
        xPercent: -50,
        yPercent: -50,
      });

      gsap.set(label, {
        autoAlpha: 0,
      });

      // ==========================================
      // HIGH PERFORMANCE CURSOR MOVEMENT
      // ==========================================

      const dotX = gsap.quickTo(dot, "x", {
        duration: CONFIG.dotDuration,
        ease: CONFIG.ease,
      });

      const dotY = gsap.quickTo(dot, "y", {
        duration: CONFIG.dotDuration,
        ease: CONFIG.ease,
      });

      const ringX = gsap.quickTo(ring, "x", {
        duration: CONFIG.ringDuration,
        ease: CONFIG.ease,
      });

      const ringY = gsap.quickTo(ring, "y", {
        duration: CONFIG.ringDuration,
        ease: CONFIG.ease,
      });

      // ==========================================
      // SHOW CURSOR
      // ==========================================

      function showCursor(x, y) {
        if (visible) return;

        visible = true;

        gsap.set([dot, ring], {
          x,
          y,
        });

        gsap.to(cursor, {
          autoAlpha: 1,
          duration: 0.2,
          overwrite: true,
        });
      }

      // ==========================================
      // HIDE CURSOR
      // ==========================================

      function hideCursor() {
        visible = false;

        gsap.to(cursor, {
          autoAlpha: 0,
          duration: 0.2,
          overwrite: true,
        });

        resetMagneticElements();
      }

      // ==========================================
      // CURSOR STATES
      // ==========================================

      function updateCursor(mode, text = "") {
        const nextMode = `${mode}:${text}`;

        if (currentMode === nextMode) return;

        currentMode = nextMode;

        cursor.dataset.mode = mode;

        if (mode === "view") {
          label.textContent = text || "VIEW";

          gsap.to(ring, {
            scale: 2.2,
            duration: 0.4,
            ease: "premium",
            overwrite: "auto",
          });

          gsap.to(dot, {
            scale: 0,
            duration: 0.2,
            overwrite: "auto",
          });

          gsap.to(label, {
            autoAlpha: 1,
            duration: 0.25,
            overwrite: true,
          });

          return;
        }

        if (mode === "link") {
          gsap.to(ring, {
            scale: 1.6,
            duration: 0.35,
            ease: "premium",
            overwrite: "auto",
          });

          gsap.to(dot, {
            scale: 0.7,
            duration: 0.25,
            overwrite: "auto",
          });
        } else {
          gsap.to(ring, {
            scale: 1,
            duration: 0.4,
            ease: "premium",
            overwrite: "auto",
          });

          gsap.to(dot, {
            scale: 1,
            duration: 0.25,
            overwrite: "auto",
          });
        }

        gsap.to(label, {
          autoAlpha: 0,
          duration: 0.2,
          overwrite: true,
        });
      }

      // ==========================================
      // POINTER MOVEMENT
      // ==========================================

      function handlePointerMove(event) {
        if (event.pointerType !== "mouse") {
          hideCursor();
          return;
        }

        if (
          document.hidden ||
          document.documentElement.classList.contains(
            "is-loading"
          )
        ) {
          hideCursor();
          return;
        }

        const { clientX, clientY } = event;

        showCursor(clientX, clientY);

        dotX(clientX);
        dotY(clientY);

        ringX(clientX);
        ringY(clientY);

        const target = event.target;

        if (!(target instanceof Element)) {
          return;
        }

        const viewElement = target.closest(
          "[data-cursor-text]"
        );

        const interactiveElement = target.closest(
          "a, button, [role='button'], [data-cursor-hover]"
        );

        if (viewElement) {
          updateCursor(
            "view",
            viewElement.dataset.cursorText
          );
        } else if (interactiveElement) {
          updateCursor("link");
        } else {
          updateCursor("default");
        }
      }

      // ==========================================
      // MAGNETIC BUTTONS
      // ==========================================

      const elements = document.querySelectorAll(
        "[data-magnetic]"
      );

      elements.forEach((element) => {
        const inner = element.querySelector(
          "[data-magnetic-inner]"
        );

        if (!inner) return;

        const xTo = gsap.quickTo(inner, "x", {
          duration: CONFIG.magneticDuration,
          ease: "power3.out",
        });

        const yTo = gsap.quickTo(inner, "y", {
          duration: CONFIG.magneticDuration,
          ease: "power3.out",
        });

        function move(event) {
          if (event.pointerType !== "mouse") return;

          const rect = element.getBoundingClientRect();

          const x =
            event.clientX -
            rect.left -
            rect.width / 2;

          const y =
            event.clientY -
            rect.top -
            rect.height / 2;

          xTo(x * CONFIG.magneticStrength);
          yTo(y * CONFIG.magneticStrength);
        }

        function reset() {
          xTo(0);
          yTo(0);
        }

        element.addEventListener(
          "pointermove",
          move,
          { passive: true }
        );

        element.addEventListener(
          "pointerleave",
          reset
        );

        magneticElements.set(element, {
          inner,
          move,
          reset,
          xTo,
          yTo,
        });
      });

      function resetMagneticElements() {
        magneticElements.forEach(({ reset }) => {
          reset();
        });
      }

      // ==========================================
      // PAGE VISIBILITY
      // ==========================================

      function handleVisibility() {
        if (document.hidden) {
          hideCursor();
        }
      }

      // ==========================================
      // EVENT LISTENERS
      // ==========================================

      window.addEventListener(
        "pointermove",
        handlePointerMove,
        { passive: true }
      );

      document.documentElement.addEventListener(
        "pointerleave",
        hideCursor
      );

      window.addEventListener("blur", hideCursor);

      document.addEventListener(
        "visibilitychange",
        handleVisibility
      );

      if (import.meta.env.DEV) {
        console.log("GSAP CUSTOM CURSOR READY");
      }

      // ==========================================
      // CLEANUP
      // ==========================================

      return () => {
        window.removeEventListener(
          "pointermove",
          handlePointerMove
        );

        document.documentElement.removeEventListener(
          "pointerleave",
          hideCursor
        );

        window.removeEventListener(
          "blur",
          hideCursor
        );

        document.removeEventListener(
          "visibilitychange",
          handleVisibility
        );

        magneticElements.forEach(
          ({ inner, move, reset, xTo, yTo }, element) => {
            element.removeEventListener(
              "pointermove",
              move
            );

            element.removeEventListener(
              "pointerleave",
              reset
            );

            xTo.tween.kill();
            yTo.tween.kill();

            gsap.set(inner, {
              clearProps: "transform",
            });
          }
        );

        magneticElements.clear();

        [dotX, dotY, ringX, ringY].forEach(
          (quickTween) => {
            quickTween.tween.kill();
          }
        );

        gsap.killTweensOf([
          cursor,
          dot,
          ring,
          label,
        ]);

        gsap.set(cursor, {
          autoAlpha: 0,
        });

        delete cursor.dataset.mode;
      };
    }
  );

  activeCleanup = () => {
    mm.revert();
    activeCleanup = null;
  };

  return activeCleanup;
}

export default initializeCursorAnimation;