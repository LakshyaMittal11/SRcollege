import { useRef } from "react";

import {
  ShieldCheck,
  Hospital,
  HeartPulse,
  Library,
  Eye,
  Target,
  Users,
  Stethoscope,
  BookOpen,
  Heart,
  ArrowUpRight,
  Quote,
} from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
  DrawSVGPlugin,
} from "../animations/gsapConfig";

import aboutData from "../data/aboutData";

import "../styles/about.css";

// ==========================================
// IMAGE PATH
// ==========================================

const aboutImage =
  `${import.meta.env.BASE_URL}${aboutData.overview.image}`;

// ==========================================
// ICON MAPPING
// ==========================================

const iconMap = {
  "shield-check": ShieldCheck,
  hospital: Hospital,
  "heart-pulse": HeartPulse,
  library: Library,
  users: Users,
  stethoscope: Stethoscope,
  "book-open": BookOpen,
  heart: Heart,
};

// ==========================================
// REUSABLE ICON COMPONENT
// ==========================================

function AboutIcon({ name, size = 26 }) {
  const Icon = iconMap[name] || Heart;

  return (
    <Icon
      size={size}
      strokeWidth={1.5}
      aria-hidden="true"
    />
  );
}

// ==========================================
// ABOUT COMPONENT
// ==========================================

