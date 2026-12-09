import {
  gsap,
  ScrollTrigger,
} from "./gsap.js";

// ==========================================
// CHAPTER CONFIGURATION
// ==========================================

const CHAPTERS = [
  {
    id: "home",
    title: "THE BEGINNING",
    color: "#aab5ff",
  },
  {
    id: "about",
    title: "OUR IDENTITY",
    color: "#2834a0",
  },
  {
    id: "vision-mission",
    title: "OUR PURPOSE",
    color: "#d6d9f4",
  },
  {
    id: "journey",
    title: "THE JOURNEY",
    color: "#2834a0",
  },
  {
    id: "courses",
    title: "THE KNOWLEDGE",
    color: "#2834a0",
  },
  {
    id: "departments",
    title: "THE EXPERTISE",
    color: "#aab5ff",
  },
  {
    id: "academics",
    title: "THE DISCOVERY",
    color: "#d6d9f4",
  },
  {
    id: "hospital",
    title: "THE COMPASSION",
    color: "#2834a0",
  },
  {
    id: "admissions",
    title: "THE FUTURE",
    color: "#aab5ff",
  },
  {
    id: "contact",
    title: "THE CONNECTION",
    color: "#2834a0",
  },
];

// ==========================================
// ACTIVE INSTANCE
// ==========================================

let activeCleanup = null;

// ==========================================
// INITIALIZE MEDICAL ENVIRONMENT
// ==========================================

