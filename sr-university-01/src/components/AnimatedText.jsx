import { useRef } from "react";

import {
  gsap,
  SplitText,
  useGSAP,
} from "../animations/gsapConfig";

import useReducedMotion from "../hooks/useReducedMotion";

export default function AnimatedText({
  children,
  as: Tag = "h2",
  className = "",
  delay = 0,
  scroll = true,
}) {
  const textRef = useRef(null);

  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !textRef.current) {
        return;
      }

      const split = SplitText.create(textRef.current, {
        type: "words",
        mask: "words",
        aria: "auto",
      });

      gsap.from(split.words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.06,
        delay,
        ease: "power3.out",

        ...(scroll && {
          scrollTrigger: {
            trigger: textRef.current,
            start: "top 88%",
            once: true,
          },
        }),
      });

      return () => {
        split.revert();
      };
    },
    {
      scope: textRef,
      dependencies: [reducedMotion, delay, scroll, children],
      revertOnUpdate: true,
    }
  );

  return (
    <Tag
      ref={textRef}
      className={className}
    >
      {children}
    </Tag>
  );
}