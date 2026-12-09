import * as THREE from "three";

// ==========================================
// CREATE CANVAS TEXTURE
// ==========================================

function createTexture(draw) {

  const canvas = document.createElement("canvas");

  canvas.width = 1024;
  canvas.height = 1400;

  const ctx = canvas.getContext("2d");

  draw(ctx, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  texture.anisotropy = 4;

  return texture;

}

// ==========================================
// PREMIUM BOOK COVER
// ==========================================

export function createCoverTexture() {

  return createTexture((ctx, w, h) => {

    ctx.fillStyle = "#142b40";
    ctx.fillRect(0, 0, w, h);

    // Leather texture

    let seed = 42;

    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }

    for (let i = 0; i < 45000; i++) {

      ctx.fillStyle =
        `rgba(255,255,255,${random() * 0.045})`;

      ctx.fillRect(
        random() * w,
        random() * h,
        2,
        2
      );

    }

    // Burgundy spine

    ctx.fillStyle = "#651e32";
    ctx.fillRect(0, 0, 115, h);

    // Golden borders

    ctx.strokeStyle = "#d9b875";

    ctx.lineWidth = 7;
    ctx.strokeRect(145, 45, w - 190, h - 90);

    ctx.lineWidth = 2;
    ctx.strokeRect(160, 60, w - 220, h - 120);

    // Decorative corners

    const corners = [
      [180, 80, 0],
      [w - 65, 80, Math.PI / 2],
      [w - 65, h - 80, Math.PI],
      [180, h - 80, -Math.PI / 2],
    ];

    corners.forEach(([x, y, rotation]) => {

      ctx.save();

      ctx.translate(x, y);
      ctx.rotate(rotation);

      ctx.lineWidth = 4;

      ctx.beginPath();
      ctx.moveTo(0, 100);
      ctx.quadraticCurveTo(0, 0, 100, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(15, 65);
      ctx.quadraticCurveTo(70, 70, 65, 15);
      ctx.stroke();

      ctx.restore();

    });

    // Golden title

    ctx.fillStyle = "#e7c88e";

    ctx.textAlign = "center";

    ctx.font = "bold 96px Georgia";

    ctx.fillText("ACADEMICS", 560, 255);

    // Medical emblem

    ctx.strokeStyle = "#e7c88e";
    ctx.lineWidth = 8;

    ctx.beginPath();
    ctx.arc(560, 610, 190, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(560, 610, 170, 0, Math.PI * 2);
    ctx.stroke();

    // Medical cross

    ctx.fillRect(530, 490, 60, 240);
    ctx.fillRect(440, 580, 240, 60);

    // Decorative diamond

    ctx.beginPath();

    ctx.moveTo(560, 375);
    ctx.lineTo(795, 610);
    ctx.lineTo(560, 845);
    ctx.lineTo(325, 610);

    ctx.closePath();
    ctx.stroke();

    // Subtitle

    ctx.font = "54px Georgia";

    ctx.fillText(
      "MEDICAL SCIENCES",
      560,
      1000
    );

    ctx.font = "30px Georgia";

    ctx.fillText(
      "Anatomy • Laboratory",
      560,
      1100
    );

    ctx.fillText(
      "Clinical • Library",
      560,
      1150
    );

    ctx.font = "25px Georgia";

    ctx.fillText(
      "S.R. MEDICAL COLLEGE",
      560,
      1260
    );

    ctx.fillText(
      "& HOSPITAL",
      560,
      1300
    );

  });

}

// ==========================================
// MEDICAL PAGE CONTENT
// ==========================================

export const medicalChapters = [

  {
    number: "01",
    title: "Human Anatomy",
    subtitle: "Understanding Life",
    image: "/images/academics/anatomy.png",
    lines: [
      "Discover the structure of the human body.",
      "Explore organs, tissues and systems.",
      "Build a foundation in medical science.",
    ],
  },

  {
    number: "02",
    title: "Laboratory",
    subtitle: "Science in Practice",
    image: "/images/academics/laboratory.png",
    lines: [
      "Explore science through experimentation.",
      "Develop observation and practical skills.",
      "Transform knowledge into understanding.",
    ],
  },

  {
    number: "03",
    title: "Clinical Learning",
    subtitle: "Knowledge into Action",
    image: "/images/academics/clinical.png",
    lines: [
      "Connect medical knowledge with patient care.",
      "Develop confidence and clinical skills.",
      "Learn with compassion and responsibility.",
    ],
  },

  {
    number: "04",
    title: "Library",
    subtitle: "Beyond the Classroom",
    image: "/images/academics/library.png",
    lines: [
      "Discover new perspectives through reading.",
      "Explore research and medical literature.",
      "Build a habit of lifelong learning.",
    ],
  },

];

// ==========================================
// CREATE MEDICAL PAGE
// ==========================================

export function createPageTexture(chapter) {

  const texture = createTexture((ctx, w, h) => {

    const gradient = ctx.createLinearGradient(
      0, 0, w, 0
    );

    gradient.addColorStop(0, "#d6bd98");
    gradient.addColorStop(0.12, "#f4e6ce");
    gradient.addColorStop(1, "#fff4df");

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#b69b75";
    ctx.lineWidth = 3;

    ctx.strokeRect(55, 55, w - 110, h - 110);

    ctx.textAlign = "center";

    ctx.fillStyle = "#956e59";

    ctx.font = "32px Georgia";

    ctx.fillText(
      `CHAPTER ${chapter.number}`,
      w / 2,
      140
    );

    ctx.fillStyle = "#651e32";

    ctx.font = "bold 64px Georgia";

    ctx.fillText(
      chapter.title,
      w / 2,
      250,
      w - 130
    );

    ctx.font = "italic 40px Georgia";

    ctx.fillText(
      chapter.subtitle,
      w / 2,
      320,
      w - 130
    );

    ctx.fillStyle = "#e1cdb0";

    ctx.fillRect(100, 400, w - 200, 500);

    ctx.fillStyle = "#49392f";

    ctx.font = "29px Georgia";

    chapter.lines.forEach((line, index) => {

      ctx.fillText(
        line,
        w / 2,
        1010 + index * 60,
        w - 150
      );

    });

    ctx.fillStyle = "#956e59";

    ctx.font = "24px Georgia";

    ctx.fillText(
      chapter.number,
      w / 2,
      h - 95
    );

  });

  // Load existing academic image

  const image = new Image();

  image.onload = () => {

    const canvas = texture.image;

    const ctx = canvas.getContext("2d");

    const width = canvas.width - 200;
    const height = 500;

    const scale = Math.max(
      width / image.width,
      height / image.height
    );

    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;

    ctx.save();

    ctx.beginPath();
    ctx.rect(100, 400, width, height);
    ctx.clip();

    ctx.drawImage(
      image,
      100 + (width - drawWidth) / 2,
      400 + (height - drawHeight) / 2,
      drawWidth,
      drawHeight
    );

    ctx.restore();

    texture.needsUpdate = true;

  };

  image.src = chapter.image;

  return texture;

}