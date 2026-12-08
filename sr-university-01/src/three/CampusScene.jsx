import {
  useRef,
  useState,
  useEffect,
  Suspense,
} from "react";

import {
  Canvas,
  useFrame,
} from "@react-three/fiber";

import {
  Sky,
  Environment,
  Lightformer,
  Clouds,
  Cloud,
  Stats,
} from "@react-three/drei";

import {
  ACESFilmicToneMapping,
  SRGBColorSpace,
} from "three";

import UniversityGate from "./UniversityGate";
import Garden from "./Garden";
import Fountain from "./Fountain";
import CampusBuilding from "./CampusBuilding";
import CameraController from "./CameraController";
import RealisticMaterial from "./RealisticMaterial";

// ==========================================
// CAMPUS CONFIGURATION
// ==========================================

const SUN_POSITION = [15, 22, 12];

const SKY_COLOR = "#c9dce8";

const PERFORMANCE_LOG_INTERVAL = 3;

// ==========================================
// OPTIMIZED CAMPUS LIGHTING
// ==========================================

function CampusLighting() {
  return (
    <>
      {/* Ambient lighting */}

      <ambientLight intensity={0.35} />

      {/* Natural sky and ground lighting */}

      <hemisphereLight
        args={[
          "#dcecff",
          "#77745a",
          0.85,
        ]}
      />

      {/* Optimized sunlight and shadows */}

      <directionalLight
        position={SUN_POSITION}
        color="#fff1dc"
        intensity={2.8}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={0.5}
        shadow-camera-far={80}
        shadow-normalBias={0.025}
        shadow-bias={-0.0001}
        shadow-radius={2}
      />

      {/* Secondary lighting without shadows */}

      <directionalLight
        position={[-12, 8, -10]}
        intensity={0.35}
        color="#dce9ff"
      />

      {/* ==================================
          OPTIMIZED ENVIRONMENT REFLECTIONS
      ================================== */}

      <Environment
        resolution={128}
        frames={1}
      >

        {/* Natural sky reflection */}

        <Lightformer
          form="rect"
          intensity={1.5}
          color="#dcecff"
          position={[0, 15, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[30, 30, 1]}
        />

        {/* Warm sunlight reflection */}

        <Lightformer
          form="circle"
          intensity={3}
          color="#fff1d8"
          position={[15, 18, 10]}
          scale={8}
        />

        {/* Secondary reflection */}

        <Lightformer
          form="rect"
          intensity={0.5}
          color="#ffffff"
          position={[-10, 5, -5]}
          scale={[10, 8, 1]}
        />

      </Environment>
    </>
  );
}

// ==========================================
// OPTIMIZED SKY AND CLOUDS
// ==========================================

function CampusSky() {
  return (
    <>
      {/* Sky background */}

      <color
        attach="background"
        args={[SKY_COLOR]}
      />

      {/* Atmospheric fog */}

      <fog
        attach="fog"
        args={[SKY_COLOR, 40, 125]}
      />

      {/* Natural daylight sky */}

      <Sky
        distance={450000}
        sunPosition={SUN_POSITION}
        turbidity={2.5}
        rayleigh={2}
        mieCoefficient={0.004}
        mieDirectionalG={0.8}
      />

      {/* ==================================
          LIGHTWEIGHT ANIMATED CLOUDS
      ================================== */}

      <Clouds limit={45}>

        <Cloud
          seed={10}
          position={[-30, 22, -40]}
          bounds={[18, 2, 5]}
          volume={5}
          segments={12}
          opacity={0.3}
          speed={0.08}
          color="#ffffff"
        />

        <Cloud
          seed={20}
          position={[25, 25, -50]}
          bounds={[22, 3, 6]}
          volume={6}
          segments={12}
          opacity={0.35}
          speed={0.06}
          color="#ffffff"
        />

        <Cloud
          seed={30}
          position={[0, 28, -65]}
          bounds={[25, 3, 8]}
          volume={7}
          segments={12}
          opacity={0.25}
          speed={0.05}
          color="#ffffff"
        />

      </Clouds>
    </>
  );
}

// ==========================================
// REALISTIC CAMPUS GROUND
// ==========================================

function CampusGround() {
  return (
    <>

      {/* ==================================
          EXTENDED GRASS GROUND
      ================================== */}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, -15]}
        receiveShadow
      >
        <planeGeometry
          args={[300, 300]}
        />

        <RealisticMaterial
          texture="grass.png"
          color="#c1c9a3"
          repeatX={180}
          repeatY={180}
          roughness={1}
        />
      </mesh>

      {/* ==================================
          MAIN CAMPUS PATHWAY
      ================================== */}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -4]}
        receiveShadow
      >
        <planeGeometry
          args={[8, 44]}
        />

        <RealisticMaterial
          texture="paving.png"
          color="#e4dfd5"
          repeatX={4}
          repeatY={22}
          roughness={0.85}
        />
      </mesh>

      {/* ==================================
          PATHWAY CONCRETE BOUNDARIES
      ================================== */}

      {[-4.1, 4.1].map((x) => (
        <mesh
          key={x}
          position={[x, 0.06, -4]}
          receiveShadow
        >
          <boxGeometry
            args={[0.2, 0.12, 44]}
          />

          <RealisticMaterial
            texture="concrete.png"
            color="#e0ddd3"
            repeatX={1}
            repeatY={22}
            roughness={0.95}
          />
        </mesh>
      ))}

    </>
  );
}