export default function About() {
  const sectionRef = useRef(null);
  const counterRef = useRef(null);

  // ========================================
  // GSAP ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const section = sectionRef.current;

      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {

          // ==================================
          // 1. SPLIT TEXT HEADING ANIMATION
          // ==================================

          const splits = [];

          const headings = section.querySelectorAll(
            ".about-split-heading"
          );

          headings.forEach((heading) => {
            const split = new SplitText(heading, {
              type: "words",
            });

            splits.push(split);

            gsap.from(split.words, {
              y: 45,
              opacity: 0,
              rotation: 2,
              duration: 0.9,
              stagger: 0.055,
              ease: "power4.out",

              scrollTrigger: {
                trigger: heading,
                start: "top 88%",
                once: true,
              },
            });
          });

          // ==================================
          // 2. SECTION LABEL ANIMATION
          // ==================================

          gsap.from(".about-eyebrow", {
            x: -30,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".about-header",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 3. DECORATIVE LINE ANIMATIONS
          // ==================================

          gsap.utils
            .toArray(".about-divider", section)
            .forEach((divider) => {
              gsap.from(divider, {
                scaleX: 0,
                transformOrigin: "left center",
                duration: 1.2,
                ease: "power3.inOut",

                scrollTrigger: {
                  trigger: divider,
                  start: "top 92%",
                  once: true,
                },
              });
            });

          // ==================================
          // 4. INTRODUCTION ANIMATION
          // ==================================

          gsap.from(".about-intro-description", {
            y: 30,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".about-introduction",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // 5. CINEMATIC IMAGE REVEAL
          // ==================================

          const imageTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: ".about-visual",
              start: "top 85%",
              once: true,
            },
          });

          imageTimeline
            .from(".about-image-wrapper", {
              clipPath: "inset(0% 0% 100% 0%)",
              duration: 1.3,
              ease: "power4.inOut",
            })

            .from(
              ".about-image",
              {
                scale: 1.15,
                duration: 1.5,
                ease: "power3.out",
              },
              0
            )

            .from(
              ".about-image-caption",
              {
                y: 20,
                opacity: 0,
                duration: 0.7,
                ease: "power3.out",
              },
              "-=0.6"
            )

            .from(
              ".about-floating-card",
              {
                y: 40,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
              },
              "-=0.4"
            );

          // ==================================
          // 6. IMAGE PARALLAX
          // ==================================

          gsap.fromTo(
            ".about-image",
            {
              yPercent: -4,
            },
            {
              yPercent: 4,
              ease: "none",

              scrollTrigger: {
                trigger: ".about-visual",
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );

          // ==================================
          // 7. OVERVIEW PARAGRAPH REVEAL
          // ==================================

          gsap.from(".about-description", {
            y: 30,
            opacity: 0,
            duration: 0.85,
            stagger: 0.15,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".about-content",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // 8. HOSPITAL BED COUNTER
          // ==================================

          const counter = counterRef.current;

          if (counter) {
            const counterValue = {
              value: 0,
            };

            gsap.to(counterValue, {
              value: aboutData.hospitalCapacity.value,

              duration: 1.8,

              ease: "power2.out",

              onUpdate: () => {
                counter.textContent = Math.round(
                  counterValue.value
                );
              },

              scrollTrigger: {
                trigger: ".about-floating-card",
                start: "top 90%",
                once: true,
              },
            });
          }

          // ==================================
          // 9. INSTITUTIONAL HIGHLIGHTS
          // ==================================

          gsap.from(".about-feature", {
            y: 45,
            opacity: 0,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".about-features",
              start: "top 88%",
              once: true,
            },
          });

          // ==================================
          // 10. VISION ANIMATION
          // ==================================

          const visionTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: ".about-vision",
              start: "top 85%",
              once: true,
            },
          });

          visionTimeline
            .from(".about-vision", {
              y: 45,
              opacity: 0,
              duration: 0.9,
              ease: "power3.out",
            })

            .from(
              ".about-vision-description",
              {
                y: 25,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
              },
              "-=0.4"
            );

          // ==================================
          // 11. MISSION POINTS ANIMATION
          // ==================================

          gsap.utils
            .toArray(".about-mission-item", section)
            .forEach((item) => {
              const timeline = gsap.timeline({
                scrollTrigger: {
                  trigger: item,
                  start: "top 90%",
                  once: true,
                },
              });

              timeline
                .from(
                  item.querySelector(
                    ".about-mission-number"
                  ),
                  {
                    scale: 0.65,
                    opacity: 0,
                    duration: 0.5,
                    ease: "back.out(1.5)",
                  }
                )

                .from(
                  item.querySelector(
                    ".about-mission-content"
                  ),
                  {
                    x: 25,
                    opacity: 0,
                    duration: 0.75,
                    ease: "power3.out",
                  },
                  "-=0.25"
                );
            });

          // ==================================
          // 12. LEADERSHIP MESSAGE ANIMATION
          // ==================================

          const leaders = gsap.utils.toArray(
            ".about-leader",
            section
          );

          leaders.forEach((leader, index) => {
            const profile = leader.querySelector(
              ".about-leader-profile"
            );

            const message = leader.querySelector(
              ".about-leader-message"
            );

            const direction =
              index % 2 === 0 ? -1 : 1;

            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: leader,
                start: "top 85%",
                once: true,
              },
            });

            timeline
              .from(profile, {
                x: 55 * direction,
                opacity: 0,
                duration: 0.95,
                ease: "power3.out",
              })

              .from(
                message,
                {
                  x: -35 * direction,
                  opacity: 0,
                  duration: 0.95,
                  ease: "power3.out",
                },
                "-=0.6"
              );
          });

          // ==================================
          // 13. CORE VALUES REVEAL
          // ==================================

          gsap.utils
            .toArray(".about-value-card", section)
            .forEach((card) => {
              const timeline = gsap.timeline({
                scrollTrigger: {
                  trigger: card,
                  start: "top 90%",
                  once: true,
                },
              });

              timeline.from(card, {
                y: 50,
                opacity: 0,
                duration: 0.85,
                ease: "power3.out",
              });

              // DrawSVG icon animation

              if (DrawSVGPlugin) {
                const iconPaths =
                  card.querySelectorAll(
                    ".about-value-icon svg path, " +
                    ".about-value-icon svg line, " +
                    ".about-value-icon svg circle, " +
                    ".about-value-icon svg polyline, " +
                    ".about-value-icon svg rect"
                  );

                if (iconPaths.length > 0) {
                  timeline.from(
                    iconPaths,
                    {
                      drawSVG: "0%",
                      duration: 0.9,
                      stagger: 0.07,
                      ease: "power2.out",
                    },
                    "-=0.4"
                  );
                }
              }
            });

          // ==================================
          // 14. FINAL CTA REVEAL
          // ==================================

          gsap.from(".about-final-cta", {
            y: 35,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".about-final-cta",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // ANIMATION CLEANUP
          // ==================================

          return () => {
            splits.forEach((split) => {
              split.revert();
            });

            if (counter) {
              counter.textContent =
                aboutData.hospitalCapacity.value;
            }
          };
        },
        section
      );

      return () => {
        mm.revert();
      };
    },
    {
      scope: sectionRef,
    }
  );

  // ========================================
  // ABOUT SECTION UI
  // ========================================

  return (
    <section
      className="about-section"
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
    >

      {/* ====================================
          1. INTRODUCTION
      ==================================== */}

      <div className="about-container">

        <div className="about-header">

          <div className="about-eyebrow">
            <span className="about-dot" />

            {aboutData.introduction.label}
          </div>

          <span className="about-section-number">
            01 / ABOUT US
          </span>

        </div>

        <div className="about-divider" />

        <div className="about-introduction">

          <h2
            id="about-heading"
            className="about-heading about-split-heading"
          >
            Nurturing Excellence in

            <em>
              {" "}Healthcare & Education
            </em>
          </h2>

          <p className="about-intro-description">
            {aboutData.introduction.description}
          </p>

        </div>

        {/* ==================================
            2. OVERVIEW OF SRMCH
        ================================== */}

        <div className="about-main">

          {/* CAMPUS VISUAL */}

          <div className="about-visual">

            <div className="about-image-wrapper">

              <img
                src={aboutImage}
                alt="Illustrative medical college campus"
                className="about-image"
                loading="lazy"
                decoding="async"
                width="1152"
                height="864"
              />

              <div className="about-image-overlay" />

              <div className="about-image-caption">

                <strong>
                  {aboutData.overview.imageTitle}
                </strong>

                <span>
                  {aboutData.overview.imageLocation}
                </span>

                <small>
                  Illustrative campus image
                </small>

              </div>

            </div>

            {/* HOSPITAL CAPACITY CARD */}

            <div className="about-floating-card">

              <div className="about-capacity-icon">

                <Hospital
                  size={32}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

              </div>

              <div className="about-capacity-content">

                <span
                  className="about-capacity-number"
                  ref={counterRef}
                  aria-hidden="true"
                >
                  {aboutData.hospitalCapacity.value}
                </span>

                <span className="about-card-label">

                  <span className="about-sr-only">
                    {aboutData.hospitalCapacity.value}
                    {" "}
                  </span>

                  {aboutData.hospitalCapacity.label}

                </span>

                <p>
                  {
                    aboutData.hospitalCapacity
                      .description
                  }
                </p>

              </div>

            </div>

          </div>

          {/* OVERVIEW CONTENT */}

          <div className="about-content">

            <span className="about-small-title">
              S.R. Medical College & Hospital
            </span>

            <h3 className="about-overview-heading about-split-heading">

              {aboutData.overview.title}

            </h3>

            {aboutData.overview.paragraphs.map(
              (paragraph, index) => (

                <p
                  key={index}
                  className="about-description"
                >
                  {paragraph}
                </p>

              )
            )}

            <a
              href="#academic"
              className="about-explore-button"
            >

              <span>
                Explore Academics
              </span>

              <ArrowUpRight
                size={19}
                aria-hidden="true"
              />

            </a>

          </div>

        </div>

        {/* ==================================
            3. INSTITUTIONAL HIGHLIGHTS
        ================================== */}

        <div className="about-features">

          {aboutData.highlights.map((item) => (

            <article
              className="about-feature"
              key={item.id}
            >

              <div className="about-feature-top">

                <span className="about-feature-number">
                  {item.id}
                </span>

                <div className="about-feature-icon">

                  <AboutIcon
                    name={item.icon}
                    size={28}
                  />

                </div>

              </div>

              <h3>
                {item.title}
              </h3>

              <p>
                {item.description}
              </p>

            </article>

          ))}

        </div>

      </div>

      {/* ====================================
          4. VISION AND MISSION
      ==================================== */}

      <div className="about-purpose-section">

        <div className="about-container">

          <div className="about-purpose-header">

            <span className="about-purpose-label">
              OUR PURPOSE
            </span>

            <h3 className="about-purpose-heading about-split-heading">

              A vision for a

              <em>
                {" "}healthier tomorrow.
              </em>

            </h3>

          </div>

          <div className="about-purpose-grid">

            {/* OUR VISION */}

            <article className="about-vision">

              <div className="about-purpose-icon">

                <Eye
                  size={32}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

              </div>

              <span className="about-purpose-number">
                01 / VISION
              </span>

              <h4>
                {aboutData.vision.title}
              </h4>

              <p className="about-vision-description">

                {aboutData.vision.description}

              </p>

              <div
                className="about-vision-decoration"
                aria-hidden="true"
              >
                ✳
              </div>

            </article>

            {/* OUR MISSION */}

            <article className="about-mission">

              <div className="about-purpose-icon">

                <Target
                  size={32}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

              </div>

              <span className="about-purpose-number">
                02 / MISSION
              </span>

              <h4>
                {aboutData.mission.title}
              </h4>

              <p className="about-mission-intro">

                {aboutData.mission.description}

              </p>

              {/* ALL FIVE MISSION POINTS */}

              <div className="about-mission-list">

                {aboutData.mission.points.map(
                  (item) => (

                    <div
                      className="about-mission-item"
                      key={item.id}
                    >

                      <span className="about-mission-number">

                        {item.id}

                      </span>

                      <div className="about-mission-content">

                        <h5>
                          {item.title}
                        </h5>

                        <p>
                          {item.description}
                        </p>

                      </div>

                    </div>

                  )
                )}

              </div>

            </article>

          </div>

        </div>

      </div>

      {/* ====================================
          5. MESSAGES FROM LEADERSHIP
      ==================================== */}

      <div className="about-leadership-section">

        <div className="about-container">

          <div className="about-subsection-header">

            <span className="about-subsection-label">

              {aboutData.leadership.label}

            </span>

            <h3 className="about-subsection-heading about-split-heading">

              {aboutData.leadership.title}

            </h3>

            <p>

              {aboutData.leadership.description}

            </p>

          </div>

          <div className="about-leadership-list">

            {aboutData.leadership.members.map(
              (member, index) => (

                <article
                  key={member.id}
                  className={`about-leader ${
                    index % 2 !== 0
                      ? "about-leader-reverse"
                      : ""
                  }`}
                >

                  {/* LEADERSHIP PROFILE */}

                  <div className="about-leader-profile">

                    <span className="about-leader-number">

                      LEADERSHIP / {member.id}

                    </span>

                    {member.image ? (

                      <img
                        src={
                          `${import.meta.env.BASE_URL}${member.image}`
                        }
                        alt={member.name}
                        className="about-leader-image"
                        loading="lazy"
                        decoding="async"
                      />

                    ) : (

                      <div className="about-leader-icon">

                        <AboutIcon
                          name={member.icon}
                          size={72}
                        />

                      </div>

                    )}

                    <div className="about-leader-identity">

                      <h4>
                        {member.name}
                      </h4>

                      <span>
                        {member.designation}
                      </span>

                    </div>

                  </div>

                  {/* COMPLETE LEADERSHIP MESSAGE */}

                  <div className="about-leader-message">

                    <Quote
                      size={44}
                      strokeWidth={1.2}
                      className="about-quote-icon"
                      aria-hidden="true"
                    />

                    <h4>
                      {member.title}
                    </h4>

                    <blockquote>

                      <p>
                        “{member.message}”
                      </p>

                    </blockquote>

                    <div className="about-leader-signature">

                      <span>
                        {member.signature}
                      </span>

                      <strong>
                        {member.institution}
                      </strong>

                    </div>

                  </div>

                </article>

              )
            )}

          </div>

        </div>

      </div>

      {/* ====================================
          6. CORE VALUES
      ==================================== */}

      <div className="about-values-section">

        <div className="about-container">

          <div className="about-subsection-header">

            <span className="about-subsection-label">

              {aboutData.coreValues.label}

            </span>

            <h3 className="about-subsection-heading about-split-heading">

              {aboutData.coreValues.title}

            </h3>

            <p>

              {aboutData.coreValues.description}

            </p>

          </div>

          <div className="about-values-grid">

            {aboutData.coreValues.values.map(
              (value) => (

                <article
                  key={value.id}
                  className="about-value-card"
                >

                  <div className="about-value-top">

                    <div className="about-value-icon">

                      <AboutIcon
                        name={value.icon}
                        size={32}
                      />

                    </div>

                    <span>
                      {value.id}
                    </span>

                  </div>

                  <h4>
                    {value.title}
                  </h4>

                  <p>
                    {value.description}
                  </p>

                </article>

              )
            )}

          </div>

          {/* ==================================
              7. NEXT SECTION CTA
          ================================== */}

          <div className="about-final-cta">

            <div>

              <span className="about-final-label">
                CONTINUE YOUR JOURNEY
              </span>

              <h3>

                Knowledge.

                <em>
                  {" "}Care. Purpose.
                </em>

              </h3>

            </div>

            <a
              href="#academic"
              className="about-explore-button"
            >

              <span>
                Discover Academics
              </span>

              <ArrowUpRight
                size={20}
                aria-hidden="true"
              />

            </a>

          </div>

        </div>

      </div>

    </section>
  );
}