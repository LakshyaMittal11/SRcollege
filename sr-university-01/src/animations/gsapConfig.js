import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { Draggable } from "gsap/Draggable";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";

import { useGSAP } from "@gsap/react";

// ==========================================
// REGISTER GSAP PLUGINS
// ==========================================

gsap.registerPlugin(
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  Flip,
  Observer,
  Draggable,
  DrawSVGPlugin,
  MotionPathPlugin,
  MorphSVGPlugin,
  useGSAP
);

// ==========================================
// EXPORT GSAP PLUGINS
// ==========================================

export {
  gsap,
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  Flip,
  Observer,
  Draggable,
  DrawSVGPlugin,
  MotionPathPlugin,
  MorphSVGPlugin,
  useGSAP,
};