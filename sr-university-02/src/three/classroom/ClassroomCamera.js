import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import * as THREE from "three";

import {
  createViewerVisibility
} from "./ViewerVisibility";

import {
  requestScrollRefresh
} from "../../animations/scrollTriggerManager";

gsap.registerPlugin(ScrollTrigger);

// ==========================================
// CAMERA CONFIGURATION
// ==========================================

const CONFIG = {

  scrollDistance: 3,

  scrub: 1,

  fps: 24,

  walkingDistance: 0.55,

  sideDistance: 0.12,

  heightDistance: 0.06,

  progressThreshold: 0.0005,

  requestTimeout: 3000,

};

// ==========================================
// SKETCHFAB API PROMISE
// ==========================================

function callAPI(api, method, ...args) {

  return new Promise((resolve, reject) => {

    if (typeof api[method] !== "function") {

      reject(
        new Error(`${method} is not available`)
      );

      return;

    }

    let settled = false;

    const timeout = setTimeout(() => {

      if (settled) return;

      settled = true;

      reject(
        new Error(`${method} timed out`)
      );

    }, CONFIG.requestTimeout);

    try {

      api[method](...args, (error, result) => {

        if (settled) return;

        settled = true;

        clearTimeout(timeout);

        if (error) {

          reject(error);

        } else {

          resolve(result);

        }

      });

    } catch (error) {

      clearTimeout(timeout);

      settled = true;

      reject(error);

    }

  });

}

// ==========================================
// CREATE SMOOTH CAMERA PATH
// ==========================================

function createCameraPath(camera) {

  const start = new THREE.Vector3(
    ...camera.position
  );

  const target = new THREE.Vector3(
    ...camera.target
  );

  const up = new THREE.Vector3(0, 0, 1);

  const originalDirection = target
    .clone()
    .sub(start)
    .normalize();

  const forward = originalDirection.clone();

  forward.z = 0;

  if (forward.lengthSq() < 0.000001) {

    forward.set(0, 1, 0);

  }

  forward.normalize();

  const right = new THREE.Vector3()
    .crossVectors(forward, up)
    .normalize();

  const distance = start.distanceTo(target);

  const walkingDistance =
    distance * CONFIG.walkingDistance;

  const sideDistance =
    distance * CONFIG.sideDistance;

  const heightDistance =
    distance * CONFIG.heightDistance;

  // ========================================
  // CAMERA WAYPOINTS
  // ========================================

  const points = [

    start.clone(),

    start.clone()
      .addScaledVector(
        forward,
        walkingDistance * 0.22
      )
      .addScaledVector(
        up,
        -heightDistance
      ),

    start.clone()
      .addScaledVector(
        forward,
        walkingDistance * 0.55
      )
      .addScaledVector(
        right,
        -sideDistance * 0.5
      )
      .addScaledVector(
        up,
        -heightDistance
      ),

    start.clone()
      .addScaledVector(
        forward,
        walkingDistance
      )
      .addScaledVector(
        up,
        -heightDistance
      ),

    start.clone()
      .addScaledVector(
        forward,
        walkingDistance
      )
      .addScaledVector(
        right,
        sideDistance
      )
      .addScaledVector(
        up,
        -heightDistance
      ),

  ];

  const curve = new THREE.CatmullRomCurve3(

    points,

    false,

    "centripetal"

  );

  // ========================================
  // REUSABLE OBJECTS
  // Avoid unnecessary object creation
  // ========================================

  const position = new THREE.Vector3();

  const direction = new THREE.Vector3();

  const lookAt = new THREE.Vector3();

  const quaternion = new THREE.Quaternion();

  // ========================================
  // SAMPLE CAMERA POSITION
  // ========================================

  function sample(progress) {

    progress = THREE.MathUtils.clamp(
      progress,
      0,
      1
    );

    curve.getPoint(progress, position);

    let angle;

    if (progress <= 0.65) {

      angle = Math.sin(
        (progress / 0.65) * Math.PI / 2
      ) * 12;

    } else {

      const turnProgress =
        (progress - 0.65) / 0.35;

      const smoothTurn =
        turnProgress *
        turnProgress *
        (3 - 2 * turnProgress);

      angle = THREE.MathUtils.lerp(
        12,
        140,
        smoothTurn
      );

    }

    quaternion.setFromAxisAngle(

      up,

      THREE.MathUtils.degToRad(angle)

    );

    direction
      .copy(originalDirection)
      .lerp(
        forward,
        Math.min(progress * 2, 1)
      )
      .normalize()
      .applyQuaternion(quaternion);

    lookAt
      .copy(position)
      .addScaledVector(direction, distance);

    return {

      position: position.toArray(),

      target: lookAt.toArray(),

    };

  }

  return { sample };

}

