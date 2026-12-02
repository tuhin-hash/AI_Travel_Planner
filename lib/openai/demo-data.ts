import {
  DayItinerary,
  TripFormInput,
  TripItinerary,
} from "@/types/trip";

interface DestinationTemplate {
  country: string;
  areas: string[];
  attractions: Array<{
    name: string;
    description: string;
    category: "attraction" | "culture" | "nature" | "relaxation" | "shopping";
    location: string;
  }>;
  restaurants: Array<{
    name: string;
    cuisine: string;
    description: string;
    location: string;
  }>;
  stays: Array<{
    name: string;
    tier: "Budget" | "Mid-range" | "Luxury";
    area: string;
    description: string;
  }>;
  transport: Array<{ mode: string; details: string; estimatedCost: string }>;
  tips: string[];
}

const DESTINATION_TEMPLATES: Record<string, DestinationTemplate> = {
  goa: {
    country: "India",
    areas: ["North Goa (Anjuna & Vagator)", "Old Goa & Fontainhas", "South Goa (Palolem & Agonda)"],
    attractions: [
      {
        name: "Fontainhas Latin Quarter Walk",
        description: "Stroll past pastel-colored Portuguese colonial villas, art galleries, and heritage bakeries.",
        category: "culture",
        location: "Fontainhas, Panaji",
      },
      {
        name: "Chapora Fort Sunset Viewpoint",
        description: "Panoramic coastal views overlooking Vagator Beach and the Arabian Sea.",
        category: "attraction",
        location: "Chapora, North Goa",
      },
      {
        name: "Palolem Beach Cove",
        description: "Crescent-shaped palm-fringed bay ideal for calm swimming and kayaking.",
        category: "relaxation",
        location: "Palolem, Canacona",
      },
      {
        name: "Basilica of Bom Jesus",
        description: "UNESCO World Heritage baroque church showcasing 16th-century architecture.",
        category: "culture",
        location: "Old Goa",
      },
      {
        name: "Anjuna Flea & Spice Market",
        description: "Browse handmade crafts, coastal apparel, and regional Goan spices.",
        category: "shopping",
        location: "Anjuna, North Goa",
      },
      {
        name: "Cabo de Rama Cliffside",
        description: "Quiet historic fort ruins with dramatic ocean cliffs and coastal breeze.",
        category: "nature",
        location: "Canacona, South Goa",
      },
    ],
    restaurants: [
      {
        name: "Artjuna Garden Cafe",
        cuisine: "Mediterranean & Bakery",
        description: "Open-air garden cafe known for fresh sourdough, smoothie bowls, and cold brew.",
        location: "Anjuna",
      },
      {
        name: "Gunpowder",
        cuisine: "South Indian & Goan",
        description: "Heritage courtyard dining serving regional coastal curries and appams.",
        location: "Assagao",
      },
      {
        name: "Fisherman's Wharf",
        cuisine: "Goan Seafood",
        description: "Riverside dining with Goan fish curry, cafreal, and live acoustic evenings.",
        location: "Cavelossim",
      },
      {
        name: "Viva Panjim",
        cuisine: "Traditional Goan-Portuguese",
        description: "Family-run heritage home kitchen in the heart of Fontainhas.",
        location: "Fontainhas, Panaji",
      },
    ],
    stays: [
      {
        name: "Assagao Boutique Guesthouse",
        tier: "Budget",
        area: "Assagao",
        description: "Clean, leafy guesthouse minutes from Anjuna and Vagator beaches.",
      },
      {
        name: "Siolim Heritage Villa",
        tier: "Mid-range",
        area: "Siolim",
        description: "Restored Indo-Portuguese courtyard stay with pool and breakfast.",
      },
      {
        name: "Agonda Cliffside Retreat",
        tier: "Luxury",
        area: "Agonda, South Goa",
        description: "Private ocean-view cottages with direct beach access and spa.",
      },
    ],
    transport: [
      {
        mode: "Scooter / Compact Car Rental",
        details: "Most flexible way to explore North and South Goa beaches at your own pace.",
        estimatedCost: "Estimated 10–15% of local transport budget",
      },
      {
        mode: "GoaMiles App Taxis",
        details: "Metered app-based cabs for airport transfers and inter-district rides.",
        estimatedCost: "Moderate per-ride estimate",
      },
    ],
    tips: [
      "Group North Goa and South Goa on separate days to avoid 90+ minute cross-state drives.",
      "Carry light cotton clothing, reef-safe sunscreen, and a valid driver's license if renting a scooter.",
      "Book popular Assagao and Panaji dinner spots a day ahead during peak winter weekends.",
    ],
  },
  paris: {
    country: "France",
    areas: ["Le Marais & Île de la Cité", "Louvre & Saint-Germain", "Montmartre & Eiffel Tower"],
    attractions: [
      {
        name: "Louvre Museum",
        description: "Explore the Denon and Richelieu wings focusing on Renaissance and classical sculpture.",
        category: "culture",
        location: "Rue de Rivoli, 1st Arr.",
      },
      {
        name: "Montmartre & Sacré-Cœur",
        description: "Hilltop cobblestone streets, artist squares at Place du Tertre, and city panoramas.",
        category: "attraction",
        location: "Montmartre, 18th Arr.",
      },
      {
        name: "Jardin du Luxembourg",
        description: "Manicured Parisian gardens ideal for a relaxed afternoon coffee and people-watching.",
        category: "relaxation",
        location: "6th Arrondissement",
      },
      {
        name: "Musée d'Orsay",
        description: "Beaux-Arts railway station housing iconic Impressionist masterpieces.",
        category: "culture",
        location: "Left Bank, 7th Arr.",
      },
      {
        name: "Le Marais Boutiques & Place des Vosges",
        description: "Historic aristocratic square surrounded by independent galleries and concept stores.",
        category: "shopping",
        location: "Le Marais, 4th Arr.",
      },
      {
        name: "Seine Riverfront Promenade",
        description: "Golden-hour walk from Pont Alexandre III toward the Eiffel Tower.",
        category: "nature",
        location: "Quai Branly, 7th Arr.",
      },
    ],
    restaurants: [
      {
        name: "Du Pain et des Idées",
        cuisine: "French Boulangerie",
        description: "Celebrated historic bakery famous for pistachio-chocolate escargot pastries.",
        location: "10th Arrondissement",
      },
      {
        name: "Bistrot Paul Bert",
        cuisine: "Classic French Bistro",
        description: "Traditional Parisian bistro offering seasonal steak frites and soufflé.",
        location: "11th Arrondissement",
      },
      {
        name: "L'As du Fallafel",
        cuisine: "Mediterranean Street Food",
        description: "Bustling Marais staple for quick, flavorful pita wraps.",
        location: "Rue des Rosiers, Le Marais",
      },
      {
        name: "Café de Flore",
        cuisine: "Parisian Cafe",
        description: "Iconic Saint-Germain terrace for morning café crème and croissants.",
        location: "Boulevard Saint-Germain",
      },
    ],
    stays: [
      {
        name: "Hôtel Bastille Boutique",
        tier: "Budget",
        area: "11th Arrondissement",
        description: "Compact, modern rooms with quick Metro access to central Paris.",
      },
      {
        name: "Maison Saint-Germain",
        tier: "Mid-range",
        area: "6th Arrondissement",
        description: "Walkable Left Bank hotel near cafés, bookshops, and the Seine.",
      },
      {
        name: "Pavillon de la Reine",
        tier: "Luxury",
        area: "Place des Vosges, Le Marais",
        description: "Ivy-clad courtyard luxury hotel steps from historic galleries.",
      },
    ],
    transport: [
      {
        mode: "Paris Metro & RER (Navigo Easy)",
        details: "Fastest way to hop between arrondissements; load multi-ride tickets.",
        estimatedCost: "Low daily per-person estimate",
      },
      {
        mode: "Walking",
        details: "Central Paris neighborhoods are compact and best experienced on foot.",
        estimatedCost: "Free",
      },
    ],
    tips: [
      "Group nearby arrondissements together each day to minimize Metro transfers.",
      "Reserve major museum time slots online in advance to avoid long queues.",
      "Carry a reusable water bottle—Paris has free sparkling and still water fountains citywide.",
    ],
  },
};

