import { useRef, useState } from "react";

import {
  MapPin,
  Phone,
  Mail,
  Globe,
  ArrowUpRight,
  Send,
  CheckCircle2,
  Ambulance,
  TrainFront,
  Bus,
  Plane,
  Navigation,
  Clock,
  Info,
} from "lucide-react";

import {
  gsap,
  useGSAP,
  SplitText,
  ScrollTrigger,
} from "../animations/gsapConfig";

import contactData from "../data/contactData";

import "../styles/contact.css";

// ==========================================
// INITIAL FORM STATE
// ==========================================

const initialForm = {
  name: "",
  email: "",
  phone: "",
  category: contactData.enquiryTypes[0] || "",
  message: "",
};

// ==========================================
// TRANSIT ICONS
// ==========================================

const transitIcons = {
  train: TrainFront,
  bus: Bus,
  plane: Plane,
};

// ==========================================
// GOOGLE MAPS URLS
// ==========================================

const encodedLocation = encodeURIComponent(
  contactData.location.mapQuery
);

const googleMapEmbedUrl =
  `https://maps.google.com/maps?q=${encodedLocation}` +
  `&z=${contactData.location.zoom}&output=embed`;

const googleMapUrl =
  `https://www.google.com/maps/search/?api=1` +
  `&query=${encodedLocation}`;

const googleDirectionsUrl =
  `https://www.google.com/maps/dir/?api=1` +
  `&destination=${encodedLocation}`;

// ==========================================
// CONTACT COMPONENT
// ==========================================

