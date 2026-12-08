import {
  useRef,
  useState,
  useCallback,
  lazy,
  Suspense,
  Component,
} from "react";

import {
  ArrowDown,
  ArrowUpRight,
} from "lucide-react";

import {
  gsap,
  useGSAP,
} from "../animations/gsapConfig";

import useMediaQuery from "../hooks/useMediaQuery";
import useReducedMotion from "../hooks/useReducedMotion";

import campusAssets from "../data/campusAssets.js";

import "../styles/gateEntrance.css";

// ==========================================
// LAZY LOAD THREE.JS CAMPUS
// ==========================================

const CampusScene = lazy(
  () => import("../three/CampusScene")
);

// ==========================================
// JOURNEY CONFIGURATION
// ==========================================

const SCROLL_DISTANCE = 3200;

// ==========================================
// JOURNEY CONTENT
// ==========================================

const chapters = [
  {
    number: "01",
    label: "WELCOME TO SR",
    title: "Where Knowledge Meets Purpose.",
    description:
      "Discover a place where medical education, clinical learning and compassionate healthcare come together.",
    button: "Explore Campus",
    href: "#campus",
  },
  {
    number: "02",
    label: "DISCOVER OUR CAMPUS",
    title: "Every Journey Begins Somewhere.",
    description:
      "Step into an environment designed for learning, discovery and personal growth.",
    button: "Discover SR",
    href: "#about",
  },
  {
    number: "03",
    label: "THE CAMPUS EXPERIENCE",
    title: "A Space to Grow.",
    description:
      "Explore an environment that encourages curiosity, meaningful learning and professional development.",
    button: "Explore Facilities",
    href: "#facilities",
  },
  {
    number: "04",
    label: "YOUR FUTURE BEGINS HERE",
    title: "Education With a Greater Purpose.",
    description:
      "Discover the connection between medical education, practical knowledge and compassionate healthcare.",
    button: "Explore Academics",
    href: "#academics",
  },
];

// ==========================================
// CHAPTER CALCULATION
// ==========================================

function getChapterIndex(progress) {
  if (progress >= 6 / 8.5) {
    return 3;
  }

  if (progress >= 3.2 / 8.5) {
    return 2;
  }

  if (progress >= 1.2 / 8.5) {
    return 1;
  }

  return 0;
}

// ==========================================
// FALLBACK BACKGROUND
// ==========================================

function CampusFallback() {
  return (
    <div
      className="gate-fallback"
      style={{
        backgroundImage: `
          url("${campusAssets.building}"),
          linear-gradient(
            180deg,
            #b9d0dc 0%,
            #dce8ed 48%,
            #78965e 65%,
            #29463a 100%
          )
        `,
        backgroundSize: "contain, cover",
        backgroundPosition: "center, center",
        backgroundRepeat: "no-repeat",
      }}
      aria-hidden="true"
    />
  );
}

// ==========================================
// CAMPUS LOADING COMPONENT
// ==========================================

function CampusLoading() {
  return (
    <div
      className="gate-loading"
      role="status"
    >
      <span
        className="gate-spinner"
        aria-hidden="true"
      />

      <p>Preparing your campus journey...</p>
    </div>
  );
}

// ==========================================
// 3D ERROR BOUNDARY
// ==========================================

class CampusErrorBoundary extends Component {
  state = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error) {
    console.error("Campus scene error:", error);

    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return <CampusFallback />;
    }

    return this.props.children;
  }
}

// ==========================================
// MAIN GATE ENTRANCE
// ==========================================

