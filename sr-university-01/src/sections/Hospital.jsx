import { useRef, useState } from "react";

import {
  Hospital as HospitalIcon,
  HeartPulse,
  BedDouble,
  Activity,
  Stethoscope,
  ArrowUpRight,
  ArrowRight,
  Check,
} from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
  Flip,
  ScrollTrigger,
} from "../animations/gsapConfig";

import HospitalExperience from "../components/HospitalExperience";

import hospitalData from "../data/hospitalData";

import "../styles/hospital.css";

// ==========================================
// IMAGE PATH HELPER
// ==========================================

const getImage = (path) =>
  `${import.meta.env.BASE_URL}${path}`;

// ==========================================
// ICON MAPPING
// ==========================================

const iconMap = {
  "heart-pulse": HeartPulse,
  bed: BedDouble,
  activity: Activity,
  stethoscope: Stethoscope,
};

// ==========================================
// HEARTBEAT SVG PATH
// ==========================================

const heartbeatPath = `
  M0 55
  H100
  L115 40
  L130 55
  H155
  L170 80
  L190 10
  L210 100
  L230 35
  L245 55
  H420
`;

// ==========================================
// REUSABLE SERVICE ICON
// ==========================================

function ServiceIcon({ name, size = 26 }) {
  const Icon = iconMap[name] || HospitalIcon;

  return (
    <Icon
      size={size}
      strokeWidth={1.5}
      aria-hidden="true"
    />
  );
}

// ==========================================
// HOSPITAL COMPONENT
// ==========================================

