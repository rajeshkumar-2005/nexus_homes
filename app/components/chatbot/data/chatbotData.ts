import type { ChatbotQuestion } from "../types/chatbot";

// Welcome message
export const welcomeMessage =
  "Hello! Welcome to our property assistant. How can I help you today?";

// Initial three questions
export const initialQuestions: [string, string, string] = [
  "P1",
  "PR1",
  "V1",
];

// Complete question bank
export const chatbotData: Record<string, ChatbotQuestion> = {

  // ==========================================
  // CATEGORY 1: PROPERTY DISCOVERY
  // ==========================================

  P1: {
    id: "P1",
    category: "property",
    question: "What properties are available?",
    answer:
      "We specialize in residential plots, commercial plots and agricultural lands, with other properties depending on availability.",
    nextQuestions: ["P2", "P3", "S1"],
    actions: [
      { type: "view-properties", label: "Explore Properties" },
    ],
  },

  P2: {
    id: "P2",
    category: "property",
    question: "Do you offer residential plots?",
    answer:
      "Residential plots are our primary focus. Available plot sizes, locations and prices can be found in our property listings.",
    nextQuestions: ["P4", "L1", "PR1"],
  },

  P3: {
    id: "P3",
    category: "property",
    question: "Do you offer commercial plots?",
    answer:
      "We deal with commercial plots suitable for permitted commercial activities, depending on availability.",
    nextQuestions: ["P5", "P6", "D1"],
  },

  P4: {
    id: "P4",
    category: "property",
    question: "Are agricultural lands available?",
    answer:
      "Agricultural lands are among our property categories. Please check our current listings or contact our team for availability.",
    nextQuestions: ["P6", "S2", "V1"],
  },

  P5: {
    id: "P5",
    category: "property",
    question: "Do you sell houses and apartments?",
    answer:
      "Selected houses, apartments and villas may be available depending on our current property inventory.",
    nextQuestions: ["P2", "L1", "V1"],
  },

  P6: {
    id: "P6",
    category: "property",
    question: "How can I view all properties?",
    answer:
      "You can explore our property listings and filter properties based on category, location, budget and availability.",
    nextQuestions: ["P1", "P4", "V1"],
    actions: [
      { type: "view-properties", label: "View All Properties" },
    ],
  },

  // ==========================================
  // CATEGORY 2: PLOT SPECIFICATIONS
  // ==========================================

  S1: {
    id: "S1",
    category: "specifications",
    question: "What plot sizes are available?",
    answer:
      "Plot sizes vary depending on the project. Please check individual property listings for available sizes.",
    nextQuestions: ["S2", "S3", "S4"],
  },

  S2: {
    id: "S2",
    category: "specifications",
    question: "What are the plot dimensions?",
    answer:
      "Plot dimensions include the length, width and total area. The exact measurements are provided in the property details when available.",
    nextQuestions: ["S1", "S4", "PR2"],
  },

  S3: {
    id: "S3",
    category: "specifications",
    question: "What facing directions are available?",
    answer:
      "Plot facing directions vary by layout and availability. Check the individual property details for the facing direction.",
    nextQuestions: ["S4", "S1", "D1"],
  },

  S4: {
    id: "S4",
    category: "specifications",
    question: "What is the road width?",
    answer:
      "Road width varies depending on the property and layout. You can check the property specifications or contact our team for exact measurements.",
    nextQuestions: ["S3", "L4", "V4"],
  },

  // ==========================================
  // CATEGORY 3: PRICING AND PAYMENT
  // ==========================================

  PR1: {
    id: "PR1",
    category: "pricing",
    question: "What are the property prices?",
    answer:
      "Property prices depend on location, category, size and availability. Please explore our listings or contact our sales team for current pricing.",
    nextQuestions: ["PR2", "PR3", "PR4"],
    actions: [
      { type: "view-properties", label: "Check Property Prices" },
    ],
  },

  PR2: {
    id: "PR2",
    category: "pricing",
    question: "What is the price per square foot?",
    answer:
      "The price per square foot varies depending on the property and its location. Refer to the selected property listing for the applicable price.",
    nextQuestions: ["PR3", "S1", "PR5"],
  },

  PR3: {
    id: "PR3",
    category: "pricing",
    question: "Are there any additional charges?",
    answer:
      "Additional charges may depend on the property and transaction. Contact our team for a detailed quotation covering all applicable charges.",
    nextQuestions: ["PR5", "PR4", "V5"],
  },

  PR4: {
    id: "PR4",
    category: "pricing",
    question: "Are EMI or instalment options available?",
    answer:
      "Loan assistance and instalment options depend on the property, company policy and lender eligibility. Our sales team can provide applicable details.",
    nextQuestions: ["PR5", "PR1", "V5"],
  },

  PR5: {
    id: "PR5",
    category: "pricing",
    question: "What is the booking amount?",
    answer:
      "The booking amount depends on the selected property and booking conditions. Please contact our sales team for confirmed details and written terms.",
    nextQuestions: ["PR1", "PR3", "V5"],
    actions: [
      { type: "enquiry", label: "Enquire Now" },
    ],
  },

  // ==========================================
  // CATEGORY 4: LOCATION
  // ==========================================

  L1: {
    id: "L1",
    category: "location",
    question: "Where are your properties located?",
    answer:
      "Our property locations are listed on the website. Explore the available projects to find a suitable location.",
    nextQuestions: ["L2", "L3", "L4"],
  },

  L2: {
    id: "L2",
    category: "location",
    question: "Can I see the property on Google Maps?",
    answer:
      "You can access the property location through the map link on the property details page, wherever a verified location is available.",
    nextQuestions: ["L1", "L4", "V1"],
  },

  L3: {
    id: "L3",
    category: "location",
    question: "What facilities are available nearby?",
    answer:
      "Nearby facilities may include schools, colleges, hospitals, shops and transport services. These facilities vary by property location.",
    nextQuestions: ["L2", "L4", "V1"],
  },

  L4: {
    id: "L4",
    category: "location",
    question: "How is the road and transport connectivity?",
    answer:
      "Road access and transport connectivity depend on the property location. Check the property details or visit the site to understand the surroundings.",
    nextQuestions: ["L3", "S4", "V1"],
  },

  // ==========================================
  // CATEGORY 5: DOCUMENTATION
  // ==========================================

  D1: {
    id: "D1",
    category: "documentation",
    question: "What documents are available for the properties?",
    answer:
      "Available documents depend on the property and may include ownership records, Patta, Encumbrance Certificate and relevant approvals.",
    nextQuestions: ["D2", "D3", "D4"],
  },

  D2: {
    id: "D2",
    category: "documentation",
    question: "Is Patta available?",
    answer:
      "Patta availability depends on the selected property. Contact our team to request the applicable land records for verification.",
    nextQuestions: ["D3", "D5", "D1"],
  },

  D3: {
    id: "D3",
    category: "documentation",
    question: "Is an Encumbrance Certificate available?",
    answer:
      "Please contact our team for the relevant Encumbrance Certificate and other available property documentation.",
    nextQuestions: ["D2", "D5", "D1"],
  },

  D4: {
    id: "D4",
    category: "documentation",
    question: "Are the properties approved?",
    answer:
      "Approval requirements and status vary by property. Please check the verified approval details of the selected project and request independent verification.",
    nextQuestions: ["D5", "D1", "V4"],
  },

  D5: {
    id: "D5",
    category: "documentation",
    question: "Can I verify documents before purchasing?",
    answer:
      "You can request available property documents for independent legal verification before making a purchase decision.",
    nextQuestions: ["D4", "V4", "V5"],
    actions: [
      { type: "enquiry", label: "Request Documents" },
    ],
  },

  // ==========================================
  // CATEGORY 6: CUSTOMER SUPPORT
  // ==========================================

  V1: {
    id: "V1",
    category: "customer-support",
    question: "How can I book a site visit?",
    answer:
      "You can submit a site visit request by selecting a property, preferred date and time. Our team will contact you to confirm the visit.",
    nextQuestions: ["V2", "V3", "V4"],
    actions: [
      { type: "site-visit", label: "Request Site Visit" },
    ],
  },

  V2: {
    id: "V2",
    category: "customer-support",
    question: "Can I choose my preferred visit date?",
    answer:
      "Yes. You can request your preferred date and time. The appointment will be confirmed based on availability.",
    nextQuestions: ["V3", "V1", "V6"],
  },

  V3: {
    id: "V3",
    category: "customer-support",
    question: "Can I visit on weekends?",
    answer:
      "Weekend visits depend on property and staff availability. Submit a visit request so our team can confirm a suitable time.",
    nextQuestions: ["V2", "V4", "V6"],
  },

  V4: {
    id: "V4",
    category: "customer-support",
    question: "What can I check during a site visit?",
    answer:
      "You can inspect the property dimensions, boundaries, road access, surroundings and available facilities. You can also request relevant property information.",
    nextQuestions: ["D1", "V1", "V5"],
  },

  V5: {
    id: "V5",
    category: "customer-support",
    question: "How can I enquire about a property?",
    answer:
      "Submit an enquiry with your name, contact number and interested property. Our sales team will contact you to provide further assistance.",
    nextQuestions: ["V6", "PR1", "V1"],
    actions: [
      { type: "enquiry", label: "Submit Enquiry" },
    ],
  },

  V6: {
    id: "V6",
    category: "customer-support",
    question: "How can I contact your sales team?",
    answer:
      "You can contact our sales team through our official phone number, WhatsApp or website enquiry form.",
    nextQuestions: ["V5", "V1", "P1"],
    actions: [
      { type: "whatsapp", label: "WhatsApp Us" },
      { type: "call", label: "Call Us" },
    ],
  },
};