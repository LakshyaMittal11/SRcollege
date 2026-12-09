import { useRef } from "react";

import {
  gsap,
  useGSAP,
  SplitText,
} from "../animations/gsapConfig";

import "../styles/academic.css";

// ==========================================
// IMAGE BASE PATH
// ==========================================

const imageBase = `${import.meta.env.BASE_URL}images/academics/`;

// ==========================================
// ACADEMIC DATA
// ==========================================

const academicData = [
  {
    id: "01",
    category: "FOUNDATION",
    title: "Medical Education",
    description:
      "Explore the foundations of medical science, human anatomy and professional knowledge.",
    image: "academic-classroom.png",
  },
  {
    id: "02",
    category: "DISCOVERY",
    title: "Practical Learning",
    description:
      "Develop scientific understanding through observation, experimentation and practical learning.",
    image: "academic-lab.png",
  },
  {
    id: "03",
    category: "EXPERIENCE",
    title: "Clinical Learning",
    description:
      "Connect theoretical knowledge with clinical understanding and patient-focused healthcare.",
    image: "academic-clinical.png",
  },
  {
    id: "04",
    category: "KNOWLEDGE",
    title: "Learning Resources",
    description:
      "Encourage independent learning, academic curiosity and continuous professional development.",
    image: "academic-library.png",
  },
];

// ==========================================
// ACADEMIC COMPONENT
// ==========================================

export default function Academic() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const viewportRef = useRef(null);

  // ========================================
  // GSAP ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // ======================================
      // 1. COMMON REVEAL ANIMATIONS
      // ======================================

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const split = new SplitText(
            ".academic-heading",
            {
              type: "words",
            }
          );

          // Heading animation

          gsap.from(split.words, {
            y: 45,
            opacity: 0,
            stagger: 0.09,
            duration: 1,
            ease: "power4.out",

            scrollTrigger: {
              trigger: ".academic-header",
              start: "top 85%",
              once: true,
            },
          });

          // Introduction animation

          gsap.from(".academic-intro", {
            y: 25,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".academic-header",
              start: "top 80%",
              once: true,
            },
          });

          return () => split.revert();
        }
      );

      // ======================================
      // 2. DESKTOP HORIZONTAL SCROLL
      // ======================================

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const section = sectionRef.current;
          const track = trackRef.current;
          const viewport = viewportRef.current;

          if (!section || !track || !viewport) {
            return;
          }

          // ==================================
          // CALCULATE HORIZONTAL DISTANCE
          // ==================================

          const getDistance = () =>
            Math.max(
              0,
              track.scrollWidth -
                viewport.clientWidth
            );

          if (getDistance() <= 0) return;

          // ==================================
          // HORIZONTAL SCROLL TIMELINE
          // ==================================

          const horizontalTimeline = gsap.timeline({
            scrollTrigger: {
              id: "academic-horizontal",

              trigger: section,

              start: "top top",

              end: () =>
                `+=${Math.max(getDistance(), 1)}`,

              pin: true,

              pinSpacing: true,

              scrub: 1,

              anticipatePin: 1,

              refreshPriority: -1,

              invalidateOnRefresh: true,

              markers: false,
            },
          });

          // ==================================
          // MOVE CARDS HORIZONTALLY
          // ==================================

          horizontalTimeline.to(
            track,
            {
              x: () => -getDistance(),

              duration: 1,

              ease: "none",
            },
            0
          );

          // ==================================
          // HORIZONTAL PROGRESS BAR
          // ==================================

          horizontalTimeline.fromTo(
            ".academic-progress-fill",
            {
              scaleX: 0,
            },
            {
              scaleX: 1,

              duration: 1,

              ease: "none",
            },
            0
          );

          // ==================================
          // 3. IMAGE PARALLAX ANIMATION
          // ==================================

          const cards = gsap.utils.toArray(
            ".academic-card",
            section
          );

          cards.forEach((card) => {
            const image = card.querySelector(
              ".academic-card-image"
            );

            if (!image) return;

            gsap.fromTo(
              image,
              {
                xPercent: -3,
              },
              {
                xPercent: 3,

                ease: "none",

                scrollTrigger: {
                  trigger: card,

                  containerAnimation:
                    horizontalTimeline,

                  start: "left right",

                  end: "right left",

                  scrub: true,

                  invalidateOnRefresh: true,
                },
              }
            );
          });
        }
      );

      // ======================================
      // 4. TABLET AND MOBILE ANIMATIONS
      // ======================================

      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          const cards = gsap.utils.toArray(
            ".academic-card",
            sectionRef.current
          );

          cards.forEach((card) => {
            gsap.from(card, {
              y: 45,

              opacity: 0,

              duration: 0.85,

              ease: "power3.out",

              scrollTrigger: {
                trigger: card,

                start: "top 90%",

                once: true,
              },
            });
          });
        }
      );

      // ======================================
      // ANIMATION CLEANUP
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
  // ACADEMIC SECTION UI
  // ========================================

  return (
    <section
      id="academics"
      ref={sectionRef}
      className="academic-section"
      aria-labelledby="academic-heading"
    >
      <div className="academic-container">

        {/* ==================================
            SECTION TOP BAR
        ================================== */}

        <div className="academic-topbar">

          <span className="academic-label">

            <span className="academic-dot" />

            The Learning Experience

          </span>

          <span className="academic-section-number">

            02 / ACADEMICS

          </span>

        </div>

        {/* ==================================
            HEADING AND DESCRIPTION
        ================================== */}

        <div className="academic-header">

          <h2
            className="academic-heading"
            id="academic-heading"
          >

            Knowledge beyond

            <em> the classroom.</em>

          </h2>

          <p className="academic-intro">

            Discover an educational journey that connects
            medical knowledge, practical learning and
            compassionate healthcare.

          </p>

        </div>

        {/* ==================================
            HORIZONTAL CARD VIEWPORT
        ================================== */}

        <div
          ref={viewportRef}
          className="academic-viewport"
        >

          <div
            ref={trackRef}
            className="academic-track"
          >

            {academicData.map((item) => (

              <article
                key={item.id}
                className="academic-card"
              >

                {/* CARD IMAGE */}

                <div className="academic-image-wrapper">

                  <img
                    src={`${imageBase}${item.image}`}
                    alt={item.title}
                    className="academic-card-image"
                    loading="lazy"
                    decoding="async"
                    width="800"
                    height="600"
                  />

                </div>

                {/* IMAGE GRADIENT OVERLAY */}

                <div
                  className="academic-card-overlay"
                  aria-hidden="true"
                />

                {/* CARD NUMBER AND SYMBOL */}

                <div className="academic-card-top">

                  <span className="academic-card-number">

                    {item.id}

                  </span>

                  <span
                    className="academic-card-symbol"
                    aria-hidden="true"
                  >

                    ✳

                  </span>

                </div>

                {/* GLASS CARD CONTENT */}

                <div className="academic-card-content">

                  <span className="academic-category">

                    {item.category}

                  </span>

                  <h3>

                    {item.title}

                  </h3>

                  <p>

                    {item.description}

                  </p>

                </div>

              </article>

            ))}

          </div>

        </div>

        {/* ==================================
            SCROLL PROGRESS INDICATOR
        ================================== */}

        <div
          className="academic-bottom"
          aria-hidden="true"
        >

          <span>

            SCROLL TO EXPLORE

          </span>

          <div className="academic-progress">

            <div className="academic-progress-fill" />

          </div>

          <span className="academic-direction">

            →

          </span>

        </div>

      </div>

    </section>
  );
}