"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarberCalendar } from "@/components/BarberCalendar";
import { LogoMark } from "@/components/Logo";
import { QuestionsInbox } from "@/components/QuestionsInbox";

const STORAGE_KEY = "barber_pin";
const ROLE_KEY = "edge_user_role";
const NAME_KEY = "edge_user_name";

export default function BarberPage() {
  const [pin, setPin] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const role = sessionStorage.getItem(ROLE_KEY);
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (role === "barber" && saved) setPin(saved);
    setHydrated(true);
  }, []);

  function logout() {
    sessionStorage.removeItem(ROLE_KEY);
    sessionStorage.removeItem(NAME_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    setPin("");
    window.location.href = "/";
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center text-cream/50">
        Loading…
      </div>
    );
  }

  if (!pin) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
        <div className="mb-8 flex justify-center">
          <LogoMark className="text-4xl" />
        </div>
        <h1 className="text-center font-display text-2xl text-brass">Dashboard Locked</h1>
        <p className="mt-2 text-center text-sm text-cream/60">
          Please login as a barber to view scheduled appointments.
        </p>
        <Link
          href="/login"
          className="mt-8 rounded-lg bg-brass py-3 text-center font-semibold text-charcoal hover:bg-brass-light"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-cream/50">Edge Barbershop · Staff calendar</p>
        <button
          type="button"
          onClick={logout}
          className="text-sm text-cream/50 hover:text-cream"
        >
          Sign out
        </button>
      </div>
      <BarberCalendar pin={pin} />
      <QuestionsInbox pin={pin} />
    </div>
  );
}
