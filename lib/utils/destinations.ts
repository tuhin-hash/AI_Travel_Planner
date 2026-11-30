import { Currency, TravelStyle } from "@/types/trip";

export interface DestinationInfo {
  slug: string;
  name: string;
  country: string;
  region: string;
  shortDescription: string;
  startingBudget: number;
  currency: Currency;
  recommendedDays: number;
  bestTime: string;
  image: string;
  tags: TravelStyle[];
  highlights: string[];
}

export const FEATURED_DESTINATIONS: DestinationInfo[] = [
  {
    slug: "goa",
    name: "Goa",
    country: "India",
    region: "South Asia",
    shortDescription:
      "Sun-drenched beaches, Portuguese heritage quarters, spice plantations, and vibrant coastal cafes.",
    startingBudget: 18000,
    currency: "INR",
    recommendedDays: 4,
    bestTime: "Nov – Feb",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
    tags: ["Beaches", "Relaxation", "Food", "Culture"],
    highlights: [
      "Fontainhas Latin Quarter",
      "Palolem & Agonda Beaches",
      "Chapora Fort Sunset",
      "Goan Seafood Shacks",
    ],
  },
  {
    slug: "bali",
    name: "Bali",
    country: "Indonesia",
    region: "Southeast Asia",
    shortDescription:
      "Emerald rice terraces, cliffside sea temples, surf breaks, and tranquil wellness retreats in Ubud.",
    startingBudget: 950,
    currency: "USD",
    recommendedDays: 6,
    bestTime: "Apr – Oct",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    tags: ["Nature", "Beaches", "Relaxation", "Culture"],
    highlights: [
      "Tegallalang Rice Terraces",
      "Uluwatu Cliff Temple",
      "Nusa Penida Coastline",
      "Ubud Sacred Monkey Forest",
    ],
  },
  {
    slug: "paris",
    name: "Paris",
    country: "France",
    region: "Europe",
    shortDescription:
      "Timeless boulevards, world-class art museums, neighborhood boulangeries, and Seine riverfront walks.",
    startingBudget: 1450,
    currency: "EUR",
    recommendedDays: 5,
    bestTime: "Apr – Jun, Sep – Oct",
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
    tags: ["Culture", "History", "Food", "Shopping"],
    highlights: [
      "Louvre & Musée d'Orsay",
      "Montmartre & Sacré-Cœur",
      "Le Marais Cafes",
      "Eiffel Tower & Trocadéro",
    ],
  },
  {
    slug: "tokyo",
    name: "Tokyo",
    country: "Japan",
    region: "East Asia",
    shortDescription:
      "Neon-lit Shibuya crossings, centuries-old Shinto shrines, Michelin-starred ramen, and tranquil gardens.",
    startingBudget: 1600,
    currency: "USD",
    recommendedDays: 6,
    bestTime: "Mar – May, Oct – Nov",
    image:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80",
    tags: ["Culture", "Food", "Shopping", "Adventure"],
    highlights: [
      "Senso-ji Temple in Asakusa",
      "Shibuya Sky & Harajuku",
      "Tsukiji Outer Market",
      "Meiji Jingu Shrine",
    ],
  },
  {
    slug: "manali",
    name: "Manali",
    country: "India",
    region: "Himalayas",
    shortDescription:
      "Snow-dusted Himalayan peaks, pine-fringed valleys, Solang adventure trails, and cozy mountain cafes.",
    startingBudget: 15000,
    currency: "INR",
    recommendedDays: 5,
    bestTime: "Oct – Jun",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
    tags: ["Adventure", "Nature", "Relaxation", "Budget travel"],
    highlights: [
      "Solang Valley & Atal Tunnel",
      "Old Manali Riverside Cafes",
      "Hadimba Devi Temple",
      "Jogini Waterfall Trek",
    ],
  },
  {
    slug: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    region: "Middle East",
    shortDescription:
      "Futuristic skyline icons, golden desert dunes, traditional souks, and luxury waterfront dining.",
    startingBudget: 1300,
    currency: "USD",
    recommendedDays: 4,
    bestTime: "Nov – Mar",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    tags: ["Luxury", "Shopping", "Adventure", "Food"],
    highlights: [
      "Burj Khalifa & Downtown",
      "Al Fahidi Historical District",
      "Desert Safari at Sunset",
      "Dubai Marina & Palm Jumeirah",
    ],
  },
  {
    slug: "santorini",
    name: "Santorini",
    country: "Greece",
    region: "Europe",
    shortDescription:
      "Whitewashed cliffside villages, caldera sunsets in Oia, volcanic beaches, and Aegean seafood.",
    startingBudget: 1400,
    currency: "EUR",
    recommendedDays: 4,
    bestTime: "May – Oct",
    image:
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80",
    tags: ["Relaxation", "Beaches", "Food", "Luxury"],
    highlights: [
      "Oia Sunset Caldera Walk",
      "Fira to Imerovigli Trail",
      "Red Beach & Akrotiri",
      "Ammoudi Bay Taverna",
    ],
  },
  {
    slug: "kyoto",
    name: "Kyoto",
    country: "Japan",
    region: "East Asia",
    shortDescription:
      "Bamboo groves, vermilion torii gates, historic geisha districts, and serene tea houses.",
    startingBudget: 1350,
    currency: "USD",
    recommendedDays: 4,
    bestTime: "Mar – May, Nov",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    tags: ["Culture", "History", "Nature", "Food"],
    highlights: [
      "Fushimi Inari Taisha",
      "Arashiyama Bamboo Grove",
      "Gion & Pontocho Alley",
      "Kiyomizu-dera Temple",
    ],
  },
];

export const DESTINATION_SUGGESTIONS: string[] = [
  "Goa, India",
  "Bali, Indonesia",
  "Paris, France",
  "Tokyo, Japan",
  "Manali, India",
  "Dubai, UAE",
  "Santorini, Greece",
  "Kyoto, Japan",
  "London, United Kingdom",
  "New York, USA",
  "Singapore",
  "Bangkok, Thailand",
  "Jaipur, India",
  "Udaipur, India",
  "Leh-Ladakh, India",
  "Rishikesh, India",
  "Barcelona, Spain",
  "Rome, Italy",
  "Zurich, Switzerland",
  "Sydney, Australia",
];

export function getDestinationImage(destinationName: string): string {
  const lower = destinationName.toLowerCase();
  const match = FEATURED_DESTINATIONS.find(
    (d) =>
      lower.includes(d.name.toLowerCase()) ||
      lower.includes(d.country.toLowerCase())
  );
  if (match) return match.image;

  return "https://images.unsplash.com/photo-1488085061387-422e29b40080?auto=format&fit=crop&w=1200&q=80";
}
