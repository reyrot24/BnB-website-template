import type { Theme } from "./theme";

export type Room = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  /** Price per night (Sun–Thu). */
  basePrice: number;
  /** Optional price per night on Friday & Saturday nights. */
  weekendPrice: number | null;
  maxGuests: number;
  beds: string;
  /** Size in square metres. */
  size: number;
  amenities: string[];
  images: string[];
  featured: boolean;
  /** Inactive rooms are hidden from the public site and cannot be booked. */
  active: boolean;
  order: number;
};

export type ReservationStatus = "pending" | "confirmed" | "cancelled" | "completed";

export type Reservation = {
  id: string;
  /** Human friendly booking reference, e.g. BB-7K2Q9. */
  reference: string;
  roomId: string;
  guestName: string;
  email: string;
  phone: string;
  /** YYYY-MM-DD */
  checkIn: string;
  /** YYYY-MM-DD */
  checkOut: string;
  guests: number;
  notes: string;
  status: ReservationStatus;
  total: number;
  source: "website" | "admin";
  createdAt: string;
};

export type SeasonalRate = {
  id: string;
  name: string;
  /** YYYY-MM-DD, inclusive */
  startDate: string;
  /** YYYY-MM-DD, inclusive */
  endDate: string;
  /** Percentage change applied to the nightly price, e.g. 25 = +25%, -10 = -10%. */
  adjustment: number;
};

export type PricingSettings = {
  currency: string;
  cleaningFee: number;
  /** Percentage, e.g. 10 = 10% */
  taxPercent: number;
  minNights: number;
  seasonalRates: SeasonalRate[];
};

export type GalleryImage = {
  id: string;
  src: string;
  caption: string;
  category: string;
};

export type Testimonial = {
  id: string;
  name: string;
  location: string;
  text: string;
  rating: number;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type SiteSettings = {
  siteName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  checkInTime: string;
  checkOutTime: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutTitle: string;
  aboutText: string;
  aboutImage: string;
  amenities: string[];
  socials: { instagram: string; facebook: string };
  /** Show the floating colour panel on the public site. */
  showThemePanel: boolean;
  theme: Theme;
};

export type AdminAccount = {
  email: string;
  /** scrypt: salt:hash (hex) */
  passwordHash: string;
};

export type Database = {
  version: number;
  settings: SiteSettings;
  pricing: PricingSettings;
  rooms: Room[];
  reservations: Reservation[];
  gallery: GalleryImage[];
  testimonials: Testimonial[];
  messages: Message[];
  admin: AdminAccount;
};

/** Standard return shape for form server actions used with useActionState. */
export type ActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
} | null;
