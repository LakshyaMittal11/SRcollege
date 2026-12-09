import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { Draggable } from "gsap/Draggable";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  Flip,
  Observer,
  Draggable,
  DrawSVGPlugin,
  MorphSVGPlugin,
  MotionPathPlugin
);

export {
  gsap,
  ScrollTrigger,
  SplitText,
  Flip,
  Observer,
  Draggable,
  DrawSVGPlugin,
  MorphSVGPlugin,
  MotionPathPlugin,
};