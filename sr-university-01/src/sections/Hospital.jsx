import {
  useRef,
  useState,
} from "react";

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
} from "../animations/gsapConfig";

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

      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {

          // ==================================
          // 1. SPLIT TEXT HEADING
          // ==================================

          const split = new SplitText(
            ".hospital-heading",
            {
              type: "words",
            }
          );

          gsap.from(split.words, {
            y: 55,
            opacity: 0,
            rotation: 3,
            duration: 1,
            stagger: 0.07,
            ease: "power4.out",

            scrollTrigger: {
              trigger: ".hospital-heading",
              start: "top 88%",
              once: true,
            },
          });

          // ==================================
          // 2. HEADER ANIMATION
          // ==================================

          gsap.from(".hospital-eyebrow", {
            x: -30,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".hospital-header",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 3. DECORATIVE DIVIDER
          // ==================================

          gsap.from(".hospital-divider", {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.2,
            ease: "power3.inOut",

            scrollTrigger: {
              trigger: ".hospital-divider",
              start: "top 92%",
              once: true,
            },
          });

          // ==================================
          // 4. INTRO DESCRIPTION
          // ==================================

          gsap.from(".hospital-description", {
            y: 30,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".hospital-intro",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // 5. DRAW SVG HEARTBEAT
          // ==================================

          gsap.from(".hospital-heartbeat-path", {
            drawSVG: "0%",
            duration: 2.5,
            ease: "power2.inOut",

            scrollTrigger: {
              trigger: ".hospital-heartbeat",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 6. CINEMATIC IMAGE REVEAL
          // ==================================

          const imageTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: ".hospital-hero",
              start: "top 85%",
              once: true,
            },
          });

          imageTimeline

            .from(".hospital-image-wrapper", {
              clipPath: "inset(0% 0% 100% 0%)",
              duration: 1.4,
              ease: "power4.inOut",
            })

            .from(
              ".hospital-hero-image",
              {
                scale: 1.15,
                duration: 1.5,
                ease: "power3.out",
              },
              0
            )

            .from(
              ".hospital-capacity-card",
              {
                y: 50,
                opacity: 0,
                duration: 0.9,
                ease: "power3.out",
              },
              "-=0.5"
            );

          // ==================================
          // 7. IMAGE PARALLAX
          // ==================================

          gsap.fromTo(
            ".hospital-hero-image",
            {
              yPercent: -4,
            },
            {
              yPercent: 4,
              ease: "none",

              scrollTrigger: {
                trigger: ".hospital-hero",
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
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
            counter.textContent = "0";

            gsap.to(counterValue, {
              value: hospitalData.capacity.value,

              duration: 2,

              ease: "power2.out",

              onUpdate: () => {
                counter.textContent = Math.round(
                  counterValue.value
                );
              },

              scrollTrigger: {
                trigger: ".hospital-capacity-card",
                start: "top 90%",
                once: true,
              },
            });
          }

          // ==================================
          // 9. SERVICES HEADING
          // ==================================

          gsap.from(".hospital-services-header", {
            y: 35,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".hospital-services-header",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 10. SERVICES STAGGER
          // ==================================

          gsap.from(".hospital-service-button", {
            y: 30,
            opacity: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".hospital-service-list",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 11. SERVICE PANEL REVEAL
          // ==================================

          gsap.from(".hospital-service-panel", {
            y: 45,
            opacity: 0,
            duration: 1,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".hospital-service-panel",
              start: "top 90%",
              once: true,
            },
          });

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

      return () => mm.revert();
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
        sectionRef.current.querySelector(
          ".hospital-active-indicator"
        );

      // Capture previous position before
      // React updates the active service.

      if (indicator) {
        Flip.killFlipsOf(indicator);

        flipStateRef.current =
          Flip.getState(indicator);
      }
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

      // Do not animate initial rendering.

      if (!flipStateRef.current) return;

      // ======================================
      // 12. FLIP ACTIVE INDICATOR
      // ======================================

      const indicator =
        sectionRef.current.querySelector(
          ".hospital-active-indicator"
        );

      if (indicator) {
        Flip.from(flipStateRef.current, {
          targets: indicator,
          duration: 0.65,
          ease: "power3.inOut",
          absolute: true,
        });
      }

      flipStateRef.current = null;

      // ======================================
      // 13. SERVICE TRANSITION TIMELINE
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

        .fromTo(
          imageWrapper,
          {
            clipPath:
              "inset(0% 100% 0% 0%)",
          },
          {
            clipPath:
              "inset(0% 0% 0% 0%)",
            duration: 0.85,
            ease: "power4.inOut",
          }
        )

        .fromTo(
          image,
          {
            scale: 1.15,
          },
          {
            scale: 1,
            duration: 1.1,
            ease: "power3.out",
          },
          0
        )

        .fromTo(
          content,
          {
            y: 25,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.09,
            ease: "power3.out",
          },
          0.15
        )

        .fromTo(
          features,
          {
            x: 20,
            opacity: 0,
          },
          {
            x: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: "power3.out",
          },
          0.4
        );

      return () => {
        timeline.kill();
      };
    },

    {
      scope: sectionRef,
      dependencies: [activeIndex],
      revertOnUpdate: true,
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
                d="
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
                "
              />

              <path
                className="hospital-heartbeat-path"
                d="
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
                "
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
            HEALTHCARE SERVICES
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
                  src={getImage(activeService.image)}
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