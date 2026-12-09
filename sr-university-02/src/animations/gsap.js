import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  Flip,
  Observer,
  Draggable,
  InertiaPlugin,
  DrawSVGPlugin,
  MorphSVGPlugin,
  MotionPathPlugin,
  CustomEase
);

// ==========================================
// CUSTOM EASING
// ==========================================

CustomEase.create("cinematic", "0.76, 0, 0.24, 1");
CustomEase.create("premium", "0.22, 1, 0.36, 1");
CustomEase.create("luxury", "0.65, 0, 0.35, 1");
CustomEase.create("reveal", "0.16, 1, 0.3, 1");

CustomEase.create(
  "portalEnergy",
  "M0,0 C0.15,0 0.12,0.8 0.42,0.94 0.65,1.04 0.85,1 1,1"
);

// ==========================================
// REUSABLE GSAP EFFECT
// ==========================================

gsap.registerEffect({
  name: "energyPulse",

  defaults: {
    duration: 1.4,
    scale: 1.8,
  },

  effect: (targets, config) => {
    return gsap.fromTo(
      targets,
      {
        scale: 0.8,
        opacity: 0.9,
      },
      {
        scale: config.scale,
        opacity: 0,
        duration: config.duration,
        ease: "power3.out",
      }
    );
  },

  extendTimeline: true,
});

// ==========================================
// ANIMATION CONFIGURATION
// ==========================================

export const ANIMATION_CONFIG = Object.freeze({
  duration: {
    fast: 0.35,
    normal: 0.7,
    slow: 1.2,
    cinematic: 1.8,
  },

  ease: {
    default: "premium",
    cinematic: "cinematic",
    luxury: "luxury",
    reveal: "reveal",
    linear: "none",
  },

  stagger: {
    fast: 0.035,
    normal: 0.08,
    slow: 0.15,
  },

  breakpoint: {
    desktop: 901,
    tablet: 768,
    mobile: 480,
  },
});

export const MOTION_CONDITIONS = Object.freeze({
  desktop:
    "(min-width: 901px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)",

  mobile:
    "(width < 901px), (height < 650px)",

  reducedMotion:
    "(prefers-reduced-motion: reduce)",

  pointer:
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
});

if (import.meta.env.DEV) {
  console.log("ROYAL SAPPHIRE GSAP ENGINE READY");
  console.log("GSAP VERSION:", gsap.version);
}

export {
  gsap,
  ScrollTrigger,
  SplitText,
  Flip,
  Observer,
  Draggable,
  InertiaPlugin,
  DrawSVGPlugin,
  MorphSVGPlugin,
  MotionPathPlugin,
  CustomEase,
};

export default gsap;