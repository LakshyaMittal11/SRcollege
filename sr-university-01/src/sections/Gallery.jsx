import {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";

import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  Images,
} from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
  Flip,
  ScrollTrigger,
} from "../animations/gsapConfig";

import galleryData, {
  galleryCategories,
} from "../data/galleryData";

import "../styles/gallery.css";

// ==========================================
// IMAGE PATH
// ==========================================

const getImage = (path) =>
  `${import.meta.env.BASE_URL}${path}`;

// ==========================================
// GALLERY COMPONENT
// ==========================================

export default function Gallery() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const dialogRef = useRef(null);
  const flipState = useRef(null);
  const flipAnimation = useRef(null);
  const lastFocusedElement = useRef(null);

  // ========================================
  // STATE
  // ========================================

  const [activeCategory, setActiveCategory] =
    useState("All");

  const [activeImage, setActiveImage] =
    useState(null);

  // ========================================
  // FILTER IMAGES
  // ========================================

  const filteredImages =
    activeCategory === "All"
      ? galleryData
      : galleryData.filter(
          (image) =>
            image.category === activeCategory
        );

  const isLightboxOpen = activeImage !== null;

  const selectedImage = filteredImages.find(
    (image) => image.id === activeImage
  );

  const currentIndex = filteredImages.findIndex(
    (image) => image.id === activeImage
  );

  // ========================================
  // GSAP SCROLL ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          // HEADING SPLIT TEXT

          const split = new SplitText(
            ".gallery-heading",
            {
              type: "words",
            }
          );

          gsap.from(split.words, {
            y: 55,
            opacity: 0,
            rotation: 3,
            duration: 1,
            stagger: 0.065,
            ease: "power4.out",

            scrollTrigger: {
              trigger: ".gallery-heading",
              start: "top 88%",
              once: true,
            },
          });

          // SECTION DIVIDER

          gsap.from(".gallery-divider", {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.2,

            scrollTrigger: {
              trigger: ".gallery-header",
              start: "top 90%",
              once: true,
            },
          });

          // DESCRIPTION

          gsap.from(".gallery-description", {
            y: 25,
            opacity: 0,
            duration: 0.8,

            scrollTrigger: {
              trigger: ".gallery-intro",
              start: "top 85%",
              once: true,
            },
          });

          // CATEGORY FILTERS

          gsap.from(".gallery-filter-button", {
            y: 20,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".gallery-filters",
              start: "top 90%",
              once: true,
            },
          });

          // CINEMATIC IMAGE REVEAL

          gsap.from(
            ".gallery-card-image-wrapper",
            {
              clipPath:
                "inset(0% 0% 100% 0%)",

              duration: 1,
              stagger: 0.09,
              ease: "power3.inOut",

              scrollTrigger: {
                trigger: ".gallery-grid",
                start: "top 90%",
                once: true,
              },
            }
          );

          return () => split.revert();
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
  // CATEGORY CHANGE
  // ========================================

  const handleCategoryChange = (category) => {
    if (category === activeCategory) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Stop previous animation

    flipAnimation.current?.progress(1);

    // Capture current image positions

    if (!reducedMotion && gridRef.current) {
      flipState.current = Flip.getState(
        gridRef.current.querySelectorAll(
          ".gallery-card"
        )
      );
    } else {
      flipState.current = null;
    }

    // Update category

    setActiveCategory(category);
  };

  // ========================================
  // GSAP FLIP ANIMATION
  // ========================================

  useLayoutEffect(() => {
    const previousState = flipState.current;

    flipState.current = null;

    if (!previousState || !gridRef.current) {
      ScrollTrigger.refresh();
      return;
    }

    const cards =
      gridRef.current.querySelectorAll(
        ".gallery-card"
      );

    const animation = Flip.from(previousState, {
      targets: cards,

      duration: 0.75,

      ease: "power3.inOut",

      stagger: 0.04,

      scale: true,

      absolute: false,

      prune: true,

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
            duration: 0.5,
            stagger: 0.05,
            clearProps: "opacity,transform",
          }
        ),

      onComplete: () => {
        ScrollTrigger.refresh();
      },
    });

    flipAnimation.current = animation;

    return () => {
      animation.progress(1);
      animation.kill();

      flipAnimation.current = null;
    };
  }, [activeCategory]);

  // ========================================
  // OPEN LIGHTBOX
  // ========================================

  const openLightbox = (imageId) => {
    lastFocusedElement.current =
      document.activeElement;

    setActiveImage(imageId);
  };

  // ========================================
  // CLOSE LIGHTBOX
  // ========================================

  const closeLightbox = useCallback(() => {
    setActiveImage(null);
  }, []);

  // ========================================
  // NEXT AND PREVIOUS IMAGE
  // ========================================

  const navigateImage = useCallback(
    (direction) => {
      const images =
        activeCategory === "All"
          ? galleryData
          : galleryData.filter(
              (image) =>
                image.category === activeCategory
            );

      if (!images.length) return;

      setActiveImage((previousId) => {
        const index = images.findIndex(
          (image) => image.id === previousId
        );

        const nextIndex =
          (index + direction + images.length) %
          images.length;

        return images[nextIndex].id;
      });
    },

    [activeCategory]
  );

  // ========================================
  // NATIVE FULLSCREEN DIALOG
  // ========================================

  useLayoutEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isLightboxOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!isLightboxOpen && dialog.open) {
      dialog.close();

      lastFocusedElement.current?.focus();
    }
  }, [isLightboxOpen]);

  // ========================================
  // DISABLE BACKGROUND SCROLL
  // ========================================

  useEffect(() => {
    if (!isLightboxOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [isLightboxOpen]);

  // ========================================
  // KEYBOARD NAVIGATION
  // ========================================

  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        navigateImage(1);
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigateImage(-1);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isLightboxOpen, navigateImage]);

  // ========================================
  // LIGHTBOX OPENING ANIMATION
  // ========================================

  useGSAP(
    () => {
      if (!isLightboxOpen) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) return;

      const tl = gsap.timeline();

      tl.from(".gallery-lightbox-content", {
        opacity: 0,
        scale: 0.92,
        y: 25,
        duration: 0.55,
        ease: "power3.out",
      });

      tl.from(
        ".gallery-lightbox-caption",
        {
          opacity: 0,
          y: 15,
          duration: 0.4,
        },
        "-=0.2"
      );
    },

    {
      scope: sectionRef,
      dependencies: [isLightboxOpen],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // LIGHTBOX IMAGE CHANGE ANIMATION
  // ========================================

  useGSAP(
    () => {
      if (activeImage === null) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) return;

      gsap.fromTo(
        ".gallery-lightbox-image",
        {
          opacity: 0,
          scale: 1.025,
        },
        {
          opacity: 1,
          scale: 1,
          duration: 0.45,
          ease: "power2.out",
        }
      );
    },

    {
      scope: sectionRef,
      dependencies: [activeImage],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // GALLERY UI
  // ========================================

  return (
    <section
      id="gallery"
      className="gallery-section"
      ref={sectionRef}
      aria-labelledby="gallery-heading"
    >
      <div className="gallery-container">

        {/* ==================================
            SECTION HEADER
        ================================== */}

        <div className="gallery-header">

          <span className="gallery-eyebrow">

            <span className="gallery-dot" />

            LIFE AT SRMCH

          </span>

          <span className="gallery-section-number">

            PHOTO GALLERY

          </span>

        </div>

        <div className="gallery-divider" />

        {/* ==================================
            INTRODUCTION
        ================================== */}

        <div className="gallery-intro">

          <div>

            <h2
              id="gallery-heading"
              className="gallery-heading"
            >

              Beyond the classroom.

              <em> Beyond the ordinary.</em>

            </h2>

            <p className="gallery-description">

              Explore our campus, academic spaces,
              clinical facilities and student life
              through a collection of visual stories.

            </p>

          </div>

          <div className="gallery-intro-icon">

            <Images
              size={55}
              strokeWidth={1}
            />

          </div>

        </div>

        {/* ==================================
            CATEGORY FILTERS
        ================================== */}

        <div className="gallery-toolbar">

          <div
            className="gallery-filters"
            role="group"
            aria-label="Filter gallery images"
          >

            {galleryCategories.map((category) => (

              <button
                key={category}
                type="button"
                className={`gallery-filter-button ${
                  activeCategory === category
                    ? "gallery-filter-active"
                    : ""
                }`}
                aria-pressed={
                  activeCategory === category
                }
                onClick={() =>
                  handleCategoryChange(category)
                }
              >

                {category}

              </button>

            ))}

          </div>

          {/* IMAGE COUNT */}

          <span
            className="gallery-image-count"
            aria-live="polite"
          >

            {String(
              filteredImages.length
            ).padStart(2, "0")}{" "}

            Images

          </span>

        </div>

        {/* ==================================
            GALLERY GRID
        ================================== */}

        <div
          className="gallery-grid"
          ref={gridRef}
        >

          {filteredImages.map((image) => (

            <article
              key={image.id}
              data-flip-id={`gallery-${image.id}`}
              className={`gallery-card ${
                image.size === "large"
                  ? "gallery-card-large"
                  : ""
              }`}
            >

              <button
                type="button"
                className="gallery-card-button"
                onClick={() =>
                  openLightbox(image.id)
                }
                aria-label={`View ${image.title}`}
              >

                {/* IMAGE */}

                <div className="gallery-card-image-wrapper">

                  <img
                    src={getImage(image.image)}
                    alt={image.title}
                    className="gallery-card-image"
                    loading="lazy"
                    decoding="async"
                  />

                  <div className="gallery-card-overlay" />

                  {/* CATEGORY TAG */}

                  <span className="gallery-card-category">

                    {image.category}

                  </span>

                  {/* EXPAND BUTTON */}

                  <span className="gallery-expand-icon">

                    <Maximize2 size={20} />

                  </span>

                  {/* IMAGE CAPTION */}

                  <div className="gallery-card-caption">

                    <div>

                      <span>

                        SRMCH /{" "}
                        {String(image.id).padStart(
                          2,
                          "0"
                        )}

                      </span>

                      <h3>{image.title}</h3>

                    </div>

                    <ArrowUpRight size={24} />

                  </div>

                </div>

              </button>

            </article>

          ))}

        </div>

        <p className="gallery-image-note">

          Illustrative campus and facility images.

        </p>

        {/* ==================================
            GALLERY FOOTER
        ================================== */}

        <div className="gallery-footer">

          <div>

            <span className="gallery-small-label">

              EXPERIENCE SRMCH

            </span>

            <h3>

              Discover more.

              <em> Experience it yourself.</em>

            </h3>

          </div>

          <a
            href="#contact"
            className="gallery-contact-button"
          >

            Plan Your Campus Visit

            <span>

              <ArrowUpRight size={20} />

            </span>

          </a>

        </div>

      </div>

      {/* ====================================
          FULLSCREEN IMAGE LIGHTBOX
      ==================================== */}

      <dialog
        ref={dialogRef}
        className="gallery-lightbox"
        aria-label="Gallery image viewer"
        onCancel={(event) => {
          event.preventDefault();
          closeLightbox();
        }}
        onClick={(event) => {
          if (
            event.target === event.currentTarget
          ) {
            closeLightbox();
          }
        }}
      >

        {selectedImage && (

          <div className="gallery-lightbox-content">

            {/* CLOSE BUTTON */}

            <button
              type="button"
              className="gallery-lightbox-close"
              onClick={closeLightbox}
              aria-label="Close image viewer"
              autoFocus
            >

              <X size={28} />

            </button>

            {/* PREVIOUS IMAGE */}

            <button
              type="button"
              className="
                gallery-lightbox-navigation
                gallery-lightbox-prev
              "
              onClick={() => navigateImage(-1)}
              aria-label="Previous image"
              disabled={filteredImages.length <= 1}
            >

              <ChevronLeft size={30} />

            </button>

            {/* MAIN IMAGE */}

            <div className="gallery-lightbox-image-wrapper">

              <img
                key={selectedImage.id}
                src={getImage(selectedImage.image)}
                alt={selectedImage.title}
                className="gallery-lightbox-image"
              />

            </div>

            {/* NEXT IMAGE */}

            <button
              type="button"
              className="
                gallery-lightbox-navigation
                gallery-lightbox-next
              "
              onClick={() => navigateImage(1)}
              aria-label="Next image"
              disabled={filteredImages.length <= 1}
            >

              <ChevronRight size={30} />

            </button>

            {/* IMAGE INFORMATION */}

            <div className="gallery-lightbox-caption">

              <div>

                <span>

                  {selectedImage.category}

                </span>

                <h3>

                  {selectedImage.title}

                </h3>

              </div>

              <span className="gallery-lightbox-count">

                {String(
                  currentIndex + 1
                ).padStart(2, "0")}

                {" / "}

                {String(
                  filteredImages.length
                ).padStart(2, "0")}

              </span>

            </div>

          </div>

        )}

      </dialog>

    </section>
  );
}