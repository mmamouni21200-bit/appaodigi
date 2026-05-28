// =============================================
// CONSTANTS DE LA BARBERIA
// =============================================

// Serveis disponibles amb preu i durada
export const SERVICES = [
  {
    id: "haircut",
    name: "Tall de cabell",
    price: 15,
    duration: 30,
    icon: "✂️"
  },
  {
    id: "beard",
    name: "Afaitat i barba",
    price: 12,
    duration: 20,
    icon: "🪒"
  },
  {
    id: "haircut_beard",
    name: "Tall + Barba",
    price: 22,
    duration: 45,
    icon: "💈"
  },
  {
    id: "kids",
    name: "Tall infantil",
    price: 10,
    duration: 20,
    icon: "👦"
  },
  {
    id: "color",
    name: "Color i tint",
    price: 35,
    duration: 60,
    icon: "🎨"
  },
  {
    id: "treatment",
    name: "Tractament capilar",
    price: 25,
    duration: 40,
    icon: "💆"
  }
];

// Barbers disponibles
export const BARBERS = [
  {
    id: "marc",
    name: "Marc Rodríguez",
    specialty: "Especialista en fades i dissenys",
    rating: 4.9,
    avatar: "👨‍🦱"
  },
  {
    id: "pau",
    name: "Pau Martínez",
    specialty: "Expert en barbes i afaitats clàssics",
    rating: 4.8,
    avatar: "👨‍🦰"
  },
  {
    id: "jordi",
    name: "Jordi López",
    specialty: "Colors i tractaments capilars",
    rating: 4.7,
    avatar: "👨"
  }
];

// Horari de la barberia (format 24h)
export const WORKING_HOURS = {
  start: 9,   // 9:00
  end: 20,    // 20:00
  lunchStart: 13,  // 13:00
  lunchEnd: 15     // 15:00
};

// Dies tancats (0=Diumenge, 1=Dilluns... 6=Dissabte)
export const CLOSED_DAYS = [0]; // Tancat els diumenges

// Interval entre cites (en minuts)
export const SLOT_INTERVAL = 30;

// Email de l'administrador
export const ADMIN_EMAIL = "admin@barberia.com"; // Canvia per el teu correu
