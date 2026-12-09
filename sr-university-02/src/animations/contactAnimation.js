import {
  gsap,
  ScrollTrigger,
  Draggable,
  Observer,
} from "./gsap.js";

import {
  requestScrollRefresh,
} from "./scrollTriggerManager.js";

const activeSections = new WeakMap();

// ==========================================
// CONTACT ANIMATION
// ==========================================

export function initializeContact(section) {

  if (!section) return () => {};

  activeSections.get(section)?.();

  const mm = gsap.matchMedia();

  const cleanups = [];

  // ==========================================
  // DOM ELEMENTS
  // ==========================================

  const stage =
    section.querySelector(".portal-stage");

  const rotor =
    section.querySelector(".portal-rotor");

  const nodes = Array.from(
    section.querySelectorAll(".portal-node")
  );

  const panels = Array.from(
    section.querySelectorAll(".connection-panel")
  );

  const pulse =
    section.querySelector(".portal-pulse");

  const form =
    section.querySelector(".contact-form");

  const formProgress =
    section.querySelector(".form-progress-fill");

  const formPercentage =
    section.querySelector(".form-percentage");

  const previous =
    section.querySelector(".portal-prev");

  const next =
    section.querySelector(".portal-next");

  const indicator =
    section.querySelector(".connection-indicator");

  const motionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const state = {
    angle: 0,
    activeIndex: 0,
  };

  let rotationTween = null;
  let panelTween = null;
  let pulseTween = null;
  let progressTween = null;
  let draggable = null;
  let disposed = false;

  const step =
    360 / Math.max(nodes.length, 1);

  const wrapIndex = gsap.utils.wrap(
    0,
    Math.max(nodes.length, 1)
  );

  const wrapAngle =
    gsap.utils.wrap(-180, 180);

  // ==========================================
  // EVENT MANAGEMENT
  // ==========================================

  function listen(element, event, handler) {

    if (!element) return;

    element.addEventListener(event, handler);

    cleanups.push(() => {

      element.removeEventListener(
        event,
        handler
      );

    });

  }

  // ==========================================
  // HIGH PERFORMANCE QUICK SETTERS
  // ==========================================

  const setters = nodes.map((node) => ({

    x: gsap.quickSetter(node, "x", "px"),

    y: gsap.quickSetter(node, "y", "px"),

    scale: gsap.quickSetter(node, "scale"),

    opacity: gsap.quickSetter(node, "opacity"),

    zIndex: gsap.quickSetter(node, "zIndex"),

  }));

  const depthScale = gsap.utils.mapRange(
    -1,
    1,
    0.78,
    1.12
  );

  const depthOpacity = gsap.utils.mapRange(
    -1,
    1,
    0.65,
    1
  );

  // ==========================================
  // 3D ORBITAL NAVIGATION
  // ==========================================

  function renderOrbit() {

    if (!stage || motionQuery.matches) return;

    const nodeWidth =
      nodes[0]?.offsetWidth || 100;

    const radiusX = Math.max(
      0,
      Math.min(
        stage.clientWidth * 0.36,
        (stage.clientWidth - nodeWidth * 1.2) / 2,
        340
      )
    );

    const radiusY = Math.min(
      stage.clientHeight * 0.34,
      155
    );

    nodes.forEach((node, index) => {

      const angle =
        (index * step + state.angle) *
        Math.PI / 180;

      const depth = Math.cos(angle);

      const setter = setters[index];

      setter.x(
        Math.sin(angle) * radiusX
      );

      setter.y(
        Math.cos(angle) * radiusY
      );

      setter.scale(
        depthScale(depth)
      );

      setter.opacity(
        depthOpacity(depth)
      );

      setter.zIndex(
        Math.round(depth * 10) + 20
      );

    });

  }

  // ==========================================
  // THREE.JS SHADER COMMUNICATION
  // ==========================================

  function notifyScene(index) {

    window.dispatchEvent(

      new CustomEvent("contact:selection", {

        detail: {
          index,
        },

      })

    );

  }

  // ==========================================
  // ENERGY PULSE EFFECT
  // ==========================================

  function playEnergyPulse() {

    if (!pulse || motionQuery.matches) return;

    pulseTween?.kill();

    if (gsap.effects.energyPulse) {

      pulseTween = gsap.effects.energyPulse(
        pulse,
        {
          duration: 1.5,
          scale: 2.2,
        }
      );

    } else {

      pulseTween = gsap.fromTo(

        pulse,

        {
          scale: 0.8,
          opacity: 0.9,
        },

        {
          scale: 2.2,
          opacity: 0,
          duration: 1.5,
          ease: "power3.out",
        }

      );

    }

  }

  // ==========================================
  // CONNECTION PANEL TRANSITION
  // ==========================================

  function updatePanel(index, animate = true) {

    const selected = wrapIndex(index);

    state.activeIndex = selected;

    nodes.forEach((node, i) => {

      node.classList.toggle(
        "is-active",
        i === selected
      );

      node.setAttribute(
        "aria-pressed",
        String(i === selected)
      );

    });

    panelTween?.kill();

    panels.forEach((panel, i) => {

      panel.hidden = i !== selected;

      gsap.set(panel, {
        clearProps: "opacity,transform,clipPath",
      });

    });

    const panel = panels[selected];

    if (
      panel &&
      animate &&
      !motionQuery.matches
    ) {

      panelTween = gsap.timeline();

      panelTween.fromTo(

        panel,

        {
          opacity: 0,
          y: 20,

          clipPath:
            "inset(0% 0% 40% 0% round 20px)",
        },

        {
          opacity: 1,
          y: 0,

          clipPath:
            "inset(0% 0% 0% 0% round 20px)",

          duration: 0.85,

          ease: "portalEnergy",
        }

      );

    }

    if (indicator) {

      indicator.textContent =
        `${String(selected + 1).padStart(2, "0")} / ` +
        `${String(nodes.length).padStart(2, "0")}`;

    }

    notifyScene(selected);

    if (animate) {

      playEnergyPulse();

    }

    requestScrollRefresh();

  }

  // ==========================================
  // SHORTEST PATH ROTATION
  // ==========================================

  function selectNode(index) {

    if (!nodes.length || disposed) return;

    const selected = wrapIndex(index);

    rotationTween?.kill();

    draggable?.tween?.kill();

    const target = -selected * step;

    const difference = wrapAngle(
      target - state.angle
    );

    updatePanel(selected);

    if (motionQuery.matches) {

      state.angle = target;

      return;

    }

    rotationTween = gsap.to(state, {

      angle: state.angle + difference,

      duration: 1.1,

      ease: "portalEnergy",

      onUpdate: renderOrbit,

      onComplete() {

        state.angle = wrapAngle(state.angle);

        renderOrbit();

        if (rotor) {

          gsap.set(rotor, {
            rotation: state.angle,
          });

          draggable?.update();

        }

      },

    });

  }

  // ==========================================
  // BUTTON NAVIGATION
  // ==========================================

  nodes.forEach((node, index) => {

    listen(node, "click", () => {

      selectNode(index);

    });

  });

  listen(previous, "click", () => {

    selectNode(state.activeIndex - 1);

  });

  listen(next, "click", () => {

    selectNode(state.activeIndex + 1);

  });

  // ==========================================
  // KEYBOARD NAVIGATION
  // ==========================================

  listen(stage, "keydown", (event) => {

    if (event.key === "ArrowRight") {

      event.preventDefault();

      selectNode(state.activeIndex + 1);

    }

    if (event.key === "ArrowLeft") {

      event.preventDefault();

      selectNode(state.activeIndex - 1);

    }

  });

  // ==========================================
  // DRAGGABLE + INERTIA PHYSICS
  // ==========================================

  mm.add(

    "(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",

    () => {

      if (!stage || !rotor || !nodes.length) return;

      gsap.set(rotor, {
        rotation: state.angle,
      });

      function finishRotation() {

        if (!draggable) return;

        state.angle = draggable.rotation;

        renderOrbit();

        const selected = wrapIndex(
          Math.round(-state.angle / step)
        );

        selectNode(selected);

      }

      [draggable] = Draggable.create(rotor, {

        type: "rotation",

        inertia: true,

        dragResistance: 0.08,

        throwResistance: 1800,

        minDuration: 0.25,

        maxDuration: 1.3,

        dragClickables: false,

        snap(value) {

          return gsap.utils.snap(
            step,
            value
          );

        },

        onPress() {

          rotationTween?.kill();

          gsap.set(rotor, {
            rotation: state.angle,
          });

          this.update();

        },

        onDrag() {

          state.angle = this.rotation;

          renderOrbit();

        },

        onThrowUpdate() {

          state.angle = this.rotation;

          renderOrbit();

        },

        onDragEnd() {

          if (!this.isThrowing) {

            finishRotation();

          }

        },

        onThrowComplete: finishRotation,

      });

      return () => {

        draggable?.tween?.kill();

        draggable?.kill();

        draggable = null;

      };

    }

  );

  // ==========================================
  // MOBILE GESTURE OBSERVER
  // ==========================================

  mm.add(

    "(pointer: coarse) and (prefers-reduced-motion: no-preference)",

    () => {

      if (!stage || !nodes.length) return;

      let handled = false;

      const observer = Observer.create({

        target: stage,

        type: "touch",

        tolerance: 35,

        dragMinimum: 20,

        lockAxis: true,

        preventDefault: false,

        ignore: ".portal-node, button, a",

        onPress() {

          handled = false;

        },

        onLeft() {

          if (handled) return;

          handled = true;

          selectNode(state.activeIndex + 1);

        },

        onRight() {

          if (handled) return;

          handled = true;

          selectNode(state.activeIndex - 1);

        },

      });

      return () => {

        observer.kill();

      };

    }

  );

  // ==========================================
  // ADVANCED SCROLL ANIMATIONS
  // ==========================================

  mm.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      const experience =
        section.querySelector(".portal-experience");

      const heading =
        section.querySelector(".contact-heading");

      const intro =
        section.querySelector(".contact-intro");

      const details =
        section.querySelectorAll(".contact-item");

      const map =
        section.querySelector(".contact-map");

      const closing =
        section.querySelector(".contact-closing");

      let navigationTween = null;

      // ======================================
      // SCROLL CONTROLLED GPU SHADER
      // ======================================

      if (experience) {

        const shaderState = {
          progress: 0,
        };

        gsap.to(shaderState, {

          progress: 1,

          ease: "none",

          scrollTrigger: {

            id: "contact-liquid-portal",

            trigger: experience,

            start: "top 95%",

            end: "center center",

            scrub: 0.8,

          },

          onUpdate() {

            window.dispatchEvent(

              new CustomEvent("contact:progress", {

                detail: {

                  progress: shaderState.progress,

                },

              })

            );

          },

        });

      }

      // ======================================
      // TIMELINE LABEL NAVIGATION
      // ======================================

      if (heading) {

        const titleTimeline = gsap.timeline({

          paused: true,

        });

        titleTimeline.addLabel("start");

        titleTimeline.fromTo(

          heading,

          {
            opacity: 0,
            y: 30,
            filter: "blur(10px)",
          },

          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",

            duration: 1.4,

            ease: "portalEnergy",
          }

        );

        if (intro) {

          titleTimeline.from(

            intro,

            {
              opacity: 0,
              y: 20,
              duration: 0.8,
              ease: "premium",
            },

            "-=0.6"

          );

        }

        titleTimeline.addLabel("ready");

        ScrollTrigger.create({

          id: "contact-title-navigation",

          trigger: heading,

          start: "top 85%",

          once: true,

          onEnter() {

            navigationTween =
              titleTimeline.tweenTo("ready", {

                ease: "power2.out",

              });

          },

        });

      }

      // ======================================
      // DISTRIBUTED CONTACT REVEAL
      // ======================================

      if (details.length) {

        gsap.from(details, {

          opacity: 0,

          x: -30,

          duration: 0.9,

          ease: "premium",

          stagger: gsap.utils.distribute({

            base: 0,

            amount: 0.45,

            from: "center",

          }),

          scrollTrigger: {

            trigger: details[0],

            start: "top 88%",

            once: true,

          },

        });

      }

      // ======================================
      // GOOGLE MAP APERTURE
      // ======================================

      if (map) {

        gsap.fromTo(

          map,

          {
            clipPath:
              "inset(12% 15% 12% 15% round 80px)",
          },

          {
            clipPath:
              "inset(0% 0% 0% 0% round 25px)",

            duration: 1.6,

            ease: "cinematic",

            scrollTrigger: {

              trigger: map,

              start: "top 85%",

              once: true,

            },

          }

        );

      }

      // ======================================
      // CINEMATIC CLOSING TYPOGRAPHY
      // ======================================

      if (closing) {

        const text = closing.querySelector("p");

        if (text) {

          gsap.fromTo(

            text,

            {
              scale: 0.85,
              opacity: 0.2,
              y: 35,
            },

            {
              scale: 1,
              opacity: 1,
              y: 0,

              ease: "none",

              scrollTrigger: {

                trigger: closing,

                start: "top 95%",

                end: "center 65%",

                scrub: 0.8,

              },

            }

          );

        }

      }

      return () => {

        navigationTween?.kill();

      };

    }

  );

  // ==========================================
  // LIVE FORM COMPLETION METER
  // ==========================================

  function updateFormProgress() {

    if (!form) return;

    const requiredFields = Array.from(
      form.querySelectorAll("[required]")
    );

    const validCount = requiredFields.filter(
      (field) => {

        if (!field.validity.valid) return false;

        if (field.type === "checkbox") {

          return field.checked;

        }

        return Boolean(field.value.trim());

      }
    ).length;

    const percentage = requiredFields.length

      ? validCount / requiredFields.length

      : 0;

    progressTween?.kill();

    if (formProgress) {

      progressTween = gsap.to(formProgress, {

        scaleX: percentage,

        duration: motionQuery.matches
          ? 0
          : 0.65,

        ease: "power3.out",

      });

    }

    if (formPercentage) {

      formPercentage.textContent =
        `${Math.round(percentage * 100)}%`;

    }

  }

  listen(form, "input", updateFormProgress);

  listen(form, "change", updateFormProgress);

  // ==========================================
  // INTERACTIVE FORM ENERGY LINES
  // ==========================================

  section.querySelectorAll(".form-field")

    .forEach((field) => {

      const line =
        field.querySelector(".field-energy");

      if (!line) return;

      let fieldTween = null;

      listen(field, "focusin", () => {

        fieldTween?.kill();

        fieldTween = gsap.to(line, {

          scaleX: 1,

          duration: motionQuery.matches
            ? 0
            : 0.65,

          ease: "portalEnergy",

        });

      });

      listen(field, "focusout", (event) => {

        if (field.contains(event.relatedTarget)) {
          return;
        }

        fieldTween?.kill();

        fieldTween = gsap.to(line, {

          scaleX: 0,

          duration: motionQuery.matches
            ? 0
            : 0.4,

          ease: "power3.out",

        });

      });

      cleanups.push(() => {

        fieldTween?.kill();

        gsap.set(line, {
          clearProps: "transform",
        });

      });

    });

  // ==========================================
  // RESPONSIVE ORBIT
  // ==========================================

  const resizeObserver = new ResizeObserver(() => {

    renderOrbit();

  });

  if (stage) {

    resizeObserver.observe(stage);

  }

  // ==========================================
  // REDUCED MOTION SUPPORT
  // ==========================================

  function handleMotionChange() {

    rotationTween?.kill();

    panelTween?.kill();

    pulseTween?.kill();

    if (pulse) {

      gsap.set(pulse, {
        opacity: 0,
      });

    }

    state.angle =
      -state.activeIndex * step;

    if (motionQuery.matches) {

      nodes.forEach((node) => {

        gsap.set(node, {

          clearProps:
            "transform,opacity,zIndex",

        });

      });

    } else {

      renderOrbit();

      if (rotor) {

        gsap.set(rotor, {

          rotation: state.angle,

        });

        draggable?.update();

      }

    }

    updatePanel(
      state.activeIndex,
      false
    );

    updateFormProgress();

  }

  listen(
    motionQuery,
    "change",
    handleMotionChange
  );

  // ==========================================
  // INITIALIZE
  // ==========================================

  renderOrbit();

  if (nodes.length) {

    updatePanel(0, false);

  }

  updateFormProgress();

  requestScrollRefresh();

  if (import.meta.env.DEV) {

    console.log(
      "LIVING MEDICAL PORTAL READY"
    );

  }

  // ==========================================
  // COMPLETE CLEANUP
  // ==========================================

  function cleanup() {

    if (disposed) return;

    disposed = true;

    rotationTween?.kill();

    panelTween?.kill();

    pulseTween?.kill();

    progressTween?.kill();

    resizeObserver.disconnect();

    mm.revert();

    cleanups.forEach((fn) => fn());

    nodes.forEach((node) => {

      gsap.set(node, {

        clearProps:
          "transform,opacity,zIndex",

      });

    });

    panels.forEach((panel) => {

      panel.hidden = false;

      gsap.set(panel, {

        clearProps:
          "opacity,transform,clipPath",

      });

    });

    if (rotor) {

      gsap.set(rotor, {
        clearProps: "transform",
      });

    }

    if (pulse) {

      gsap.set(pulse, {
        clearProps: "transform,opacity",
      });

    }

    if (formProgress) {

      gsap.set(formProgress, {
        clearProps: "transform",
      });

    }

    activeSections.delete(section);

    requestScrollRefresh();

  }

  activeSections.set(
    section,
    cleanup
  );

  return cleanup;

}