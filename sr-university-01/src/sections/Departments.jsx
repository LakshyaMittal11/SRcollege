import { useRef, useState } from "react";

import {
  gsap,
  useGSAP,
  SplitText,
} from "../animations/gsapConfig";

import {
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

import "../styles/departments.css";

// ==========================================
// IMAGE BASE PATH
// ==========================================

const imageBase =
  `${import.meta.env.BASE_URL}images/department/`;

// ==========================================
// DEPARTMENT DATA
// ==========================================

const departmentData = [
  {
    id: "01",
    category: "FOUNDATION SCIENCES",
    title: "Anatomy",
    description:
      "Explore the structure of the human body and develop a strong foundation in anatomical knowledge.",
    image: "anatomy.png",
  },
  {
    id: "02",
    category: "FOUNDATION SCIENCES",
    title: "Physiology",
    description:
      "Understand the functions of the human body and the biological processes that support life.",
    image: "physiology.png",
  },
  {
    id: "03",
    category: "FOUNDATION SCIENCES",
    title: "Biochemistry",
    description:
      "Discover the chemical and molecular processes that form the foundation of medical science.",
    image: "biochemistry.png",
  },
  {
    id: "04",
    category: "CLINICAL SCIENCES",
    title: "General Medicine",
    description:
      "Explore clinical knowledge, disease understanding and patient-focused medical care.",
    image: "general-medicine.png",
  },
  {
    id: "05",
    category: "CLINICAL SCIENCES",
    title: "General Surgery",
    description:
      "Develop an understanding of surgical principles, clinical practices and patient care.",
    image: "general-surgery.png",
  },
  {
    id: "06",
    category: "CLINICAL SCIENCES",
    title: "Paediatrics",
    description:
      "Explore the principles of healthcare, growth and development of infants and children.",
    image: "paediatrics.png",
  },
];

// ==========================================
// DEPARTMENTS COMPONENT
// ==========================================

export default function Departments() {
  const sectionRef = useRef(null);
  const visualRef = useRef(null);

  const [activeIndex, setActiveIndex] =
    useState(0);

  const activeDepartment =
    departmentData[activeIndex];

  // ========================================
  // SECTION ENTRANCE ANIMATIONS
  // ========================================

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const split = new SplitText(
            ".departments-heading",
            {
              type: "words",
            }
          );

          // Heading reveal

          gsap.from(split.words, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            stagger: 0.07,
            ease: "power4.out",

            scrollTrigger: {
              trigger: ".departments-header",
              start: "top 85%",
              once: true,
            },
          });

          // Department list reveal

          gsap.from(".department-item", {
            x: -35,
            opacity: 0,
            duration: 0.7,
            stagger: 0.09,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".departments-list",
              start: "top 85%",
              once: true,
            },
          });

          // Decorative divider

          gsap.from(".departments-divider", {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1,
            ease: "power3.inOut",

            scrollTrigger: {
              trigger: ".departments-divider",
              start: "top 90%",
              once: true,
            },
          });

          // Visual entrance

          gsap.from(".departments-visual", {
            y: 45,
            opacity: 0,
            duration: 1,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".departments-visual",
              start: "top 85%",
              once: true,
            },
          });

          return () => split.revert();
        },
        sectionRef
      );

      return () => mm.revert();
    },
    {
      scope: sectionRef,
    }
  );

  // ========================================
  // DEPARTMENT CHANGE ANIMATION
  // ========================================

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const tl = gsap.timeline();

          // Cinematic image reveal

          tl.fromTo(
            ".department-image-wrapper",
            {
              clipPath:
                "inset(0% 100% 0% 0%)",
            },
            {
              clipPath:
                "inset(0% 0% 0% 0%)",
              duration: 0.75,
              ease: "power3.inOut",
            }
          );

          // Image zoom animation

          tl.fromTo(
            ".department-image",
            {
              scale: 1.08,
            },
            {
              scale: 1,
              duration: 0.9,
              ease: "power3.out",
            },
            0
          );

          // Content reveal

          tl.fromTo(
            ".department-detail-text",
            {
              y: 18,
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.07,
              ease: "power3.out",
            },
            0.25
          );
        },
        visualRef
      );

      return () => mm.revert();
    },
    {
      scope: visualRef,
      dependencies: [activeIndex],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // DEPARTMENT SELECTION
  // ========================================

  const handleDepartmentChange = (index) => {
    setActiveIndex(index);
  };

  // ========================================
  // NEXT DEPARTMENT
  // ========================================

  const handleNextDepartment = () => {
    setActiveIndex(
      (previous) =>
        (previous + 1) % departmentData.length
    );
  };

  // ========================================
  // DEPARTMENT UI
  // ========================================

  return (
    <section
      id="departments"
      ref={sectionRef}
      className="departments-section"
      aria-labelledby="departments-heading"
    >
      <div className="departments-container">

        {/* SECTION TOP BAR */}

        <div className="departments-topbar">
          <span className="departments-label">
            <span className="departments-dot" />

            Explore Our Departments
          </span>

          <span className="departments-number">
            03 / DEPARTMENTS
          </span>
        </div>

        <div className="departments-divider" />

        {/* SECTION HEADER */}

        <div className="departments-header">
          <h2
            id="departments-heading"
            className="departments-heading"
          >
            Different disciplines.
            <em> One shared purpose.</em>
          </h2>

          <p className="departments-intro">
            Discover the diverse disciplines that
            connect medical science, clinical
            understanding and compassionate care.
          </p>
        </div>

        {/* MAIN DEPARTMENT CONTENT */}

        <div className="departments-main">

          {/* LEFT SIDE DEPARTMENT LIST */}

          <div
            className="departments-list"
            role="group"
            aria-label="Select a department"
          >
            {departmentData.map(
              (department, index) => (
                <button
                  type="button"
                  key={department.id}
                  className={`department-item ${
                    activeIndex === index
                      ? "department-active"
                      : ""
                  }`}
                  aria-pressed={
                    activeIndex === index
                  }
                  aria-controls="department-details"
                  onClick={() =>
                    handleDepartmentChange(index)
                  }
                >
                  <span className="department-item-number">
                    {department.id}
                  </span>

                  <span className="department-item-title">
                    {department.title}
                  </span>

                  <span className="department-item-arrow">
                    <ArrowUpRight size={21} />
                  </span>
                </button>
              )
            )}
          </div>

          {/* RIGHT SIDE DEPARTMENT VISUAL */}

          <div
            ref={visualRef}
            className="departments-visual"
            id="department-details"
          >
            <div className="department-visual-card">

              {/* DEPARTMENT IMAGE */}

              <div
                key={activeDepartment.image}
                className="department-image-wrapper"
              >
                <img
                  src={`${imageBase}${activeDepartment.image}`}
                  alt={`${activeDepartment.title} learning environment`}
                  className="department-image"
                  loading="lazy"
                  decoding="async"
                  width="1000"
                  height="750"
                />
              </div>

              {/* IMAGE OVERLAY */}

              <div
                className="department-image-overlay"
                aria-hidden="true"
              />

              {/* DEPARTMENT COUNTER */}

              <div className="department-visual-counter">
                <strong>
                  {activeDepartment.id}
                </strong>

                <span>
                  / 0{departmentData.length}
                </span>
              </div>

              {/* DEPARTMENT INFORMATION */}

              <div
                className="department-detail"
                aria-live="polite"
              >
                <span className="department-detail-category department-detail-text">
                  {activeDepartment.category}
                </span>

                <h3 className="department-detail-text">
                  {activeDepartment.title}
                </h3>

                <p className="department-detail-text">
                  {activeDepartment.description}
                </p>
              </div>
            </div>

            {/* NEXT DEPARTMENT BUTTON */}

            <div className="department-visual-bottom">

              <div className="department-pagination">
                {departmentData.map(
                  (department, index) => (
                    <button
                      type="button"
                      key={department.id}
                      className={`department-pagination-dot ${
                        activeIndex === index
                          ? "pagination-active"
                          : ""
                      }`}
                      aria-label={`View ${department.title}`}
                      aria-pressed={
                        activeIndex === index
                      }
                      onClick={() =>
                        handleDepartmentChange(index)
                      }
                    />
                  )
                )}
              </div>

              <button
                type="button"
                className="department-next-button"
                onClick={handleNextDepartment}
              >
                Next Department

                <ArrowRight size={19} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}