import imageAssets from "./imageAssets";

const unsplash = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1920&q=85`;

const campusJourneyData = [
  {
    id: "entrance",
    number: "01",
    label: "WELCOME TO SR",
    title: "Every journey begins somewhere.",
    description:
      "Discover a world where medical education, knowledge and compassion come together.",
    image: imageAssets.campus.gate,
    fallback: unsplash(
      "photo-1562774053-701939374585"
    ),
    position: "center",
    button: "Explore Campus",
    href: "#campus",
  },

  {
    id: "garden",
    number: "02",
    label: "DISCOVER THE CAMPUS",
    title: "A space to grow.",
    description:
      "An environment that encourages curiosity, personal growth and meaningful learning.",
    image: imageAssets.campus.garden,
    fallback: unsplash(
      "photo-1519331379826-f10be5486c6f"
    ),
    position: "center",
    button: "Discover SR",
    href: "#about",
  },

  {
    id: "building",
    number: "03",
    label: "OUR INSTITUTION",
    title: "Knowledge meets purpose.",
    description:
      "Bringing together medical education and healthcare with a commitment to learning.",
    image: imageAssets.campus.building,
    fallback: unsplash(
      "photo-1541339907198-e08756dedf3f"
    ),
    position: "center",
    button: "About Our Institution",
    href: "#about",
  },

  {
    id: "classroom",
    number: "04",
    label: "ACADEMIC EXPERIENCE",
    title: "Beyond the classroom.",
    description:
      "Explore medical knowledge through academic learning, practical understanding and clinical experience.",
    image: imageAssets.academics.classroom,
    fallback: unsplash(
      "photo-1509062522246-3755977927d7"
    ),
    position: "center",
    button: "Explore Academics",
    href: "#academics",
  },

  {
    id: "hospital",
    number: "05",
    label: "HEALTHCARE & COMPASSION",
    title: "Learning to make a difference.",
    description:
      "Connecting medical knowledge with compassionate healthcare and clinical learning.",
    image: imageAssets.hospital.corridor,
    fallback: unsplash(
      "photo-1519494026892-80bbd2d6fd0d"
    ),
    position: "center",
    button: "Explore Hospital",
    href: "#hospital",
  },
];

export default campusJourneyData;