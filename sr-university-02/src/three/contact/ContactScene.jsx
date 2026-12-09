import {
  Component,
  useRef,
  useState,
  useEffect,
} from "react";

import { Canvas } from "@react-three/fiber";

import MedicalPortal from "./MedicalPortal.jsx";

import MolecularNetwork from "./MolecularNetwork.jsx";

import PortalCamera from "./PortalCamera.jsx";

// ==========================================
// WEBGL ERROR FALLBACK
// ==========================================

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      failed: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="portal-fallback">
          ✚
        </div>
      );
    }

    return this.props.children;
  }
}

export default function ContactScene() {
  const container = useRef(null);

  const pointer = useRef({
    x: 0,
    y: 0,
  });

  const [visible, setVisible] = useState(false);

  const [pageVisible, setPageVisible] =
    useState(true);

  const [mobile, setMobile] = useState(false);

  const [reducedMotion, setReducedMotion] =
    useState(false);

  const [mounted, setMounted] = useState(false);

  // ==========================================
  // RESPONSIVE AND VISIBILITY CONTROL
  // ==========================================

  useEffect(() => {
    const motionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const mobileQuery = window.matchMedia(
      "(max-width: 900px)"
    );

    function updatePreferences() {
      setReducedMotion(motionQuery.matches);

      setMobile(mobileQuery.matches);
    }

    function updateVisibility() {
      setPageVisible(!document.hidden);
    }

    updatePreferences();

    updateVisibility();

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      {
        rootMargin: "100px",
      }
    );

    if (container.current) {
      observer.observe(container.current);
    }

    motionQuery.addEventListener(
      "change",
      updatePreferences
    );

    mobileQuery.addEventListener(
      "change",
      updatePreferences
    );

    document.addEventListener(
      "visibilitychange",
      updateVisibility
    );

    setMounted(true);

    return () => {
      observer.disconnect();

      motionQuery.removeEventListener(
        "change",
        updatePreferences
      );

      mobileQuery.removeEventListener(
        "change",
        updatePreferences
      );

      document.removeEventListener(
        "visibilitychange",
        updateVisibility
      );
    };
  }, []);

  // ==========================================
  // POINTER TRACKING
  // ==========================================

  function handlePointerMove(event) {
    if (event.pointerType !== "mouse") return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    pointer.current.x =
      ((event.clientX - rect.left) / rect.width) * 2 - 1;

    pointer.current.y =
      -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function handlePointerLeave() {
    pointer.current.x = 0;
    pointer.current.y = 0;
  }

  const active = visible && pageVisible;

  return (
    <div
      ref={container}
      className="contact-scene"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        width: "100%",
        height: "100%",
      }}
      aria-hidden="true"
    >

      {mounted && (
        <SceneErrorBoundary>

          <Canvas
            dpr={mobile ? 1 : [1, 1.25]}

            frameloop={
              reducedMotion
                ? "demand"
                : active
                  ? "always"
                  : "never"
            }

            camera={{
              position: [0, 0, mobile ? 7.8 : 6.5],
              fov: 42,
              near: 0.1,
              far: 40,
            }}

            gl={{
              alpha: true,
              antialias: !mobile,
              powerPreference: "high-performance",
            }}

            fallback={
              <div className="portal-fallback">
                ✚
              </div>
            }
          >

            <MedicalPortal
              visible={active}
              reducedMotion={reducedMotion}
            />

            <MolecularNetwork
              visible={active}
              reducedMotion={reducedMotion}
              mobile={mobile}
            />

            <PortalCamera
              visible={active}
              reducedMotion={reducedMotion}
              pointer={pointer}
            />

          </Canvas>

        </SceneErrorBoundary>
      )}

    </div>
  );
}