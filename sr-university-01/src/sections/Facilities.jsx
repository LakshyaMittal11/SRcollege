import { useRef, useState } from "react";

import {
  Library,
  Microscope,
  BedDouble,
  GraduationCap,
  Trophy,
  Building2,
  ArrowUpRight,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
  Flip,
  Observer,
} from "../animations/gsapConfig";

import facilitiesData from "../data/facilitiesData";

import "../styles/facilities.css";

// ==========================================
// IMAGE PATH
// ==========================================

const getImage = (path) =>
  `${import.meta.env.BASE_URL}${path}`;

// ==========================================
// ICON MAPPING
// ==========================================

const icons = {
  library: Library,
  microscope: Microscope,
  bed: BedDouble,
  graduation: GraduationCap,
  trophy: Trophy,
  building: Building2,
};

function FacilityIcon({ name, size = 26 }) {
  const Icon = icons[name] || Building2;

  return (
    <Icon
      size={size}
      strokeWidth={1.5}
      aria-hidden="true"
    />
  );
}

// ==========================================
// FACILITIES COMPONENT
// ==========================================

export default function Facilities() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const dialogRef = useRef(null);
  const previewRef = useRef(null);

  const flipStateRef = useRef(null);
  const triggerRef = useRef(null);

  const [activeIndex, setActiveIndex] =
    useState(null);

  const activeFacility =
    activeIndex !== null
      ? facilitiesData[activeIndex]
      : null;

  // ========================================
  // REDUCED MOTION
  // ========================================

  const prefersReducedMotion = () =>
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

  // ========================================
  // MAIN SCROLL ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          // ==================================
          // 1. SPLIT TEXT
          // ==================================

          const split = new SplitText(
            ".facilities-heading",
            {
              type: "words",
            }
          );

          gsap.from(split.words, {
            y: 50,
            opacity: 0,
            rotation: 3,
            duration: 1,
            stagger: 0.06,
            ease: "power4.out",

            scrollTrigger: {
              trigger: ".facilities-heading",
              start: "top 88%",
              once: true,
            },
          });

          // ==================================
          // 2. HEADER DIVIDER
          // ==================================

          gsap.from(".facilities-divider", {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.2,
            ease: "power3.inOut",

            scrollTrigger: {
              trigger: ".facilities-header",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 3. INTRO DESCRIPTION
          // ==================================

          gsap.from(".facilities-description", {
            y: 30,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".facilities-intro",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // 4. INDIVIDUAL CARD ANIMATIONS
          // ==================================

          const cards = gsap.utils.toArray(
            ".facility-card"
          );

          cards.forEach((card) => {
            const image =
              card.querySelector(".facility-image");

            const content =
              card.querySelectorAll(
                ".facility-card-reveal"
              );

            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: card,
                start: "top 90%",
                once: true,
              },
            });

            timeline
              .from(card, {
                y: 55,
                opacity: 0,
                duration: 0.9,
                ease: "power3.out",
              })

              .from(
                image,
                {
                  scale: 1.15,
                  duration: 1.3,
                  ease: "power3.out",
                },
                0
              )

              .from(
                content,
                {
                  y: 25,
                  opacity: 0,
                  duration: 0.7,
                  stagger: 0.08,
                  ease: "power3.out",
                },
                0.25
              );

            // ================================
            // 5. IMAGE PARALLAX
            // ================================

            gsap.fromTo(
              image,
              {
                yPercent: -4,
              },
              {
                yPercent: 4,
                ease: "none",

                scrollTrigger: {
                  trigger: card,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1,
                },
              }
            );
          });

          return () => {
            split.revert();
          };
        },

        sectionRef.current
      );

      return () => mm.revert();
    },

    {
      scope: sectionRef,
    }
  );

  // ========================================
  // OPEN FACILITY PREVIEW
  // ========================================

  const openFacility = (index, event) => {
    triggerRef.current = event.currentTarget;

    if (!prefersReducedMotion()) {
      const image = gridRef.current.querySelector(
        `[data-facility-index="${index}"] .facility-image`
      );

      if (image) {
        flipStateRef.current = Flip.getState(image);
      }
    }

    setActiveIndex(index);
  };

  // ========================================
  // CLOSE FACILITY PREVIEW
  // ========================================

  const closeFacility = () => {
    setActiveIndex(null);
  };

  // ========================================
  // PREVIOUS / NEXT FACILITY
  // ========================================

  const changeFacility = (direction) => {
    flipStateRef.current = null;

    setActiveIndex((previous) => {
      if (previous === null) return previous;

      return (
        (
          previous +
          direction +
          facilitiesData.length
        ) % facilitiesData.length
      );
    });
  };

  // ========================================
  // NATIVE DIALOG MANAGEMENT
  // ========================================

  useGSAP(
    () => {
      const dialog = dialogRef.current;

      if (!dialog) return;

      if (activeIndex === null) {
        if (dialog.open) {
          dialog.close();
        }

        triggerRef.current?.focus({
          preventScroll: true,
        });

        return;
      }

      if (!dialog.open) {
        dialog.showModal();
      }
    },

    {
      dependencies: [activeIndex],
      scope: sectionRef,
    }
  );

  // ========================================
  // PREVIEW ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      if (activeIndex === null) return;

      const preview = previewRef.current;

      if (!preview) return;

      const image = preview.querySelector(
        ".facility-preview-image"
      );

      const content = preview.querySelectorAll(
        ".facility-preview-reveal"
      );

      const features = preview.querySelectorAll(
        ".facility-preview-feature"
      );

      // ======================================
      // 6. GSAP FLIP IMAGE EXPANSION
      // ======================================

      if (!prefersReducedMotion()) {
        if (flipStateRef.current && image) {
          Flip.from(flipStateRef.current, {
            targets: image,
            duration: 0.85,
            ease: "power3.inOut",
            absolute: true,
            scale: true,
          });

          flipStateRef.current = null;
        } else if (image) {
          gsap.fromTo(
            image,
            {
              opacity: 0,
              scale: 1.08,
            },
            {
              opacity: 1,
              scale: 1,
              duration: 0.65,
              ease: "power3.out",
            }
          );
        }

        // ====================================
        // 7. PREVIEW CONTENT TIMELINE
        // ====================================

        const timeline = gsap.timeline();

        timeline
          .from(content, {
            y: 25,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
          })

          .from(
            features,
            {
              x: 20,
              opacity: 0,
              duration: 0.45,
              stagger: 0.07,
              ease: "power3.out",
            },
            "-=0.3"
          );
      }

      // ======================================
      // 8. GSAP OBSERVER
      // Horizontal swipe navigation
      // ======================================

      const swipeTarget = preview.querySelector(
        ".facility-preview-visual"
      );

      const observer = Observer.create({
        target: swipeTarget,
        type: "touch,pointer",

        tolerance: 60,
        dragMinimum: 20,

        lockAxis: true,

        onLeft: () => changeFacility(1),

        onRight: () => changeFacility(-1),
      });

      // ======================================
      // CLEANUP
      // ======================================

      return () => {
        observer.kill();
      };
    },

    {
      scope: sectionRef,
      dependencies: [activeIndex],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // FACILITIES UI
  // ========================================

  return (
    <section
      id="facilities"
      className="facilities-section"
      ref={sectionRef}
      aria-labelledby="facilities-heading"
    >
      <div className="facilities-container">

        {/* ==================================
            SECTION HEADER
        ================================== */}

        <div className="facilities-header">

          <span className="facilities-eyebrow">

            <span className="facilities-dot" />

            CAMPUS LIFE & INFRASTRUCTURE

          </span>

          <span className="facilities-number">

            FACILITIES / 06

          </span>

        </div>

        <div className="facilities-divider" />

        {/* ==================================
            INTRODUCTION
        ================================== */}

        <div className="facilities-intro">

          <h2
            id="facilities-heading"
            className="facilities-heading"
          >

            Spaces that inspire

            <em>
              {" "}possibilities.
            </em>

          </h2>

          <p className="facilities-description">

            Explore the learning spaces,
            campus infrastructure and facilities
            that support the academic and personal
            development of future medical professionals.

          </p>

        </div>

        {/* ==================================
            BENTO GRID
        ================================== */}

        <div
          className="facilities-grid"
          ref={gridRef}
        >

          {facilitiesData.map(
            (facility, index) => (

              <button
                type="button"
                key={facility.id}
                className={
                  `facility-card facility-${facility.size}`
                }
                data-facility-index={index}
                onClick={(event) =>
                  openFacility(index, event)
                }
                aria-haspopup="dialog"
                aria-label={
                  `Explore ${facility.title}`
                }
              >

                {/* IMAGE */}

                <div className="facility-image-wrapper">

                  <img
                    src={getImage(facility.image)}
                    alt={
                      `Illustrative ${facility.title}`
                    }
                    className="facility-image"
                    data-flip-id={
                      `facility-image-${facility.id}`
                    }
                    loading="lazy"
                    decoding="async"
                    width="1536"
                    height="1024"
                  />

                </div>

                <div className="facility-overlay" />

                {/* CARD TOP */}

                <div className="facility-card-top">

                  <span className="facility-index">

                    {facility.id}

                  </span>

                  <span className="facility-icon">

                    <FacilityIcon
                      name={facility.icon}
                    />

                  </span>

                </div>

                {/* CARD CONTENT */}

                <div className="facility-card-content">

                  <span className="facility-card-reveal facility-category">

                    {facility.category}

                  </span>

                  <h3 className="facility-card-reveal">

                    {facility.title}

                  </h3>

                  <span className="facility-card-reveal facility-explore">

                    Explore facility

                  </span>

                </div>

                {/* ARROW */}

                <span className="facility-arrow">

                  <ArrowUpRight size={24} />

                </span>

              </button>

            )
          )}

        </div>

        <div className="facilities-bottom">

          <span>

            DESIGNED FOR LEARNING. BUILT FOR GROWTH.

          </span>

          <span>

            Select a facility to explore

          </span>

        </div>

      </div>

      {/* ======================================
          FULLSCREEN FACILITY PREVIEW
      ====================================== */}

      <dialog
        ref={dialogRef}
        className="facility-dialog"
        aria-labelledby="facility-preview-title"
        onCancel={(event) => {
          event.preventDefault();
          closeFacility();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeFacility();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            changeFacility(-1);
          }

          if (event.key === "ArrowRight") {
            changeFacility(1);
          }
        }}
      >

        {activeFacility && (

          <article
            className="facility-preview"
            ref={previewRef}
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              className="facility-close"
              onClick={closeFacility}
              aria-label="Close facility preview"
            >

              <X size={25} />

            </button>

            {/* PREVIEW IMAGE */}

            <div className="facility-preview-visual">

              <img
                src={getImage(activeFacility.image)}
                alt={
                  `Illustrative ${activeFacility.title}`
                }
                className="facility-preview-image"
                data-flip-id={
                  `facility-image-${activeFacility.id}`
                }
                draggable={false}
              />

              <div className="facility-preview-overlay" />

              <span className="facility-preview-count">

                {activeFacility.id} / 06

              </span>

              <span className="facility-preview-image-label">

                Illustrative facility image

              </span>

            </div>

            {/* PREVIEW INFORMATION */}

            <div className="facility-preview-content">

              <div className="facility-preview-reveal facility-preview-icon">

                <FacilityIcon
                  name={activeFacility.icon}
                  size={32}
                />

              </div>

              <span className="facility-preview-reveal facility-preview-category">

                {activeFacility.category}

              </span>

              <h3
                id="facility-preview-title"
                className="facility-preview-reveal"
              >

                {activeFacility.title}

              </h3>

              <p className="facility-preview-reveal">

                {activeFacility.description}

              </p>

              <div className="facility-preview-features">

                {activeFacility.features.map(
                  (feature) => (

                    <div
                      key={feature}
                      className="facility-preview-feature"
                    >

                      <Check size={18} />

                      <span>

                        {feature}

                      </span>

                    </div>

                  )
                )}

              </div>

              {/* NAVIGATION */}

              <div className="facility-preview-navigation">

                <button
                  type="button"
                  onClick={() =>
                    changeFacility(-1)
                  }
                  aria-label="Previous facility"
                >

                  <ChevronLeft size={22} />

                </button>

                <span>

                  {activeIndex + 1} / {facilitiesData.length}

                </span>

                <button
                  type="button"
                  onClick={() =>
                    changeFacility(1)
                  }
                  aria-label="Next facility"
                >

                  <ChevronRight size={22} />

                </button>

              </div>

            </div>

          </article>

        )}

      </dialog>

    </section>
  );
}