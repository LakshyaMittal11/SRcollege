import { useCallback, useEffect, useRef } from "react";

import { useThree } from "@react-three/fiber";

import { PerformanceMonitor } from "@react-three/drei";

// ==========================================
// PERFORMANCE CONFIGURATION
// ==========================================

const CONFIG = {

  minDpr: 0.75,

  maxDpr: 1.5,

  initialDpr: 1,

  step: 0.25,

  cooldown: 2000,

};

// ==========================================
// ADAPTIVE PERFORMANCE
// ==========================================

export default function AdaptivePerformance({
  isVisible = true,
}) {

  const setDpr = useThree(
    (state) => state.setDpr
  );

  const currentDpr = useRef(
    CONFIG.initialDpr
  );

  const lastChange = useRef(0);

  const fallbackMode = useRef(false);

  // ========================================
  // DEVICE DPR LIMIT
  // ========================================

  const getMaxDpr = useCallback(() => {

    return Math.min(

      CONFIG.maxDpr,

      window.devicePixelRatio || 1

    );

  }, []);

  // ========================================
  // UPDATE RENDERING QUALITY
  // ========================================

  const updateDpr = useCallback((value) => {

    const nextDpr = Math.max(

      CONFIG.minDpr,

      Math.min(
        value,
        getMaxDpr()
      )

    );

    if (currentDpr.current === nextDpr) {
      return;
    }

    currentDpr.current = nextDpr;

    setDpr(nextDpr);

    console.log(
      "STUDENT SCENE DPR:",
      nextDpr
    );

  }, [setDpr, getMaxDpr]);

  // ========================================
  // INITIAL DPR
  // ========================================

  useEffect(() => {

    const initialDpr = Math.min(

      CONFIG.initialDpr,

      getMaxDpr()

    );

    currentDpr.current = initialDpr;

    setDpr(initialDpr);

  }, [setDpr, getMaxDpr]);

  // ========================================
  // INCREASE QUALITY
  // ========================================

  function handleIncline() {

    if (
      !isVisible ||
      document.hidden ||
      fallbackMode.current
    ) return;

    const now = performance.now();

    if (
      now - lastChange.current <
      CONFIG.cooldown
    ) return;

    lastChange.current = now;

    updateDpr(

      currentDpr.current + CONFIG.step

    );

  }

  // ========================================
  // DECREASE QUALITY
  // ========================================

  function handleDecline() {

    if (
      !isVisible ||
      document.hidden ||
      fallbackMode.current
    ) return;

    const now = performance.now();

    if (
      now - lastChange.current <
      CONFIG.cooldown
    ) return;

    lastChange.current = now;

    updateDpr(

      currentDpr.current - CONFIG.step

    );

  }

  // ========================================
  // STABLE FALLBACK
  // ========================================

  function handleFallback() {

    fallbackMode.current = true;

    updateDpr(CONFIG.minDpr);

    console.log(
      "STUDENT SCENE: PERFORMANCE FALLBACK"
    );

  }

  // Stop performance monitoring offscreen

  if (!isVisible || fallbackMode.current) {
    return null;
  }

  return (

    <PerformanceMonitor

      ms={250}

      iterations={10}

      threshold={0.75}

      flipflops={5}

      bounds={(refreshRate) =>

        refreshRate > 90

          ? [50, 90]

          : [40, 60]

      }

      onIncline={handleIncline}

      onDecline={handleDecline}

      onFallback={handleFallback}

    />

  );

}