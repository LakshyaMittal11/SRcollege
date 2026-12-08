import { useRef } from "react";

import {
  gsap,
  useGSAP,
} from "../animations/gsapConfig";

import imageAssets from "../data/imageAssets";

import useReducedMotion from "../hooks/useReducedMotion";

// ==========================================
// ANIMATED LOGO COMPONENT
// ==========================================

export default function AnimatedLogo({
  size = 64,
  animated = true,
  className = "",
}) {
  const logoRef = useRef(null);

  const reducedMotion = useReducedMotion();

  // ========================================
  // GSAP LOGO ANIMATION
  // ========================================

  useGSAP(
    () => {
      if (!animated || reducedMotion) return;

      const tl = gsap.timeline();

      // Circular outline animation

      tl.from(".logo-ring", {
        drawSVG: "0%",
        duration: 0.8,
        ease: "power2.inOut",
      });

      // Logo reveal animation

      tl.from(
        ".logo-image",
        {
          scale: 0.7,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
        },
        "-=0.4"
      );
    },
    {
      scope: logoRef,
      dependencies: [animated, reducedMotion],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // LOGO UI
  // ========================================

  return (
    <div
      ref={logoRef}
      className={`animated-logo ${className}`}
      style={{ "--logo-size": `${size}px` }}
    >
      {/* Animated circular outline */}

      <svg
        className="logo-outline"
        viewBox="0 0 120 120"
        aria-hidden="true"
      >
        <circle
          className="logo-ring"
          cx="60"
          cy="60"
          r="57"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>

      {/* Institution logo */}

      <img
        className="logo-image"
        src={imageAssets.logo}
        alt="SR institution emblem"
        width={size}
        height={size}
      />
    </div>
  );
}