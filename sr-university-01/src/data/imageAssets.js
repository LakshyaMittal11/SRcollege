const BASE = import.meta.env.BASE_URL;

const imageAssets = {
  logo: `${BASE}images/branding/logo.svg`,

  campus: {
    gate: `${BASE}images/campus/gate.webp`,
    garden: `${BASE}images/campus/garden.webp`,
    fountain: `${BASE}images/campus/fountain.webp`,
    building: `${BASE}images/campus/building.webp`,
    corridor: `${BASE}images/campus/corridor.webp`,
    sunset: `${BASE}images/campus/sunset.webp`,
  },

  academics: {
    classroom: `${BASE}images/academics/classroom.webp`,
    library: `${BASE}images/academics/library.webp`,
    laboratory: `${BASE}images/academics/laboratory.webp`,
  },

  departments: {
    anatomy: `${BASE}images/departments/anatomy.webp`,
    physiology: `${BASE}images/departments/physiology.webp`,
    biochemistry: `${BASE}images/departments/biochemistry.webp`,
    clinical: `${BASE}images/departments/clinical.webp`,
  },

  hospital: {
    building: `${BASE}images/hospital/building.webp`,
    emergency: `${BASE}images/hospital/emergency.webp`,
    training: `${BASE}images/hospital/training.webp`,
  },
};

export default imageAssets;