export function initializeMedicalEnvironment(root) {

  if (!root) return () => {};

  activeCleanup?.();

  const canvas =
    root.querySelector(".environment-canvas");

  const ctx =
    canvas?.getContext("2d");

  if (!canvas || !ctx) return () => {};

  const chapterLabel =
    root.querySelector(".environment-chapter");

  const chapterNumber =
    root.querySelector(".rail-chapter");

  const progressFill =
    root.querySelector(".environment-progress-fill");

  const percentage =
    root.querySelector(".environment-percentage");

  const mm = gsap.matchMedia();

  // ==========================================
  // DESKTOP ANIMATION
  // ==========================================

  mm.add(
    "(min-width: 901px) and (prefers-reduced-motion: no-preference)",

    () => {

      let width = 0;
      let height = 0;

      let dpr = 1;

      let elapsed = 0;

      let edgeWidth = 0;

      let currentChapter = -1;

      let previousScroll = window.scrollY;

      let particles = [];

      let running = false;

      let disposed = false;

      let lastPercentage = -1;

      // ======================================
      // ANIMATION STATE
      // ======================================

      const state = {
        mouseX: 0,
        mouseY: 0,
        velocity: 0,
        color: "#aab5ff",
        pulse: 0,
      };

      const clamp = gsap.utils.clamp;

      const random = gsap.utils.random;

      const moveMouseX = gsap.quickTo(
        state,
        "mouseX",
        {
          duration: 0.9,
          ease: "power3.out",
        }
      );

      const moveMouseY = gsap.quickTo(
        state,
        "mouseY",
        {
          duration: 0.9,
          ease: "power3.out",
        }
      );

      const moveVelocity = gsap.quickTo(
        state,
        "velocity",
        {
          duration: 0.65,
          ease: "power3.out",
        }
      );

      const setProgress = gsap.quickSetter(
        progressFill,
        "scaleY"
      );

      // ======================================
      // CREATE MEDICAL PARTICLES
      // ======================================

      function createParticles() {

        const count =
          width > 1600 ? 48 : 28;

        particles = Array.from(
          { length: count },

          (_, index) => ({

            side: index % 2,

            x: random(0, 1),

            y: random(0, height),

            size: random(0.8, 2.5),

            speed: random(8, 22),

            phase: random(
              0,
              Math.PI * 2
            ),

            opacity: random(0.12, 0.4),

          })
        );

      }

      // ======================================
      // RESPONSIVE CANVAS
      // ======================================

      function resize() {

        width =
          document.documentElement.clientWidth;

        height = window.innerHeight;

        dpr = Math.min(
          window.devicePixelRatio || 1,
          1.5
        );

        canvas.width =
          Math.round(width * dpr);

        canvas.height =
          Math.round(height * dpr);

        ctx.setTransform(
          dpr, 0, 0, dpr, 0, 0
        );

        edgeWidth = clamp(
          22,
          110,
          width * 0.045
        );

        createParticles();

      }

      // ======================================
      // COLOR HELPER
      // ======================================

      function getColor(opacity = 1) {

        const [r, g, b] =
          gsap.utils.splitColor(state.color);

        return `rgba(${r}, ${g}, ${b}, ${opacity})`;

      }

      // ======================================
      // DNA HELIX
      // ======================================

      function drawDNA(side) {

        const centerX =
          side === 0
            ? edgeWidth * 0.55
            : width - edgeWidth * 0.55;

        const amplitude =
          edgeWidth * 0.28;

        const spacing = 17;

        const startY = 125;

        const endY = height - 35;

        const points = [];

        const direction =
          side === 0 ? 1 : -1;

        const rotation =
          elapsed * 0.9 * direction;

        for (
          let y = startY;
          y <= endY;
          y += spacing
        ) {

          const phase =
            y * 0.025 + rotation;

          const offset =
            Math.sin(phase) * amplitude;

          const depth =
            Math.cos(phase);

          points.push({

            x1:
              centerX +
              offset +
              state.mouseX * 3,

            x2:
              centerX -
              offset +
              state.mouseX * 3,

            y,

            depth,

          });

        }

        // DNA STRANDS

        for (let strand = 0; strand < 2; strand++) {

          ctx.beginPath();

          points.forEach((point, index) => {

            const x =
              strand === 0
                ? point.x1
                : point.x2;

            if (index === 0) {

              ctx.moveTo(x, point.y);

            } else {

              ctx.lineTo(x, point.y);

            }

          });

          ctx.strokeStyle =
            getColor(0.32);

          ctx.lineWidth = 1;

          ctx.stroke();

        }

        // DNA CONNECTING BARS

        points.forEach((point) => {

          ctx.beginPath();

          ctx.moveTo(
            point.x1,
            point.y
          );

          ctx.lineTo(
            point.x2,
            point.y
          );

          ctx.strokeStyle =
            getColor(0.14);

          ctx.lineWidth = 0.8;

          ctx.stroke();

          // FRONT AND BACK DNA NODES

          const depth =
            (point.depth + 1) / 2;

          ctx.beginPath();

          ctx.arc(
            point.x1,
            point.y,
            1.2 + depth * 1.5,
            0,
            Math.PI * 2
          );

          ctx.fillStyle =
            getColor(0.2 + depth * 0.35);

          ctx.fill();

          ctx.beginPath();

          ctx.arc(
            point.x2,
            point.y,
            1.2 + (1 - depth) * 1.5,
            0,
            Math.PI * 2
          );

          ctx.fillStyle =
            getColor(
              0.2 + (1 - depth) * 0.35
            );

          ctx.fill();

        });

      }

      // ======================================
      // MEDICAL ENERGY WAVES
      // ======================================

      function drawEnergyWave(side) {

        const baseX =
          side === 0
            ? edgeWidth * 0.5
            : width - edgeWidth * 0.5;

        for (let layer = 0; layer < 3; layer++) {

          ctx.beginPath();

          for (
            let y = 120;
            y < height;
            y += 10
          ) {

            const wave =
              Math.sin(
                y * 0.012 +
                elapsed * 0.65 +
                layer * 1.2
              );

            const secondary =
              Math.cos(
                y * 0.005 -
                elapsed * 0.4
              );

            const x =
              baseX +
              wave *
                edgeWidth * 0.18 +
              secondary *
                edgeWidth * 0.08;

            if (y === 120) {

              ctx.moveTo(x, y);

            } else {

              ctx.lineTo(x, y);

            }

          }

          ctx.strokeStyle =
            getColor(0.055 + layer * 0.02);

          ctx.lineWidth = 1;

          ctx.stroke();

        }

      }

      // ======================================
      // FLOATING MEDICAL PARTICLES
      // ======================================

      function drawParticles(delta) {

        const speedMultiplier =
          1 + state.velocity * 0.65;

        particles.forEach((particle) => {

          particle.y -=
            particle.speed *
            delta *
            speedMultiplier;

          if (particle.y < -10) {

            particle.y = height + 10;

          }

          const drift =
            Math.sin(
              elapsed * 0.8 +
              particle.phase
            ) * 5;

          const localX =
            edgeWidth * 0.15 +
            particle.x *
              edgeWidth * 0.7 +
            drift;

          const x =
            particle.side === 0
              ? localX
              : width - localX;

          const pulse =
            0.7 +
            Math.sin(
              elapsed * 1.5 +
              particle.phase
            ) * 0.3;

          ctx.beginPath();

          ctx.arc(
            x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
          );

          ctx.fillStyle =
            getColor(
              particle.opacity * pulse
            );

          ctx.fill();

        });

      }

      // ======================================
      // FLOATING MEDICAL CELLS
      // ======================================

      function drawMedicalCells(side) {

        const centerX =
          side === 0
            ? edgeWidth * 0.5
            : width - edgeWidth * 0.5;

        for (let i = 0; i < 4; i++) {

          const phase =
            elapsed * 0.45 +
            i * 1.8 +
            side;

          const y =
            (
              i * height / 4 +
              height -
              elapsed * 10 % height
            ) % height;

          const x =
            centerX +
            Math.sin(phase) *
              edgeWidth * 0.18;

          const radius =
            Math.min(
              12 + i * 2,
              edgeWidth * 0.2
            );

          ctx.save();

          ctx.translate(x, y);

          ctx.rotate(phase * 0.3);

          ctx.beginPath();

          ctx.ellipse(
            0,
            0,
            radius,
            radius * 0.55,
            0,
            0,
            Math.PI * 2
          );

          ctx.fillStyle =
            getColor(0.035);

          ctx.fill();

          ctx.strokeStyle =
            getColor(0.16);

          ctx.lineWidth = 1;

          ctx.stroke();

          ctx.beginPath();

          ctx.ellipse(
            0,
            0,
            radius * 0.45,
            radius * 0.25,
            0,
            0,
            Math.PI * 2
          );

          ctx.strokeStyle =
            getColor(0.13);

          ctx.stroke();

          ctx.restore();

        }

      }

      // ======================================
      // MEDICAL CROSS
      // ======================================

      function drawMedicalCross(side) {

        const x =
          side === 0
            ? edgeWidth * 0.5
            : width - edgeWidth * 0.5;

        const y =
          height * 0.5 +
          Math.sin(elapsed * 0.7 + side) *
            45;

        const size =
          Math.min(9, edgeWidth * 0.18);

        ctx.save();

        ctx.translate(x, y);

        ctx.rotate(
          Math.sin(elapsed * 0.3) * 0.3
        );

        ctx.beginPath();

        ctx.moveTo(-size, 0);
        ctx.lineTo(size, 0);

        ctx.moveTo(0, -size);
        ctx.lineTo(0, size);

        ctx.strokeStyle =
          getColor(0.35);

        ctx.lineWidth = 1.5;

        ctx.stroke();

        ctx.restore();

      }

      // ======================================
      // SIDE ENERGY GLOW
      // ======================================

      function drawGlow(side) {

        const x =
          side === 0 ? 0 : width;

        const y =
          height * 0.5 +
          Math.sin(elapsed * 0.4) *
            height * 0.15 +
          state.mouseY * 20;

        const radius =
          edgeWidth * 1.1;

        const gradient =
          ctx.createRadialGradient(
            x,
            y,
            0,
            x,
            y,
            radius
          );

        gradient.addColorStop(
          0,
          getColor(
            0.055 + state.pulse * 0.08
          )
        );

        gradient.addColorStop(
          1,
          getColor(0)
        );

        ctx.fillStyle = gradient;

        ctx.fillRect(
          side === 0
            ? 0
            : width - radius,
          0,
          radius,
          height
        );

      }

      // ======================================
      // CHAPTER DETECTION
      // ======================================

      function updateChapter(index) {

        if (
          index === currentChapter ||
          disposed
        ) return;

        currentChapter = index;

        const chapter = CHAPTERS[index];

        if (!chapter) return;

        if (chapterLabel) {

          chapterLabel.textContent =
            chapter.title;

        }

        if (chapterNumber) {

          chapterNumber.textContent =
            String(index + 1).padStart(
              2,
              "0"
            );

        }

        // DYNAMIC COLOR TRANSITION

        gsap.to(state, {

          color: chapter.color,

          duration: 1.1,

          ease: "power2.inOut",

          overwrite: "auto",

        });

        gsap.to(root, {

          color: chapter.color,

          duration: 1.1,

          ease: "power2.inOut",

          overwrite: "auto",

        });

        // CHAPTER ENERGY PULSE

        gsap.fromTo(
          state,

          {
            pulse: 1,
          },

          {
            pulse: 0,

            duration: 1.6,

            ease: "power3.out",

            overwrite: "auto",
          }
        );

      }

      // ======================================
      // CREATE CHAPTER SCROLL TRIGGERS
      // ======================================

      CHAPTERS.forEach((chapter, index) => {

        const element =
          document.getElementById(
            chapter.id
          );

        if (!element) return;

        ScrollTrigger.create({

          id:
            `medical-environment-${chapter.id}`,

          trigger: element,

          start: "top 50%",

          end: "bottom 50%",

          onEnter: () =>
            updateChapter(index),

          onEnterBack: () =>
            updateChapter(index),

          onRefresh: (self) => {

            if (self.isActive) {

              updateChapter(index);

            }

          },

        });

      });

      // ======================================
      // GLOBAL SCROLL PROGRESS
      // ======================================

      function updateProgress() {

        const maxScroll = Math.max(
          1,

          document.documentElement.scrollHeight -
            window.innerHeight
        );

        const progress = clamp(
          0,
          1,
          window.scrollY / maxScroll
        );

        setProgress(progress);

        const value =
          Math.round(progress * 100);

        if (
          percentage &&
          value !== lastPercentage
        ) {

          percentage.textContent =
            String(value).padStart(
              2,
              "0"
            ) + "%";

          lastPercentage = value;

        }

      }

      // ======================================
      // SCROLL VELOCITY
      // ======================================

      function handleScroll() {

        const currentScroll =
          window.scrollY;

        const difference =
          Math.abs(
            currentScroll - previousScroll
          );

        previousScroll = currentScroll;

        moveVelocity(
          clamp(
            0,
            3,
            difference / 18
          )
        );

        updateProgress();

      }

      // ======================================
      // MOUSE INTERACTION
      // ======================================

      function handlePointer(event) {

        if (event.pointerType !== "mouse") {

          return;

        }

        moveMouseX(
          event.clientX / width * 2 - 1
        );

        moveMouseY(
          event.clientY / height * 2 - 1
        );

      }

      function resetPointer() {

        moveMouseX(0);

        moveMouseY(0);

      }

      // ======================================
      // GSAP TICKER
      // ======================================

      function render(time, deltaTime) {

        if (disposed || document.hidden) {

          return;

        }

        const delta =
          Math.min(
            deltaTime / 1000,
            0.05
          );

        elapsed +=
          delta *
          (1 + state.velocity * 0.3);

        // SMOOTH VELOCITY DECAY

        state.velocity *=
          Math.exp(-delta * 3);

        ctx.clearRect(
          0,
          0,
          width,
          height
        );

        // LEFT MEDICAL ENVIRONMENT

        drawGlow(0);

        drawEnergyWave(0);

        drawDNA(0);

        drawMedicalCells(0);

        drawMedicalCross(0);

        // RIGHT MEDICAL ENVIRONMENT

        drawGlow(1);

        drawEnergyWave(1);

        drawDNA(1);

        drawMedicalCells(1);

        drawMedicalCross(1);

        // FLOATING PARTICLES

        drawParticles(delta);

      }

      // ======================================
      // START / STOP RENDERING
      // ======================================

      function startRendering() {

        if (
          running ||
          disposed ||
          document.hidden
        ) return;

        gsap.ticker.add(render);

        running = true;

      }

      function stopRendering() {

        if (!running) return;

        gsap.ticker.remove(render);

        running = false;

      }

      // ======================================
      // VISIBILITY OPTIMIZATION
      // ======================================

      function handleVisibility() {

        if (document.hidden) {

          stopRendering();

        } else {

          previousScroll =
            window.scrollY;

          startRendering();

        }

      }

      // ======================================
      // INITIALIZE
      // ======================================

      resize();

      if (currentChapter === -1) {

        updateChapter(0);

      }

      updateProgress();

      startRendering();

      // ======================================
      // EVENT LISTENERS
      // ======================================

      window.addEventListener(
        "resize",
        resize,
        { passive: true }
      );

      window.addEventListener(
        "scroll",
        handleScroll,
        { passive: true }
      );

      window.addEventListener(
        "pointermove",
        handlePointer,
        { passive: true }
      );

      window.addEventListener(
        "blur",
        resetPointer
      );

      document.addEventListener(
        "visibilitychange",
        handleVisibility
      );

      ScrollTrigger.addEventListener(
        "refresh",
        updateProgress
      );

      if (import.meta.env.DEV) {

        console.log(
          "GLOBAL MEDICAL ENVIRONMENT READY"
        );

      }

      // ======================================
      // CLEANUP
      // ======================================

      return () => {

        disposed = true;

        stopRendering();

        window.removeEventListener(
          "resize",
          resize
        );

        window.removeEventListener(
          "scroll",
          handleScroll
        );

        window.removeEventListener(
          "pointermove",
          handlePointer
        );

        window.removeEventListener(
          "blur",
          resetPointer
        );

        document.removeEventListener(
          "visibilitychange",
          handleVisibility
        );

        ScrollTrigger.removeEventListener(
          "refresh",
          updateProgress
        );

        moveMouseX.tween.kill();

        moveMouseY.tween.kill();

        moveVelocity.tween.kill();

        gsap.killTweensOf(state);

        gsap.killTweensOf(root);

        ctx.clearRect(
          0,
          0,
          width,
          height
        );

        root.style.removeProperty(
          "color"
        );

      };

    }
  );

  // ==========================================
  // GLOBAL CLEANUP
  // ==========================================

  function cleanup() {

    mm.revert();

    if (activeCleanup === cleanup) {

      activeCleanup = null;

    }

  }

  activeCleanup = cleanup;

  return cleanup;

}