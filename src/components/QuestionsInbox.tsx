"use client";

import { format } from "date-fns";
import { useCallback, useEffect, useState } from "react";
import type { ContactQuestion } from "@/lib/types";

interface QuestionsInboxProps {
  pin: string;
}

export function QuestionsInbox({ pin }: QuestionsInboxProps) {
  const [questions, setQuestions] = useState<ContactQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/questions", {
        headers: { "x-barber-pin": pin },
      });
      if (!res.ok) throw new Error("Could not load questions");
      const data = (await res.json()) as ContactQuestion[];
      setQuestions(data);
    } catch {
      setError("Could not load customer questions.");
    } finally {
      setLoading(false);
    }
  }, [pin]);

  useEffect(() => {
    fetchQuestions();
    const interval = setInterval(fetchQuestions, 15000);
    return () => clearInterval(interval);
  }, [fetchQuestions]);

  async function submitAnswer(questionId: string) {
    const answer = (answers[questionId] || "").trim();
    if (!answer) return;
    const res = await fetch("/api/questions", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-barber-pin": pin,
      },
      body: JSON.stringify({ id: questionId, answer }),
    });
    if (!res.ok) return;
    const updated = (await res.json()) as ContactQuestion;
    setQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
    setAnswers((prev) => ({ ...prev, [questionId]: "" }));
  }

  const openQuestions = questions.filter((q) => q.status === "open");
  const answeredQuestions = questions.filter((q) => q.status === "answered");

  return (
    <section className="mt-8 rounded-2xl border border-brass/20 bg-walnut/80 p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl text-brass">Customer Questions</h2>
        <button
          type="button"
          onClick={fetchQuestions}
          className="rounded border border-brass/40 px-3 py-1 text-xs text-brass hover:bg-brass/10"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-rust/30 px-4 py-2 text-sm text-cream">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-cream/60">Loading questions...</p>
      ) : (
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 text-sm uppercase tracking-[0.1em] text-cream/60">
              Open Questions ({openQuestions.length})
            </h3>
            {openQuestions.length === 0 ? (
              <p className="text-sm text-cream/50">No open questions right now.</p>
            ) : (
              <ul className="space-y-3">
                {openQuestions.map((q) => (
                  <li key={q.id} className="rounded-xl border border-cream/10 bg-charcoal/40 p-4">
                    <p className="text-sm text-cream/80">
                      <span className="font-semibold">{q.name}</span> · {q.email}
                    </p>
                    <p className="mt-2 text-cream/70">{q.message}</p>
                    <p className="mt-2 text-xs text-cream/40">
                      {format(new Date(q.createdAt), "MMM d, yyyy h:mm a")}
                    </p>
                    <textarea
                      value={answers[q.id] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      rows={2}
                      className="mt-3 w-full rounded-lg border border-cream/20 bg-charcoal px-3 py-2 text-sm text-cream focus:border-brass focus:outline-none"
                      placeholder="Type your answer..."
                    />
                    <button
                      type="button"
                      onClick={() => submitAnswer(q.id)}
                      className="mt-2 rounded bg-brass px-3 py-1.5 text-sm font-medium text-charcoal hover:bg-brass-light"
                    >
                      Mark Answered
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-sm uppercase tracking-[0.1em] text-cream/60">
              Answered ({answeredQuestions.length})
            </h3>
            {answeredQuestions.length === 0 ? (
              <p className="text-sm text-cream/50">No answered questions yet.</p>
            ) : (
              <ul className="space-y-3">
                {answeredQuestions.slice(0, 8).map((q) => (
                  <li key={q.id} className="rounded-xl border border-cream/10 bg-charcoal/30 p-4">
                    <p className="text-sm text-cream/80">
                      <span className="font-semibold">{q.name}</span> · {q.email}
                    </p>
                    <p className="mt-1 text-sm text-cream/60">{q.message}</p>
                    <p className="mt-2 text-sm text-brass">
                      Answer: {q.answer || "(no answer text)"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
