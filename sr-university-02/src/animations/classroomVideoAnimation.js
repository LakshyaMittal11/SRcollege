
import {
  gsap,
  ScrollTrigger,
} from "./gsap.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
  scrollDistance: 3,
  scrub: 0.6,
  seekThreshold: 1 / 30,
  loadingTimeout: 15000,
};

const activeSections = new WeakMap();

// ==========================================
// INITIALIZE CLASSROOM VIDEO
// ==========================================

export function initializeClassroomVideo(section) {

  if (!section) return () => {};

  if (activeSections.has(section)) {
    return activeSections.get(section);
  }

  const video =
    section.querySelector("#classroom-video");

  const firstStory =
    section.querySelector(".lecture-content");

  const secondStory =
    section.querySelector(".learning-content");

  const progressFill =
    section.querySelector(".lecture-progress-fill");

  const videoProgress =
    section.querySelector(".video-progress-fill");

  const percentage =
    section.querySelector(".video-percentage");

  const loading =
    section.querySelector(".viewer-loading");

  const errorPanel =
    section.querySelector(".viewer-error");

  const retryButton =
    section.querySelector("#retry-video");

  if (!video || !firstStory || !secondStory) {
    return () => {};
  }

  let disposed = false;
  let initialized = false;
  let timeoutId = null;
  let mm = null;

  video.muted = true;
  video.playsInline = true;

  // ========================================
  // LOADING STATE
  // ========================================

  function showLoading() {

    if (loading) loading.hidden = false;

    if (errorPanel) errorPanel.hidden = true;

    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {

      showError(
        new Error("Classroom video loading timeout")
      );

    }, CONFIG.loadingTimeout);

  }

  // ========================================
  // ERROR STATE
  // ========================================

  function showError(error) {

    if (disposed) return;

    clearTimeout(timeoutId);

    mm?.revert();

    mm = null;
    initialized = false;

    video.pause();
    video.controls = true;

    section.classList.remove(
      "is-cinematic",
      "video-ready"
    );

    if (loading) loading.hidden = true;

    if (errorPanel) errorPanel.hidden = false;

    requestScrollRefresh();

    console.error(
      "CLASSROOM VIDEO ERROR:",
      error
    );

  }

  // ========================================
  // VIDEO READY
  // ========================================

  function handleVideoReady() {

    if (disposed || initialized) return;

    if (
      !Number.isFinite(video.duration) ||
      video.duration <= 0 ||
      video.readyState < 2
    ) {
      return;
    }

    initialized = true;

    clearTimeout(timeoutId);

    if (loading) loading.hidden = true;

    if (errorPanel) errorPanel.hidden = true;

    section.classList.add("video-ready");

    mm = gsap.matchMedia();

    // ======================================
    // DESKTOP CINEMATIC MODE
    // ======================================

    mm.add(

      "(min-width: 901px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)",

      () => {

        section.classList.add("is-cinematic");

        video.pause();
        video.controls = false;

        const duration = video.duration;

        const maxTime = Math.max(
          0,
          duration - 0.04
        );

        const state = {
          progress: 0,
        };

        let active = true;
        let desiredTime = 0;
        let lastPercentage = -1;

        // ==================================
        // OPTIMIZED VIDEO SEEKING
        // ==================================

        function seekVideo() {

          if (
            disposed ||
            !active ||
            document.hidden ||
            video.seeking ||
            video.readyState < 2
          ) {
            return;
          }

          const difference = Math.abs(
            video.currentTime - desiredTime
          );

          const endpoint =
            desiredTime === 0 ||
            desiredTime === maxTime;

          const threshold = endpoint
            ? 0.001
            : CONFIG.seekThreshold;

          if (difference < threshold) return;

          try {

            video.currentTime = desiredTime;

          } catch (error) {

            console.warn(
              "VIDEO SEEK ERROR:",
              error
            );

          }

        }

        // ==================================
        // UPDATE VIDEO PROGRESS
        // ==================================

        function updateVideo() {

          const progress = gsap.utils.clamp(
            0,
            1,
            state.progress
          );

          desiredTime = progress * maxTime;

          seekVideo();

          const value = Math.round(
            progress * 100
          );

          if (
            percentage &&
            value !== lastPercentage
          ) {

            percentage.textContent =
              `${value}%`;

            lastPercentage = value;

          }

        }

        // Process latest requested frame
        // after the previous seek completes.

        video.addEventListener(
          "seeked",
          seekVideo
        );

        video.addEventListener(
          "canplay",
          seekVideo
        );

        document.addEventListener(
          "visibilitychange",
          seekVideo
        );

        // ==================================
        // INITIAL STORY POSITIONS
        // ==================================

        gsap.set(firstStory, {
          autoAlpha: 1,
          y: 0,
        });

        gsap.set(secondStory, {
          autoAlpha: 0,
          y: 45,
        });

        const progressBars = [
          progressFill,
          videoProgress,
        ].filter(Boolean);

        if (progressBars.length) {

          gsap.set(progressBars, {
            scaleX: 0,
            transformOrigin: "left center",
          });

        }

        // ==================================
        // MAIN SCROLL TIMELINE
        // ==================================

        const timeline = gsap.timeline({

          defaults: {
            ease: "none",
          },

          scrollTrigger: {

            id: "classroom-video-tour",

            trigger: section,

            start: "top top",

            end: () =>
              `+=${window.innerHeight * CONFIG.scrollDistance}`,

            pin: true,

            pinSpacing: true,

            scrub: CONFIG.scrub,

            anticipatePin: 1,

            invalidateOnRefresh: true,

            markers: false,

          },

        });

        // Scroll controls video time.

        timeline.to(

          state,

          {
            progress: 1,
            duration: 10,
            onUpdate: updateVideo,
          },

          0

        );

        // ==================================
        // FIRST STORY EXIT
        // ==================================

        timeline.to(

          firstStory,

          {
            autoAlpha: 0,
            y: -45,
            duration: 1,
            ease: "power2.inOut",
          },

          4

        );

        // ==================================
        // SECOND STORY ENTER
        // ==================================

        timeline.to(

          secondStory,

          {
            autoAlpha: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
          },

          5

        );

        // ==================================
        // PROGRESS BAR
        // ==================================

        if (progressBars.length) {

          timeline.to(

            progressBars,

            {
              scaleX: 1,
              duration: 10,
            },

            0

          );

        }

        updateVideo();

        requestScrollRefresh();

        if (import.meta.env.DEV) {

          console.log(
            "SCROLL CLASSROOM VIDEO READY"
          );

          console.log(
            "VIDEO DURATION:",
            duration,
            "seconds"
          );

        }

        // ==================================
        // DESKTOP CLEANUP
        // ==================================

        return () => {

          active = false;

          video.removeEventListener(
            "seeked",
            seekVideo
          );

          video.removeEventListener(
            "canplay",
            seekVideo
          );

          document.removeEventListener(
            "visibilitychange",
            seekVideo
          );

          video.pause();

          video.controls = true;

          section.classList.remove(
            "is-cinematic"
          );

          if (percentage) {
            percentage.textContent = "0%";
          }

          requestScrollRefresh();

        };

      }

    );

    // ======================================
    // MOBILE / SHORT SCREEN / REDUCED MOTION
    // ======================================

    mm.add(

      "(max-width: 900px), (max-height: 649px), (prefers-reduced-motion: reduce)",

      () => {

        video.pause();

        video.controls = true;

        section.classList.remove(
          "is-cinematic"
        );

        requestScrollRefresh();

        return () => {
          video.pause();
        };

      }

    );

  }

  // ========================================
  // VIDEO ERROR HANDLER
  // ========================================

  function handleVideoError() {

    showError(
      video.error ||
      new Error("Unable to load classroom video")
    );

  }

  // ========================================
  // RETRY VIDEO
  // ========================================

  function retryVideo() {

    if (disposed) return;

    mm?.revert();

    mm = null;

    initialized = false;

    section.classList.remove(
      "video-ready",
      "is-cinematic"
    );

    showLoading();

    video.load();

  }

  // ========================================
  // EVENT LISTENERS
  // ========================================

  video.addEventListener(
    "loadeddata",
    handleVideoReady
  );

  video.addEventListener(
    "canplay",
    handleVideoReady
  );

  video.addEventListener(
    "error",
    handleVideoError
  );

  retryButton?.addEventListener(
    "click",
    retryVideo
  );

  // ========================================
  // FINAL CLEANUP
  // ========================================

  function cleanup() {

    if (disposed) return;

    disposed = true;

    clearTimeout(timeoutId);

    video.removeEventListener(
      "loadeddata",
      handleVideoReady
    );

    video.removeEventListener(
      "canplay",
      handleVideoReady
    );

    video.removeEventListener(
      "error",
      handleVideoError
    );

    retryButton?.removeEventListener(
      "click",
      retryVideo
    );

    mm?.revert();

    video.pause();

    section.classList.remove(
      "is-cinematic",
      "video-ready"
    );

    activeSections.delete(section);

  }

  activeSections.set(section, cleanup);

  // ========================================
  // START INITIALIZATION
  // ========================================

  showLoading();

  if (video.error) {

    handleVideoError();

  } else if (video.readyState >= 2) {

    handleVideoReady();

  }

  return cleanup;

}

export default initializeClassroomVideo;