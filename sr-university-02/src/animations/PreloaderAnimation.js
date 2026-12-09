import {
  gsap,
  DrawSVGPlugin,
  SplitText,
} from "./gsap.js";

// ==========================================
// PRELOADER CONFIGURATION
// ==========================================

const CONFIG = {
  minimumDuration: 1800,
  maximumDuration: 8000,
  loadingDuration: 5,
  exitDuration: 1.2,
};

let activeCleanup = null;

// ==========================================
// INITIALIZE PRELOADER
// ==========================================

export function initializePreloader() {
  if (activeCleanup) {
    return activeCleanup;
  }

  const preloader = document.querySelector("#preloader");

  if (!preloader || preloader.hidden) {
    return () => {};
  }

  const root = document.documentElement;

  const title = preloader.querySelector(".preloader-title");
  const subtitle = preloader.querySelector(".preloader-subtitle");
  const tagline = preloader.querySelector(".preloader-tagline");

  const heartbeat = preloader.querySelector(".heartbeat-path");
  const rings = preloader.querySelectorAll(".medical-ring");
  const progressRing = preloader.querySelector(".progress-ring");

  const progressFill = preloader.querySelector(".loading-progress-fill");
  const percentage = preloader.querySelector(".loading-percentage");
  const loadingText = preloader.querySelector(".loading-text");

  const content = preloader.querySelector(".preloader-content");
  const bottom = preloader.querySelector(".preloader-bottom");
  const glow = preloader.querySelector(".preloader-glow");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let disposed = false;
  let finishing = false;
  let completed = false;

  let minimumTimer = null;
  let maximumTimer = null;

  let introTimeline = null;
  let exitTimeline = null;
  let progressTween = null;
  let heartbeatTween = null;
  let glowTween = null;
  let splitTitle = null;

  const startedAt = performance.now();

  const progress = {
    value: 0,
  };

  root.classList.add("is-loading");

  // ==========================================
  // UPDATE LOADING PROGRESS
  // ==========================================

  function updateProgress() {
    const value = Math.min(
      100,
      Math.max(0, Math.round(progress.value))
    );

    if (percentage) {
      percentage.textContent = `${value}%`;
    }

    if (progressFill) {
      gsap.set(progressFill, {
        scaleX: value / 100,
      });
    }

    if (progressRing) {
      gsap.set(progressRing, {
        drawSVG: `0% ${value}%`,
      });
    }
  }

  // ==========================================
  // COMPLETE PRELOADER
  // ==========================================

  function completePreloader() {
    if (completed || disposed) return;

    completed = true;

    clearTimeout(minimumTimer);
    clearTimeout(maximumTimer);

    introTimeline?.kill();
    progressTween?.kill();
    heartbeatTween?.kill();
    glowTween?.kill();

    splitTitle?.revert();
    splitTitle = null;

    preloader.hidden = true;

    root.classList.remove("is-loading");

    window.dispatchEvent(
      new CustomEvent("preloader:complete")
    );

    if (import.meta.env.DEV) {
      console.log("CINEMATIC PRELOADER COMPLETED");
    }
  }

  // ==========================================
  // CINEMATIC EXIT ANIMATION
  // ==========================================

  function playExitAnimation() {
    if (disposed || completed) return;

    if (reducedMotion) {
      completePreloader();
      return;
    }

    heartbeatTween?.kill();
    glowTween?.kill();
    introTimeline?.kill();

    exitTimeline = gsap.timeline({
      onComplete: completePreloader,
    });

    exitTimeline
      .to(content, {
        y: -65,
        scale: 0.96,
        autoAlpha: 0,
        duration: 0.65,
        ease: "premium",
      })
      .to(
        bottom,
        {
          y: 30,
          autoAlpha: 0,
          duration: 0.45,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        preloader,
        {
          clipPath:
            "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",

          duration: CONFIG.exitDuration,
          ease: "cinematic",
        },
        "-=0.15"
      );
  }

  // ==========================================
  // FINISH LOADING
  // ==========================================

  function finishLoading() {
    if (disposed || finishing || completed) {
      return;
    }

    finishing = true;

    clearTimeout(minimumTimer);
    clearTimeout(maximumTimer);

    progressTween?.kill();

    if (loadingText) {
      loadingText.textContent =
        "YOUR JOURNEY BEGINS";
    }

    if (reducedMotion) {
      progress.value = 100;

      updateProgress();
      completePreloader();

      return;
    }

    progressTween = gsap.to(progress, {
      value: 100,
      duration: 0.65,
      ease: "power2.out",

      onUpdate: updateProgress,
      onComplete: playExitAnimation,
    });
  }

  // ==========================================
  // MINIMUM LOADING DURATION
  // ==========================================

  function requestFinish() {
    if (disposed || finishing || completed) {
      return;
    }

    if (reducedMotion) {
      finishLoading();
      return;
    }

    const elapsed = performance.now() - startedAt;

    const remaining = Math.max(
      0,
      CONFIG.minimumDuration - elapsed
    );

    clearTimeout(minimumTimer);

    minimumTimer = setTimeout(
      finishLoading,
      remaining
    );
  }

  // ==========================================
  // INITIAL ANIMATION
  // ==========================================

  if (!reducedMotion) {
    gsap.set(preloader, {
      clipPath:
        "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    });

    gsap.set(progressFill, {
      scaleX: 0,
      transformOrigin: "left center",
    });

    gsap.set(progressRing, {
      drawSVG: "0%",
    });

    gsap.set(heartbeat, {
      drawSVG: "0%",
    });

    gsap.set(rings, {
      scale: 0.65,
      autoAlpha: 0,
      transformOrigin: "center center",
    });

    gsap.set([subtitle, tagline], {
      y: 20,
      autoAlpha: 0,
    });

    if (title) {
      splitTitle = new SplitText(title, {
        type: "chars",
      });

      gsap.set(splitTitle.chars, {
        yPercent: 110,
        autoAlpha: 0,
      });
    }

    // ========================================
    // INTRO TIMELINE
    // ========================================

    introTimeline = gsap.timeline();

    introTimeline
      .to(rings, {
        scale: 1,
        autoAlpha: 1,
        duration: 0.9,
        stagger: 0.12,
        ease: "premium",
      })
      .to(
        heartbeat,
        {
          drawSVG: "100%",
          duration: 1.1,
          ease: "power2.inOut",
        },
        0.15
      );

    if (splitTitle) {
      introTimeline.to(
        splitTitle.chars,
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.75,
          stagger: 0.025,
          ease: "premium",
        },
        0.45
      );
    }

    introTimeline.to(
      [subtitle, tagline],
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.7,
        stagger: 0.12,
        ease: "premium",
      },
      0.85
    );

    // ========================================
    // HEARTBEAT PULSE
    // ========================================

    heartbeatTween = gsap.to(heartbeat, {
      opacity: 0.5,
      duration: 0.65,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      delay: 1.3,
    });

    // ========================================
    // BACKGROUND GLOW
    // ========================================

    glowTween = gsap.to(glow, {
      scale: 1.2,
      opacity: 0.75,
      duration: 2.5,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    // ========================================
    // LOADING COUNTER
    // ========================================

    progressTween = gsap.to(progress, {
      value: 90,
      duration: CONFIG.loadingDuration,
      ease: "power2.out",
      onUpdate: updateProgress,
    });
  }

  // ==========================================
  // WAIT FOR PAGE AND FONTS
  // ==========================================

  function handlePageReady() {
    if (disposed) return;

    const fontsReady =
      document.fonts?.ready || Promise.resolve();

    Promise.resolve(fontsReady)
      .catch(() => {})
      .then(() => {
        if (!disposed) {
          requestFinish();
        }
      });
  }

  // ==========================================
  // CLEANUP
  // ==========================================

  activeCleanup = () => {
    if (disposed) return;

    disposed = true;

    clearTimeout(minimumTimer);
    clearTimeout(maximumTimer);

    window.removeEventListener(
      "load",
      handlePageReady
    );

    introTimeline?.kill();
    exitTimeline?.kill();
    progressTween?.kill();
    heartbeatTween?.kill();
    glowTween?.kill();

    splitTitle?.revert();

    preloader.hidden = true;

    root.classList.remove("is-loading");

    activeCleanup = null;
  };

  // ==========================================
  // FALLBACK TIMEOUT
  // ==========================================

  maximumTimer = setTimeout(
    finishLoading,
    CONFIG.maximumDuration
  );

  if (document.readyState === "complete") {
    handlePageReady();
  } else {
    window.addEventListener(
      "load",
      handlePageReady,
      { once: true }
    );
  }

  if (import.meta.env.DEV) {
    console.log("ROYAL SAPPHIRE PRELOADER READY");
  }

  return activeCleanup;
}

export default initializePreloader;