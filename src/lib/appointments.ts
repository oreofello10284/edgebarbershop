import { promises as fs } from "fs";
import path from "path";
import {
  addDays,
  addMinutes,
  format,
  isBefore,
  isSameDay,
  parse,
  setHours,
  setMinutes,
  startOfDay,
} from "date-fns";
import {
  BARBERS,
  getHoursForDay,
  isOpenDay,
  SERVICES,
  SLOT_INTERVAL_MINUTES,
} from "./constants";
import type { Appointment, AppointmentStatus, BarberId, ServiceId } from "./types";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "edgebarbershop-data")
  : path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "appointments.json");

async function ensureDataFile(): Promise<Appointment[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Appointment[];
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf-8");
    return [];
  }
}

async function saveAppointments(appointments: Appointment[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(appointments, null, 2), "utf-8");
}

export async function getAppointments(): Promise<Appointment[]> {
  return ensureDataFile();
}

export async function getAppointmentsByDate(date: string): Promise<Appointment[]> {
  const all = await ensureDataFile();
  return all.filter((a) => a.date === date && a.status !== "cancelled");
}

export async function createAppointment(
  data: Omit<Appointment, "id" | "status" | "createdAt">
): Promise<Appointment> {
  const all = await ensureDataFile();
  const booked = all.filter((a) => a.date === data.date && a.status !== "cancelled");
  const serviceDuration = getServiceDuration(data.serviceId);
  const appointmentStart = parse(
    `${data.date} ${data.time}`,
    "yyyy-MM-dd HH:mm",
    new Date()
  );
  const appointmentEnd = addMinutes(appointmentStart, serviceDuration);
  const barberId = data.barberId ?? "anyone";

  if (!hasBarberCapacity(booked, appointmentStart, appointmentEnd, barberId)) {
    throw new Error("This time slot is already booked for that barber.");
  }

  const appointment: Appointment = {
    ...data,
    id: crypto.randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  all.push(appointment);
  await saveAppointments(all);
  return appointment;
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<Appointment | null> {
  const all = await ensureDataFile();
  const index = all.findIndex((a) => a.id === id);
  if (index === -1) return null;
  all[index] = { ...all[index], status };
  await saveAppointments(all);
  return all[index];
}

function getServiceDuration(serviceId: ServiceId): number {
  return SERVICES.find((s) => s.id === serviceId)?.durationMinutes ?? 30;
}

const BOOKABLE_BARBER_IDS = BARBERS.filter((barber) => barber.id !== "anyone").map(
  (barber) => barber.id
);

function parseTimeOnDate(date: Date, timeStr: string): Date {
  const [h, m] = timeStr.split(":").map(Number);
  return setMinutes(setHours(date, h), m);
}

function rangeEndDate(date: Date, end: string): Date {
  if (end === "24:00") {
    return addDays(startOfDay(date), 1);
  }
  return parseTimeOnDate(date, end);
}

function overlaps(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

function appointmentOverlapsSlot(
  appointment: Appointment,
  slotStart: Date,
  slotEnd: Date
): boolean {
  const apptDuration = getServiceDuration(appointment.serviceId);
  const apptStart = parse(
    `${appointment.date} ${appointment.time}`,
    "yyyy-MM-dd HH:mm",
    new Date()
  );
  const apptEnd = addMinutes(apptStart, apptDuration);
  return overlaps(slotStart, slotEnd, apptStart, apptEnd);
}

function hasBarberCapacity(
  booked: Appointment[],
  slotStart: Date,
  slotEnd: Date,
  barberId: BarberId
): boolean {
  const overlapping = booked.filter((appt) =>
    appointmentOverlapsSlot(appt, slotStart, slotEnd)
  );
  if (overlapping.length >= BOOKABLE_BARBER_IDS.length) return false;

  return (
    barberId === "anyone" ||
    !overlapping.some((appt) => appt.barberId === barberId)
  );
}

export async function getAvailableSlots(
  dateStr: string,
  serviceId: ServiceId,
  barberId: BarberId = "anyone"
): Promise<string[]> {
  const date = parse(dateStr, "yyyy-MM-dd", new Date());
  if (!isOpenDay(date.getDay())) return [];

  const today = startOfDay(new Date());
  if (isBefore(date, today)) return [];

  const duration = getServiceDuration(serviceId);
  const booked = await getAppointmentsByDate(dateStr);
  const slots: string[] = [];
  const ranges = getHoursForDay(date.getDay());

  for (const range of ranges) {
    let cursor = parseTimeOnDate(date, range.start);
    const rangeEnd = rangeEndDate(date, range.end);

    while (addMinutes(cursor, duration) <= rangeEnd) {
      const slotEnd = addMinutes(cursor, duration);
      const timeLabel = format(cursor, "HH:mm");

      const available = hasBarberCapacity(booked, cursor, slotEnd, barberId);

      const tooSoon =
        isSameDay(date, new Date()) && isBefore(cursor, new Date());

      if (available && !tooSoon && !slots.includes(timeLabel)) {
        slots.push(timeLabel);
      }

      cursor = addMinutes(cursor, SLOT_INTERVAL_MINUTES);
    }
  }

  return slots.sort();
}
