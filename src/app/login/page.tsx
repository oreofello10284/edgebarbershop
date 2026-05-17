"use client";

import { useState } from "react";
import { LogoMark } from "@/components/Logo";

const ROLE_KEY = "edge_user_role";
const NAME_KEY = "edge_user_name";
const PIN_KEY = "barber_pin";

type LoginMode = "customer" | "barber";

export default function LoginPage() {
  const [mode, setMode] = useState<LoginMode>("customer");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function finishLogin(role: LoginMode, displayName: string, barberPin?: string) {
    sessionStorage.setItem(ROLE_KEY, role);
    sessionStorage.setItem(NAME_KEY, displayName);
    if (barberPin) {
      sessionStorage.setItem(PIN_KEY, barberPin);
    } else {
      sessionStorage.removeItem(PIN_KEY);
    }
    window.location.href = "/";
  }

  function handleCustomerLogin() {
    setError("");
    finishLogin("customer", "Customer");
  }

  async function handleBarberPinLogin() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/appointments", {
        headers: { "x-barber-pin": pin },
      });
      if (!res.ok) {
        setError("Incorrect barber PIN.");
        return;
      }
      finishLogin("barber", "Barber", pin);
    } catch {
      setError("Could not verify barber PIN.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <div className="mb-8 text-center">
        <LogoMark className="text-5xl" />
        <h1 className="mt-4 font-display text-3xl text-brass">Login</h1>
        <p className="mt-2 text-sm text-cream/60">
          Customers can continue to booking. Barbers can access the dashboard with PIN.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-xl border border-brass/20 bg-walnut p-1">
        <button
          type="button"
          onClick={() => {
            setMode("customer");
            setError("");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            mode === "customer"
              ? "bg-brass text-charcoal"
              : "text-cream/60 hover:text-cream"
          }`}
        >
          Customer
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("barber");
            setError("");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            mode === "barber"
              ? "bg-brass text-charcoal"
              : "text-cream/60 hover:text-cream"
          }`}
        >
          Barber
        </button>
      </div>

      <div className="rounded-2xl border border-brass/20 bg-walnut/90 p-6 shadow-2xl">
        {mode === "customer" ? (
          <div className="space-y-4">
            <p className="text-sm text-cream/60">
              Login before booking so your appointment details can be saved with your account.
            </p>
            {error && (
              <p className="rounded-lg bg-rust/30 px-4 py-2 text-sm text-cream" role="alert">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={handleCustomerLogin}
              className="w-full rounded-lg bg-brass py-3 font-semibold text-charcoal transition hover:bg-brass-light"
            >
              Continue
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-cream/60">
              Barber login uses PIN for now.
            </p>
            <div>
              <label className="text-sm text-cream/70" htmlFor="barber-pin">
                Barber PIN
              </label>
              <input
                id="barber-pin"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none"
                placeholder="Enter barber PIN"
              />
            </div>
            {error && (
              <p className="rounded-lg bg-rust/30 px-4 py-2 text-sm text-cream" role="alert">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={handleBarberPinLogin}
              disabled={loading || !pin}
              className="w-full rounded-lg border border-brass/40 py-3 font-semibold text-brass transition hover:bg-brass/10 disabled:opacity-40"
            >
              {loading ? "Checking PIN..." : "Login with PIN"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
