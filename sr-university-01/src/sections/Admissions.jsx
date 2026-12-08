import { useRef, useState } from "react";

import {
  GraduationCap,
  ClipboardList,
  ListChecks,
  BadgeCheck,
  FileCheck,
  CheckCircle2,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Minus,
  Clock3,
  BookOpen,
  Stethoscope,
  Check,
} from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
  Flip,
} from "../animations/gsapConfig";

import admissionsData from "../data/admissionsData";

import "../styles/admissions.css";

// ==========================================
// IMAGE PATH
// ==========================================

const getImage = (path) =>
  `${import.meta.env.BASE_URL}${path}`;

// ==========================================
// ICON MAPPING
// ==========================================

const iconMap = {
  graduation: GraduationCap,
  clipboard: ClipboardList,
  list: ListChecks,
  badge: BadgeCheck,
  file: FileCheck,
  check: CheckCircle2,
};

function AdmissionIcon({ name, size = 28 }) {
  const Icon = iconMap[name] || GraduationCap;

  return (
    <Icon
      size={size}
      strokeWidth={1.5}
      aria-hidden="true"
    />
  );
}

// ==========================================
// ADMISSIONS COMPONENT
// ==========================================

export default function Admissions() {
  const sectionRef = useRef(null);

  const faqRefs = useRef({});

  const flipStateRef = useRef(null);

  const [activeStep, setActiveStep] = useState(0);

  const [openFaq, setOpenFaq] = useState(null);

  const [checkedDocuments, setCheckedDocuments] =
    useState([]);

  const totalDocuments =
    admissionsData.documents.length;

  const completedDocuments =
    checkedDocuments.length;

  const progress =
    (completedDocuments / totalDocuments) * 100;

  // ========================================
  // REDUCED MOTION
  // ========================================

  const reducedMotion = () =>
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

  // ========================================
  // MAIN GSAP ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {

          // ==================================
          // 1. SPLIT TEXT HEADING
          // ==================================

          const split = new SplitText(
            ".admissions-heading",
            {
              type: "words",
            }
          );

          gsap.from(split.words, {
            y: 50,
            opacity: 0,
            rotation: 3,
            duration: 1,
            stagger: 0.065,
            ease: "power4.out",

            scrollTrigger: {
              trigger: ".admissions-heading",
              start: "top 88%",
              once: true,
            },
          });

          // ==================================
          // 2. HEADER DIVIDER
          // ==================================

          gsap.from(".admissions-divider", {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.2,
            ease: "power3.inOut",

            scrollTrigger: {
              trigger: ".admissions-header",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 3. HERO CONTENT
          // ==================================

          const heroTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: ".admissions-hero",
              start: "top 85%",
              once: true,
            },
          });

          heroTimeline

            .from(".admissions-description", {
              y: 30,
              opacity: 0,
              duration: 0.8,
            })

            .from(
              ".admissions-hero-image-wrapper",
              {
                clipPath:
                  "inset(0% 0% 100% 0%)",
                duration: 1.3,
                ease: "power4.inOut",
              },
              0
            )

            .from(
              ".admissions-hero-image",
              {
                scale: 1.15,
                duration: 1.5,
                ease: "power3.out",
              },
              0
            )

            .from(
              ".admissions-programme-card",
              {
                y: 45,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
              },
              "-=0.4"
            );

          // ==================================
          // 4. IMAGE PARALLAX
          // ==================================

          gsap.fromTo(
            ".admissions-hero-image",
            {
              yPercent: -4,
            },
            {
              yPercent: 4,
              ease: "none",

              scrollTrigger: {
                trigger: ".admissions-hero",
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            }
          );

          // ==================================
          // 5. ELIGIBILITY CARDS
          // ==================================

          gsap.from(".admissions-eligibility-card", {
            y: 45,
            opacity: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".admissions-eligibility-grid",
              start: "top 88%",
              once: true,
            },
          });

          // ==================================
          // 6. DRAW SVG ROADMAP LINE
          // ==================================

          gsap.from(".admissions-roadmap-path", {
            drawSVG: "0%",
            ease: "none",

            scrollTrigger: {
              trigger: ".admissions-roadmap",
              start: "top 85%",
              end: "bottom 65%",
              scrub: 1,
            },
          });

          // ==================================
          // 7. ROADMAP STEP ANIMATIONS
          // ==================================

          gsap.utils
            .toArray(".admissions-step")
            .forEach((step, index) => {
              gsap.from(step, {
                x: index % 2 === 0 ? -35 : 35,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",

                scrollTrigger: {
                  trigger: step,
                  start: "top 90%",
                  once: true,
                },
              });
            });

          // ==================================
          // 8. DOCUMENT CHECKLIST
          // ==================================

          gsap.from(".admissions-document-item", {
            y: 20,
            opacity: 0,
            duration: 0.5,
            stagger: 0.055,
            ease: "power2.out",

            scrollTrigger: {
              trigger: ".admissions-document-list",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // 9. FAQ REVEAL
          // ==================================

          gsap.from(".admissions-faq-item", {
            y: 25,
            opacity: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".admissions-faq-list",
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
  // HANDLE ACTIVE ADMISSION STEP
  // ========================================

  const handleStepChange = (index) => {
    if (index === activeStep) return;

    if (!reducedMotion()) {
      const indicator =
        sectionRef.current.querySelector(
          ".admissions-step-indicator"
        );

      if (indicator) {
        Flip.killFlipsOf(indicator);

        flipStateRef.current =
          Flip.getState(indicator);
      }
    }

    setActiveStep(index);
  };

  // ========================================
  // 10. FLIP STEP INDICATOR
  // ========================================

  useGSAP(
    () => {
      const previousState =
        flipStateRef.current;

      flipStateRef.current = null;

      if (!previousState || reducedMotion()) {
        return;
      }

      const indicator =
        sectionRef.current.querySelector(
          ".admissions-step-indicator"
        );

      if (indicator) {
        Flip.from(previousState, {
          targets: indicator,
          duration: 0.65,
          ease: "power3.inOut",
          absolute: true,
        });
      }
    },

    {
      scope: sectionRef,
      dependencies: [activeStep],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // DOCUMENT CHECKLIST
  // ========================================

  const toggleDocument = (document) => {
    setCheckedDocuments((previous) =>
      previous.includes(document)
        ? previous.filter(
            (item) => item !== document
          )
        : [...previous, document]
    );
  };

  // ========================================
  // 11. ANIMATED CHECKLIST PROGRESS
  // ========================================

  useGSAP(
    () => {
      gsap.to(".admissions-progress-fill", {
        scaleX: progress / 100,

        transformOrigin: "left center",

        duration: reducedMotion() ? 0 : 0.6,

        ease: "power3.out",

        overwrite: true,
      });
    },

    {
      scope: sectionRef,
      dependencies: [progress],
      revertOnUpdate: false,
    }
  );

  // ========================================
  // FAQ TOGGLE
  // ========================================

  const toggleFaq = (index) => {
    setOpenFaq((previous) =>
      previous === index ? null : index
    );
  };

  // ========================================
  // 12. FAQ HEIGHT ANIMATION
  // ========================================

  useGSAP(
    () => {
      Object.entries(faqRefs.current).forEach(
        ([index, element]) => {
          if (!element) return;

          const isOpen =
            Number(index) === openFaq;

          gsap.to(element, {
            height: isOpen ? "auto" : 0,
            opacity: isOpen ? 1 : 0,

            duration: reducedMotion() ? 0 : 0.45,

            ease: "power3.inOut",

            overwrite: true,
          });
        }
      );
    },

    {
      scope: sectionRef,
      dependencies: [openFaq],
      revertOnUpdate: false,
    }
  );

  // ========================================
  // ADMISSIONS UI
  // ========================================

  return (
    <section
      id="admissions"
      className="admissions-section"
      ref={sectionRef}
      aria-labelledby="admissions-heading"
    >

      <div className="admissions-container">

        {/* SECTION HEADER */}

        <div className="admissions-header">

          <span className="admissions-eyebrow">

            <span className="admissions-dot" />

            {admissionsData.introduction.label}

          </span>

          <span className="admissions-number">

            ADMISSIONS / 07

          </span>

        </div>

        <div className="admissions-divider" />

        {/* ==================================
            ADMISSION HERO
        ================================== */}

        <div className="admissions-hero">

          <div className="admissions-hero-content">

            <h2
              className="admissions-heading"
              id="admissions-heading"
            >

              Your journey to

              <em>
                {" "}medicine begins here.
              </em>

            </h2>

            <p className="admissions-description">

              {admissionsData.introduction.description}

            </p>

            <a
              href="#admissions-process"
              className="admissions-primary-button"
            >

              Explore Admission Process

              <ArrowUpRight size={20} />

            </a>

          </div>

          <div className="admissions-hero-visual">

            <div className="admissions-hero-image-wrapper">

              <img
                src={getImage(
                  admissionsData.introduction.image
                )}
                alt="Illustrative medical students on campus"
                className="admissions-hero-image"
                loading="lazy"
                decoding="async"
                width="1536"
                height="1024"
              />

              <div className="admissions-image-overlay" />

              <span className="admissions-image-label">

                Illustrative campus image

              </span>

            </div>

            {/* PROGRAMME GLASS CARD */}

            <div className="admissions-programme-card">

              <GraduationCap
                size={35}
                strokeWidth={1.5}
              />

              <span className="admissions-small-label">

                UNDERGRADUATE PROGRAMME

              </span>

              <h3>

                {admissionsData.programme.name}

              </h3>

              <p>

                {admissionsData.programme.fullName}

              </p>

              <div className="admissions-duration">

                <Clock3 size={18} />

                {admissionsData.programme.duration}

              </div>

            </div>

          </div>

        </div>

        {/* ==================================
            PROGRAMME DURATION
        ================================== */}

        <div className="admissions-programme-strip">

          <div>

            <BookOpen size={30} />

            <strong>4.5 Years</strong>

            <span>Academic Education</span>

          </div>

          <div>

            <Stethoscope size={30} />

            <strong>1 Year</strong>

            <span>Medical Internship</span>

          </div>

          <div>

            <GraduationCap size={30} />

            <strong>MBBS</strong>

            <span>Medical Programme</span>

          </div>

        </div>

        {/* ==================================
            ELIGIBILITY
        ================================== */}

        <div className="admissions-eligibility">

          <div className="admissions-subheading">

            <span className="admissions-small-label">

              BEFORE YOU APPLY

            </span>

            <h3>

              Admission <em>Eligibility.</em>

            </h3>

            <p>

              Understand the general requirements
              before beginning your medical
              admission journey.

            </p>

          </div>

          <div className="admissions-eligibility-grid">

            {admissionsData.eligibility.map(
              (item) => (

                <article
                  key={item.id}
                  className="admissions-eligibility-card"
                >

                  <div className="admissions-eligibility-top">

                    <span>{item.id}</span>

                    <BadgeCheck
                      size={30}
                      strokeWidth={1.5}
                    />

                  </div>

                  <h4>{item.title}</h4>

                  <p>{item.description}</p>

                </article>

              )
            )}

          </div>

        </div>

        {/* ==================================
            ADMISSION ROADMAP
        ================================== */}

        <div
          id="admissions-process"
          className="admissions-process"
        >

          <div className="admissions-subheading">

            <span className="admissions-small-label">

              YOUR NEXT CHAPTER

            </span>

            <h3>

              Six steps.

              <em>
                {" "}One meaningful journey.
              </em>

            </h3>

            <p>

              Explore each stage of the general
              medical admission process.

            </p>

          </div>

          <div className="admissions-roadmap">

            {/* ANIMATED SVG LINE */}

            <svg
              className="admissions-roadmap-svg"
              viewBox="0 0 10 1000"
              preserveAspectRatio="none"
              aria-hidden="true"
            >

              <path
                className="admissions-roadmap-background"
                d="M5 0 V1000"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />

              <path
                className="admissions-roadmap-path"
                d="M5 0 V1000"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />

            </svg>

            {admissionsData.process.map(
              (step, index) => (

                <div
                  key={step.id}
                  className={
                    `admissions-step ${
                      index % 2 === 0
                        ? "admissions-step-left"
                        : "admissions-step-right"
                    }`
                  }
                >

                  <button
                    type="button"
                    className={
                      `admissions-step-marker ${
                        activeStep === index
                          ? "admissions-step-active"
                          : ""
                      }`
                    }
                    onClick={() =>
                      handleStepChange(index)
                    }
                    aria-label={
                      `Select step ${index + 1}: ${step.title}`
                    }
                    aria-pressed={
                      activeStep === index
                    }
                  >

                    {activeStep === index && (

                      <span
                        className="admissions-step-indicator"
                        data-flip-id="admission-step-indicator"
                        aria-hidden="true"
                      />

                    )}

                    <AdmissionIcon
                      name={step.icon}
                      size={24}
                    />

                  </button>

                  <article
                    className={
                      `admissions-step-card ${
                        activeStep === index
                          ? "admissions-step-card-active"
                          : ""
                      }`
                    }
                  >

                    <span className="admissions-step-number">

                      STEP / {step.id}

                    </span>

                    <h4>{step.title}</h4>

                    <p>{step.description}</p>

                    <button
                      type="button"
                      className="admissions-step-button"
                      onClick={() =>
                        handleStepChange(index)
                      }
                      aria-pressed={
                        activeStep === index
                      }
                    >

                      {activeStep === index
                        ? "Selected step"
                        : "Explore step"}

                      <ArrowRight size={17} />

                    </button>

                  </article>

                </div>

              )
            )}

          </div>

        </div>

      </div>

      {/* ======================================
          DOCUMENT CHECKLIST
      ====================================== */}

      <div className="admissions-documents-section">

        <div className="admissions-container">

          <div className="admissions-documents-layout">

            <div className="admissions-documents-intro">

              <span className="admissions-small-label">

                BE PREPARED

              </span>

              <h3>

                Your admission

                <em>
                  {" "}checklist.
                </em>

              </h3>

              <p>

                Keep track of your documents
                before the admission process.

                This checklist is a preparation
                guide, not an official verification.

              </p>

              <div className="admissions-progress-card">

                <span>DOCUMENT PREPARATION</span>

                <strong>

                  {Math.round(progress)}%

                </strong>

                <div
                  className="admissions-progress-track"
                  role="progressbar"
                  aria-label="Document preparation"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={
                    Math.round(progress)
                  }
                >

                  <div className="admissions-progress-fill" />

                </div>

                <p aria-live="polite">

                  {completedDocuments} of
                  {" "}
                  {totalDocuments} documents prepared

                </p>

                <button
                  type="button"
                  className="admissions-reset-button"
                  onClick={() =>
                    setCheckedDocuments([])
                  }
                >

                  Reset Checklist

                </button>

              </div>

            </div>

            <div className="admissions-document-list">

              {admissionsData.documents.map(
                (document) => (

                  <label
                    key={document}
                    className={
                      `admissions-document-item ${
                        checkedDocuments.includes(
                          document
                        )
                          ? "admissions-document-checked"
                          : ""
                      }`
                    }
                  >

                    <input
                      type="checkbox"
                      checked={
                        checkedDocuments.includes(
                          document
                        )
                      }
                      onChange={() =>
                        toggleDocument(document)
                      }
                    />

                    <span className="admissions-checkbox">

                      <Check
                        size={17}
                        strokeWidth={2}
                      />

                    </span>

                    <span>{document}</span>

                  </label>

                )
              )}

            </div>

          </div>

        </div>

      </div>

      {/* ======================================
          FAQ SECTION
      ====================================== */}

      <div className="admissions-faq-section">

        <div className="admissions-container">

          <div className="admissions-subheading">

            <span className="admissions-small-label">

              WE ARE HERE TO HELP

            </span>

            <h3>

              Frequently asked

              <em>
                {" "}questions.
              </em>

            </h3>

          </div>

          <div className="admissions-faq-list">

            {admissionsData.faqs.map(
              (faq, index) => (

                <article
                  key={faq.question}
                  className={
                    `admissions-faq-item ${
                      openFaq === index
                        ? "admissions-faq-open"
                        : ""
                    }`
                  }
                >

                  <button
                    type="button"
                    id={`admissions-faq-button-${index}`}
                    className="admissions-faq-button"
                    onClick={() => toggleFaq(index)}
                    aria-expanded={
                      openFaq === index
                    }
                    aria-controls={
                      `admissions-faq-answer-${index}`
                    }
                  >

                    <span>

                      {faq.question}

                    </span>

                    <span className="admissions-faq-icon">

                      {openFaq === index
                        ? <Minus size={20} />
                        : <Plus size={20} />}

                    </span>

                  </button>

                  <div
                    id={`admissions-faq-answer-${index}`}
                    className="admissions-faq-answer"
                    ref={(element) => {
                      faqRefs.current[index] =
                        element;
                    }}
                    aria-hidden={
                      openFaq !== index
                    }
                  >

                    <p>{faq.answer}</p>

                  </div>

                </article>

              )
            )}

          </div>

          {/* FINAL CTA */}

          <div className="admissions-footer">

            <div>

              <span className="admissions-small-label">

                BEGIN YOUR FUTURE

              </span>

              <h3>

                Your ambition.

                <em>
                  {" "}Your tomorrow.
                </em>

              </h3>

            </div>

            <a
              href="#contact"
              className="admissions-primary-button"
            >

              Admission Enquiry

              <ArrowUpRight size={20} />

            </a>

          </div>

        </div>

      </div>

    </section>
  );
}