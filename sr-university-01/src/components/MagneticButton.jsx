import { useRef } from "react";

import {
  gsap,
  useGSAP,
} from "../animations/gsapConfig";

function MagneticButton({
  children,
  href,
  className = "",
  strength = 0.25,
  ...props
}) {
  const buttonRef = useRef(null);

  useGSAP(
    () => {
      const button = buttonRef.current;

      if (!button) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {

          // Smooth horizontal movement

          const xTo = gsap.quickTo(button, "x", {
            duration: 0.5,
            ease: "power3.out",
          });

          // Smooth vertical movement

          const yTo = gsap.quickTo(button, "y", {
            duration: 0.5,
            ease: "power3.out",
          });

          // Mouse movement

          const handleMouseMove = (event) => {
            const rect =
              button.getBoundingClientRect();

            const x =
              event.clientX -
              rect.left -
              rect.width / 2;

            const y =
              event.clientY -
              rect.top -
              rect.height / 2;

            xTo(x * strength);
            yTo(y * strength);
          };

          // Return to original position

          const handleMouseLeave = () => {
            xTo(0);
            yTo(0);
          };

          // Event listeners

          button.addEventListener(
            "mousemove",
            handleMouseMove
          );

          button.addEventListener(
            "mouseleave",
            handleMouseLeave
          );

          // Cleanup

          return () => {
            button.removeEventListener(
              "mousemove",
              handleMouseMove
            );

            button.removeEventListener(
              "mouseleave",
              handleMouseLeave
            );
          };
        }
      );

      return () => mm.revert();
    },
    {
      scope: buttonRef,
      dependencies: [strength],
      revertOnUpdate: true,
    }
  );

  // Render anchor when href is provided

  if (href) {
    return (
      <a
        {...props}
        ref={buttonRef}
        href={href}
        className={`magnetic-button ${className}`}
      >
        {children}
      </a>
    );
  }

  // Otherwise render normal button

  return (
    <button
      type="button"
      {...props}
      ref={buttonRef}
      className={`magnetic-button ${className}`}
    >
      {children}
    </button>
  );
}

export default MagneticButton;