// ==========================================
// OPTIMIZED DISTANT CAMPUS LANDSCAPE
// ==========================================

function CampusLandscape() {
  const hills = [
    {
      position: [-48, -3, -65],
      scale: [32, 7, 24],
    },
    {
      position: [48, -3, -70],
      scale: [38, 8, 25],
    },
    {
      position: [0, -4, -95],
      scale: [55, 9, 30],
    },
  ];

  return (
    <group>

      {hills.map((hill, index) => (
        <mesh
          key={index}
          position={hill.position}
          scale={hill.scale}
        >
          <sphereGeometry
            args={[1, 16, 8]}
          />

          <meshStandardMaterial
            color="#72845b"
            roughness={1}
          />
        </mesh>
      ))}

    </group>
  );
}

// ==========================================
// DEVELOPMENT PERFORMANCE MONITOR
// ==========================================

function PerformanceMonitor() {
  const lastLog = useRef(0);

  const frameCount = useRef(0);

  const elapsedTime = useRef(0);

  useFrame(({ gl, clock }, delta) => {

    // Ignore unusually large frame gaps,
    // such as returning to the campus section.

    if (delta <= 0 || delta > 0.5) {
      frameCount.current = 0;

      elapsedTime.current = 0;

      lastLog.current = clock.elapsedTime;

      return;
    }

    // Count rendered frames

    frameCount.current += 1;

    elapsedTime.current += delta;

    const time = clock.elapsedTime;

    // Log performance every 3 seconds

    if (
      time - lastLog.current <
      PERFORMANCE_LOG_INTERVAL
    ) {
      return;
    }

    lastLog.current = time;

    // Calculate average FPS

    const fps = Math.round(
      frameCount.current /
        Math.max(elapsedTime.current, 0.001)
    );

    // Calculate average frame duration

    const frameTime = (
      (elapsedTime.current /
        Math.max(frameCount.current, 1)) *
      1000
    ).toFixed(2);

    // ======================================
    // WEBGL RENDERING STATISTICS
    // ======================================

    console.groupCollapsed(
      `[SR Campus Performance] FPS: ${fps}`
    );

    console.table({
      FPS: fps,

      "Frame Time (ms)": frameTime,

      "Draw Calls": gl.info.render.calls,

      Triangles: gl.info.render.triangles,

      Points: gl.info.render.points,

      Lines: gl.info.render.lines,

      Geometries: gl.info.memory.geometries,

      Textures: gl.info.memory.textures,

      DPR: gl.getPixelRatio(),
    });

    console.groupEnd();

    // Reset counters for next measurement

    frameCount.current = 0;

    elapsedTime.current = 0;
  });

  return null;
}

