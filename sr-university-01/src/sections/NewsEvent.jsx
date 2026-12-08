import {
  useRef,
  useState,
  useMemo,
  useEffect,
} from "react";

import {
  ArrowUpRight,
  ArrowRight,
  X,
  Newspaper,
  CalendarDays,
  GraduationCap,
  HeartPulse,
  Users,
} from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
  Flip,
} from "../animations/gsapConfig";

import newsData, {
  newsCategories,
} from "../data/newsData";

import "../styles/newsEvent.css";

// ==========================================
// IMAGE PATH
// ==========================================

const getImage = (path) =>
  `${import.meta.env.BASE_URL}${path}`;

// ==========================================
// CATEGORY ICONS
// ==========================================

const categoryIcons = {
  Academic: GraduationCap,
  Healthcare: HeartPulse,
  "Campus Life": Users,
};

function CategoryIcon({ category, size = 20 }) {
  const Icon =
    categoryIcons[category] || Newspaper;

  return (
    <Icon
      size={size}
      strokeWidth={1.5}
      aria-hidden="true"
    />
  );
}

// ==========================================
// NEWS AND EVENTS COMPONENT
// ==========================================

export default function NewsEvent() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const dialogRef = useRef(null);
  const detailRef = useRef(null);

  const flipStateRef = useRef(null);
  const indicatorStateRef = useRef(null);
  const triggerRef = useRef(null);

  const [activeCategory, setActiveCategory] =
    useState("All");

  const [selectedNews, setSelectedNews] =
    useState(null);

  // ========================================
  // REDUCED MOTION
  // ========================================

  const reducedMotion = () =>
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

  // ========================================
  // FILTERED NEWS
  // ========================================

  const filteredNews = useMemo(() => {
    if (activeCategory === "All") {
      return newsData;
    }

    return newsData.filter(
      (item) =>
        item.category === activeCategory
    );
  }, [activeCategory]);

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
            ".news-heading",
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
              trigger: ".news-heading",
              start: "top 88%",
              once: true,
            },
          });

          // ==================================
          // 2. HEADER DIVIDER
          // ==================================

          gsap.from(".news-divider", {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.2,
            ease: "power3.inOut",

            scrollTrigger: {
              trigger: ".news-header",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 3. INTRODUCTION
          // ==================================

          gsap.from(".news-description", {
            y: 30,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".news-intro",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // 4. CATEGORY FILTERS
          // ==================================

          gsap.from(".news-filter-button", {
            y: 20,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".news-filters",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 5. INITIAL NEWS GRID REVEAL
          // ==================================

          gsap.from(".news-grid", {
            y: 45,
            opacity: 0,
            duration: 1,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".news-grid",
              start: "top 90%",
              once: true,
            },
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
  // HANDLE CATEGORY CHANGE
  // ========================================

  const handleCategoryChange = (category) => {
    if (category === activeCategory) return;

    if (!reducedMotion()) {
      const cards =
        gridRef.current.querySelectorAll(
          ".news-card"
        );

      const indicator =
        sectionRef.current.querySelector(
          ".news-filter-indicator"
        );

      Flip.killFlipsOf(cards);

      flipStateRef.current =
        Flip.getState(cards);

      if (indicator) {
        Flip.killFlipsOf(indicator);

        indicatorStateRef.current =
          Flip.getState(indicator);
      }
    }

    setActiveCategory(category);
  };

  // ========================================
  // 6. GSAP FLIP FILTER ANIMATION
  // ========================================

  useGSAP(
    () => {
      const previousState =
        flipStateRef.current;

      const previousIndicator =
        indicatorStateRef.current;

      flipStateRef.current = null;
      indicatorStateRef.current = null;

      if (reducedMotion()) return;

      const cards =
        gridRef.current.querySelectorAll(
          ".news-card"
        );

      const indicator =
        sectionRef.current.querySelector(
          ".news-filter-indicator"
        );

      if (previousState) {
        Flip.from(previousState, {
          targets: cards,
          duration: 0.75,
          ease: "power3.inOut",
          absolute: true,
          scale: true,
          stagger: 0.04,

          onEnter: (elements) =>
            gsap.fromTo(
              elements,
              {
                opacity: 0,
                scale: 0.94,
              },
              {
                opacity: 1,
                scale: 1,
                duration: 0.55,
                ease: "power3.out",
              }
            ),
        });
      }

      // ======================================
      // ACTIVE FILTER INDICATOR
      // ======================================

      if (previousIndicator && indicator) {
        Flip.from(previousIndicator, {
          targets: indicator,
          duration: 0.55,
          ease: "power3.inOut",
          absolute: true,
        });
      }
    },

    {
      scope: sectionRef,
      dependencies: [activeCategory],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // OPEN NEWS DETAILS
  // ========================================

  const openNews = (item, event) => {
    triggerRef.current =
      event.currentTarget;

    setSelectedNews(item);
  };

  // ========================================
  // CLOSE NEWS DETAILS
  // ========================================

  const closeNews = () => {
    setSelectedNews(null);
  };

  // ========================================
  // NATIVE DIALOG MANAGEMENT
  // ========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (selectedNews) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();

        triggerRef.current?.focus({
          preventScroll: true,
        });
      }
    }
  }, [selectedNews]);

  // ========================================
  // 7. NEWS DETAILS ANIMATION
  // ========================================

  useGSAP(
    () => {
      if (!selectedNews || reducedMotion()) {
        return;
      }

      const detail = detailRef.current;

      if (!detail) return;

      const image = detail.querySelector(
        ".news-detail-image"
      );

      const content = detail.querySelectorAll(
        ".news-detail-reveal"
      );

      const timeline = gsap.timeline();

      timeline

        .from(detail, {
          y: 35,
          opacity: 0,
          duration: 0.5,
          ease: "power3.out",
        })

        .from(
          image,
          {
            scale: 1.12,
            duration: 1,
            ease: "power3.out",
          },
          0
        )

        .from(
          content,
          {
            y: 25,
            opacity: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: "power3.out",
          },
          0.2
        );
    },

    {
      scope: sectionRef,
      dependencies: [selectedNews],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // NEWS AND EVENTS UI
  // ========================================

  return (
    <section
      id="news"
      className="news-section"
      ref={sectionRef}
      aria-labelledby="news-heading"
    >
      <div className="news-container">

        {/* ==================================
            SECTION HEADER
        ================================== */}

        <div className="news-header">

          <span className="news-eyebrow">

            <span className="news-dot" />

            STORIES FROM OUR CAMPUS

          </span>

          <span className="news-section-number">

            NEWS & EVENTS / 08

          </span>

        </div>

        <div className="news-divider" />

        {/* ==================================
            INTRODUCTION
        ================================== */}

        <div className="news-intro">

          <h2
            id="news-heading"
            className="news-heading"
          >

            Beyond the

            <em>
              {" "}classroom.
            </em>

          </h2>

          <p className="news-description">

            Discover stories, academic
            activities, healthcare initiatives
            and experiences from our medical
            community.

          </p>

        </div>

        {/* ==================================
            CATEGORY FILTERS
        ================================== */}

        <div className="news-filter-wrapper">

          <div
            className="news-filters"
            role="group"
            aria-label="Filter news by category"
          >

            {newsCategories.map(
              (category) => (

                <button
                  key={category}
                  type="button"
                  className={
                    `news-filter-button ${
                      activeCategory === category
                        ? "news-filter-active"
                        : ""
                    }`
                  }
                  onClick={() =>
                    handleCategoryChange(category)
                  }
                  aria-pressed={
                    activeCategory === category
                  }
                >

                  {activeCategory === category && (

                    <span
                      className="news-filter-indicator"
                      data-flip-id="news-active-filter"
                      aria-hidden="true"
                    />

                  )}

                  <span>{category}</span>

                </button>

              )
            )}

          </div>

          <span
            className="news-result-count"
            aria-live="polite"
          >

            {String(
              filteredNews.length
            ).padStart(2, "0")}
            {" "}Stories

          </span>

        </div>

        {/* ==================================
            NEWS GRID
        ================================== */}

        <div
          className="news-grid"
          ref={gridRef}
        >

          {filteredNews.map((item, index) => (

            <article
              key={item.id}
              data-flip-id={`news-card-${item.id}`}
              className={
                `news-card ${
                  index === 0 &&
                  activeCategory === "All"
                    ? "news-card-featured"
                    : ""
                }`
              }
            >

              {/* IMAGE */}

              <div className="news-image-wrapper">

                <img
                  src={getImage(item.image)}
                  alt={`Illustrative ${item.title}`}
                  className="news-image"
                  loading="lazy"
                  decoding="async"
                  width="1536"
                  height="1024"
                />

                <div className="news-image-overlay" />

                <span className="news-image-category">

                  <CategoryIcon
                    category={item.category}
                    size={16}
                  />

                  {item.category}

                </span>

                <span className="news-image-label">

                  Illustrative image

                </span>

              </div>

              {/* CARD CONTENT */}

              <div className="news-card-content">

                <div className="news-card-meta">

                  <span>

                    STORY / {item.id}

                  </span>

                  <Newspaper
                    size={19}
                    strokeWidth={1.5}
                  />

                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                <button
                  type="button"
                  className="news-read-button"
                  onClick={(event) =>
                    openNews(item, event)
                  }
                  aria-haspopup="dialog"
                  aria-label={`Read ${item.title}`}
                >

                  <span>Explore Story</span>

                  <span className="news-read-icon">

                    <ArrowUpRight size={20} />

                  </span>

                </button>

              </div>

            </article>

          ))}

        </div>

        {/* ==================================
            BOTTOM SECTION
        ================================== */}

        <div className="news-bottom">

          <div className="news-bottom-icon">

            <CalendarDays
              size={30}
              strokeWidth={1.5}
            />

          </div>

          <div className="news-bottom-content">

            <span>

              STAY CONNECTED

            </span>

            <h3>

              Learning. Healthcare.
              <em> Community.</em>

            </h3>

            <p>

              For official announcements and
              upcoming events, contact the
              institution.

            </p>

          </div>

          <a
            href="#contact"
            className="news-contact-button"
          >

            Contact Us

            <ArrowRight size={20} />

          </a>

        </div>

      </div>

      {/* ======================================
          NEWS DETAILS DIALOG
      ====================================== */}

      <dialog
        ref={dialogRef}
        className="news-dialog"
        aria-labelledby="news-detail-title"
        onCancel={(event) => {
          event.preventDefault();
          closeNews();
        }}
        onClick={(event) => {
          if (
            event.target === event.currentTarget
          ) {
            closeNews();
          }
        }}
      >

        {selectedNews && (

          <article
            className="news-detail"
            ref={detailRef}
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              className="news-detail-close"
              onClick={closeNews}
              aria-label="Close news details"
            >

              <X size={25} />

            </button>

            {/* DETAIL IMAGE */}

            <div className="news-detail-image-wrapper">

              <img
                src={getImage(selectedNews.image)}
                alt={`Illustrative ${selectedNews.title}`}
                className="news-detail-image"
              />

              <div className="news-detail-overlay" />

              <span className="news-detail-image-label">

                Illustrative image

              </span>

            </div>

            {/* DETAIL CONTENT */}

            <div className="news-detail-content">

              <span className="news-detail-reveal news-detail-category">

                <CategoryIcon
                  category={selectedNews.category}
                />

                {selectedNews.category}

              </span>

              <h3
                id="news-detail-title"
                className="news-detail-reveal"
              >

                {selectedNews.title}

              </h3>

              <p className="news-detail-reveal news-detail-intro">

                {selectedNews.description}

              </p>

              <div className="news-detail-divider" />

              {selectedNews.content.map(
                (paragraph, index) => (

                  <p
                    key={index}
                    className="news-detail-reveal"
                  >

                    {paragraph}

                  </p>

                )
              )}

              <div className="news-detail-note">

                Illustrative editorial content.
                Refer to official institutional
                announcements for confirmed events.

              </div>

              <button
                type="button"
                className="news-back-button"
                onClick={closeNews}
              >

                Back to Stories

                <ArrowRight size={18} />

              </button>

            </div>

          </article>

        )}

      </dialog>

    </section>
  );
}