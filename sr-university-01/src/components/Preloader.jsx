import { useRef } from "react";

import {
  gsap,
  useGSAP,
} from "../animations/gsapConfig";

import AnimatedLogo from "./AnimatedLogo";

import useReducedMotion from "../hooks/useReducedMotion";

export default function Preloader({ onComplete }) {
  const container = useRef(null);
  const timeline = useRef(null);

  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) {
        onComplete();
        return;
      }

      const tl = gsap.timeline({
        onComplete,
      });

      timeline.current = tl;

      tl.from(".loader-text", {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out",
      });

      tl.fromTo(
        ".loader-progress-fill",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "power2.inOut",
        },
        0
      );

      tl.to(
        container.current,
        {
          yPercent: -100,
          duration: 0.8,
          ease: "power4.inOut",
        },
        "+=0.15"
      );

      return () => {
        timeline.current = null;
      };
    },
    {
      scope: container,
      dependencies: [reducedMotion, onComplete],
      revertOnUpdate: true,
    }
  );

  const skipIntro = () => {
    timeline.current?.kill();
    onComplete();
  };

  return (
    <div
      ref={container}
      className="preloader"
      role="region"
      aria-label="Website introduction"
    >
      <div className="preloader-content">
        <AnimatedLogo size={140} />

        <h2 className="loader-text">
          S.R.
        </h2>

        <p className="loader-text loader-name">
          Medical College & Hospital
        </p>

        <span className="loader-text loader-tagline">
          Where Knowledge Meets Purpose
        </span>

        <div
          className="loader-progress"
          aria-hidden="true"
        >
          <div className="loader-progress-fill" />
        </div>
      </div>

      <button
        type="button"
        className="skip-intro"
        onClick={skipIntro}
      >
        Skip Intro
      </button>
    </div>
  );
}