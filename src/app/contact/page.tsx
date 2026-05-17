"use client";

import { useState } from "react";
import { LogoMark } from "@/components/Logo";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setStatus("idle");
    setErrorText("");
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send");
      setName("");
      setEmail("");
      setMessage("");
      setStatus("ok");
    } catch (err) {
      setStatus("error");
      setErrorText(err instanceof Error ? err.message : "Could not send");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="relative overflow-hidden border-b border-brass/10">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#8b3a2a33,_transparent_50%),radial-gradient(ellipse_at_bottom_left,_#c9a22722,_transparent_50%)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="text-center">
          <LogoMark className="text-5xl sm:text-6xl" />
          <h1 className="mt-3 font-display text-4xl text-cream sm:text-5xl">
            Edge Barbershop
          </h1>
          <p className="mt-4 text-xl text-brass">Ask Us a Question</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-10 rounded-2xl border border-brass/20 bg-walnut/90 p-6 shadow-2xl sm:p-8"
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-cream/70" htmlFor="contact-name">
                Name
              </label>
              <input
                id="contact-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-cream/70" htmlFor="contact-email">
                Email
              </label>
              <input
                id="contact-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none"
                placeholder="you@email.com"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-cream/70" htmlFor="contact-message">
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-cream/20 bg-charcoal px-4 py-3 text-cream focus:border-brass focus:outline-none"
                placeholder="What would you like to ask?"
              />
            </div>
          </div>

          {status === "ok" && (
            <p className="mt-4 rounded-lg bg-emerald-700/30 px-4 py-2 text-sm text-emerald-100">
              Sent. Your question is now in the barbershop dashboard inbox.
            </p>
          )}
          {status === "error" && (
            <p className="mt-4 rounded-lg bg-rust/30 px-4 py-2 text-sm text-cream">
              {errorText}
            </p>
          )}

          <button
            type="submit"
            disabled={sending}
            className="mt-6 w-full rounded-lg bg-brass py-3 font-semibold text-charcoal transition hover:bg-brass-light disabled:opacity-40"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </section>
  );
}
