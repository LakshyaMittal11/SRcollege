import { gsap } from "./gsap.js";

// ==========================================
// LIVING MEDICAL BACKGROUND ENGINE
// ==========================================

export function createFooterWaveEngine(canvas) {

  if (!canvas) return null;

  const ctx = canvas.getContext("2d");

  if (!ctx) return null;

  const TAU = Math.PI * 2;

  let width = 0;
  let height = 0;
  let dpr = 1;

  let time = 0;
  let running = false;
  let destroyed = false;

  let particles = [];

  const state = {
    speed: 1,
    energy: 0.5,
    pointerX: 0,
    pointerY: 0,
  };

  const clampSpeed = gsap.utils.clamp(
    0.5,
    3.5
  );

  const normalizeVelocity =
    gsap.utils.normalize(0, 3500);

  const calculateSpeed = gsap.utils.pipe(

    Math.abs,

    normalizeVelocity,

    gsap.utils.clamp(0, 1),

    gsap.utils.mapRange(0, 1, 1, 3.5)

  );

  // ==========================================
  // PARTICLE GENERATION
  // ==========================================

  function createParticles() {

    const count = width < 768 ? 35 : 85;

    particles = Array.from(
      { length: count },
      () => ({

        x: Math.random() * width,

        y: Math.random() * height,

        radius: gsap.utils.random(
          0.6,
          2.2
        ),

        speed: gsap.utils.random(
          0.08,
          0.35
        ),

        opacity: gsap.utils.random(
          0.15,
          0.65
        ),

        phase: Math.random() * TAU,

      })
    );

  }

  // ==========================================
  // RESPONSIVE CANVAS
  // ==========================================

  function resize() {

    if (destroyed) return;

    width = canvas.clientWidth;

    height = canvas.clientHeight;

    dpr = Math.min(
      window.devicePixelRatio || 1,
      1.5
    );

    canvas.width = Math.round(
      width * dpr
    );

    canvas.height = Math.round(
      height * dpr
    );

    ctx.setTransform(
      dpr, 0, 0, dpr, 0, 0
    );

    createParticles();

    render();

  }

  // ==========================================
  // BACKGROUND GLOW
  // ==========================================

  function drawGlow() {

    const x =
      width * 0.65 +
      state.pointerX * 40;

    const y =
      height * 0.35 +
      state.pointerY * 40;

    const radius = Math.max(
      width,
      height
    ) * 0.65;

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
      `rgba(75, 90, 220, ${
        0.15 + state.energy * 0.08
      })`
    );

    gradient.addColorStop(
      0.5,
      "rgba(40, 52, 160, 0.08)"
    );

    gradient.addColorStop(
      1,
      "rgba(8, 11, 48, 0)"
    );

    ctx.fillStyle = gradient;

    ctx.fillRect(
      0,
      0,
      width,
      height
    );

  }

  // ==========================================
  // LIVING DNA DOUBLE HELIX
  // ==========================================

  function drawDNA() {

    const centerY = height * 0.28;

    const amplitude = Math.min(
      width * 0.075,
      90
    );

    const frequency = 0.012;

    const offset = time * 0.65;

    // DNA connecting bonds

    for (
      let x = -30;
      x < width + 30;
      x += 24
    ) {

      const angle =
        x * frequency + offset;

      const y1 =
        centerY +
        Math.sin(angle) * amplitude;

      const y2 =
        centerY +
        Math.sin(angle + Math.PI) *
        amplitude;

      const depth =
        (Math.cos(angle) + 1) / 2;

      ctx.beginPath();

      ctx.moveTo(x, y1);

      ctx.lineTo(x, y2);

      ctx.strokeStyle =
        `rgba(170, 181, 255, ${
          0.04 + depth * 0.15
        })`;

      ctx.lineWidth = 1;

      ctx.stroke();

      // DNA molecular points

      ctx.beginPath();

      ctx.arc(
        x,
        y1,
        1.2 + depth * 1.8,
        0,
        TAU
      );

      ctx.fillStyle =
        "rgba(170,181,255,0.35)";

      ctx.fill();

      ctx.beginPath();

      ctx.arc(
        x,
        y2,
        1.2 + (1 - depth) * 1.8,
        0,
        TAU
      );

      ctx.fillStyle =
        "rgba(115,127,224,0.4)";

      ctx.fill();

    }

    // Two continuous DNA strands

    for (
      let strand = 0;
      strand < 2;
      strand++
    ) {

      ctx.beginPath();

      for (
        let x = -20;
        x <= width + 20;
        x += 5
      ) {

        const y =
          centerY +
          Math.sin(
            x * frequency +
            offset +
            strand * Math.PI
          ) * amplitude;

        if (x === -20) {

          ctx.moveTo(x, y);

        } else {

          ctx.lineTo(x, y);

        }

      }

      ctx.strokeStyle = strand === 0

        ? "rgba(170,181,255,0.25)"

        : "rgba(115,127,224,0.22)";

      ctx.lineWidth = 1.6;

      ctx.stroke();

    }

  }

  // ==========================================
  // FLOWING ENERGY WAVES
  // ==========================================

  function drawWaves() {

    const waveCount =
      width < 768 ? 3 : 6;

    for (
      let i = 0;
      i < waveCount;
      i++
    ) {

      ctx.beginPath();

      for (
        let x = 0;
        x <= width;
        x += 8
      ) {

        const y =

          height * 0.72 +

          i * 16 +

          Math.sin(
            x * 0.006 +
            time * 0.5 +
            i * 0.35
          ) * 35 +

          Math.cos(
            x * 0.003 -
            time * 0.25
          ) * 20;

        if (x === 0) {

          ctx.moveTo(x, y);

        } else {

          ctx.lineTo(x, y);

        }

      }

      ctx.strokeStyle =
        `rgba(115,127,224,${
          0.04 + i * 0.012
        })`;

      ctx.lineWidth = 1;

      ctx.stroke();

    }

  }

  // ==========================================
  // FLOATING MEDICAL PARTICLES
  // ==========================================

  function drawParticles(delta = 0) {

    particles.forEach((particle) => {

      particle.y -=

        particle.speed *
        delta *
        state.speed;

      particle.x +=

        Math.sin(
          time + particle.phase
        ) * 0.12 * delta;

      if (particle.y < -10) {

        particle.y = height + 10;

      }

      if (particle.x < -10) {

        particle.x = width + 10;

      }

      if (particle.x > width + 10) {

        particle.x = -10;

      }

      const pulse =

        0.65 +

        Math.sin(
          time + particle.phase
        ) * 0.35;

      ctx.beginPath();

      ctx.arc(

        particle.x,

        particle.y,

        particle.radius,

        0,

        TAU

      );

      ctx.fillStyle =
        `rgba(170,181,255,${
          particle.opacity * pulse
        })`;

      ctx.fill();

    });

  }

  // ==========================================
  // MOVING MEDICAL HEARTBEAT
  // ==========================================

  function drawHeartbeat() {

    const centerY = height * 0.48;

    const cycleWidth = 320;

    const travel =

      (time * 35) % cycleWidth;

    const points = [

      [0, 0],

      [65, 0],

      [80, -8],

      [95, 0],

      [115, 0],

      [125, 18],

      [140, -42],

      [155, 30],

      [170, 0],

      [195, 0],

      [210, -10],

      [230, 0],

      [320, 0],

    ];

    ctx.beginPath();

    for (

      let start = -cycleWidth - travel;

      start < width;

      start += cycleWidth

    ) {

      points.forEach(
        ([x, y], index) => {

          if (index === 0) {

            ctx.moveTo(
              start + x,
              centerY + y
            );

          } else {

            ctx.lineTo(
              start + x,
              centerY + y
            );

          }

        }
      );

    }

    ctx.strokeStyle =
      "rgba(170,181,255,0.12)";

    ctx.lineWidth = 1.2;

    ctx.stroke();

  }

  // ==========================================
  // RENDER ENGINE
  // ==========================================

  function render(delta = 0) {

    if (
      destroyed ||
      !width ||
      !height
    ) return;

    ctx.clearRect(
      0,
      0,
      width,
      height
    );

    drawGlow();

    drawWaves();

    drawDNA();

    drawHeartbeat();

    drawParticles(delta);

  }

  // ==========================================
  // GSAP TICKER
  // ==========================================

  function tick() {

    const delta = Math.min(
      gsap.ticker.deltaRatio(60),
      2
    );

    time +=

      0.016 *
      delta *
      clampSpeed(state.speed);

    render(delta);

  }

  // ==========================================
  // SCROLL VELOCITY RESPONSE
  // ==========================================

  function setVelocity(velocity) {

    gsap.to(state, {

      speed: calculateSpeed(velocity),

      energy: Math.min(
        Math.abs(velocity) / 2500,
        1
      ),

      duration: 0.6,

      overwrite: "auto",

      ease: "power3.out",

    });

  }

  function setPointer(x, y) {

    gsap.to(state, {

      pointerX: x,

      pointerY: y,

      duration: 1,

      overwrite: "auto",

      ease: "power3.out",

    });

  }

  // ==========================================
  // PERFORMANCE CONTROL
  // ==========================================

  function start() {

    if (running || destroyed) return;

    running = true;

    gsap.ticker.add(tick);

  }

  function stop() {

    running = false;

    gsap.ticker.remove(tick);

    gsap.killTweensOf(state);

    state.speed = 1;

    state.energy = 0.5;

  }

  const resizeObserver =
    new ResizeObserver(resize);

  resizeObserver.observe(canvas);

  resize();

  // ==========================================
  // CLEANUP
  // ==========================================

  function destroy() {

    if (destroyed) return;

    stop();

    destroyed = true;

    resizeObserver.disconnect();

    ctx.clearRect(
      0,
      0,
      width,
      height
    );

    particles = [];

  }

  return {

    start,

    stop,

    resize,

    setVelocity,

    setPointer,

    destroy,

  };

}