// ==========================================
// COMPLETE 3D CAMPUS SCENE
// ==========================================

function Scene({ triggerRef }) {
  const leftGate = useRef(null);

  const rightGate = useRef(null);

  return (
    <>

      {/* Natural sky and animated clouds */}

      <CampusSky />

      {/* Optimized lighting */}

      <CampusLighting />

      {/* Realistic campus ground */}

      <CampusGround />

      {/* Background landscape */}

      <CampusLandscape />

      {/* ==================================
          ORIGINAL ANIMATED ENTRANCE GATE
      ================================== */}

      <UniversityGate
        leftGate={leftGate}
        rightGate={rightGate}
      />

      {/* ==================================
          OPTIMIZED JACARANDA TREES
      ================================== */}

      <Garden />

      {/* ==================================
          OPTIMIZED ANIMATED FOUNTAIN
      ================================== */}

      <Fountain animated />

      {/* ==================================
          UNIVERSITY BUILDING
      ================================== */}

      <CampusBuilding />

      {/* ==================================
          GSAP CAMERA CONTROLLER
      ================================== */}

      <CameraController
        triggerRef={triggerRef}
        leftGate={leftGate}
        rightGate={rightGate}
      />

    </>
  );
}

// ==========================================
// MAIN OPTIMIZED CAMPUS CANVAS
// ==========================================

export default function CampusScene({
  triggerRef,
}) {
  const canvasContainerRef = useRef(null);

  const [isVisible, setIsVisible] =
    useState(true);

  // ========================================
  // PAUSE RENDERING WHEN CAMPUS IS OFFSCREEN
  // ========================================

  useEffect(() => {
    const container =
      canvasContainerRef.current;

    if (!container) return;

    // Browser compatibility fallback

    if (
      typeof IntersectionObserver ===
      "undefined"
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {

        setIsVisible(
          entry.isIntersecting
        );

      },
      {
        threshold: 0,
      }
    );

    observer.observe(container);

    // Cleanup observer

    return () => {
      observer.disconnect();
    };

  }, []);

  // ========================================
  // RENDER CAMPUS CANVAS
  // ========================================

  return (
    <div
      ref={canvasContainerRef}
      style={{
        width: "100%",
        height: "100%",
      }}
    >
      <Canvas

        // Enable shadows

        shadows

        // Pause rendering when offscreen

        frameloop={
          isVisible ? "always" : "never"
        }

        // Optimized pixel resolution

        dpr={1}

        // Initial camera settings

        camera={{
          position: [0, 2.7, 18],
          fov: 55,
          near: 0.1,
          far: 250,
        }}

        // Optimized WebGL configuration

        gl={{
          antialias: true,
          alpha: false,

          powerPreference:
            "high-performance",

          toneMapping:
            ACESFilmicToneMapping,

          toneMappingExposure: 1,

          outputColorSpace:
            SRGBColorSpace,
        }}

        // WebGL fallback

        fallback={
          <div className="canvas-fallback">
            3D campus is unavailable on this device.
            Continue scrolling to explore SR.
          </div>
        }
      >

        {/* ==================================
            MAIN CAMPUS SCENE
        ================================== */}

        <Suspense fallback={null}>

          <Scene triggerRef={triggerRef} />

          {/* ================================
              DEVELOPMENT-ONLY MONITORING
          ================================ */}

          {import.meta.env.DEV && isVisible && (
            <>
              <Stats />

              <PerformanceMonitor />
            </>
          )}

        </Suspense>

      </Canvas>
    </div>
  );
}