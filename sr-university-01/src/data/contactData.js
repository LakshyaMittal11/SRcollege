const contactData = {
  // ==========================================
  // CONTACT INTRODUCTION
  // ==========================================

  introduction: {
    label: "CONNECT WITH US",

    title: "Every journey begins with a conversation.",

    description:
      "Connect with S.R. Medical College & Hospital for admission enquiries, academic information and healthcare services.",
  },

  // ==========================================
  // INSTITUTION INFORMATION
  // ==========================================

  institution: {
    name: "S.R. Medical College & Hospital, Morena",

    description:
      "S.R. Medical College & Hospital is a premier medical education and healthcare institution in Morena, Madhya Pradesh, committed to providing advanced medical care and nurturing the next generation of healthcare professionals.",

    address:
      "Vill. Bandha Post Hetampur, Milestone No. 13, Morena Dholpur Road, NH-44, Morena - 476001, Madhya Pradesh, India",

    phone: "+91-94122 80842",

    email: "info@srmedicalcollege.in",

    website: "https://srmedicalcollege.in/",
  },

  // ==========================================
  // EMERGENCY & AMBULANCE
  // ==========================================

  emergency: {
    title: "Emergency & Ambulance",

    label: "24/7 HELPLINE",

    phone: "+91-73542 50981, 82",

    numbers: [
      "+917354250981",
      "+917354250982",
    ],

    availability: "Available 24 × 7",

    description:
      "Emergency response services are operational round-the-clock for critical clinical cases.",
  },

  // ==========================================
  // CAMPUS LOCATION & GOOGLE MAPS
  // ==========================================

  location: {
    label: "FIND YOUR WAY",

    title: "Campus Location",

    heading: "Your destination. Your future.",

    description:
      "Strategically placed on NH-44 in Morena, MP. Easily accessible by local transit and railways.",

    mapQuery:
      "S.R. Medical College & Hospital, Vill. Bandha Post Hetampur, Milestone No. 13, Morena Dholpur Road, NH-44, Morena - 476001, Madhya Pradesh, India",

    zoom: 15,

    mapButtonText: "Open in Google Maps",

    directionsButtonText: "Get Directions",

    // ========================================
    // TRANSIT INFORMATION
    // ========================================

    transitTitle: "Transit Milestones",

    transitDescription:
      "Check directions and average commute distance details to our medical facility:",

    transitMilestones: [
      {
        id: 1,

        name: "Morena Railway Station",

        type: "train",

        distance: "3.5 KM",

        time: "8 mins",
      },

      {
        id: 2,

        name: "Morena Bus Stand",

        type: "bus",

        distance: "4.2 KM",

        time: "10 mins",
      },

      {
        id: 3,

        name: "Gwalior Airport (GWL)",

        type: "plane",

        distance: "38.0 KM",

        time: "45 mins",
      },
    ],

    transitNote:
      "Distances and travel times are approximate and may vary depending on traffic and route conditions.",
  },

  // ==========================================
  // ENQUIRY FORM SUBJECTS
  // ==========================================

  enquiryTypes: [
    "General Admissions / Courses Inquiry",
    "Admission Enquiry",
    "Academic Information",
    "Hospital Services",
    "Campus Visit",
    "General Enquiry",
  ],
};

export default contactData;