export default function Contact() {

  const sectionRef = useRef(null);

  // ========================================
  // FORM STATE
  // ========================================

  const [form, setForm] = useState(initialForm);

  const [errors, setErrors] = useState({});

  const [prepared, setPrepared] = useState(false);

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
          // HEADING ANIMATION
          // ==================================

          const split = new SplitText(
            ".contact-heading",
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
              trigger: ".contact-heading",
              start: "top 88%",
              once: true,
            },
          });

          // ==================================
          // DIVIDER ANIMATION
          // ==================================

          gsap.from(".contact-divider", {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.2,

            scrollTrigger: {
              trigger: ".contact-header",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // DESCRIPTION ANIMATION
          // ==================================

          gsap.from(".contact-description", {
            y: 30,
            opacity: 0,
            duration: 0.8,

            scrollTrigger: {
              trigger: ".contact-intro",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // CONTACT INFORMATION ANIMATION
          // ==================================

          gsap.from(".contact-info-card", {
            x: -35,
            opacity: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".contact-information",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // FORM CARD ANIMATION
          // ==================================

          gsap.from(".contact-form-card", {
            y: 45,
            opacity: 0,
            duration: 1,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".contact-form-card",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // FORM FIELD STAGGER ANIMATION
          // ==================================

          gsap.from(".contact-field", {
            y: 20,
            opacity: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".contact-form",
              start: "top 85%",
              once: true,
            },
          });

          // ==================================
          // CAMPUS LOCATION TIMELINE
          // ==================================

          const locationTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: ".contact-location",
              start: "top 85%",
              once: true,
            },
          });

          locationTimeline
            .from(".contact-location-content", {
              y: 35,
              opacity: 0,
              duration: 0.8,
              ease: "power3.out",
            })
            .from(
              ".contact-map-actions a",
              {
                y: 20,
                opacity: 0,
                duration: 0.6,
                stagger: 0.12,
                ease: "power3.out",
              },
              "-=0.35"
            );

          // ==================================
          // GOOGLE MAP CINEMATIC REVEAL
          // ==================================

          gsap.from(".contact-map-wrapper", {
            clipPath: "inset(0% 0% 100% 0%)",
            opacity: 0,
            y: 25,
            duration: 1.2,
            ease: "power4.inOut",

            scrollTrigger: {
              trigger: ".contact-map-wrapper",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // MAP INFORMATION ANIMATION
          // ==================================

          gsap.from(".contact-map-note", {
            y: 15,
            opacity: 0,
            duration: 0.7,

            scrollTrigger: {
              trigger: ".contact-map-note",
              start: "top 95%",
              once: true,
            },
          });

          // ==================================
          // TRANSIT HEADING ANIMATION
          // ==================================

          gsap.from(".contact-transit-header", {
            y: 30,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".contact-transit",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // TRANSIT CARDS STAGGER
          // ==================================

          gsap.from(".contact-transit-card", {
            y: 35,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "power3.out",

            scrollTrigger: {
              trigger: ".contact-transit-grid",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // TRANSIT ICON ANIMATION
          // ==================================

          gsap.from(".contact-transit-icon", {
            scale: 0.7,
            rotation: -12,
            opacity: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: "back.out(1.5)",

            scrollTrigger: {
              trigger: ".contact-transit-grid",
              start: "top 90%",
              once: true,
            },
          });

          // ==================================
          // CLEANUP
          // ==================================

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
  // FORM CHANGE
  // ========================================

  const handleChange = (event) => {

    const { name, value } = event.target;

    const updatedValue =
      name === "phone"
        ? value.replace(/\D/g, "").slice(0, 10)
        : value;

    setForm((previous) => ({
      ...previous,
      [name]: updatedValue,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setPrepared(false);

  };

  // ========================================
  // FORM VALIDATION
  // ========================================

  const validateForm = () => {

    const newErrors = {};

    // FULL NAME VALIDATION

    if (form.name.trim().length < 2) {
      newErrors.name =
        "Please enter your full name.";
    }

    // EMAIL VALIDATION

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim()
      )
    ) {
      newErrors.email =
        "Enter a valid email address.";
    }

    // MOBILE NUMBER VALIDATION

    if (
      !/^[6-9]\d{9}$/.test(form.phone.trim())
    ) {
      newErrors.phone =
        "Enter a valid 10-digit Indian mobile number.";
    }

    // SUBJECT VALIDATION

    if (
      !contactData.enquiryTypes.includes(
        form.category
      )
    ) {
      newErrors.category =
        "Select a valid inquiry subject.";
    }

    // MESSAGE VALIDATION

    if (form.message.trim().length < 10) {
      newErrors.message =
        "Enter at least 10 characters.";
    }

    return newErrors;

  };

  // ========================================
  // FORM SUBMISSION
  // ========================================

  const handleSubmit = (event) => {

    event.preventDefault();

    const validationErrors = validateForm();

    setErrors(validationErrors);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      setPrepared(false);
      return;
    }

    // Frontend validation only.
    // Backend API will be connected separately.

    setPrepared(true);

  };

  // ========================================
  // RESET FORM
  // ========================================

  const resetForm = () => {

    setForm(initialForm);

    setErrors({});

    setPrepared(false);

  };

  // ========================================
  // REFRESH SCROLLTRIGGER AFTER FORM CHANGES
  // ========================================

  useGSAP(
    () => {

      const frame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      return () => cancelAnimationFrame(frame);

    },

    {
      scope: sectionRef,
      dependencies: [errors, prepared],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // SUCCESS MESSAGE ANIMATION
  // ========================================

  useGSAP(
    () => {

      if (!prepared) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) return;

      gsap.from(".contact-success", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
      });

    },

    {
      scope: sectionRef,
      dependencies: [prepared],
      revertOnUpdate: true,
    }
  );

  // ========================================
  // CONTACT UI
  // ========================================

  return (

    <section
      id="contact"
      className="contact-section"
      ref={sectionRef}
      aria-labelledby="contact-heading"
    >

      <div className="contact-container">

        {/* ==================================
            SECTION HEADER
        ================================== */}

        <div className="contact-header">

          <span className="contact-eyebrow">

            <span className="contact-dot" />

            {contactData.introduction.label}

          </span>

          <span className="contact-number">
            CONTACT / 11
          </span>

        </div>

        <div className="contact-divider" />

        {/* ==================================
            INTRODUCTION
        ================================== */}

        <div className="contact-intro">

          <h2
            id="contact-heading"
            className="contact-heading"
          >

            Every journey begins

            <em> with a conversation.</em>

          </h2>

          <p className="contact-description">

            {contactData.introduction.description}

          </p>

        </div>

        {/* ==================================
            CONTACT LAYOUT
        ================================== */}

        <div className="contact-layout">

          {/* ================================
              CONTACT INFORMATION
          ================================ */}

          <div className="contact-information">

            <span className="contact-small-label">
              GET IN TOUCH
            </span>

            <h3>

              We are here

              <em> to help.</em>

            </h3>

            {/* ==============================
                CAMPUS ADDRESS
            ============================== */}

            <article className="contact-info-card">

              <div className="contact-info-icon">

                <MapPin size={24} />

              </div>

              <div>

                <h4>Visit Our Campus</h4>

                <p>
                  {contactData.institution.name}
                </p>

                <p>
                  {contactData.institution.address}
                </p>

              </div>

            </article>

            {/* ==============================
                PHONE NUMBER
            ============================== */}

            {contactData.institution.phone && (

              <article className="contact-info-card">

                <div className="contact-info-icon">

                  <Phone size={24} />

                </div>

                <div>

                  <h4>Call Us</h4>

                  <a
                    href={`tel:${contactData.institution.phone.replace(
                      /\s/g,
                      ""
                    )}`}
                  >

                    {contactData.institution.phone}

                  </a>

                </div>

              </article>

            )}

            {/* ==============================
                EMAIL ADDRESS
            ============================== */}

            {contactData.institution.email && (

              <article className="contact-info-card">

                <div className="contact-info-icon">

                  <Mail size={24} />

                </div>

                <div>

                  <h4>Email Us</h4>

                  <a
                    href={`mailto:${contactData.institution.email}`}
                  >

                    {contactData.institution.email}

                  </a>

                </div>

              </article>

            )}

            {/* ==============================
                OFFICIAL WEBSITE
            ============================== */}

            <article className="contact-info-card">

              <div className="contact-info-icon">

                <Globe size={24} />

              </div>

              <div>

                <h4>Official Website</h4>

                <a
                  href={contactData.institution.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >

                  srmedicalcollege.in

                </a>

              </div>

            </article>

            {/* ==============================
                EMERGENCY & AMBULANCE
            ============================== */}

            {contactData.emergency && (

              <article
                className="
                  contact-emergency-card
                  contact-info-card
                "
              >

                <div className="contact-emergency-header">

                  <div className="contact-emergency-icon">

                    <Ambulance
                      size={28}
                      strokeWidth={1.5}
                    />

                  </div>

                  <div>

                    <span className="contact-emergency-label">

                      {contactData.emergency.label}

                    </span>

                    <h4>

                      {contactData.emergency.title}

                    </h4>

                  </div>

                </div>

                {/* EMERGENCY PHONE NUMBERS */}

                <div className="contact-emergency-numbers">

                  {contactData.emergency.numbers.map(
                    (number) => (

                      <a
                        key={number}
                        href={`tel:${number}`}
                      >

                        <Phone size={17} />

                        {number}

                      </a>

                    )
                  )}

                </div>

                {/* EMERGENCY AVAILABILITY */}

                <div className="contact-emergency-status">

                  <span className="contact-emergency-dot" />

                  {contactData.emergency.availability}

                </div>

                <p className="contact-emergency-description">

                  {contactData.emergency.description}

                </p>

              </article>

            )}

          </div>

          {/* ================================
              INQUIRY FORM
          ================================ */}

          <div className="contact-form-card">

            <span className="contact-small-label">

              START A CONVERSATION

            </span>

            <h3>Send an Inquiry</h3>

            <p className="contact-form-description">

              Fill in the form details below to prepare
              your inquiry.

            </p>

            <form
              className="contact-form"
              onSubmit={handleSubmit}
              noValidate
            >

              {/* ============================
                  FULL NAME
              ============================ */}

              <div className="contact-field">

                <label htmlFor="contact-name">

                  Full Name *

                </label>

                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="Enter your name"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  aria-invalid={!!errors.name}
                  aria-describedby={
                    errors.name
                      ? "contact-name-error"
                      : undefined
                  }
                  required
                />

                {errors.name && (

                  <span
                    id="contact-name-error"
                    className="contact-error"
                  >

                    {errors.name}

                  </span>

                )}

              </div>

              {/* ============================
                  MOBILE AND EMAIL ROW
              ============================ */}

              <div className="contact-form-row">

                {/* MOBILE NUMBER */}

                <div className="contact-field">

                  <label htmlFor="contact-phone">

                    Mobile Number *

                  </label>

                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="e.g. 9876543210"
                    maxLength={10}
                    value={form.phone}
                    onChange={handleChange}
                    aria-invalid={!!errors.phone}
                    aria-describedby={
                      errors.phone
                        ? "contact-phone-error"
                        : undefined
                    }
                    required
                  />

                  {errors.phone && (

                    <span
                      id="contact-phone-error"
                      className="contact-error"
                    >

                      {errors.phone}

                    </span>

                  )}

                </div>

                {/* EMAIL ADDRESS */}

                <div className="contact-field">

                  <label htmlFor="contact-email">

                    Email Address *

                  </label>

                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="e.g. name@domain.com"
                    value={form.email}
                    onChange={handleChange}
                    aria-invalid={!!errors.email}
                    aria-describedby={
                      errors.email
                        ? "contact-email-error"
                        : undefined
                    }
                    required
                  />

                  {errors.email && (

                    <span
                      id="contact-email-error"
                      className="contact-error"
                    >

                      {errors.email}

                    </span>

                  )}

                </div>

              </div>

              {/* ============================
                  SUBJECT OF INQUIRY
              ============================ */}

              <div className="contact-field">

                <label htmlFor="contact-category">

                  Subject of Inquiry

                </label>

                <select
                  id="contact-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  aria-invalid={!!errors.category}
                  aria-describedby={
                    errors.category
                      ? "contact-category-error"
                      : undefined
                  }
                  required
                >

                  {contactData.enquiryTypes.map(
                    (type) => (

                      <option
                        key={type}
                        value={type}
                      >

                        {type}

                      </option>

                    )
                  )}

                </select>

                {errors.category && (

                  <span
                    id="contact-category-error"
                    className="contact-error"
                  >

                    {errors.category}

                  </span>

                )}

              </div>

              {/* ============================
                  MESSAGE CONTENT
              ============================ */}

              <div className="contact-field">

                <label htmlFor="contact-message">

                  Message Content *

                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  maxLength={1000}
                  placeholder="Detail your inquiry or requirements here..."
                  value={form.message}
                  onChange={handleChange}
                  aria-invalid={!!errors.message}
                  aria-describedby={
                    errors.message
                      ? "contact-message-error contact-message-count"
                      : "contact-message-count"
                  }
                  required
                />

                <div className="contact-field-bottom">

                  {errors.message && (

                    <span
                      id="contact-message-error"
                      className="contact-error"
                    >

                      {errors.message}

                    </span>

                  )}

                  <span
                    id="contact-message-count"
                    className="contact-character-count"
                  >

                    {form.message.length}/1000

                  </span>

                </div>

              </div>

              {/* ============================
                  SUBMIT INQUIRY BUTTON
              ============================ */}

              <button
                type="submit"
                className="contact-submit-button"
              >

                Submit Inquiry

                <span>

                  <Send size={19} />

                </span>

              </button>

              <p className="contact-form-note">

                Demo form. Information is not sent
                to the institution.

              </p>

              {/* ============================
                  VALIDATION SUCCESS MESSAGE
              ============================ */}

              {prepared && (

                <div
                  className="contact-success"
                  role="status"
                >

                  <CheckCircle2 size={26} />

                  <div>

                    <strong>

                      Inquiry details validated.

                    </strong>

                    <p>

                      Your details are ready.
                      Online submission is not
                      connected yet.

                    </p>

                    <button
                      type="button"
                      onClick={resetForm}
                    >

                      Clear Form

                    </button>

                  </div>

                </div>

              )}

            </form>

          </div>

        </div>

        {/* ==================================
            CAMPUS LOCATION
        ================================== */}

        <div className="contact-location">

          {/* ================================
              LOCATION INFORMATION
          ================================ */}

          <div className="contact-location-content">

            <span className="contact-small-label">

              {contactData.location.label}

            </span>

            <h3>

              Your destination.

              <em> Your future.</em>

            </h3>

            <p className="contact-location-description">

              {contactData.location.description}

            </p>

            <div className="contact-location-address">

              <MapPin
                size={24}
                strokeWidth={1.5}
              />

              <div>

                <strong>

                  {contactData.institution.name}

                </strong>

                <p>

                  {contactData.institution.address}

                </p>

              </div>

            </div>

            {/* ==============================
                MAP ACTION BUTTONS
            ============================== */}

            <div className="contact-map-actions">

              {/* OPEN GOOGLE MAPS */}

              <a
                href={googleMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-direction-button"
              >

                {contactData.location.mapButtonText}

                <ArrowUpRight size={20} />

              </a>

              {/* GET DIRECTIONS */}

              <a
                href={googleDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  contact-direction-button
                  contact-direction-secondary
                "
              >

                <Navigation size={18} />

                {contactData.location.directionsButtonText}

              </a>

            </div>

          </div>

          {/* ================================
              INTERACTIVE GOOGLE MAP
          ================================ */}

          <div className="contact-map-panel">

            <div className="contact-map-header">

              <div className="contact-map-title">

                <MapPin size={20} />

                <span>

                  {contactData.location.title}

                </span>

              </div>

              <a
                href={googleMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-map-external"
                aria-label="Open campus location in Google Maps"
              >

                <ArrowUpRight size={20} />

              </a>

            </div>

            {/* ACTUAL GOOGLE MAPS IFRAME */}

            <div className="contact-map-wrapper">

              <iframe
                title="S.R. Medical College & Hospital Campus Location"
                src={googleMapEmbedUrl}
                className="contact-map-iframe"
                width="100%"
                height="450"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />

            </div>

            {/* MAP INFORMATION */}

            <div className="contact-map-note">

              <Info size={18} />

              <p>

                Explore the campus location using
                Google Maps. Open the map for
                detailed navigation.

              </p>

            </div>

          </div>

        </div>

        {/* ==================================
            TRANSIT MILESTONES
        ================================== */}

        <div className="contact-transit">

          {/* TRANSIT HEADER */}

          <div className="contact-transit-header">

            <span className="contact-small-label">

              CONNECTIVITY & ACCESSIBILITY

            </span>

            <h3>

              {contactData.location.transitTitle}

            </h3>

            <p>

              {contactData.location.transitDescription}

            </p>

          </div>

          {/* TRANSIT CARDS */}

          <div className="contact-transit-grid">

            {contactData.location.transitMilestones.map(
              (milestone) => {

                const TransitIcon =
                  transitIcons[milestone.type] || MapPin;

                return (

                  <article
                    key={milestone.id}
                    className="contact-transit-card"
                  >

                    {/* TRANSIT ICON */}

                    <div className="contact-transit-icon">

                      <TransitIcon
                        size={30}
                        strokeWidth={1.5}
                      />

                    </div>

                    {/* TRANSIT INFORMATION */}

                    <div className="contact-transit-details">

                      <h4>

                        {milestone.name}

                      </h4>

                      <strong className="contact-transit-distance">

                        {milestone.distance}

                      </strong>

                      <div className="contact-transit-time">

                        <Clock size={15} />

                        <span>

                          Approx. {milestone.time}

                        </span>

                      </div>

                    </div>

                  </article>

                );

              }
            )}

          </div>

          {/* TRANSIT DISCLAIMER */}

          <div className="contact-transit-note">

            <Info size={17} />

            <p>

              {contactData.location.transitNote}

            </p>

          </div>

        </div>

      </div>

    </section>

  );

}