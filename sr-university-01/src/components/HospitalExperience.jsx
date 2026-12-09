import { useRef } from "react";
import { Check, ArrowDown } from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
  ScrollTrigger,
} from "../animations/gsapConfig";

import hospitalData from "../data/hospitalData";
import "../styles/hospitalExperience.css";

// ==========================================
// BACKGROUND COLORS
// ==========================================

const chapterColors = [
  "#102d23",
  "#203b3e",
  "#333e29",
  "#233448",
];

// ==========================================
// MORPH SVG SHAPES
// ==========================================

const morphShapes = [
  "M100 10 C150 10 190 50 190 100 C190 150 150 190 100 190 C50 190 10 150 10 100 C10 50 50 10 100 10 Z",

  "M100 15 C150 0 195 55 185 100 C200 150 145 195 100 185 C50 200 5 145 15 100 C0 50 55 5 100 15 Z",

  "M100 5 C175 20 190 55 180 100 C195 165 150 190 100 180 C35 195 10 145 20 100 C5 35 45 20 100 5 Z",

  "M100 20 C160 0 200 65 180 100 C200 160 145 200 100 180 C40 200 0 145 20 100 C0 40 55 0 100 20 Z",
];

// ==========================================
// HEARTBEAT SVG
// ==========================================

const heartbeatPath = `
  M0 30
  H70
  L85 15
  L100 30
  H120
  L135 50
  L150 5
  L170 55
  L190 20
  L205 30
  H300
`;

const getImage = (path) =>
  `${import.meta.env.BASE_URL}${path}`;

// ==========================================
// HOSPITAL EXPERIENCE
// ==========================================

