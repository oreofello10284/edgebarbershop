import type { BarberId, Service, TimeRange } from "./types";

export const SHOP_NAME = "Edge Barbershop";
export const SHOP_TAGLINE = "Sharp cuts. Clean lines. Merced, CA.";
export const SHOP_ADDRESS = "731 E Yosemite Ave, Unit H, Merced, CA 95340";
export const SHOP_PHONE = "(209) 349-8524";

export const SERVICES: Service[] = [
  {
    id: "haircut",
    name: "Haircut",
    durationMinutes: 45,
    price: 40,
    description: "Full haircut service — clippers, scissors, and finish.",
  },
  {
    id: "kids",
    name: "Kids Haircut",
    durationMinutes: 30,
    price: 30,
    description: "Ages 1–5 only. Gentle cut for the little ones.",
  },
  {
    id: "haircut-beard",
    name: "Men's Haircut & Beard",
    durationMinutes: 50,
    price: 40,
    description: "Haircut plus beard trim, shape, and lineup.",
  },
  {
    id: "house-call",
    name: "House Call",
    durationMinutes: 60,
    price: 80,
    description: "We come to you. Includes travel within the Merced area.",
  },
];

export const BARBERS: { id: BarberId; name: string }[] = [
  { id: "barber-1", name: "Barber 1" },
  { id: "barber-2", name: "Barber 2" },
  { id: "barber-3", name: "Barber 3" },
  { id: "anyone", name: "Whoever is available" },
];

/** 0 = Sunday … 6 = Saturday */
export const SHOP_HOURS: Record<number, TimeRange[]> = {
  0: [{ start: "19:00", end: "24:00" }],
  1: [
    { start: "00:00", end: "10:00" },
    { start: "11:30", end: "17:00" },
  ],
  2: [{ start: "10:00", end: "17:00" }],
  3: [{ start: "10:00", end: "17:00" }],
  4: [{ start: "10:00", end: "17:00" }],
  5: [{ start: "10:00", end: "17:00" }],
  6: [{ start: "10:00", end: "13:00" }],
};

export const SHOP_HOURS_DISPLAY: { day: string; hours: string }[] = [
  { day: "Saturday", hours: "10:00 AM – 1:00 PM" },
  { day: "Sunday", hours: "7:00 PM – 12:00 AM" },
  { day: "Monday", hours: "12:00 AM – 10:00 AM · 11:30 AM – 5:00 PM" },
  { day: "Tuesday", hours: "10:00 AM – 5:00 PM" },
  { day: "Wednesday", hours: "10:00 AM – 5:00 PM" },
  { day: "Thursday", hours: "10:00 AM – 5:00 PM" },
  { day: "Friday", hours: "10:00 AM – 5:00 PM" },
];

export const SLOT_INTERVAL_MINUTES = 15;
export const BOOKING_DAYS_AHEAD = 28;

export const BARBER_PIN = "bar285012";

export function isOpenDay(dayOfWeek: number): boolean {
  return (SHOP_HOURS[dayOfWeek]?.length ?? 0) > 0;
}

export function getHoursForDay(dayOfWeek: number): TimeRange[] {
  return SHOP_HOURS[dayOfWeek] ?? [];
}
