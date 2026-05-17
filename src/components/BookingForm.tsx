"use client";

import { addDays, format, parse } from "date-fns";
import { useCallback, useEffect, useState } from "react";
import {
  BARBERS,
  BOOKING_DAYS_AHEAD,
  isOpenDay,
  SERVICES,
  SHOP_ADDRESS,
  SHOP_PHONE,
} from "@/lib/constants";
import type { BarberId, ServiceId } from "@/lib/types";

type Step = "service" | "barber" | "date" | "time" | "details" | "done";

function buildDateOptions(): Date[] {
  const options: Date[] = [];
  let cursor = new Date();
  while (options.length < BOOKING_DAYS_AHEAD) {
    if (isOpenDay(cursor.getDay())) {
      options.push(new Date(cursor));
    }
    cursor = addDays(cursor, 1);
  }
  return options;
}

function formatTime12(time24: string): string {
  const d = parse(time24, "HH:mm", new Date());
  return format(d, "h:mm a");
}

export function BookingForm() {
  const [step, setStep] = useState<Step>("service");
  const [serviceId, setServiceId] = useState<ServiceId | null>(null);
  const [barberId, setBarberId] = useState<BarberId | "">("");
  const [date, setDate] = useState("");
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    date: string;
    time: string;
    service: string;
    barber: string;
  } | null>(null);

  const dateOptions = buildDateOptions();

  const loadSlots = useCallback(async (d: string, sid: ServiceId, bid: BarberId) => {
    setLoadingSlots(true);
    setError("");
    try {
      const res = await fetch(
        `/api/slots?date=${encodeURIComponent(d)}&serviceId=${encodeURIComponent(
          sid
        )}&barberId=${encodeURIComponent(bid)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setSlots([]);
        setError(data.error || "Could not load times. Please try again.");
        return;
      }
      setSlots(data.slots ?? []);
      if ((data.slots ?? []).length === 0) {
        setError("No openings on this day. Try another date.");
      }
    } catch {
      setError("Could not load times. Please try again.");
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    if (date && serviceId && barberId) {
      loadSlots(date, serviceId, barberId);
    }
  }, [date, serviceId, barberId, loadSlots]);

  const selectedService = SERVICES.find((s) => s.id === serviceId);
  const selectedBarber = BARBERS.find((barber) => barber.id === barberId);
  const selectedDate = dateOptions.find((d) => format(d, "yyyy-MM-dd") === date);
  const selectedDateLabel = selectedDate
    ? format(selectedDate, "EEEE, MMM d")
    : "Choose a date";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!serviceId || !barberId || !date || !time) return;

    let bookingNotes = notes.trim();
    if (serviceId === "kids" && !notes.trim()) {
      setError("Please enter your child's age in the notes (ages 1–5 only).");
      setSubmitting(false);
      return;
    }
    if (serviceId === "house-call" && !bookingNotes) {
      setError("Please add your address in the notes for house calls.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          customerPhone: phone,
          customerEmail: email || undefined,
          serviceId,
          barberId,
          date,
          time,
          notes: bookingNotes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      setConfirmation({
        date,
        time,
        service: selectedService?.name ?? "",
        barber: selectedBarber?.name ?? "",
      });
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "done" && confirmation) {
    return (
      <div className="rounded-2xl border-2 border-brass/20 bg-walnut p-8 text-center shadow-lg">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brass/10 text-3xl text-brass">
          ✓
        </div>
        <h3 className="font-display text-2xl text-brass">You&apos;re booked!</h3>
        <p className="mt-3 text-cream/80">
          <strong>{confirmation.service}</strong>
          <br />
          {confirmation.barber}
          <br />
          {format(new Date(confirmation.date + "T12:00:00"), "EEEE, MMMM d, yyyy")} at{" "}
          {formatTime12(confirmation.time)}
        </p>
        <p className="mt-4 text-sm text-cream/60">
          Your appointment is on the barber&apos;s calendar. They&apos;ll confirm when ready.
        </p>
        <button
          type="button"
          onClick={() => {
            setStep("service");
            setServiceId(null);
            setBarberId("");
            setDate("");
            setTime("");
            setConfirmation(null);
          }}
          className="mt-6 text-sm font-medium text-brass underline hover:text-brass-light"
        >
          Book another appointment
        </button>
      </div>
    );
  }

  return (
    <div
      id="book"
      className="rounded-2xl border border-brass/20 bg-walnut/90 p-6 shadow-2xl sm:p-8"
    >
      <div className="mb-6 flex gap-2">
        {(["service", "barber", "date", "time", "details"] as const).map((s, i) => (
          <div
            key={s}
            className={`h-1 flex-1 rounded-full transition ${
              (step === "service" && i === 0) ||
              (step === "barber" && i <= 1) ||
              (step === "date" && i <= 2) ||
              (step === "time" && i <= 3) ||
              (step === "details" && i <= 4)
                ? "bg-brass"
                : "bg-cream/10"
            }`}
          />
        ))}
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-rust/30 px-4 py-2 text-sm text-cream" role="alert">
          {error}
        </p>
      )}

      {step === "service" && (
        <div>
          <h2 className="font-display text-2xl text-brass">Choose your service</h2>
          <ul className="mt-6 space-y-3">
            {SERVICES.map((service) => (
              <li key={service.id}>
                <button
                  type="button"
                  onClick={() => {
                    setServiceId(service.id);
                    setBarberId("");
                    setStep("barber");
                    setDate(format(dateOptions[0], "yyyy-MM-dd"));
                    setDateMenuOpen(false);
                    setTime("");
                  }}
                  className="w-full rounded-xl border border-cream/10 p-4 text-left transition hover:border-brass/50 hover:bg-brass/10"
                >
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-semibold text-cream">{service.name}</p>
                      <p className="mt-1 text-sm text-cream/60">{service.description}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-bold text-brass">${service.price}</p>
                      <p className="text-xs text-cream/60">{service.durationMinutes} min</p>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === "barber" && selectedService && (
        <div>
          <button
            type="button"
            onClick={() => setStep("service")}
            className="mb-4 text-sm font-medium text-brass hover:underline"
          >
            ← Change service
          </button>
          <h2 className="font-display text-2xl text-brass">Choose your barber</h2>
          <p className="mt-1 text-sm text-cream/60">
            Pick a barber, or choose whoever is available so any barber can take the appointment.
          </p>

          <label className="mt-6 block text-sm font-medium text-cream">Barber</label>
          <select
            value={barberId}
            onChange={(e) => {
              setBarberId(e.target.value as BarberId | "");
              setTime("");
            }}
            className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass"
          >
            <option value="">Choose a barber</option>
            {BARBERS.map((barber) => (
              <option key={barber.id} value={barber.id}>
                {barber.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={!barberId}
            onClick={() => setStep("date")}
            className="mt-8 w-full rounded-lg bg-brass py-3 font-semibold text-charcoal transition hover:bg-brass-light disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {step === "date" && selectedService && (
        <div>
          <button
            type="button"
            onClick={() => setStep("barber")}
            className="mb-4 text-sm font-medium text-brass hover:underline"
          >
            ← Change barber
          </button>
          <h2 className="font-display text-2xl text-brass">Pick a date</h2>
          <p className="mt-1 text-sm text-cream/60">
            {selectedService.name} · {selectedBarber?.name}
          </p>
          {serviceId === "kids" && (
            <p className="mt-2 rounded-lg bg-rust/20 px-3 py-2 text-xs text-cream">
              Kids haircut is for ages 1–5 only.
            </p>
          )}

          <label className="mt-6 block text-sm font-medium text-cream">Date</label>
          <div className="relative mt-1">
            <button
              type="button"
              onClick={() => setDateMenuOpen((open) => !open)}
              className="flex w-full items-center justify-between rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass"
              aria-haspopup="listbox"
              aria-expanded={dateMenuOpen}
            >
              <span>{selectedDateLabel}</span>
              <span className="text-cream/60">▼</span>
            </button>
            {dateMenuOpen && (
              <div className="absolute left-0 top-full z-20 mt-2 max-h-64 w-full overflow-auto rounded-lg border border-cream/20 bg-charcoal shadow-2xl">
                <ul role="listbox" className="py-1">
                  {dateOptions.map((d) => {
                    const value = format(d, "yyyy-MM-dd");
                    const label = format(d, "EEEE, MMM d");
                    const active = value === date;
                    return (
                      <li key={value}>
                        <button
                          type="button"
                          onClick={() => {
                            setDate(value);
                            setTime("");
                            setDateMenuOpen(false);
                          }}
                          className={`block w-full px-4 py-2 text-left text-sm transition ${
                            active
                              ? "bg-brass/20 text-brass"
                              : "text-cream/80 hover:bg-brass/10 hover:text-cream"
                          }`}
                        >
                          {label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!date}
            onClick={() => setStep("time")}
            className="mt-8 w-full rounded-lg bg-brass py-3 font-semibold text-charcoal transition hover:bg-brass-light disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {step === "time" && selectedService && (
        <div>
          <button
            type="button"
            onClick={() => setStep("date")}
            className="mb-4 text-sm font-medium text-brass hover:underline"
          >
            ← Change date
          </button>
          <h2 className="font-display text-2xl text-brass">Pick a time</h2>
          <p className="mt-1 text-sm text-cream/60">
            {selectedService.name} · {selectedBarber?.name} ·{" "}
            {date && format(new Date(date + "T12:00:00"), "EEEE, MMM d")}
          </p>

          <label className="mt-6 block text-sm font-medium text-cream">Available time</label>
          {loadingSlots ? (
            <p className="mt-3 text-sm text-cream/60">Loading openings…</p>
          ) : (
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              disabled={slots.length === 0}
              className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass disabled:opacity-50"
            >
              <option value="">
                {slots.length === 0 ? "No openings available" : "Choose a time"}
              </option>
              {slots.map((slot) => (
                <option key={slot} value={slot}>
                  {formatTime12(slot)}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            disabled={!time}
            onClick={() => setStep("details")}
            className="mt-8 w-full rounded-lg bg-brass py-3 font-semibold text-charcoal transition hover:bg-brass-light disabled:opacity-40"
          >
            Continue
          </button>
        </div>
      )}

      {step === "details" && (
        <form onSubmit={handleSubmit}>
          <button
            type="button"
            onClick={() => setStep("time")}
            className="mb-4 text-sm font-medium text-brass hover:underline"
          >
            ← Change time
          </button>
          <h2 className="font-display text-2xl text-brass">Your details</h2>
          <p className="mt-1 text-sm text-cream/60">
            {selectedService?.name} ·{" "}
            {date && format(new Date(date + "T12:00:00"), "MMM d")} at{" "}
            {time && formatTime12(time)}
            {selectedBarber && <> · {selectedBarber.name}</>}
          </p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-cream">Full name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-cream">Phone *</label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass"
                placeholder="(209) 555-0000"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-cream">Email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass"
                placeholder="you@email.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-cream">
                {serviceId === "house-call" ? "Address & notes *" : "Notes (optional)"}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                required={serviceId === "house-call"}
                className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass"
                placeholder={
                  serviceId === "kids"
                    ? "Child's age (required for kids cut)"
                    : serviceId === "house-call"
                      ? "Full address for house call"
                      : "e.g. low fade, keep length on top"
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-8 w-full rounded-lg bg-brass py-3 font-semibold text-charcoal transition hover:bg-brass-light disabled:opacity-40"
          >
            {submitting ? "Booking…" : "Confirm appointment"}
          </button>

          <p className="mt-4 text-center text-xs text-cream/60">
            {SHOP_ADDRESS} · {SHOP_PHONE}
          </p>
        </form>
      )}
    </div>
  );
}