export default function GateEntrance() {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const progressRef = useRef(null);

  // ========================================
  // STATE
  // ========================================

  const [activeChapter, setActiveChapter] =
    useState(0);

  const [sceneFailed, setSceneFailed] =
    useState(false);

  // ========================================
  // RESPONSIVE AND ACCESSIBILITY
  // ========================================

  const isDesktop = useMediaQuery(
    "(min-width: 1024px)"
  );

  const reducedMotion = useReducedMotion();

  const enable3D =
    isDesktop &&
    !reducedMotion &&
    !sceneFailed;

  const chapter =
    chapters[enable3D ? activeChapter : 0];

  // ========================================
  // HANDLE 3D SCENE ERROR
  // ========================================

  const handleSceneError = useCallback(() => {
    setSceneFailed(true);
    setActiveChapter(0);
  }, []);

  // ========================================
  // SCROLL-BASED CONTENT CHANGES
  // ========================================

  useGSAP(
    () => {
      if (
        !enable3D ||
        !sectionRef.current ||
        !progressRef.current
      ) {
        return;
      }

      const progress = {
        value: 0,
      };

      const progressBar = progressRef.current;

      gsap.set(progressBar, {
        scaleX: 0,
        transformOrigin: "left center",
      });

      const updateContent = () => {
        const value = progress.value;

        // Update progress bar

        gsap.set(progressBar, {
          scaleX: value,
        });

        // Calculate current chapter

        const index = getChapterIndex(value);

        setActiveChapter((previous) =>
          previous === index
            ? previous
            : index
        );
      };

      // ====================================
      // CONTENT SCROLL TIMELINE
      // ====================================

      const tl = gsap.timeline({
        onUpdate: updateContent,

        scrollTrigger: {
          trigger: sectionRef.current,

          start: "top top",
          end: `+=${SCROLL_DISTANCE}`,

          scrub: 1.2,

          // CameraController handles pinning.
          // Do not pin this section again.

          invalidateOnRefresh: true,

          markers: false,
        },
      });

      tl.to(progress, {
        value: 1,
        duration: 1,
        ease: "none",
      });
    },
    {
      scope: sectionRef,
      dependencies: [enable3D],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // PREMIUM CONTENT REVEAL
  // ========================================

  useGSAP(
    () => {
      if (
        reducedMotion ||
        !contentRef.current
      ) {
        return;
      }

      const tl = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      tl.fromTo(
        ".gate-label",
        {
          y: 15,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
        }
      );

      tl.fromTo(
        ".gate-title",
        {
          y: 25,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
        },
        "-=0.25"
      );

      tl.fromTo(
        ".gate-description",
        {
          y: 18,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
        },
        "-=0.4"
      );

      tl.fromTo(
        ".gate-button",
        {
          y: 12,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
        },
        "-=0.3"
      );
    },
    {
      scope: contentRef,

      dependencies: [
        activeChapter,
        reducedMotion,
        enable3D,
      ],

      revertOnUpdate: true,
    }
  );

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <section
      id="home"
      ref={sectionRef}
      className="gate-entrance"
    >
      {/* ==================================
          3D CAMPUS BACKGROUND
      ================================== */}

      <div className="gate-scene">
        {enable3D ? (
          <CampusErrorBoundary
            onError={handleSceneError}
          >
            <Suspense
              fallback={<CampusLoading />}
            >
              <CampusScene
                triggerRef={sectionRef}
              />
            </Suspense>
          </CampusErrorBoundary>
        ) : (
          <CampusFallback />
        )}
      </div>

      {/* ==================================
          CINEMATIC GRADIENT
      ================================== */}

      <div
        className="gate-overlay"
        aria-hidden="true"
      />

      {/* ==================================
          CHAPTER NUMBER
      ================================== */}

      {enable3D && (
        <div
          className="gate-chapter-number"
          aria-hidden="true"
        >
          {chapter.number}

          <span>/ 04</span>
        </div>
      )}

      {/* ==================================
          GLASSMORPHISM CONTENT
      ================================== */}

      <div
        ref={contentRef}
        className="gate-content"
      >
        {/* Chapter label */}

        <div className="gate-label gate-reveal">
          <span
            className="gate-label-dot"
            aria-hidden="true"
          />

          {chapter.label}
        </div>

        {/* Chapter heading */}

        <h1 className="gate-title gate-reveal">
          {chapter.title}
        </h1>

        {/* Chapter description */}

        <p className="gate-description gate-reveal">
          {chapter.description}
        </p>

        {/* Explore button */}

        <a
          href={chapter.href}
          className="gate-button gate-reveal"
        >
          {chapter.button}

          <ArrowUpRight
            size={20}
            aria-hidden="true"
          />
        </a>
      </div>

      {/* ==================================
          BOTTOM SCROLL INDICATOR
      ================================== */}

      <div className="gate-bottom">
        <div className="gate-scroll-indicator">
          <ArrowDown
            size={18}
            aria-hidden="true"
          />

          <span>
            {enable3D
              ? "Scroll to explore"
              : "Discover SR"}
          </span>
        </div>

        {/* Scroll progress */}

        {enable3D && (
          <div
            className="gate-progress"
            aria-hidden="true"
          >
            <div
              ref={progressRef}
              className="gate-progress-fill"
            />
          </div>
        )}

        <span className="gate-experience">
          THE SR EXPERIENCE
        </span>
      </div>
    </section>
  );
}