// ==========================================
// INITIALIZE CLASSROOM CAMERA
// ==========================================

export function initializeClassroomCamera(
  api,
  section
) {

  if (!api || !section) {

    return () => {};

  }

  // ========================================
  // CAMERA STATE
  // ========================================

  let disposed = false;

  let testing = false;

  let cameraBusy = false;

  let viewerVisible = true;

  let requestTimeout = null;

  let requestId = 0;

  let originalCamera = null;

  let cameraPath = null;

  let lastProgress = -1;

  let lastUpdate = 0;

  const mm = gsap.matchMedia();

  // ========================================
  // SELECT CLASSROOM ELEMENTS
  // ========================================

  const firstContent = section.querySelector(
    ".lecture-content"
  );

  const secondContent = section.querySelector(
    ".learning-content"
  );

  const progressBar = section.querySelector(
    ".lecture-progress-fill"
  );

  const viewer = section.querySelector(
    ".lecture-frame"
  );

  // ========================================
  // VIEWER VISIBILITY
  // ========================================

  const destroyVisibility =
    createViewerVisibility(

      viewer || section,

      (visible) => {

        viewerVisible = visible;

        if (visible) {

          lastProgress = -1;

          lastUpdate = 0;

        }

      }

    );

  // ========================================
  // UNLOCK SKETCHFAB CAMERA
  // ========================================

  async function unlockCamera() {

    try {

      await callAPI(

        api,

        "setEnableCameraConstraints",

        false,

        {
          preventCameraConstraintsFocus: true,
        }

      );

    } catch (error) {

      console.warn(
        "CAMERA CONSTRAINT WARNING:",
        error
      );

    }

    if (disposed) return;

    api.setCameraEasing?.("easeLinear");

  }

  // ========================================
  // CAMERA INITIALIZATION
  // ========================================

  async function initialize() {

    try {

      await unlockCamera();

      if (disposed) return;

      originalCamera = await callAPI(

        api,

        "getCameraLookAt"

      );

      if (disposed) return;

      cameraPath = createCameraPath(
        originalCamera
      );

      console.log(
        "CLASSROOM CAMERA INITIALIZED"
      );

      // ====================================
      // RESPONSIVE CINEMATIC ANIMATION
      // ====================================

      mm.add(

        "(min-width: 901px) and " +
        "(min-height: 650px) and " +
        "(prefers-reduced-motion: no-preference)",

        () => {

          section.classList.add(
            "is-cinematic"
          );

          api.setUserInteraction?.(false);

          let active = true;

          lastProgress = -1;

          lastUpdate = 0;

          const state = {

            progress: 0,

          };

          // ==================================
          // OPTIMIZED CAMERA UPDATE
          // ==================================

          function updateCamera() {

            if (

              disposed ||

              !active ||

              !viewerVisible ||

              document.hidden ||

              testing ||

              cameraBusy ||

              section.classList.contains(
                "manual-camera-mode"
              )

            ) {

              return;

            }

            const now = performance.now();

            const interval =
              1000 / CONFIG.fps;

            // =================================
            // FPS THROTTLING
            // =================================

            if (now - lastUpdate < interval) {

              return;

            }

            const progress = state.progress;

            // =================================
            // SKIP UNNECESSARY CAMERA UPDATES
            // =================================

            const difference = Math.abs(
              progress - lastProgress
            );

            const isEndpoint =
              progress === 0 || progress === 1;

            if (

              difference === 0 ||

              (
                difference <
                  CONFIG.progressThreshold &&
                !isEndpoint
              )

            ) {

              return;

            }

            lastUpdate = now;

            const point = cameraPath.sample(
              progress
            );

            cameraBusy = true;

            const currentRequest = ++requestId;

            // =================================
            // CAMERA REQUEST TIMEOUT
            // =================================

            requestTimeout = setTimeout(() => {

              if (
                currentRequest !== requestId
              ) return;

              requestId++;

              cameraBusy = false;

              testing = true;

              console.warn(
                "CAMERA API RESPONSE TIMEOUT"
              );

            }, CONFIG.requestTimeout);

            // =================================
            // UPDATE SKETCHFAB CAMERA
            // =================================

            try {

              api.setCameraLookAt(

                point.position,

                point.target,

                0,

                (error) => {

                  if (
                    currentRequest !== requestId
                  ) return;

                  clearTimeout(requestTimeout);

                  requestTimeout = null;

                  cameraBusy = false;

                  if (disposed || !active) {

                    return;

                  }

                  if (error) {

                    testing = true;

                    console.warn(
                      "CAMERA UPDATE ERROR:",
                      error
                    );

                    return;

                  }

                  lastProgress = progress;

                }

              );

            } catch (error) {

              clearTimeout(requestTimeout);

              requestTimeout = null;

              requestId++;

              cameraBusy = false;

              testing = true;

              console.warn(
                "CAMERA UPDATE FAILED:",
                error
              );

            }

          }

          // ==================================
          // INITIAL CONTENT STATE
          // ==================================

          if (firstContent) {

            gsap.set(firstContent, {

              autoAlpha: 1,

              y: 0,

            });

          }

          if (secondContent) {

            gsap.set(secondContent, {

              autoAlpha: 0,

              y: 40,

            });

          }

          if (progressBar) {

            gsap.set(progressBar, {

              scaleX: 0,

              transformOrigin: "left center",

            });

          }

          // ==================================
          // MASTER SCROLL TIMELINE
          // ==================================

          const timeline = gsap.timeline({

            defaults: {

              ease: "none",

            },

            scrollTrigger: {

              id: "classroom-camera",

              trigger: section,

              start: "top top",

              end: () =>
                `+=${window.innerHeight *
                CONFIG.scrollDistance}`,

              pin: true,

              pinSpacing: true,

              scrub: CONFIG.scrub,

              anticipatePin: 1,

              invalidateOnRefresh: true,

              refreshPriority: -1,

              markers: false,

            },

          });

          // ==================================
          // PHASE 01 — CAMERA MOVEMENT
          // ==================================

          timeline.to(

            state,

            {

              progress: 1,

              duration: 6,

            },

            0

          );

          // ==================================
          // PHASE 02 — FIRST CONTENT EXIT
          // ==================================

          if (firstContent) {

            timeline.to(

              firstContent,

              {

                autoAlpha: 0,

                y: -40,

                duration: 0.7,

              },

              2.2

            );

          }

          // ==================================
          // PHASE 03 — SECOND CONTENT ENTRANCE
          // ==================================

          if (secondContent) {

            timeline.to(

              secondContent,

              {

                autoAlpha: 1,

                y: 0,

                duration: 0.9,

              },

              2.9

            );

          }

          // ==================================
          // SCROLL PROGRESS INDICATOR
          // ==================================

          if (progressBar) {

            timeline.to(

              progressBar,

              {

                scaleX: 1,

                duration: 6,

              },

              0

            );

          }

          // ==================================
          // GSAP TICKER
          // ==================================

          gsap.ticker.add(updateCamera);

          updateCamera();

          // ==================================
          // CENTRALIZED SCROLL REFRESH
          // ==================================

          requestScrollRefresh();

          console.log(
            "OPTIMIZED CLASSROOM CAMERA READY"
          );

          // ==================================
          // RESPONSIVE CLEANUP
          // ==================================

          return () => {

            active = false;

            requestId++;

            clearTimeout(requestTimeout);

            requestTimeout = null;

            cameraBusy = false;

            gsap.ticker.remove(updateCamera);

            timeline.scrollTrigger?.kill();

            timeline.kill();

            section.classList.remove(
              "is-cinematic"
            );

            [
              firstContent,
              secondContent,
              progressBar
            ].forEach((element) => {

              if (element) {

                gsap.set(element, {

                  clearProps:
                    "opacity,visibility,transform",

                });

              }

            });

            api.setUserInteraction?.(true);

          };

        }

      );

    } catch (error) {

      if (!disposed) {

        console.warn(
          "CLASSROOM INITIALIZATION ERROR:",
          error
        );

      }

    }

  }

  // ========================================
  // CAMERA DEBUGGING UTILITIES
  // ========================================

  window.readClassroomCamera = async () => {

    const camera = await callAPI(

      api,

      "getCameraLookAt"

    );

    console.log(camera);

    return camera;

  };

  // ========================================
  // MANUAL CAMERA TEST
  // ========================================

  window.testClassroomCamera = async () => {

    if (!cameraPath || cameraBusy) return;

    testing = true;

    const point = cameraPath.sample(0.5);

    return callAPI(

      api,

      "setCameraLookAt",

      point.position,

      point.target,

      2

    );

  };

  // ========================================
  // RESUME SCROLL CAMERA
  // ========================================

  window.resumeClassroomCamera = () => {

    testing = false;

    lastProgress = -1;

    lastUpdate = 0;

  };

  // ========================================
  // START CAMERA INITIALIZATION
  // ========================================

  initialize();

  // ========================================
  // FINAL CLEANUP
  // ========================================

  return () => {

    disposed = true;

    requestId++;

    clearTimeout(requestTimeout);

    destroyVisibility();

    mm.revert();

    delete window.readClassroomCamera;

    delete window.testClassroomCamera;

    delete window.resumeClassroomCamera;

  };

}