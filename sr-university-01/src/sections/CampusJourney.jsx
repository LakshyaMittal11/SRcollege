import { useRef } from "react";

import {
  gsap,
  useGSAP,
} from "../animations/gsapConfig";

import {
  GraduationCap,
  BookOpen,
  Stethoscope,
} from "lucide-react";

import AnimatedText from "../components/AnimatedText";

import useReducedMotion from "../hooks/useReducedMotion";

const chapters = [
  {
    number: "01",
    icon: GraduationCap,
    title: "Discover",
    description:
      "Explore the institution and its academic environment.",
    href: "#about",
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Learn",
    description:
      "Discover medical education and practical learning.",
    href: "#academics",
  },
  {
    number: "03",
    icon: Stethoscope,
    title: "Care",
    description:
      "Explore healthcare and clinical learning.",
    href: "#hospital",
  },
];

export default function CampusJourney() {
  const container = useRef(null);

  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from(".campus-chapter", {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.18,
        ease: "power3.out",

        scrollTrigger: {
          trigger: container.current,
          start: "top 75%",
          once: true,
        },
      });
    },
    {
      scope: container,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    }
  );

  return (
    <section
      id="campus"
      ref={container}
      className="section campus-journey"
    >
      <div className="container">
        <span className="section-label">
          Your Journey Continues
        </span>

        <AnimatedText
          as="h2"
          className="section-heading"
        >
          More Than a Campus.
        </AnimatedText>

        <p className="section-description">
          Explore the different experiences that
          connect education, discovery and healthcare.
        </p>

        <div className="campus-chapter-grid">
          {chapters.map((chapter) => {
            const Icon = chapter.icon;

            return (
              <a
                key={chapter.number}
                href={chapter.href}
                className="campus-chapter glass"
              >
                <span className="chapter-number">
                  {chapter.number}
                </span>

                <Icon size={36} strokeWidth={1.4} />

                <h3>{chapter.title}</h3>

                <p>{chapter.description}</p>

                <span className="chapter-link">
                  Explore →
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}