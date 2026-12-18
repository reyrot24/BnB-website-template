import { addDays, todayIso } from "./dates";
import { DEFAULT_THEME } from "./theme";
import type { Database, Reservation, Room } from "./types";

const img = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

/**
 * Demo content used the first time the app starts (or after "Reset demo data"
 * in the admin settings). Replace freely — it's all editable from the dashboard.
 */
export function createSeed(passwordHash: string): Database {
  const today = todayIso();

  const rooms: Room[] = [
    {
      id: "room-garden",
      slug: "garden-suite",
      name: "The Garden Suite",
      shortDescription: "A bright suite opening straight onto the rose garden.",
      description:
        "Our most-loved room. French doors open onto a private patio in the rose garden, where breakfast can be served on warm mornings. Inside you'll find a king-size bed dressed in linen, a reading nook by the window and a spacious bathroom with a walk-in rain shower.",
      basePrice: 145,
      weekendPrice: 165,
      maxGuests: 3,
      beds: "1 King + 1 Single",
      size: 38,
      amenities: ["Private patio", "Rain shower", "Garden view", "Free Wi‑Fi", "Coffee machine", "Air conditioning"],
      images: [img("1631049307264-da0ec9d70304"), img("1618773928121-c32242e63f39"), img("1584132967334-10e028bd69f7")],
      featured: true,
      active: true,
      order: 1,
    },
    {
      id: "room-olive",
      slug: "olive-room",
      name: "Olive Room",
      shortDescription: "Calm, cosy and perfect for couples.",
      description:
        "Named after the old olive tree outside its window, this quiet double is decorated in soft greens and natural wood. A queen bed, blackout curtains and a deep bath make it the perfect hideaway after a day exploring.",
      basePrice: 110,
      weekendPrice: 125,
      maxGuests: 2,
      beds: "1 Queen",
      size: 24,
      amenities: ["Bathtub", "Tree view", "Free Wi‑Fi", "Tea & coffee", "Blackout curtains"],
      images: [img("1505693416388-ac5ce068fe85"), img("1595576508898-0ad5c879a061")],
      featured: true,
      active: true,
      order: 2,
    },
    {
      id: "room-loft",
      slug: "terrace-loft",
      name: "Terrace Loft",
      shortDescription: "Open-plan loft with a sun terrace and valley views.",
      description:
        "Set across the top floor, the loft features high beamed ceilings, a lounge with a sofa bed and a large private terrace looking out over the valley. Ideal for small families or friends travelling together.",
      basePrice: 175,
      weekendPrice: 199,
      maxGuests: 4,
      beds: "1 King + Sofa bed",
      size: 52,
      amenities: ["Private terrace", "Valley view", "Lounge area", "Free Wi‑Fi", "Smart TV", "Mini fridge"],
      images: [img("1502672260266-1c1ef2d93688"), img("1493809842364-78817add7ffb"), img("1600585154340-be6161a56a0c")],
      featured: true,
      active: true,
      order: 3,
    },
    {
      id: "room-attic",
      slug: "cozy-attic",
      name: "Cozy Attic",
      shortDescription: "Snug room under the eaves — great value.",
      description:
        "Tucked under the original oak beams, the attic room is small but full of character, with a skylight for stargazing and everything you need for a restful night.",
      basePrice: 85,
      weekendPrice: null,
      maxGuests: 2,
      beds: "1 Double",
      size: 18,
      amenities: ["Skylight", "Free Wi‑Fi", "Tea & coffee", "Shower"],
      images: [img("1522771739844-6a9f6d5f14af"), img("1540518614846-7eded433c457")],
      featured: false,
      active: true,
      order: 4,
    },
    {
      id: "room-cottage",
      slug: "family-cottage",
      name: "Family Cottage",
      shortDescription: "A self-contained cottage with kitchen and living room.",
      description:
        "Our separate stone cottage sleeps up to five, with a fully equipped kitchen, a bright living room and a private garden. Perfect for longer stays and families with little ones — a crib and high chair are available on request.",
      basePrice: 210,
      weekendPrice: 240,
      maxGuests: 5,
      beds: "1 King + 2 Singles + Crib",
      size: 65,
      amenities: ["Full kitchen", "Private garden", "Washing machine", "Free parking", "Free Wi‑Fi", "Smart TV"],
      images: [img("1564078516393-cf04bd966897"), img("1556909114-f6e7ad7d3136"), img("1484154218962-a197022b5858")],
      featured: false,
      active: true,
      order: 5,
    },
  ];

  const r = (
    n: number,
    roomId: string,
    guestName: string,
    inOffset: number,
    nights: number,
    status: Reservation["status"],
    total: number,
    guests = 2,
  ): Reservation => ({
    id: `res-seed-${n}`,
    reference: `BB-DEMO${n}`,
    roomId,
    guestName,
    email: `${guestName.split(" ")[0].toLowerCase()}@example.com`,
    phone: "+1 555 0100",
    checkIn: addDays(today, inOffset),
    checkOut: addDays(today, inOffset + nights),
    guests,
    notes: "",
    status,
    total,
    source: n % 3 === 0 ? "admin" : "website",
    createdAt: new Date(Date.now() - (20 - n) * 86_400_000).toISOString(),
  });

  const reservations: Reservation[] = [
    r(1, "room-garden", "Emma Thompson", -12, 3, "completed", 489),
    r(2, "room-olive", "Lucas Martin", -6, 2, "completed", 247),
    r(3, "room-loft", "Sofia Rossi", -2, 4, "confirmed", 812, 4),
    r(4, "room-garden", "James Walker", 1, 3, "confirmed", 512),
    r(5, "room-attic", "Aiko Tanaka", 2, 2, "pending", 196),
    r(6, "room-cottage", "The Novak Family", 5, 7, "confirmed", 1689, 5),
    r(7, "room-olive", "Hannah Becker", 9, 2, "pending", 272),
    r(8, "room-loft", "Daniel Kim", 14, 3, "confirmed", 641, 3),
    r(9, "room-garden", "Olivia Brown", 20, 5, "cancelled", 820),
  ];

  return {
    version: 1,
    settings: {
      siteName: "Casa Oliva",
      tagline: "Bed & Breakfast",
      email: "hello@casaoliva.example",
      phone: "+1 (555) 010-2030",
      address: "12 Olive Lane, Green Valley",
      checkInTime: "15:00",
      checkOutTime: "11:00",
      heroTitle: "Slow mornings, warm welcomes",
      heroSubtitle:
        "A family-run bed & breakfast in the heart of the valley — five individually designed rooms, homemade breakfast and a garden made for doing nothing at all.",
      heroImage: img("1596394516093-501ba68a0ba6", 2000),
      aboutTitle: "A home away from home",
      aboutText:
        "We restored this 19th-century farmhouse with love and opened our doors to guests in 2015. Every morning we bake fresh bread, pick fruit from the orchard and set out a breakfast table that guests still write to us about.\n\nWhether you're here to hike, taste local wines or simply rest, we'll help you make the most of your stay.",
      aboutImage: img("1445019980597-93fa8acb246c", 1400),
      amenities: [
        "Homemade breakfast",
        "Free Wi‑Fi",
        "Free parking",
        "Garden & terrace",
        "Bike rental",
        "Local tours",
      ],
      socials: { instagram: "https://instagram.com", facebook: "https://facebook.com" },
      showThemePanel: true,
      theme: DEFAULT_THEME,
    },
    pricing: {
      currency: "USD",
      cleaningFee: 25,
      taxPercent: 8,
      minNights: 1,
      seasonalRates: [
        {
          id: "season-summer",
          name: "Summer high season",
          startDate: `${today.slice(0, 4)}-07-01`,
          endDate: `${today.slice(0, 4)}-08-31`,
          adjustment: 20,
        },
        {
          id: "season-winter",
          name: "Winter low season",
          startDate: `${today.slice(0, 4)}-01-07`,
          endDate: `${today.slice(0, 4)}-02-28`,
          adjustment: -15,
        },
      ],
    },
    rooms,
    reservations,
    gallery: [
      { id: "g1", src: img("1596394516093-501ba68a0ba6"), caption: "Mountain mornings", category: "Views" },
      { id: "g2", src: img("1445019980597-93fa8acb246c"), caption: "The roof terrace", category: "House" },
      { id: "g3", src: img("1631049307264-da0ec9d70304"), caption: "Garden Suite", category: "Rooms" },
      { id: "g4", src: img("1533777857889-4be7c70b33f7"), caption: "Breakfast is served", category: "Breakfast" },
      { id: "g5", src: img("1500382017468-9049fed747ef"), caption: "Sunset over the fields", category: "Views" },
      { id: "g6", src: img("1502672260266-1c1ef2d93688"), caption: "Terrace Loft", category: "Rooms" },
      { id: "g7", src: img("1495474472287-4d71bcdd2085"), caption: "Fresh coffee", category: "Breakfast" },
      { id: "g8", src: img("1571896349842-33c89424de2d"), caption: "Evening by the pool", category: "House" },
      { id: "g9", src: img("1505693416388-ac5ce068fe85"), caption: "Olive Room", category: "Rooms" },
      { id: "g10", src: img("1414235077428-338989a2e8c0"), caption: "Dinner on the terrace", category: "Breakfast" },
      { id: "g11", src: img("1506905925346-21bda4d32df4"), caption: "Hiking nearby", category: "Views" },
      { id: "g12", src: img("1493809842364-78817add7ffb"), caption: "Living space", category: "House" },
    ],
    testimonials: [
      {
        id: "t1",
        name: "Claire & Tom",
        location: "London, UK",
        text: "The most relaxing weekend we've had in years. The breakfast alone is worth the trip — and the hosts made us feel like family.",
        rating: 5,
      },
      {
        id: "t2",
        name: "Marco B.",
        location: "Milan, Italy",
        text: "Beautiful rooms, spotless and full of character. The Terrace Loft has the best view in the valley.",
        rating: 5,
      },
      {
        id: "t3",
        name: "Jenny L.",
        location: "Toronto, Canada",
        text: "Perfect base for exploring. Great local tips, comfy beds and the quietest nights we've ever had.",
        rating: 4,
      },
    ],
    messages: [
      {
        id: "m1",
        name: "Peter Hall",
        email: "peter@example.com",
        subject: "Dogs allowed?",
        body: "Hi! We'd love to stay in the Family Cottage next month. Is it okay to bring our (very well behaved) dog?",
        read: false,
        createdAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
      },
      {
        id: "m2",
        name: "Grace Liu",
        email: "grace@example.com",
        subject: "Late arrival",
        body: "We're arriving around 22:00 on our check-in day — is self check-in possible?",
        read: true,
        createdAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
      },
    ],
    admin: { email: "admin@example.com", passwordHash },
  };
}
