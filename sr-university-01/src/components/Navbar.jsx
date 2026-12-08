import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";

import {
  gsap,
  useGSAP,
} from "../animations/gsapConfig";

import AnimatedLogo from "./AnimatedLogo";
import MagneticButton from "./MagneticButton";

import universityContent from "../data/universityContent";

import useReducedMotion from "../hooks/useReducedMotion";

// ==========================================
// NAVBAR COMPONENT
// ==========================================

export default function Navbar() {

  const navbarRef = useRef(null);

  // ========================================
  // NAVBAR STATE
  // ========================================

  const [menuOpen, setMenuOpen] = useState(false);

  const [scrolled, setScrolled] = useState(
    () => typeof window !== "undefined" &&
      window.scrollY > 40
  );

  const reducedMotion = useReducedMotion();

  // ========================================
  // NAVBAR SCROLL EFFECT
  // ========================================

  useEffect(() => {

    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };

  }, []);

  // ========================================
  // RESPONSIVE MENU HANDLING
  // ========================================

  useEffect(() => {

    const media = window.matchMedia(
      "(min-width: 1280px)"
    );

    const handleDesktopChange = (event) => {

      if (event.matches) {
        setMenuOpen(false);
      }

    };

    media.addEventListener(
      "change",
      handleDesktopChange
    );

    return () => {

      media.removeEventListener(
        "change",
        handleDesktopChange
      );

    };

  }, []);

  // ========================================
  // CLOSE MENU ON ESCAPE KEY
  // ========================================

  useEffect(() => {

    if (!menuOpen) return;

    const handleKeyDown = (event) => {

      if (event.key === "Escape") {
        setMenuOpen(false);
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

  }, [menuOpen]);

  // ========================================
  // GSAP MOBILE MENU ANIMATION
  // ========================================

  useGSAP(
    () => {

      if (!menuOpen || reducedMotion) return;

      const tl = gsap.timeline();

      // Mobile menu reveal

      tl.from(".mobile-navigation", {
        y: -15,
        opacity: 0,
        duration: 0.35,
        ease: "power3.out",
      });

      // Navigation links stagger animation

      tl.from(
        ".mobile-nav-link",
        {
          x: -20,
          opacity: 0,
          stagger: 0.05,
          duration: 0.35,
          ease: "power2.out",
        },
        "-=0.15"
      );

    },
    {
      scope: navbarRef,
      dependencies: [menuOpen, reducedMotion],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // MENU HANDLERS
  // ========================================

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen((previous) => !previous);
  };

  // ========================================
  // NAVBAR UI
  // ========================================

  return (
    <header
      ref={navbarRef}
      className={`navbar ${
        scrolled ? "navbar-scrolled" : ""
      }`}
    >

      <div className="navbar-inner">

        {/* ==================================
            UNIVERSITY LOGO
        ================================== */}

        <a
          href="#home"
          className="navbar-brand"
          onClick={closeMenu}
        >

          <AnimatedLogo
            size={56}
            animated={false}
          />

          <div className="brand-text">

            <strong>S.R.</strong>

            <span>
              Medical College & Hospital
            </span>

          </div>

        </a>

        {/* ==================================
            DESKTOP NAVIGATION
        ================================== */}

        <nav
          className="desktop-navigation"
          aria-label="Main navigation"
        >

          {universityContent.navigation.map(
            (item) => (

              <a
                key={item.href}
                href={item.href}
                className="nav-link"
              >
                {item.label}
              </a>

            )
          )}

        </nav>

        {/* ==================================
            DESKTOP ADMISSION BUTTON
        ================================== */}

        <MagneticButton
          href="#admissions"
          className="btn-primary desktop-admission"
        >

          Admissions

          <ArrowUpRight size={16} />

        </MagneticButton>

        {/* ==================================
            MOBILE MENU BUTTON
        ================================== */}

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={
            menuOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={menuOpen}
          aria-controls={
            menuOpen ? "mobile-navigation" : undefined
          }
          onClick={toggleMenu}
        >

          {menuOpen ? (

            <X size={26} />

          ) : (

            <Menu size={26} />

          )}

        </button>

      </div>

      {/* ====================================
          MOBILE & TABLET NAVIGATION
      ==================================== */}

      {menuOpen && (

        <nav
          id="mobile-navigation"
          className="mobile-navigation"
          aria-label="Mobile navigation"
        >

          {universityContent.navigation.map(
            (item) => (

              <a
                key={item.href}
                href={item.href}
                className="mobile-nav-link"
                onClick={closeMenu}
              >

                {item.label}

                <ArrowUpRight size={18} />

              </a>

            )
          )}

          {/* Mobile Admission Button */}

          <a
            href="#admissions"
            className="btn btn-primary"
            onClick={closeMenu}
          >

            Admissions

          </a>

        </nav>

      )}

    </header>
  );
}