export type AppointmentStatus = "pending" | "confirmed" | "cancelled";

export type ServiceId = "haircut" | "kids" | "haircut-beard" | "house-call";

export type BarberId = "barber-1" | "barber-2" | "barber-3" | "anyone";

export interface Service {
  id: ServiceId;
  name: string;
  durationMinutes: number;
  price: number;
  description: string;
}

export interface TimeRange {
  /** 24-hour format, e.g. "10:00" */
  start: string;
  /** 24-hour format; use "24:00" for midnight end */
  end: string;
}

export interface Appointment {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  serviceId: ServiceId;
  barberId?: BarberId;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
}

export type ContactQuestionStatus = "open" | "answered";

export interface ContactQuestion {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ContactQuestionStatus;
  answer?: string;
  createdAt: string;
  answeredAt?: string;
}
