import { gsap } from "./gsap.js";

// ==========================================
// CONFIGURATION
// ==========================================

const CONFIG = {
  desktopParticles: 85,
  mobileParticles: 30,

  desktopCells: 14,
  mobileCells: 5,

  maxDpr: 1.5,

  fps: 30,
};

// ==========================================
// MEDICAL UNIVERSE
// ==========================================

export function initializeMedicalUniverse(section) {

  if (!section) return () => {};

  const canvas =
    section.querySelector(".medical-universe");

  const container =
    section.querySelector(".medical-background");

  if (!canvas || !container) return () => {};

  const ctx = canvas.getContext("2d");

  if (!ctx) return () => {};

  let width = 0;
  let height = 0;
  let dpr = 1;

  let visible = true;
  let disposed = false;

  let running = false;
  let elapsed = 0;
  let lastFrame = 0;

  let particles = [];
  let cells = [];

  const pointer = {
    x: 0,
    y: 0,
  };

  const motionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const mobileQuery = window.matchMedia(
    "(max-width: 768px)"
  );

  const random = gsap.utils.random;

  // ========================================
  // SMOOTH MOUSE MOVEMENT
  // ========================================

  const moveX = gsap.quickTo(
    pointer,
    "x",
    {
      duration: 1.4,
      ease: "power3.out",
    }
  );

  const moveY = gsap.quickTo(
    pointer,
    "y",
    {
      duration: 1.4,
      ease: "power3.out",
    }
  );

  // ========================================
  // CREATE PARTICLES
  // ========================================

  function createParticles() {

    const count = mobileQuery.matches
      ? CONFIG.mobileParticles
      : CONFIG.desktopParticles;

    particles = Array.from(
      { length: count },
      () => ({
        x: random(0, width),
        y: random(0, height),

        radius: random(0.7, 2.2),

        vx: random(-7, 7),
        vy: random(-10, 10),

        opacity: random(0.12, 0.5),

        phase: random(0, Math.PI * 2),
        depth: random(0.2, 1),
      })
    );

  }

  // ========================================
  // CREATE BLOOD CELLS
  // ========================================

  function createCells() {

    const count = mobileQuery.matches
      ? CONFIG.mobileCells
      : CONFIG.desktopCells;

    cells = Array.from(
      { length: count },
      () => ({
        x: random(0, width),
        y: random(0, height),

        radius: random(9, 25),

        rotation: random(0, Math.PI * 2),

        rotationSpeed: random(-0.3, 0.3),

        speed: random(6, 18),

        phase: random(0, Math.PI * 2),

        opacity: random(0.07, 0.18),

        depth: random(0.4, 1),
      })
    );

  }

  // ========================================
  // RESPONSIVE CANVAS
  // ========================================

  function resize() {

    const rect =
      container.getBoundingClientRect();

    width = rect.width;
    height = rect.height;

    dpr = Math.min(
      window.devicePixelRatio || 1,
      CONFIG.maxDpr
    );

    canvas.width =
      Math.max(1, Math.round(width * dpr));

    canvas.height =
      Math.max(1, Math.round(height * dpr));

    ctx.setTransform(
      dpr, 0, 0, dpr, 0, 0
    );

    createParticles();
    createCells();

    drawScene(0);

  }

  // ========================================
  // AMBIENT GLOW
  // ========================================

  function drawGlow(time) {

    const x =
      width * 0.75 +
      Math.sin(time * 0.15) * width * 0.1;

    const y =
      height * 0.3 +
      Math.cos(time * 0.2) * height * 0.08;

    const gradient =
      ctx.createRadialGradient(
        x,
        y,
        0,
        x,
        y,
        Math.max(width, height) * 0.55
      );

    gradient.addColorStop(
      0,
      "rgba(115,127,224,0.15)"
    );

    gradient.addColorStop(
      0.5,
      "rgba(40,52,160,0.05)"
    );

    gradient.addColorStop(
      1,
      "rgba(40,52,160,0)"
    );

    ctx.fillStyle = gradient;

    ctx.fillRect(
      0,
      0,
      width,
      height
    );

  }

  // ========================================
  // GALAXY PARTICLES
  // ========================================

  function drawParticles(time, delta) {

    particles.forEach((particle) => {

      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;

      if (particle.x > width + 10) {
        particle.x = -10;
      }

      if (particle.x < -10) {
        particle.x = width + 10;
      }

      if (particle.y > height + 10) {
        particle.y = -10;
      }

      if (particle.y < -10) {
        particle.y = height + 10;
      }

      const opacity =
        particle.opacity *
        (
          0.65 +
          Math.sin(time * 1.5 + particle.phase)
          * 0.35
        );

      const x =
        particle.x +
        pointer.x * particle.depth;

      const y =
        particle.y +
        pointer.y * particle.depth;

      ctx.beginPath();

      ctx.arc(
        x,
        y,
        particle.radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle =
        `rgba(115,127,224,${opacity})`;

      ctx.fill();

    });

  }

  // ========================================
  // MEDICAL CELL NETWORK
  // ========================================

  function drawConnections() {

    const maxDistance = 100;

    for (let i = 0; i < particles.length; i++) {

      for (
        let j = i + 1;
        j < particles.length;
        j++
      ) {

        const a = particles[i];
        const b = particles[j];

        const ax = a.x + pointer.x * a.depth;
        const ay = a.y + pointer.y * a.depth;

        const bx = b.x + pointer.x * b.depth;
        const by = b.y + pointer.y * b.depth;

        const dx = ax - bx;
        const dy = ay - by;

        const distanceSquared =
          dx * dx + dy * dy;

        if (
          distanceSquared >
          maxDistance * maxDistance
        ) continue;

        const distance =
          Math.sqrt(distanceSquared);

        const opacity =
          (1 - distance / maxDistance) * 0.12;

        ctx.beginPath();

        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);

        ctx.strokeStyle =
          `rgba(115,127,224,${opacity})`;

        ctx.lineWidth = 0.6;

        ctx.stroke();

      }

    }

  }

  // ========================================
  // FLOATING RED BLOOD CELLS
  // ========================================

  function drawBloodCells(time, delta) {

    cells.forEach((cell) => {

      cell.y -= cell.speed * delta;

      cell.rotation +=
        cell.rotationSpeed * delta;

      if (cell.y < -60) {

        cell.y = height + 60;
        cell.x = random(0, width);

      }

      const x =
        cell.x +
        Math.sin(time * 0.6 + cell.phase) * 25 +
        pointer.x * cell.depth;

      const y =
        cell.y +
        pointer.y * cell.depth;

      ctx.save();

      ctx.translate(x, y);

      ctx.rotate(cell.rotation);

      ctx.scale(
        1,
        0.65 + Math.sin(time + cell.phase) * 0.12
      );

      const gradient =
        ctx.createRadialGradient(
          0, 0, cell.radius * 0.15,
          0, 0, cell.radius
        );

      gradient.addColorStop(
        0,
        `rgba(40,52,160,${cell.opacity * 0.2})`
      );

      gradient.addColorStop(
        0.65,
        `rgba(115,127,224,${cell.opacity})`
      );

      gradient.addColorStop(
        1,
        `rgba(40,52,160,${cell.opacity * 0.5})`
      );

      ctx.beginPath();

      ctx.arc(
        0,
        0,
        cell.radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = gradient;

      ctx.fill();

      ctx.beginPath();

      ctx.ellipse(
        0,
        0,
        cell.radius * 0.48,
        cell.radius * 0.3,
        0,
        0,
        Math.PI * 2
      );

      ctx.strokeStyle =
        `rgba(40,52,160,${cell.opacity})`;

      ctx.lineWidth = 1;

      ctx.stroke();

      ctx.restore();

    });

  }

  // ========================================
  // ROTATING DNA DOUBLE HELIX
  // ========================================

  function drawDNA(
    centerX,
    centerY,
    size,
    time,
    phase
  ) {

    ctx.save();

    ctx.translate(
      centerX + pointer.x * 0.6,
      centerY + pointer.y * 0.6
    );

    ctx.rotate(
      Math.sin(time * 0.15 + phase) * 0.15
    );

    const steps = 42;

    const radius = size * 0.22;

    const strandA = [];
    const strandB = [];

    for (let i = 0; i < steps; i++) {

      const angle =
        i * 0.32 +
        time * 0.75 +
        phase;

      const y =
        (i / (steps - 1) - 0.5) * size;

      const x1 =
        Math.sin(angle) * radius;

      const x2 = -x1;

      const depth =
        Math.cos(angle);

      strandA.push({
        x: x1,
        y,
        depth,
      });

      strandB.push({
        x: x2,
        y,
        depth: -depth,
      });

      // DNA connecting bars

      if (i % 2 === 0) {

        ctx.beginPath();

        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);

        ctx.strokeStyle =
          `rgba(115,127,224,${0.12 + Math.abs(depth) * 0.15})`;

        ctx.lineWidth = 1;

        ctx.stroke();

      }

    }

    // Draw both DNA strands

    [strandA, strandB].forEach((strand) => {

      ctx.beginPath();

      strand.forEach((point, index) => {

        if (index === 0) {

          ctx.moveTo(point.x, point.y);

        } else {

          ctx.lineTo(point.x, point.y);

        }

      });

      ctx.strokeStyle =
        "rgba(115,127,224,0.32)";

      ctx.lineWidth = 1.8;

      ctx.stroke();

      // DNA molecules

      strand.forEach((point) => {

        const scale =
          0.8 + (point.depth + 1) * 0.45;

        ctx.beginPath();

        ctx.arc(
          point.x,
          point.y,
          2.4 * scale,
          0,
          Math.PI * 2
        );

        ctx.fillStyle =
          `rgba(40,52,160,${0.15 + (point.depth + 1) * 0.15})`;

        ctx.fill();

      });

    });

    ctx.restore();

  }

  // ========================================
  // LIVE ECG WAVE
  // Decorative animation, not real ECG data
  // ========================================

  function drawECG(time) {

    const baseline = height * 0.82;

    const wavelength = 260;

    const amplitude = mobileQuery.matches
      ? 20
      : 38;

    ctx.beginPath();

    for (let x = 0; x <= width; x += 2) {

      const phase =
        (
          (x - time * 55) % wavelength +
          wavelength
        ) % wavelength;

      let y = baseline;

      if (phase > 90 && phase < 150) {

        const progress =
          (phase - 90) / 60;

        y +=
          Math.sin(progress * Math.PI * 4) *
          Math.sin(progress * Math.PI) *
          amplitude;

      }

      if (x === 0) {

        ctx.moveTo(x, y);

      } else {

        ctx.lineTo(x, y);

      }

    }

    ctx.strokeStyle =
      "rgba(115,127,224,0.22)";

    ctx.lineWidth = 1.4;

    ctx.stroke();

  }

  // ========================================
  // DRAW COMPLETE MEDICAL UNIVERSE
  // ========================================

  function drawScene(delta) {

    if (!width || !height) return;

    ctx.clearRect(
      0,
      0,
      width,
      height
    );

    drawGlow(elapsed);

    drawConnections();

    drawParticles(elapsed, delta);

    drawBloodCells(elapsed, delta);

    const dnaSize =
      Math.min(height * 0.7, 420);

    drawDNA(
      width * 0.08,
      height * 0.35,
      dnaSize,
      elapsed,
      0
    );

    if (!mobileQuery.matches) {

      drawDNA(
        width * 0.92,
        height * 0.65,
        dnaSize * 1.15,
        elapsed,
        Math.PI
      );

    }

    drawECG(elapsed);

  }

  // ========================================
  // OPTIMIZED GSAP TICKER
  // ========================================

  function tick(time) {

    if (
      disposed ||
      !visible ||
      document.hidden ||
      motionQuery.matches
    ) return;

    const delta = time - lastFrame;

    if (delta < 1 / CONFIG.fps) return;

    lastFrame = time;

    const safeDelta =
      Math.min(delta, 0.05);

    elapsed += safeDelta;

    drawScene(safeDelta);

  }

  // ========================================
  // PAUSE OFFSCREEN ANIMATION
  // ========================================

  function syncPlayback() {

    const shouldRun =
      !disposed &&
      visible &&
      !document.hidden &&
      !motionQuery.matches;

    if (shouldRun && !running) {

      running = true;

      lastFrame = gsap.ticker.time;

      gsap.ticker.add(tick);

    } else if (!shouldRun && running) {

      running = false;

      gsap.ticker.remove(tick);

    }

    if (motionQuery.matches) {

      moveX.tween.pause();
      moveY.tween.pause();

      pointer.x = 0;
      pointer.y = 0;

      drawScene(0);

    }

  }

  // ========================================
  // POINTER PARALLAX
  // ========================================

  function handlePointerMove(event) {

    if (
      motionQuery.matches ||
      event.pointerType !== "mouse"
    ) return;

    const x =
      event.clientX / window.innerWidth - 0.5;

    const y =
      event.clientY / window.innerHeight - 0.5;

    moveX(x * 55);
    moveY(y * 35);

  }

  function handlePointerLeave() {

    if (motionQuery.matches) return;

    moveX(0);
    moveY(0);

  }

  // ========================================
  // OBSERVERS
  // ========================================

  const resizeObserver =
    new ResizeObserver(resize);

  resizeObserver.observe(container);

  const visibilityObserver =
    new IntersectionObserver(
      ([entry]) => {

        visible = entry.isIntersecting;

        syncPlayback();

      },
      {
        threshold: 0,
      }
    );

  visibilityObserver.observe(section);

  section.addEventListener(
    "pointermove",
    handlePointerMove,
    { passive: true }
  );

  section.addEventListener(
    "pointerleave",
    handlePointerLeave
  );

  document.addEventListener(
    "visibilitychange",
    syncPlayback
  );

  motionQuery.addEventListener(
    "change",
    syncPlayback
  );

  mobileQuery.addEventListener(
    "change",
    resize
  );

  resize();

  syncPlayback();

  if (import.meta.env.DEV) {

    console.log(
      "LIVING MEDICAL UNIVERSE READY"
    );

  }

  // ========================================
  // CLEANUP
  // ========================================

  return () => {

    if (disposed) return;

    disposed = true;

    gsap.ticker.remove(tick);

    resizeObserver.disconnect();

    visibilityObserver.disconnect();

    moveX.tween.kill();
    moveY.tween.kill();

    section.removeEventListener(
      "pointermove",
      handlePointerMove
    );

    section.removeEventListener(
      "pointerleave",
      handlePointerLeave
    );

    document.removeEventListener(
      "visibilitychange",
      syncPlayback
    );

    motionQuery.removeEventListener(
      "change",
      syncPlayback
    );

    mobileQuery.removeEventListener(
      "change",
      resize
    );

    particles = [];
    cells = [];

    ctx.clearRect(0, 0, width, height);

  };

}