function buildGenericTemplate(destination: string): DestinationTemplate {
  return {
    country: "Featured Destination",
    areas: [
      `${destination} Historic Center`,
      `${destination} Waterfront & Cultural District`,
      `${destination} Scenic Overlook & Markets`,
    ],
    attractions: [
      {
        name: `${destination} Old Town Heritage Walk`,
        description: `Guided self-paced walk through the historic core, plazas, and architecture of ${destination}.`,
        category: "culture",
        location: `Central ${destination}`,
      },
      {
        name: `${destination} Main Botanical & City Park`,
        description: `Lush green space for a relaxed morning stroll and local atmosphere.`,
        category: "nature",
        location: `Park District, ${destination}`,
      },
      {
        name: `${destination} Panoramic Sunset Viewpoint`,
        description: `Scenic overlook offering sweeping views of the skyline and surrounding landscape.`,
        category: "attraction",
        location: `Highland View, ${destination}`,
      },
      {
        name: `${destination} National Art & History Museum`,
        description: `Curated exhibits covering regional heritage, art, and craftsmanship.`,
        category: "culture",
        location: `Museum Quarter, ${destination}`,
      },
      {
        name: `${destination} Artisan Bazaar & Market Street`,
        description: `Lively pedestrian street with local crafts, souvenirs, and street snacks.`,
        category: "shopping",
        location: `Market Square, ${destination}`,
      },
      {
        name: `${destination} Evening Promenade`,
        description: `Relaxed evening walk along the main waterfront or illuminated boulevard.`,
        category: "relaxation",
        location: `Promenade, ${destination}`,
      },
    ],
    restaurants: [
      {
        name: `Morning Roast & Bakery ${destination}`,
        cuisine: "Artisan Cafe & Bakery",
        description: "Freshly brewed coffee, pastries, and hearty breakfast plates.",
        location: `Central ${destination}`,
      },
      {
        name: `The Local Table ${destination}`,
        cuisine: "Regional Specialties",
        description: "Beloved neighborhood bistro serving authentic local dishes.",
        location: `Old Town, ${destination}`,
      },
      {
        name: `Skyline Kitchen & Grill`,
        cuisine: "Contemporary & Local",
        description: "Warm evening dining with regional favorites and vegetarian options.",
        location: `Cultural District, ${destination}`,
      },
    ],
    stays: [
      {
        name: `${destination} Central Boutique Hostel & Rooms`,
        tier: "Budget",
        area: "City Center",
        description: "Clean, well-connected rooms within walking distance of transit.",
      },
      {
        name: `Hotel Lumina ${destination}`,
        tier: "Mid-range",
        area: "Cultural District",
        description: "Comfortable modern hotel with breakfast and concierge support.",
      },
      {
        name: `The Grand Horizon ${destination}`,
        tier: "Luxury",
        area: "Premier Waterfront",
        description: "Full-service luxury stay with spa, rooftop dining, and panoramic views.",
      },
    ],
    transport: [
      {
        mode: "Public Transit / Metro / Bus",
        details: `Reliable and budget-friendly way to move between ${destination} neighborhoods.`,
        estimatedCost: "Low daily estimate",
      },
      {
        mode: "Rideshare / Local Taxis",
        details: "Convenient for airport transfers and late-evening returns.",
        estimatedCost: "Moderate per-ride estimate",
      },
    ],
    tips: [
      `Cluster activities in the same district of ${destination} each day to save transit time.`,
      "Keep a 10–15% buffer in your budget for spontaneous local experiences and tips.",
      "Verify live opening hours and ticket availability on official venue pages before heading out.",
    ],
  };
}

