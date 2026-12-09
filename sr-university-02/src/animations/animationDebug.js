import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ==========================================
// SCROLLTRIGGER DEBUGGING
// ==========================================

export function debugScrollTriggers() {

  const triggers = ScrollTrigger.getAll();

  const details = triggers.map((trigger, index) => ({

    index: index + 1,

    id:
      trigger.vars.id ||
      "Unnamed",

    section:
      trigger.trigger?.id ||
      trigger.trigger?.className ||
      "Unknown",

    pinned: Boolean(trigger.pin),

    active: Boolean(trigger.isActive),

    start: Math.round(trigger.start),

    end: Math.round(trigger.end),

    progress: Number(
      trigger.progress.toFixed(3)
    ),

  }));

  console.log(
    "TOTAL SCROLL TRIGGERS:",
    triggers.length
  );

  console.table(details);

  return triggers;

}