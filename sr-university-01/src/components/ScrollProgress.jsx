import { useRef } from "react";

import {
  gsap,
  useGSAP,
} from "../animations/gsapConfig";

export default function ScrollProgress() {
  const progressRef = useRef(null);

  useGSAP(() => {
    gsap.fromTo(
      progressRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",

        scrollTrigger: {
          start: 0,
          end: "max",
          scrub: true,
          invalidateOnRefresh: true,
        },
      }
    );
  });

  return (
    <div
      className="scroll-progress"
      aria-hidden="true"
    >
      <div
        ref={progressRef}
        className="scroll-progress-fill"
      />
    </div>
  );
}