export function generateDemoItinerary(input: TripFormInput): TripItinerary {
  const key = input.destination.trim().toLowerCase().split(",")[0];
  const template = DESTINATION_TEMPLATES[key] ?? buildGenericTemplate(input.destination);

  // Respect total budget cleanly: target ~88% of user's budget so there's a realistic buffer
  const targetSpend = Math.round(input.budget * 0.88);
  const accommodation = Math.round(targetSpend * 0.36);
  const food = Math.round(targetSpend * 0.24);
  const transportation = Math.round(targetSpend * 0.14);
  const activities = Math.round(targetSpend * 0.15);
  const shopping = Math.round(targetSpend * 0.06);
  const miscellaneous = Math.max(
    0,
    targetSpend - (accommodation + food + transportation + activities + shopping)
  );

  const estimatedTotalCost =
    accommodation + food + transportation + activities + shopping + miscellaneous;
  const remainingBudget = Math.round(input.budget - estimatedTotalCost);

  const perDayBase = Math.floor(estimatedTotalCost / input.days);
  const lastDayExpense =
    estimatedTotalCost - perDayBase * Math.max(0, input.days - 1);
  const perMealBreakfast = Math.round((food / input.days) * 0.22);
  const perMealLunch = Math.round((food / input.days) * 0.35);
  const perMealDinner = Math.round((food / input.days) * 0.43);
  const perActivityCost = Math.round((activities / input.days) / 3);

  const days: DayItinerary[] = Array.from({ length: input.days }, (_, idx) => {
    const dayNum = idx + 1;
    const area = template.areas[idx % template.areas.length];
    const attrA = template.attractions[(idx * 2) % template.attractions.length];
    const attrB = template.attractions[(idx * 2 + 1) % template.attractions.length];
    const attrC = template.attractions[(idx * 2 + 2) % template.attractions.length];

    const bfast = template.restaurants[0];
    const lunch = template.restaurants[(idx + 1) % template.restaurants.length];
    const dinner = template.restaurants[(idx + 2) % template.restaurants.length];

    return {
      dayNumber: dayNum,
      dayTitle:
        dayNum === 1
          ? `Arrival & ${area.split("(")[0].trim()} Discovery`
          : dayNum === input.days
          ? `Farewell Stroll & Local Treasures`
          : `Exploring ${area.split("(")[0].trim()}`,
      area,
      morning: [
        {
          id: `demo-d${dayNum}-m1`,
          name: attrA.name,
          description: attrA.description,
          category: attrA.category,
          startTime: "09:30 AM",
          duration: "2 hrs",
          estimatedCost: perActivityCost,
          location: attrA.location,
          mapsQuery: `${attrA.name}, ${input.destination}`,
        },
      ],
      afternoon: [
        {
          id: `demo-d${dayNum}-a1`,
          name: attrB.name,
          description: attrB.description,
          category: attrB.category,
          startTime: "02:15 PM",
          duration: "2.5 hrs",
          estimatedCost: perActivityCost,
          location: attrB.location,
          mapsQuery: `${attrB.name}, ${input.destination}`,
        },
      ],
      evening: [
        {
          id: `demo-d${dayNum}-e1`,
          name: attrC.name,
          description: attrC.description,
          category: attrC.category,
          startTime: "05:45 PM",
          duration: "1.5 hrs",
          estimatedCost: Math.max(0, perActivityCost - Math.round(perActivityCost * 0.3)),
          location: attrC.location,
          mapsQuery: `${attrC.name}, ${input.destination}`,
        },
      ],
      meals: {
        breakfast: {
          name: bfast.name,
          cuisine: bfast.cuisine,
          description: bfast.description,
          estimatedCost: perMealBreakfast,
          location: bfast.location,
          mapsQuery: `${bfast.name}, ${input.destination}`,
        },
        lunch: {
          name: lunch.name,
          cuisine: lunch.cuisine,
          description: lunch.description,
          estimatedCost: perMealLunch,
          location: lunch.location,
          mapsQuery: `${lunch.name}, ${input.destination}`,
        },
        dinner: {
          name: dinner.name,
          cuisine: dinner.cuisine,
          description: dinner.description,
          estimatedCost: perMealDinner,
          location: dinner.location,
          mapsQuery: `${dinner.name}, ${input.destination}`,
        },
      },
      estimatedDailyExpense: dayNum === input.days ? lastDayExpense : perDayBase,
      travelNotes: `Pace is kept relaxed around ${area}. Allow 20–30 minutes between stops and confirm local venue hours before visiting.`,
    };
  });

  const perNightBase = Math.round(accommodation / Math.max(1, input.days));

  const styleSummary =
    input.travelStyles.length > 0
      ? input.travelStyles.slice(0, 3).join(", ")
      : "Balanced sightseeing & local food";

  return {
    tripTitle: `${input.days}-Day ${input.destination} ${styleSummary} Escape`,
    destination: input.destination,
    country: template.country,
    overview: `A thoughtfully paced ${input.days}-day sample itinerary for ${input.travelers} ${
      input.travelers === 1 ? "traveler" : "travelers"
    } in ${input.destination}, clustering nearby neighborhoods each day and balancing ${styleSummary.toLowerCase()} with dining and downtime.`,
    highlights: template.attractions.slice(0, 4).map((a) => a.name),
    bestTravelTips: template.tips,
    currency: input.currency,
    totalBudget: input.budget,
    estimatedTotalCost,
    remainingBudget,
    budgetSummary: `Sample estimate allocates ~88% of your ${input.currency} ${input.budget.toLocaleString()} budget across stays, meals, transit, and activities, leaving a ${input.currency} ${remainingBudget.toLocaleString()} cushion. All figures are estimates, not live bookings.`,
    budgetBreakdown: {
      accommodation,
      food,
      transportation,
      activities,
      shopping,
      miscellaneous,
    },
    accommodationSuggestions: template.stays.map((s) => ({
      ...s,
      estimatedPerNight:
        s.tier === "Budget"
          ? Math.round(perNightBase * 0.65)
          : s.tier === "Mid-range"
          ? perNightBase
          : Math.round(perNightBase * 1.55),
      mapsQuery: `${s.name}, ${input.destination}`,
    })),
    transportationRecommendations: template.transport,
    days,
    isDemo: true,
    provider: "demo",
    model: "local-demo-template",
    disclaimer:
      "Demo Mode: Sample itinerary generated locally without OpenAI API. Costs are illustrative estimates—verify live prices, availability, and opening hours before booking.",
  };
}

export function generateDemoDay(
  input: TripFormInput,
  dayNumber: number,
  currentArea?: string
): DayItinerary {
  const full = generateDemoItinerary(input);
  const matched = full.days.find((d) => d.dayNumber === dayNumber) ?? full.days[0];
  return {
    ...matched,
    dayNumber,
    dayTitle: `Refreshed Day ${dayNumber}: ${currentArea || matched.area}`,
    travelNotes: `Regenerated in Demo Mode with an alternative pacing around ${
      currentArea || matched.area
    }.`,
  };
}