export default function HospitalExperience() {
  const experienceRef = useRef(null);
  const scrollAreaRef = useRef(null);
  const stageRef = useRef(null);
  const pinRef = useRef(null);

  const services = hospitalData.services;

  // ========================================
  // GSAP ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const experience = experienceRef.current;
      const scrollArea = scrollAreaRef.current;
      const stage = stageRef.current;
      const pinFrame = pinRef.current;

      if (!experience || !scrollArea || !stage || !pinFrame) {
        return;
      }

      const mm = gsap.matchMedia();

      // ====================================
      // DESKTOP CINEMATIC EXPERIENCE
      // ====================================

      mm.add(
        "(min-width: 1024px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)",

        () => {
          const chapters = gsap.utils.toArray(
            ".he-chapter",
            stage
          );

          const progress = stage.querySelector(
            ".he-progress-fill"
          );

          const shape = stage.querySelector(
            ".he-morph-shape"
          );

          if (!chapters.length) return;

          const splitInstances = [];

          // =================================
          // ANIMATION CONFIGURATION
          // =================================

          const OPEN_DURATION = 1.5;
          const HOLD_DURATION = 2;
          const CLOSE_DURATION = 1.2;
          const OVERLAP = 0.45;

          // =================================
          // INITIAL STAGE STATE
          // =================================

          gsap.set(stage, {
            backgroundColor: chapterColors[0],
          });

          gsap.set(progress, {
            scaleX: 0,
            transformOrigin: "left center",
          });

          gsap.set(shape, {
            opacity: 0.25,
            transformOrigin: "50% 50%",
          });

          // =================================
          // MASTER TIMELINE
          // =================================

          const master = gsap.timeline({
            paused: true,

            defaults: {
              ease: "power2.inOut",
            },
          });

          let chapterStart = 0;

          // =================================
          // CREATE ALL CHAPTERS
          // =================================

          chapters.forEach((chapter, index) => {
            const isFirst = index === 0;

            const isLast =
              index === chapters.length - 1;

            const circle = chapter.querySelector(
              ".he-circle"
            );

            const circleMotion =
              chapter.querySelector(
                ".he-circle-motion"
              );

            const image = chapter.querySelector(
              ".he-image"
            );

            const ring = chapter.querySelector(
              ".he-ring"
            );

            const orbit = chapter.querySelector(
              ".he-orbit"
            );

            const content = chapter.querySelector(
              ".he-content"
            );

            const heading = chapter.querySelector(
              ".he-title"
            );

            const revealItems =
              chapter.querySelectorAll(
                ".he-reveal"
              );

            const features =
              chapter.querySelectorAll(
                ".he-feature"
              );

            const heartbeat =
              chapter.querySelector(
                ".he-heartbeat-path"
              );

            // ===============================
            // SPLIT TEXT
            // ===============================

            const split = new SplitText(heading, {
              type: "words",
            });

            splitInstances.push(split);

            // ===============================
            // INITIAL CHAPTER STATE
            // ===============================

            gsap.set(chapter, {
              autoAlpha: isFirst ? 1 : 0,
              zIndex: index + 1,
              pointerEvents: "none",
            });

            gsap.set(circle, {
              clipPath: isFirst
                ? "circle(50% at 50% 50%)"
                : "circle(0% at 50% 50%)",

              scale: isFirst ? 1 : 0.85,
            });

            gsap.set(circleMotion, {
              x: 0,
              y: 0,
              rotation: isFirst ? 0 : -5,
            });

            gsap.set(image, {
              scale: isFirst ? 1.04 : 1.18,
              xPercent: isFirst ? 0 : -3,
            });

            gsap.set(ring, {
              scale: isFirst ? 1 : 0.7,
              opacity: isFirst ? 1 : 0,
            });

            gsap.set(orbit, {
              rotation: -45,
              opacity: isFirst ? 1 : 0,
            });

            gsap.set(content, {
              autoAlpha: isFirst ? 1 : 0,
              y: isFirst ? 0 : 20,
            });

            gsap.set(split.words, {
              y: isFirst ? 0 : 35,
              opacity: isFirst ? 1 : 0,
              rotation: isFirst ? 0 : 3,
            });

            gsap.set(revealItems, {
              y: isFirst ? 0 : 20,
              opacity: isFirst ? 1 : 0,
            });

            gsap.set(features, {
              x: isFirst ? 0 : 15,
              opacity: isFirst ? 1 : 0,
            });

            gsap.set(heartbeat, {
              drawSVG: isFirst ? "100%" : "0%",
            });

            // ===============================
            // TIMELINE POSITIONS
            // ===============================

            const opening = chapterStart;

            const reading =
              opening + OPEN_DURATION;

            const closing =
              reading + HOLD_DURATION;

            master.addLabel(
              `chapter-${index + 1}-opening`,
              opening
            );

            // ===============================
            // SHOW CHAPTER
            // ===============================

            master.set(
              chapter,
              {
                autoAlpha: 1,
                pointerEvents: "auto",
              },
              opening
            );

            // ===============================
            // BACKGROUND TRANSITION
            // ===============================

            master.to(
              stage,
              {
                backgroundColor:
                  chapterColors[
                    index % chapterColors.length
                  ],

                duration: OPEN_DURATION,
              },
              opening
            );

            // ===============================
            // CIRCLE OPENING
            // ===============================

            master.to(
              circle,
              {
                clipPath:
                  "circle(50% at 50% 50%)",

                scale: 1,

                duration: OPEN_DURATION,

                ease: "power3.inOut",
              },
              opening
            );

            // ===============================
            // MOTION PATH
            // ===============================

            master.to(
              circleMotion,
              {
                motionPath: {
                  path: [
                    { x: 0, y: 0 },
                    { x: 18, y: -20 },
                    { x: 10, y: -10 },
                    { x: 0, y: 0 },
                  ],

                  curviness: 1.5,
                },

                rotation: 0,

                duration: OPEN_DURATION,
              },
              opening
            );

            // ===============================
            // IMAGE PARALLAX
            // ===============================

            master.to(
              image,
              {
                scale: 1.04,
                xPercent: 0,

                duration: OPEN_DURATION,

                ease: "power2.out",
              },
              opening
            );

            // ===============================
            // DECORATIVE RING
            // ===============================

            master.to(
              ring,
              {
                scale: 1,
                opacity: 1,

                duration: OPEN_DURATION,
              },
              opening
            );

            // ===============================
            // ORBIT ROTATION
            // ===============================

            master.to(
              orbit,
              {
                rotation: 90,
                opacity: 1,

                duration: OPEN_DURATION,
              },
              opening
            );

            // ===============================
            // CONTENT REVEAL
            // ===============================

            master.to(
              content,
              {
                autoAlpha: 1,
                y: 0,

                duration: OPEN_DURATION,

                ease: "power2.out",
              },
              opening
            );

            // ===============================
            // SPLIT TEXT STAGGER
            // ===============================

            master.to(
              split.words,
              {
                y: 0,
                opacity: 1,
                rotation: 0,

                duration: 0.9,

                stagger: {
                  amount: 0.35,
                },

                ease: "power3.out",
              },
              opening + 0.1
            );

            // ===============================
            // DESCRIPTION REVEAL
            // ===============================

            master.to(
              revealItems,
              {
                y: 0,
                opacity: 1,

                duration: 1,

                stagger: {
                  amount: 0.2,
                },

                ease: "power3.out",
              },
              opening + 0.15
            );

            // ===============================
            // FEATURES STAGGER
            // ===============================

            master.to(
              features,
              {
                x: 0,
                opacity: 1,

                duration: 0.85,

                stagger: {
                  amount: 0.25,
                },

                ease: "power3.out",
              },
              opening + 0.25
            );

            // ===============================
            // DRAW SVG
            // ===============================

            master.to(
              heartbeat,
              {
                drawSVG: "100%",

                duration: OPEN_DURATION,
              },
              opening
            );

            // ===============================
            // MORPH SVG
            // ===============================

            master.to(
              shape,
              {
                morphSVG: {
                  shape:
                    morphShapes[
                      index % morphShapes.length
                    ],
                },

                rotation: 45 + index * 35,
                opacity: 0.45,

                duration: OPEN_DURATION,
              },
              opening
            );

            // ===============================
            // HOLD CONTENT FOR READING
            // ===============================

            master.addLabel(
              `chapter-${index + 1}-reading`,
              reading
            );

            master.to(
              image,
              {
                scale: 1.1,
                xPercent: 2,

                duration: HOLD_DURATION,

                ease: "none",
              },
              reading
            );

            master.to(
              orbit,
              {
                rotation: 150,

                duration: HOLD_DURATION,

                ease: "none",
              },
              reading
            );

            // ===============================
            // LAST CHAPTER
            //
            // Keep last chapter visible.
            // Frame leaves naturally at the end of the track.
            // ===============================

            if (isLast) {
              master.to(
                orbit,
                {
                  rotation: 180,

                  duration: 0.5,

                  ease: "none",
                },
                closing
              );

              return;
            }

            // ===============================
            // CIRCLE CLOSING
            // ===============================

            master.addLabel(
              `chapter-${index + 1}-closing`,
              closing
            );

            master.set(
              chapter,
              {
                pointerEvents: "none",
              },
              closing
            );

            master.to(
              circle,
              {
                clipPath:
                  "circle(0% at 50% 50%)",

                scale: 0.85,

                duration: CLOSE_DURATION,

                ease: "power3.inOut",
              },
              closing
            );

            // ===============================
            // CONTENT CLOSING
            // ===============================

            master.to(
              content,
              {
                autoAlpha: 0,
                y: -20,

                duration: CLOSE_DURATION,
              },
              closing
            );

            master.to(
              split.words,
              {
                y: -25,
                opacity: 0,
                rotation: -3,

                duration: 0.8,

                stagger: {
                  amount: 0.25,
                },
              },
              closing
            );

            master.to(
              revealItems,
              {
                y: -20,
                opacity: 0,

                duration: 0.85,

                stagger: {
                  amount: 0.15,
                },
              },
              closing
            );

            master.to(
              features,
              {
                x: -15,
                opacity: 0,

                duration: 0.8,

                stagger: {
                  amount: 0.15,
                },
              },
              closing
            );

            // ===============================
            // RING AND ORBIT CLOSING
            // ===============================

            master.to(
              ring,
              {
                scale: 0.7,
                opacity: 0,

                duration: CLOSE_DURATION,
              },
              closing
            );

            master.to(
              orbit,
              {
                rotation: 200,
                opacity: 0,

                duration: CLOSE_DURATION,
              },
              closing
            );

            master.to(
              heartbeat,
              {
                drawSVG: "0%",

                duration: CLOSE_DURATION,
              },
              closing
            );

            // ===============================
            // HIDE COMPLETED CHAPTER
            // ===============================

            master.set(
              chapter,
              {
                autoAlpha: 0,
                pointerEvents: "none",
              },
              closing + CLOSE_DURATION
            );

            // ===============================
            // NEXT CHAPTER
            // ===============================

            chapterStart =
              closing +
              CLOSE_DURATION -
              OVERLAP;
          });

          // =================================
          // PROGRESS BAR
          // =================================

          const totalDuration =
            master.duration();

          master.to(
            progress,
            {
              scaleX: 1,

              duration: totalDuration,

              ease: "none",
            },
            0
          );

          // =================================
          // LIVE SCROLL POSITION AND FRAME LOCK
          // =================================

          // Use the same live geometry for the frame and timeline.
          // No GSAP pin spacer, cached start/end or sticky positioning.
          const PIN_TOP = 120;
          let frame = null;
          const renderScroll = () => {
            frame = null;
            const distance = Math.max(1,
              scrollArea.clientHeight - pinFrame.offsetHeight
            );
            const offset = gsap.utils.clamp(0, distance,
              PIN_TOP - scrollArea.getBoundingClientRect().top
            );
            gsap.set(pinFrame, { y: offset });
            master.progress(offset / distance);
          };
          const scheduleRender = () => {
            if (frame === null) frame = requestAnimationFrame(renderScroll);
          };
          window.addEventListener("scroll", scheduleRender, { passive: true });
          window.addEventListener("resize", scheduleRender);
          ScrollTrigger.addEventListener("refresh", scheduleRender);
          const observer = new ResizeObserver(scheduleRender);
          observer.observe(scrollArea);
          observer.observe(pinFrame);
          renderScroll();

          return () => {
            window.removeEventListener("scroll", scheduleRender);
            window.removeEventListener("resize", scheduleRender);
            ScrollTrigger.removeEventListener("refresh", scheduleRender);
            observer.disconnect();
            if (frame !== null) cancelAnimationFrame(frame);
            gsap.set(pinFrame, { clearProps: "transform" });
            master.revert();

            splitInstances.forEach((split) => {
              split.revert();
            });
          };
        }
      );

      // ====================================
      // MOBILE / TABLET / SHORT SCREENS
      // ====================================

      mm.add(
        {
          isMobile: "(max-width: 1023px)",

          isShort: "(max-height: 649px)",

          reduceMotion:
            "(prefers-reduced-motion: reduce)",
        },

        (context) => {
          const {
            isMobile,
            isShort,
            reduceMotion,
          } = context.conditions;

          if (
            reduceMotion ||
            (!isMobile && !isShort)
          ) {
            return;
          }

          const chapters = gsap.utils.toArray(
            ".he-chapter",
            stage
          );

          chapters.forEach((chapter) => {
            const circle = chapter.querySelector(
              ".he-circle"
            );

            const image = chapter.querySelector(
              ".he-image"
            );

            const content = chapter.querySelector(
              ".he-content"
            );

            const features =
              chapter.querySelectorAll(
                ".he-feature"
              );

            const heartbeat =
              chapter.querySelector(
                ".he-heartbeat-path"
              );

            gsap.set(chapter, {
              autoAlpha: 1,
              pointerEvents: "auto",
            });

            gsap.set(content, {
              autoAlpha: 1,
            });

            // ===============================
            // MOBILE SCROLL TIMELINE
            // ===============================

            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: chapter,

                start: "top 95%",

                end: "top 35%",

                scrub: true,

                invalidateOnRefresh: true,

                markers: false,
              },
            });

            timeline.fromTo(
              circle,
              {
                clipPath:
                  "circle(25% at 50% 50%)",

                scale: 0.9,
              },
              {
                clipPath:
                  "circle(50% at 50% 50%)",

                scale: 1,

                duration: 1,

                ease: "power2.out",
              },
              0
            );

            timeline.fromTo(
              image,
              {
                scale: 1.12,
              },
              {
                scale: 1,

                duration: 1,
              },
              0
            );

            timeline.fromTo(
              content,
              {
                opacity: 0.6,
                y: 20,
              },
              {
                opacity: 1,
                y: 0,

                duration: 1,
              },
              0
            );

            timeline.fromTo(
              features,
              {
                opacity: 0.6,
                x: 10,
              },
              {
                opacity: 1,
                x: 0,

                duration: 0.7,

                stagger: 0.08,
              },
              0
            );

            timeline.fromTo(
              heartbeat,
              {
                drawSVG: "0%",
              },
              {
                drawSVG: "100%",

                duration: 1,
              },
              0
            );
          });
        }
      );

      // ====================================
      // REFRESH SCROLLTRIGGER
      // ====================================

      let secondFrame;

      const firstFrame =
        requestAnimationFrame(() => {
          secondFrame =
            requestAnimationFrame(() => {
              ScrollTrigger.sort();
              ScrollTrigger.refresh();
            });
        });

      // ====================================
      // COMPONENT CLEANUP
      // ====================================

      return () => {
        cancelAnimationFrame(firstFrame);

        if (secondFrame !== undefined) {
          cancelAnimationFrame(secondFrame);
        }

        mm.revert();
      };
    },

    {
      scope: experienceRef,
    }
  );

  // ========================================
  // COMPONENT UI
  // ========================================

  return (
    <div
      className="hospital-experience"
      ref={experienceRef}
    >
      {/* SECTION INTRODUCTION */}

      <div className="he-introduction">
        <span className="he-eyebrow">
          <span className="he-dot" />

          THE HEALTHCARE EXPERIENCE
        </span>

        <h3>
          Care that goes
          <em> beyond treatment.</em>
        </h3>

        <p>
          Discover our clinical services through
          an immersive journey of healthcare,
          medical learning and compassion.
        </p>
      </div>

      {/* GSAP PIN SCROLL AREA */}

      <div
        className="he-scroll-area"
        ref={scrollAreaRef}
        style={{
          "--he-scroll-distance": `${services.length * 850}px`,
        }}
      >
        <div className="he-pin-frame" ref={pinRef}>
        <div
          className="he-stage"
          ref={stageRef}
        >
          {/* STAGE HEADER */}

          <div className="he-stage-header">
            <span>
              SRMCH — THE EXPERIENCE
            </span>

            <span>
              HEALTHCARE /{" "}
              {String(services.length).padStart(
                2,
                "0"
              )}
            </span>
          </div>

          {/* MORPH SVG */}

          <svg
            className="he-morph-svg"
            viewBox="0 0 200 200"
            aria-hidden="true"
          >
            <path
              className="he-morph-shape"
              d={morphShapes[0]}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
          </svg>

          {/* ALL SERVICE CHAPTERS */}

          <div className="he-chapters">
            {services.map((service) => (
              <article
                className="he-chapter"
                key={service.id}
              >
                {/* BACKGROUND NUMBER */}

                <span
                  className="he-watermark"
                  aria-hidden="true"
                >
                  {service.id}
                </span>

                {/* CIRCULAR IMAGE */}

                <div className="he-visual">
                  <div className="he-circle-motion">
                    <div className="he-ring" />

                    <div className="he-orbit">
                      <span className="he-orbit-dot" />
                    </div>

                    <div className="he-circle">
                      <img
                        src={getImage(service.image)}
                        alt={`Illustrative ${service.title}`}
                        className="he-image"
                        width="800"
                        height="800"
                        decoding="async"
                      />

                      <div className="he-image-overlay" />

                      <span className="he-image-label">
                        Illustrative image
                      </span>
                    </div>
                  </div>
                </div>

                {/* CHAPTER CONTENT */}

                <div className="he-content">
                  <span className="he-chapter-label he-reveal">
                    CHAPTER {service.id}
                    {" / "}
                    {service.subtitle}
                  </span>

                  <h4 className="he-title">
                    {service.title}
                  </h4>

                  {/* HEARTBEAT SVG */}

                  <svg
                    className="he-heartbeat"
                    viewBox="0 0 300 60"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      className="he-heartbeat-background"
                      d={heartbeatPath}
                    />

                    <path
                      className="he-heartbeat-path"
                      d={heartbeatPath}
                    />
                  </svg>

                  {/* DESCRIPTION */}

                  <p className="he-description he-reveal">
                    {service.description}
                  </p>

                  {/* FEATURES */}

                  <div className="he-features">
                    {service.features.map(
                      (feature) => (
                        <div
                          className="he-feature"
                          key={feature}
                        >
                          <Check
                            size={15}
                            aria-hidden="true"
                          />

                          <span>{feature}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* SCROLL PROGRESS */}

          <div
            className="he-stage-footer"
            aria-hidden="true"
          >
            <div className="he-progress">
              <div className="he-progress-fill" />
            </div>

            <div className="he-footer-info">
              <span>
                <ArrowDown size={15} />

                SCROLL TO EXPLORE
              </span>

              <span>
                EDUCATION · CARE · COMPASSION
              </span>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}