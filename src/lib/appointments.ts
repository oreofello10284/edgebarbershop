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
  getHoursForDay,
  isOpenDay,
  SERVICES,
  SLOT_INTERVAL_MINUTES,
} from "./constants";
import type { Appointment, AppointmentStatus, ServiceId } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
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
  const conflict = all.find(
    (a) =>
      a.date === data.date &&
      a.time === data.time &&
      a.status !== "cancelled"
  );
  if (conflict) {
    throw new Error("This time slot is already booked.");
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

export async function getAvailableSlots(
  dateStr: string,
  serviceId: ServiceId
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

      const blocked = booked.some((appt) => {
        const apptDuration = getServiceDuration(appt.serviceId);
        const apptStart = parse(
          `${appt.date} ${appt.time}`,
          "yyyy-MM-dd HH:mm",
          new Date()
        );
        const apptEnd = addMinutes(apptStart, apptDuration);
        return overlaps(cursor, slotEnd, apptStart, apptEnd);
      });

      const tooSoon =
        isSameDay(date, new Date()) && isBefore(cursor, new Date());

      if (!blocked && !tooSoon && !slots.includes(timeLabel)) {
        slots.push(timeLabel);
      }

      cursor = addMinutes(cursor, SLOT_INTERVAL_MINUTES);
    }
  }

  return slots.sort();
}
