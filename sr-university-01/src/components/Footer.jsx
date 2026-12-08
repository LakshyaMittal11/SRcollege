import { useRef } from "react";

import {
  ArrowUp,
  ArrowUpRight,
  MapPin,
  Phone,
  Mail,
  Globe,
  Ambulance,
} from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
} from "../animations/gsapConfig";

import AnimatedLogo from "./AnimatedLogo";
import MagneticButton from "./MagneticButton";

import contactData from "../data/contactData";
import universityContent from "../data/universityContent";

import "../styles/footer.css";

// ==========================================
// FOOTER COMPONENT
// ==========================================

function Footer() {
  const footerRef = useRef(null);

  const currentYear = new Date().getFullYear();

  const { institution, emergency, location } =
    contactData;

  const navigation = universityContent.navigation;

  // ========================================
  // GOOGLE MAPS URL
  // ========================================

  const googleMapUrl =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      location?.mapQuery || institution.address
    );

  // ========================================
  // GSAP ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {

          // ==================================
          // SPLIT TEXT
          // ==================================

          const split = new SplitText(
            ".footer-cta-heading",
            {
              type: "words",
            }
          );

          // ==================================
          // CTA TIMELINE
          // ==================================

          const ctaTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: ".footer-cta",
              start: "top 85%",
              once: true,
            },
          });

          ctaTimeline

            .from(".footer-eyebrow", {
              y: 20,
              opacity: 0,
              duration: 0.6,
              ease: "power3.out",
            })

            .from(
              split.words,
              {
                y: 50,
                opacity: 0,
                rotation: 3,
                stagger: 0.07,
                duration: 1,
                ease: "power4.out",
              },
              "-=0.2"
            )

            .from(
              ".footer-cta-description",
              {
                y: 25,
                opacity: 0,
                duration: 0.7,
                ease: "power3.out",
              },
              "-=0.5"
            )

            .from(
              ".footer-cta-actions",
              {
                y: 20,
                opacity: 0,
                duration: 0.7,
                ease: "power3.out",
              },
              "-=0.4"
            );

          // ==================================
          // DIVIDER ANIMATION
          // ==================================

          gsap.from(".footer-divider", {
            scaleX: 0,

            transformOrigin: "left center",

            duration: 1.2,

            ease: "power3.inOut",

            scrollTrigger: {
              trigger: ".footer-divider",
              start: "top 95%",
              once: true,
            },
          });

          // ==================================
          // FOOTER COLUMNS STAGGER
          // ==================================

          gsap.from(".footer-column", {
            y: 40,

            opacity: 0,

            duration: 0.9,

            stagger: 0.15,

            ease: "power3.out",

            scrollTrigger: {
              trigger: ".footer-main",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // NAVIGATION LINKS
          // ==================================

          gsap.from(".footer-nav-link", {
            x: -15,

            opacity: 0,

            duration: 0.5,

            stagger: 0.05,

            ease: "power2.out",

            scrollTrigger: {
              trigger: ".footer-navigation",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // EMERGENCY CARD
          // ==================================

          if (emergency) {
            gsap.from(".footer-emergency", {
              y: 25,

              opacity: 0,

              duration: 0.8,

              ease: "power3.out",

              scrollTrigger: {
                trigger: ".footer-emergency",
                start: "top 95%",
                once: true,
              },
            });
          }

          // ==================================
          // LARGE SRMCH TEXT ANIMATION
          // ==================================

          gsap.from(".footer-brand-letter", {
            yPercent: 110,

            opacity: 0,

            duration: 1.2,

            stagger: 0.09,

            ease: "power4.out",

            scrollTrigger: {
              trigger: ".footer-wordmark",
              start: "clamp(top 95%)",
              once: true,
            },
          });

          // ==================================
          // FOOTER BOTTOM
          // ==================================

          gsap.from(".footer-bottom", {
            y: 20,

            opacity: 0,

            duration: 0.7,

            ease: "power3.out",

            scrollTrigger: {
              trigger: ".footer-bottom",
              start: "clamp(top 98%)",
              once: true,
            },
          });

          // ==================================
          // CLEANUP
          // ==================================

          return () => {
            split.revert();
          };
        },

        footerRef.current
      );

      return () => {
        mm.revert();
      };
    },

    {
      scope: footerRef,
    }
  );

  // ========================================
  // BACK TO TOP FUNCTION
  // ========================================

  const handleBackToTop = () => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Remove current section hash

    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname +
          window.location.search
      );
    }

    // Scroll back to the 3D gate entrance

    window.scrollTo({
      top: 0,

      left: 0,

      behavior: reducedMotion
        ? "instant"
        : "smooth",
    });
  };

  // ========================================
  // FOOTER UI
  // ========================================

  return (
    <footer
      className="footer-section"
      ref={footerRef}
    >
      {/* DECORATIVE BACKGROUND */}

      <div
        className="footer-background"
        aria-hidden="true"
      />

      <div className="footer-container">

        {/* ==================================
            FOOTER CTA
        ================================== */}

        <div className="footer-cta">

          <span className="footer-eyebrow">

            <span className="footer-dot" />

            YOUR NEXT CHAPTER STARTS HERE

          </span>

          <h2 className="footer-cta-heading">

            Knowledge. Compassion.

            <em>A better tomorrow.</em>

          </h2>

          <p className="footer-cta-description">

            Begin your journey towards a future
            shaped by medical education, discovery
            and compassionate healthcare.

          </p>

          <div className="footer-cta-actions">

            <MagneticButton
              href="#admissions"
              className="footer-primary-button"
            >

              Explore Admissions

              <ArrowUpRight size={20} />

            </MagneticButton>

            <a
              href="#contact"
              className="footer-secondary-button"
            >

              Contact Us

              <ArrowUpRight size={18} />

            </a>

          </div>

        </div>

        {/* ==================================
            ANIMATED DIVIDER
        ================================== */}

        <div className="footer-divider" />

        {/* ==================================
            FOOTER MAIN CONTENT
        ================================== */}

        <div className="footer-main">

          {/* ================================
              INSTITUTION INFORMATION
          ================================ */}

          <div className="footer-column footer-about">

            <a
              href="#home"
              className="footer-logo"
            >

              <AnimatedLogo
                size={65}
                animated={false}
              />

              <div className="footer-logo-text">

                <strong>S.R.</strong>

                <span>
                  Medical College & Hospital
                </span>

                <small>
                  Morena, Madhya Pradesh
                </small>

              </div>

            </a>

            <p className="footer-about-description">

              {institution.description}

            </p>

            <a
              href={institution.website}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-website-link"
            >

              <Globe size={18} />

              Official Website

              <ArrowUpRight size={16} />

            </a>

          </div>

          {/* ================================
              QUICK LINKS
          ================================ */}

          <div className="footer-column">

            <h3 className="footer-column-heading">

              Quick Links

            </h3>

            <nav
              className="footer-navigation"
              aria-label="Footer navigation"
            >

              {navigation.map((item) => (

                <a
                  key={item.href}
                  href={item.href}
                  className="footer-nav-link"
                >

                  <span>{item.label}</span>

                  <ArrowUpRight size={15} />

                </a>

              ))}

            </nav>

          </div>

          {/* ================================
              CONTACT INFORMATION
          ================================ */}

          <div className="footer-column">

            <h3 className="footer-column-heading">

              Contact Us

            </h3>

            <div className="footer-contact-list">

              {/* CAMPUS ADDRESS */}

              <div className="footer-contact-item">

                <MapPin size={21} />

                <div>

                  <span>Visit Our Campus</span>

                  <p>{institution.address}</p>

                  <a
                    href={googleMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-map-link"
                  >

                    View on Google Maps

                    <ArrowUpRight size={14} />

                  </a>

                </div>

              </div>

              {/* PHONE NUMBER */}

              {institution.phone && (

                <div className="footer-contact-item">

                  <Phone size={20} />

                  <div>

                    <span>Call Us</span>

                    <a
                      href={`tel:${institution.phone.replace(
                        /\s/g,
                        ""
                      )}`}
                    >

                      {institution.phone}

                    </a>

                  </div>

                </div>

              )}

              {/* EMAIL ADDRESS */}

              {institution.email && (

                <div className="footer-contact-item">

                  <Mail size={20} />

                  <div>

                    <span>Email Us</span>

                    <a
                      href={`mailto:${institution.email}`}
                    >

                      {institution.email}

                    </a>

                  </div>

                </div>

              )}

            </div>

          </div>

          {/* ================================
              EMERGENCY HELPLINE
          ================================ */}

          {emergency && (

            <div className="footer-column">

              <h3 className="footer-column-heading">

                Emergency Care

              </h3>

              <div className="footer-emergency">

                <div className="footer-emergency-icon">

                  <Ambulance
                    size={30}
                    strokeWidth={1.5}
                  />

                </div>

                <span className="footer-emergency-label">

                  {emergency.label}

                </span>

                <h4>{emergency.title}</h4>

                <div className="footer-emergency-numbers">

                  {emergency.numbers?.map((number) => (

                    <a
                      key={number}
                      href={`tel:${number}`}
                    >

                      <Phone size={16} />

                      {number}

                    </a>

                  ))}

                </div>

                <div className="footer-emergency-status">

                  <span className="footer-emergency-dot" />

                  {emergency.availability}

                </div>

                <p>{emergency.description}</p>

              </div>

            </div>

          )}

        </div>

        {/* ==================================
            LARGE ANIMATED SRMCH WORDMARK
        ================================== */}

        <div
          className="footer-wordmark"
          aria-hidden="true"
        >

          {"SRMCH".split("").map((letter, index) => (

            <span
              className="footer-brand-letter"
              key={`${letter}-${index}`}
            >

              {letter}

            </span>

          ))}

        </div>

        {/* ==================================
            FOOTER BOTTOM
        ================================== */}

        <div className="footer-bottom">

          <div className="footer-copyright">

            <p>

              © {currentYear} S.R. Medical College
              & Hospital. All rights reserved.

            </p>

            <span>

              Where Knowledge Meets Purpose.

            </span>

          </div>

          {/* BACK TO TOP BUTTON */}

          <button
            type="button"
            className="footer-back-to-top"
            onClick={handleBackToTop}
            aria-label="Back to top of website"
          >

            <span>Back to Top</span>

            <span className="footer-back-to-top-icon">

              <ArrowUp size={23} />

            </span>

          </button>

        </div>

      </div>

    </footer>
  );
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default Footer;