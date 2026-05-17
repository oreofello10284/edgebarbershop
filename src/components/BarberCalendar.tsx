"use client";

import {
  addDays,
  addMonths,
  format,
  isSameDay,
  isSameMonth,
  parse,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BARBERS, SERVICES } from "@/lib/constants";
import type { Appointment, AppointmentStatus } from "@/lib/types";

interface BarberCalendarProps {
  pin: string;
}

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  pending: "border-amber-500/60 bg-amber-500/15 text-amber-200",
  confirmed: "border-emerald-500/60 bg-emerald-500/15 text-emerald-200",
  cancelled: "border-cream/20 bg-cream/5 text-cream/40 line-through",
};

function formatTime12(time24: string): string {
  const d = parse(time24, "HH:mm", new Date());
  return format(d, "h:mm a");
}

export function BarberCalendar({ pin }: BarberCalendarProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());
  const [error, setError] = useState("");

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/appointments", {
        headers: { "x-barber-pin": pin },
      });
      if (!res.ok) throw new Error("Could not load appointments");
      const data = await res.json();
      setAppointments(data);
    } catch {
      setError("Failed to load calendar. Check your PIN.");
    } finally {
      setLoading(false);
    }
  }, [pin]);

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 15000);
    return () => clearInterval(interval);
  }, [fetchAppointments]);

  async function updateStatus(id: string, status: AppointmentStatus) {
    const res = await fetch("/api/appointments", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-barber-pin": pin,
      },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? updated : a))
      );
    }
  }

  const monthStart = startOfMonth(viewDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarDays = Array.from({ length: 42 }, (_, i) =>
    addDays(calendarStart, i)
  );

  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const appt of appointments) {
      const list = map.get(appt.date) ?? [];
      list.push(appt);
      map.set(appt.date, list);
    }
    for (const [, list] of map) {
      list.sort((a, b) => a.time.localeCompare(b.time));
    }
    return map;
  }, [appointments]);

  const dayKey = format(selectedDay, "yyyy-MM-dd");
  const dayAppointments = appointmentsByDate.get(dayKey) ?? [];

  const pendingCount = appointments.filter((a) => a.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-brass">Barber Calendar</h1>
          <p className="mt-1 text-sm text-cream/60">
            {pendingCount > 0
              ? `${pendingCount} booking${pendingCount === 1 ? "" : "s"} awaiting confirmation`
              : "All caught up"}
          </p>
        </div>
        <button
          type="button"
          onClick={fetchAppointments}
          className="rounded-lg border border-brass/40 px-4 py-2 text-sm text-brass hover:bg-brass/10"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-rust/30 px-4 py-2 text-sm text-cream">{error}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-brass/20 bg-walnut p-4 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewDate(subMonths(viewDate, 1))}
              className="rounded px-2 py-1 text-brass hover:bg-brass/10"
              aria-label="Previous month"
            >
              ←
            </button>
            <h2 className="font-display text-xl text-cream">
              {format(viewDate, "MMMM yyyy")}
            </h2>
            <button
              type="button"
              onClick={() => setViewDate(addMonths(viewDate, 1))}
              className="rounded px-2 py-1 text-brass hover:bg-brass/10"
              aria-label="Next month"
            >
              →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs text-cream/50">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="py-2 font-medium">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const count = appointmentsByDate.get(key)?.filter(
                (a) => a.status !== "cancelled"
              ).length ?? 0;
              const hasPending = appointmentsByDate
                .get(key)
                ?.some((a) => a.status === "pending");

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`relative min-h-[52px] rounded-lg border p-1 text-sm transition ${
                    !isSameMonth(day, viewDate)
                      ? "border-transparent text-cream/20"
                      : isSameDay(day, selectedDay)
                        ? "border-brass bg-brass/15 text-cream"
                        : "border-cream/5 text-cream/80 hover:border-brass/30"
                  } ${isSameDay(day, new Date()) ? "ring-1 ring-brass/40" : ""}`}
                >
                  <span>{format(day, "d")}</span>
                  {count > 0 && isSameMonth(day, viewDate) && (
                    <span className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-0.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          hasPending ? "bg-amber-400" : "bg-emerald-400"
                        }`}
                      />
                      {count > 1 && (
                        <span className="text-[10px] text-cream/50">+{count - 1}</span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-brass/20 bg-walnut p-4 lg:col-span-2">
          <h3 className="font-display text-lg text-cream">
            {format(selectedDay, "EEEE, MMM d")}
          </h3>

          {loading ? (
            <p className="mt-6 text-sm text-cream/50">Loading…</p>
          ) : dayAppointments.length === 0 ? (
            <p className="mt-6 text-sm text-cream/50">No appointments this day.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {dayAppointments.map((appt) => {
                const service = SERVICES.find((s) => s.id === appt.serviceId);
                const barber = BARBERS.find((b) => b.id === appt.barberId);
                return (
                  <li
                    key={appt.id}
                    className={`rounded-xl border p-4 ${STATUS_STYLES[appt.status]}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-lg font-semibold">{formatTime12(appt.time)}</p>
                        <p className="font-medium">{appt.customerName}</p>
                        <p className="text-sm opacity-80">{service?.name}</p>
                        <p className="text-sm opacity-80">
                          {barber?.name ?? "Whoever is available"}
                        </p>
                        <p className="mt-1 text-sm opacity-70">{appt.customerPhone}</p>
                        {appt.notes && (
                          <p className="mt-2 text-xs italic opacity-70">
                            &ldquo;{appt.notes}&rdquo;
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-full border px-2 py-0.5 text-xs capitalize">
                        {appt.status}
                      </span>
                    </div>

                    {appt.status !== "cancelled" && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {appt.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(appt.id, "confirmed")}
                            className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-500"
                          >
                            Confirm
                          </button>
                        )}
                        {appt.status === "confirmed" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(appt.id, "pending")}
                            className="rounded border border-cream/20 px-3 py-1 text-xs hover:bg-cream/5"
                          >
                            Mark pending
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => updateStatus(appt.id, "cancelled")}
                          className="rounded border border-rust/40 px-3 py-1 text-xs text-rust hover:bg-rust/10"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-brass/10 bg-charcoal/50 p-4">
        <h3 className="mb-3 text-sm font-medium text-cream/70">Upcoming (all days)</h3>
        <ul className="divide-y divide-cream/5">
          {appointments
            .filter((a) => {
              const d = parse(a.date, "yyyy-MM-dd", new Date());
              return a.status !== "cancelled" && d >= startOfMonth(new Date());
            })
            .sort((a, b) =>
              `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
            )
            .slice(0, 8)
            .map((appt) => {
              const service = SERVICES.find((s) => s.id === appt.serviceId);
              const barber = BARBERS.find((b) => b.id === appt.barberId);
              return (
                <li
                  key={appt.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <span className="text-cream/80">
                    {format(parse(appt.date, "yyyy-MM-dd", new Date()), "MMM d")} ·{" "}
                    {formatTime12(appt.time)} — {appt.customerName} ({service?.name},{" "}
                    {barber?.name ?? "Whoever is available"})
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs capitalize ${STATUS_STYLES[appt.status]}`}
                  >
                    {appt.status}
                  </span>
                </li>
              );
            })}
          {appointments.filter((a) => a.status !== "cancelled").length === 0 && (
            <li className="py-3 text-cream/50">No upcoming appointments yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
