import {
  useState,
  useCallback,
  useEffect,
  useLayoutEffect,
} from "react";

// ==========================================
// GSAP
// ==========================================

import {
  ScrollTrigger,
} from "./animations/gsapConfig";

// ==========================================
// COMPONENTS
// ==========================================

import Navbar from "./components/Navbar";
import Preloader from "./components/Preloader";
import ScrollProgress from "./components/ScrollProgress";
import Footer from "./components/Footer";

// ==========================================
// WEBSITE SECTIONS
// ==========================================

import GateEntrance from "./sections/GateEntrance";
import CampusJourney from "./sections/CampusJourney";
import About from "./sections/About";
import Academic from "./sections/Academic";
import Departments from "./sections/Departments";
import Hospital from "./sections/Hospital";
import Facilities from "./sections/Facilities";
import Admissions from "./sections/Admissions";
import NewsEvent from "./sections/NewsEvent";
import Gallery from "./sections/Gallery";
import Contact from "./sections/Contact";

// ==========================================
// GLOBAL APP STYLES
// ==========================================

import "./App.css";

// ==========================================
// APP COMPONENT
// ==========================================

function App() {

  const [loading, setLoading] = useState(true);

  // ========================================
  // PRELOADER COMPLETE
  // ========================================

  const handlePreloaderComplete = useCallback(() => {

    setLoading(false);

  }, []);

  // ========================================
  // RESET SCROLL POSITION ON PAGE RELOAD
  // ========================================

  useLayoutEffect(() => {

    const previousRestoration =
      window.history.scrollRestoration;

    window.history.scrollRestoration = "manual";

    // Remove previous section hash

    if (window.location.hash) {

      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname +
          window.location.search
      );

    }

    // Start website from the 3D gate entrance

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    // Cleanup

    return () => {

      window.history.scrollRestoration =
        previousRestoration;

    };

  }, []);

  // ========================================
  // REFRESH SCROLLTRIGGER AFTER PRELOADER
  // ========================================

  useEffect(() => {

    if (loading) return;

    let secondFrame;

    const firstFrame = requestAnimationFrame(() => {

      secondFrame = requestAnimationFrame(() => {

        // Reset scroll position

        window.scrollTo({
          top: 0,
          left: 0,
          behavior: "instant",
        });

        // Sort all GSAP scroll triggers

        ScrollTrigger.sort();

        // Recalculate trigger positions

        ScrollTrigger.refresh();

        // Update current scroll progress

        ScrollTrigger.update();

      });

    });

    // Cleanup animation frames

    return () => {

      cancelAnimationFrame(firstFrame);

      if (secondFrame !== undefined) {

        cancelAnimationFrame(secondFrame);

      }

    };

  }, [loading]);

  // ========================================
  // WEBSITE UI
  // ========================================

  return (

    <>

      {/* ==================================
          PRELOADER
      ================================== */}

      {loading && (

        <Preloader
          onComplete={handlePreloaderComplete}
        />

      )}

      {/* ==================================
          NAVIGATION
      ================================== */}

      <Navbar />

      {/* ==================================
          SCROLL PROGRESS
      ================================== */}

      <ScrollProgress />

      {/* ==================================
          MAIN WEBSITE
      ================================== */}

      <main id="main-content">

        {/* =================================
            01. 3D GATE ENTRANCE
        ================================= */}

        <GateEntrance />

        {/* =================================
            02. CAMPUS JOURNEY
        ================================= */}

        <CampusJourney />

        {/* =================================
            03. ABOUT UNIVERSITY
        ================================= */}

        <About />

        {/* =================================
            04. ACADEMIC SECTION
        ================================= */}

        <Academic />

        {/* =================================
            05. DEPARTMENTS
        ================================= */}

        <Departments />

        {/* =================================
            06. HOSPITAL
        ================================= */}

        <Hospital />

        {/* =================================
            07. FACILITIES
        ================================= */}

        <Facilities />

        {/* =================================
            08. ADMISSIONS
        ================================= */}

        <Admissions />

        {/* =================================
            09. NEWS AND EVENTS
        ================================= */}

        <NewsEvent />

        {/* =================================
            10. PHOTO GALLERY
        ================================= */}

        <Gallery />

        {/* =================================
            11. CONTACT & GOOGLE MAPS
        ================================= */}

        <Contact />

      </main>

      {/* ==================================
          12. PREMIUM ANIMATED FOOTER
      ================================== */}

      <Footer />

    </>

  );

}

export default App;