export default function Hospital() {
  const sectionRef = useRef(null);

  const counterRef = useRef(null);

  const panelRef = useRef(null);

  const flipStateRef = useRef(null);

  const serviceTimelineRef = useRef(null);

  const [activeIndex, setActiveIndex] =
    useState(0);

  const activeService =
    hospitalData.services[activeIndex];

  // ========================================
  // MAIN GSAP ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const section = sectionRef.current;

      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",

        () => {
          const select = gsap.utils.selector(
            section
          );

          // ==================================
          // SCROLLTRIGGER CONFIGURATION
          // ==================================

          const createScrollTrigger = (
            trigger,
            start = "top 90%"
          ) => ({
            trigger: select(trigger)[0],

            start,

            once: true,

            toggleActions:
              "play none none none",

            invalidateOnRefresh: true,

            markers: false,
          });

          // ==================================
          // 1. SPLIT TEXT HEADING
          // ==================================

          const heading = select(
            ".hospital-heading"
          )[0];

          const split = new SplitText(
            heading,
            {
              type: "words",
            }
          );

          gsap.fromTo(
            split.words,
            {
              y: 35,
              opacity: 0.3,
              rotation: 3,
            },
            {
              y: 0,
              opacity: 1,
              rotation: 0,

              duration: 0.9,
              stagger: 0.06,

              ease: "power3.out",

              immediateRender: false,

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-heading",
                  "top 95%"
                ),
            }
          );

          // ==================================
          // 2. HEADER ANIMATION
          // ==================================

          gsap.fromTo(
            select(".hospital-eyebrow"),
            {
              x: -20,
              opacity: 0.5,
            },
            {
              x: 0,
              opacity: 1,

              duration: 0.7,

              ease: "power3.out",

              immediateRender: false,

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-header",
                  "top 95%"
                ),
            }
          );

          // ==================================
          // 3. DECORATIVE DIVIDER
          // ==================================

          gsap.fromTo(
            select(".hospital-divider"),
            {
              scaleX: 0,

              transformOrigin:
                "left center",
            },
            {
              scaleX: 1,

              duration: 1.1,

              ease: "power3.inOut",

              immediateRender: false,

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-divider",
                  "top 95%"
                ),
            }
          );

          // ==================================
          // 4. INTRO DESCRIPTION
          // ==================================

          gsap.fromTo(
            select(".hospital-description"),
            {
              y: 25,
              opacity: 0.5,
            },
            {
              y: 0,
              opacity: 1,

              duration: 0.8,

              ease: "power3.out",

              immediateRender: false,

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-description",
                  "top 95%"
                ),
            }
          );

          // ==================================
          // 5. DRAW SVG HEARTBEAT
          // ==================================

          gsap.fromTo(
            select(".hospital-heartbeat-path"),
            {
              drawSVG: "0%",
            },
            {
              drawSVG: "100%",

              duration: 2,

              ease: "power2.inOut",

              immediateRender: false,

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-heartbeat",
                  "top 95%"
                ),
            }
          );

          // ==================================
          // 6. HOSPITAL HERO IMAGE
          // ==================================

          const imageTimeline = gsap.timeline({
            defaults: {
              immediateRender: false,
            },

            scrollTrigger:
              createScrollTrigger(
                ".hospital-hero",
                "top 90%"
              ),
          });

          imageTimeline

            // IMAGE REVEAL

            .fromTo(
              select(".hospital-image-wrapper"),
              {
                clipPath:
                  "inset(0% 0% 30% 0%)",
              },
              {
                clipPath:
                  "inset(0% 0% 0% 0%)",

                duration: 1.2,

                ease: "power3.inOut",
              },
              0
            )

            // IMAGE ZOOM

            .fromTo(
              select(".hospital-hero-image"),
              {
                scale: 1.12,
              },
              {
                scale: 1,

                duration: 1.4,

                ease: "power3.out",
              },
              0
            )

            // CAPACITY CARD

            .fromTo(
              select(".hospital-capacity-card"),
              {
                y: 30,
                opacity: 0.5,
              },
              {
                y: 0,
                opacity: 1,

                duration: 0.8,

                ease: "power3.out",
              },
              0.4
            );

          // ==================================
          // 7. IMAGE PARALLAX
          // ==================================

          gsap.fromTo(
            select(".hospital-hero-image"),
            {
              yPercent: -4,
            },
            {
              yPercent: 4,

              ease: "none",

              scrollTrigger: {
                trigger: select(
                  ".hospital-hero"
                )[0],

                start: "top bottom",

                end: "bottom top",

                scrub: 1,

                invalidateOnRefresh: true,

                markers: false,
              },
            }
          );

          // ==================================
          // 8. HOSPITAL CAPACITY COUNTER
          // ==================================

          const counter = counterRef.current;

          const counterValue = {
            value: 0,
          };

          if (counter) {
            gsap.to(counterValue, {
              value:
                hospitalData.capacity.value,

              duration: 1.8,

              ease: "power2.out",

              onUpdate: () => {
                counter.textContent =
                  Math.round(
                    counterValue.value
                  );
              },

              onComplete: () => {
                counter.textContent =
                  hospitalData.capacity.value;
              },

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-capacity-card",
                  "top 95%"
                ),
            });
          }

          // ==================================
          // 9. SERVICES HEADING
          // ==================================

          gsap.fromTo(
            select(".hospital-services-header"),
            {
              y: 25,
              opacity: 0.5,
            },
            {
              y: 0,
              opacity: 1,

              duration: 0.8,

              ease: "power3.out",

              immediateRender: false,

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-services-header",
                  "top 95%"
                ),
            }
          );

          // ==================================
          // 10. SERVICE BUTTONS STAGGER
          // ==================================

          gsap.fromTo(
            select(".hospital-service-button"),
            {
              y: 20,
              opacity: 0.6,
            },
            {
              y: 0,
              opacity: 1,

              duration: 0.65,

              stagger: 0.1,

              ease: "power3.out",

              immediateRender: false,

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-service-list",
                  "top 95%"
                ),
            }
          );

          // ==================================
          // 11. SERVICE PANEL REVEAL
          // ==================================

          gsap.fromTo(
            select(".hospital-service-panel"),
            {
              y: 30,
              opacity: 0.6,
            },
            {
              y: 0,
              opacity: 1,

              duration: 0.85,

              ease: "power3.out",

              immediateRender: false,

              scrollTrigger:
                createScrollTrigger(
                  ".hospital-service-panel",
                  "top 95%"
                ),
            }
          );

          // ==================================
          // 12. FOOTER CTA ANIMATION
          // ==================================

          const footerTimeline = gsap.timeline({
            defaults: {
              immediateRender: false,
            },

            scrollTrigger:
              createScrollTrigger(
                ".hospital-footer",
                "top 95%"
              ),
          });

          footerTimeline

            .fromTo(
              select(".hospital-footer h3"),
              {
                y: 25,
                opacity: 0.5,
              },
              {
                y: 0,
                opacity: 1,

                duration: 0.8,

                ease: "power3.out",
              }
            )

            .fromTo(
              select(".hospital-contact-button"),
              {
                x: 20,
                opacity: 0.5,
              },
              {
                x: 0,
                opacity: 1,

                duration: 0.7,

                ease: "power3.out",
              },
              0.2
            );

          // ==================================
          // CLEANUP
          // ==================================

          return () => {
            split.revert();

            if (counter) {
              counter.textContent =
                hospitalData.capacity.value;
            }
          };
        },

        section
      );

      // ======================================
      // COMPONENT CLEANUP
      //
      // HospitalExperience and App handle
      // the initial ScrollTrigger refresh.
      // ======================================

      return () => {
        mm.revert();
      };
    },

    {
      scope: sectionRef,
    }
  );

  // ========================================
  // HANDLE SERVICE CHANGE
  // ========================================

  const handleServiceChange = (index) => {
    if (index === activeIndex) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reduceMotion) {
      const indicator =
        sectionRef.current?.querySelector(
          ".hospital-active-indicator"
        );

      if (indicator) {
        Flip.killFlipsOf(indicator);

        flipStateRef.current =
          Flip.getState(indicator);
      }
    } else {
      flipStateRef.current = null;
    }

    setActiveIndex(index);
  };

  // ========================================
  // SERVICE CHANGE ANIMATION
  // ========================================

  useGSAP(
    () => {
      const panel = panelRef.current;

      if (!panel) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reduceMotion) {
        flipStateRef.current = null;

        return;
      }

      // Skip animation on initial render.

      if (!flipStateRef.current) return;

      // ======================================
      // 13. FLIP ACTIVE INDICATOR
      // ======================================

      const indicator =
        sectionRef.current.querySelector(
          ".hospital-active-indicator"
        );

      if (indicator) {
        Flip.from(flipStateRef.current, {
          targets: indicator,

          duration: 0.6,

          ease: "power3.inOut",

          absolute: true,
        });
      }

      flipStateRef.current = null;

      // ======================================
      // 14. SERVICE TRANSITION TIMELINE
      // ======================================

      serviceTimelineRef.current?.kill();

      const image = panel.querySelector(
        ".hospital-service-image"
      );

      const imageWrapper = panel.querySelector(
        ".hospital-service-image-wrapper"
      );

      const content = panel.querySelectorAll(
        ".hospital-service-reveal"
      );

      const features = panel.querySelectorAll(
        ".hospital-service-feature"
      );

      const timeline = gsap.timeline();

      serviceTimelineRef.current = timeline;

      timeline

        // ====================================
        // IMAGE CLIP PATH
        // ====================================

        .fromTo(
          imageWrapper,
          {
            clipPath:
              "inset(0% 100% 0% 0%)",
          },
          {
            clipPath:
              "inset(0% 0% 0% 0%)",

            duration: 0.8,

            ease: "power3.inOut",
          },
          0
        )

        // ====================================
        // IMAGE ZOOM
        // ====================================

        .fromTo(
          image,
          {
            scale: 1.12,
          },
          {
            scale: 1,

            duration: 1,

            ease: "power3.out",
          },
          0
        )

        // ====================================
        // CONTENT STAGGER
        // ====================================

        .fromTo(
          content,
          {
            y: 20,
            opacity: 0.4,
          },
          {
            y: 0,
            opacity: 1,

            duration: 0.65,

            stagger: 0.07,

            ease: "power3.out",
          },
          0.1
        )

        // ====================================
        // FEATURES STAGGER
        // ====================================

        .fromTo(
          features,
          {
            x: 15,
            opacity: 0.4,
          },
          {
            x: 0,
            opacity: 1,

            duration: 0.5,

            stagger: 0.07,

            ease: "power3.out",
          },
          0.3
        );

      return () => {
        timeline.kill();

        serviceTimelineRef.current = null;
      };
    },

    {
      scope: sectionRef,

      dependencies: [activeIndex],

      revertOnUpdate: true,
    }
  );

  // ========================================
  // REFRESH ONLY WHEN SERVICE PANEL SIZE
  // ACTUALLY CHANGES
  // ========================================

  useGSAP(
    () => {
      const panel = panelRef.current;

      if (!panel) return;

      let previousHeight = panel.offsetHeight;

      let frame;

      const observer = new ResizeObserver(() => {
        const currentHeight = panel.offsetHeight;

        if (
          Math.abs(
            currentHeight - previousHeight
          ) < 2
        ) {
          return;
        }

        previousHeight = currentHeight;

        if (frame !== undefined) {
          cancelAnimationFrame(frame);
        }

        frame = requestAnimationFrame(() => {
          ScrollTrigger.refresh();

          frame = undefined;
        });
      });

      observer.observe(panel);

      return () => {
        observer.disconnect();

        if (frame !== undefined) {
          cancelAnimationFrame(frame);
        }
      };
    },

    {
      scope: sectionRef,
    }
  );

  // ========================================
  // HOSPITAL SECTION UI
  // ========================================

  return (
    <section
      id="hospital"
      className="hospital-section"
      ref={sectionRef}
      aria-labelledby="hospital-heading"
    >
      <div className="hospital-container">

        {/* ==================================
            SECTION HEADER
        ================================== */}

        <div className="hospital-header">

          <div className="hospital-eyebrow">

            <span className="hospital-dot" />

            {hospitalData.introduction.label}

          </div>

          <span className="hospital-section-number">

            HEALTHCARE / HOSPITAL

          </span>

        </div>

        <div className="hospital-divider" />

        {/* ==================================
            HOSPITAL INTRODUCTION
        ================================== */}

        <div className="hospital-intro">

          <div>

            <h2
              className="hospital-heading"
              id="hospital-heading"
            >

              Where healing

              <em>
                {" "}meets humanity.
              </em>

            </h2>

            <p className="hospital-description">

              {hospitalData.introduction.description}

            </p>

          </div>

          {/* HEARTBEAT SVG */}

          <div
            className="hospital-heartbeat"
            aria-hidden="true"
          >

            <svg
              viewBox="0 0 420 110"
              fill="none"
            >

              <path
                className="hospital-heartbeat-background"
                d={heartbeatPath}
              />

              <path
                className="hospital-heartbeat-path"
                d={heartbeatPath}
              />

            </svg>

            <span>

              EDUCATION · CARE · COMPASSION

            </span>

          </div>

        </div>

        {/* ==================================
            CINEMATIC HOSPITAL HERO
        ================================== */}

        <div className="hospital-hero">

          <div className="hospital-image-wrapper">

            <img
              src={getImage(
                hospitalData.introduction.image
              )}
              alt="Illustrative modern hospital interior"
              className="hospital-hero-image"
              width="1536"
              height="1024"
              loading="lazy"
              decoding="async"
            />

            <div className="hospital-image-overlay" />

            <div className="hospital-image-caption">

              <span>

                S.R. MEDICAL COLLEGE & HOSPITAL

              </span>

              <h3>

                Healthcare with purpose.

              </h3>

              <small>

                Illustrative hospital interior

              </small>

            </div>

          </div>

          {/* =================================
              GLASSMORPHISM CAPACITY CARD
          ================================= */}

          <div className="hospital-capacity-card">

            <div className="hospital-capacity-icon">

              <HospitalIcon
                size={35}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </div>

            <span
              className="hospital-capacity-number"
              ref={counterRef}
              aria-hidden="true"
            >

              {hospitalData.capacity.value}

            </span>

            <h3>

              <span className="hospital-sr-only">

                {hospitalData.capacity.value}
                {" "}

              </span>

              {hospitalData.capacity.label}

            </h3>

            <p>

              {hospitalData.capacity.description}

            </p>

            <div className="hospital-capacity-line" />

            <span className="hospital-capacity-location">

              Morena, Madhya Pradesh

            </span>

          </div>

        </div>

        {/* ==================================
            PREMIUM CINEMATIC EXPERIENCE

            CSS Sticky
            Circle Opening
            Circle Closing
            MotionPath
            MorphSVG
            DrawSVG
            SplitText
            ScrollTrigger
            Reverse Animation

            Render only once.
        ================================== */}

        <HospitalExperience />

        {/* ==================================
            HEALTHCARE SERVICES

            Normal document flow.
            No pinning.
            No duplicate cinematic experience.
        ================================== */}

        <div className="hospital-services">

          <div className="hospital-services-header">

            <span className="hospital-small-label">

              EXPLORE OUR FACILITIES

            </span>

            <h3>

              Healthcare.

              <em>
                {" "}Beyond treatment.
              </em>

            </h3>

            <p>

              Discover the clinical services and
              facilities that support medical
              education and patient care.

            </p>

          </div>

          <div className="hospital-services-layout">

            {/* ==============================
                LEFT SIDE SERVICE BUTTONS
            ============================== */}

            <div
              className="hospital-service-list"
              role="group"
              aria-label="Hospital services"
            >

              {hospitalData.services.map(
                (service, index) => {
                  const isActive =
                    activeIndex === index;

                  return (
                    <button
                      type="button"
                      key={service.id}
                      className={
                        `hospital-service-button ${
                          isActive
                            ? "hospital-service-active"
                            : ""
                        }`
                      }
                      aria-pressed={isActive}
                      aria-controls="hospital-service-panel"
                      onClick={() =>
                        handleServiceChange(index)
                      }
                    >

                      {isActive && (

                        <span
                          className="hospital-active-indicator"
                          data-flip-id="hospital-indicator"
                          aria-hidden="true"
                        />

                      )}

                      <span className="hospital-service-number">

                        {service.id}

                      </span>

                      <div className="hospital-service-icon">

                        <ServiceIcon
                          name={service.icon}
                        />

                      </div>

                      <span className="hospital-service-title">

                        {service.title}

                      </span>

                      <ArrowUpRight
                        size={19}
                        className="hospital-service-arrow"
                        aria-hidden="true"
                      />

                    </button>
                  );
                }
              )}

            </div>

            {/* ==============================
                RIGHT SIDE ACTIVE PANEL
            ============================== */}

            <article
              className="hospital-service-panel"
              id="hospital-service-panel"
              ref={panelRef}
              aria-labelledby="hospital-active-title"
            >

              <div className="hospital-service-image-wrapper">

                <img
                  src={getImage(
                    activeService.image
                  )}
                  alt={
                    `Illustrative ${activeService.title}`
                  }
                  className="hospital-service-image"
                  width="1536"
                  height="1024"
                  loading="lazy"
                  decoding="async"
                />

                <div className="hospital-service-image-overlay" />

                <span className="hospital-image-tag">

                  {activeService.subtitle}

                </span>

                <span className="hospital-illustrative-label">

                  Illustrative image

                </span>

              </div>

              <div
                className="hospital-service-content"
                aria-live="polite"
              >

                <div className="hospital-service-reveal hospital-service-content-icon">

                  <ServiceIcon
                    name={activeService.icon}
                    size={32}
                  />

                </div>

                <span className="hospital-service-reveal hospital-small-label">

                  SERVICE / {activeService.id}

                </span>

                <h4
                  id="hospital-active-title"
                  className="hospital-service-reveal"
                >

                  {activeService.title}

                </h4>

                <p className="hospital-service-reveal">

                  {activeService.description}

                </p>

                <div className="hospital-service-features">

                  {activeService.features.map(
                    (feature) => (

                      <div
                        key={feature}
                        className="hospital-service-feature"
                      >

                        <Check
                          size={16}
                          aria-hidden="true"
                        />

                        <span>

                          {feature}

                        </span>

                      </div>

                    )
                  )}

                </div>

              </div>

            </article>

          </div>

        </div>

        {/* ==================================
            HOSPITAL FOOTER CTA
        ================================== */}

        <div className="hospital-footer">

          <div>

            <span className="hospital-small-label">

              S.R. MEDICAL COLLEGE & HOSPITAL

            </span>

            <h3>

              Committed to

              <em>
                {" "}compassionate care.
              </em>

            </h3>

          </div>

          <a
            href="#contact"
            className="hospital-contact-button"
          >

            Contact Us

            <ArrowRight
              size={20}
              aria-hidden="true"
            />

          </a>

        </div>

      </div>

    </section>
  );
}