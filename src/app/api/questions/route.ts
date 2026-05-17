import { NextRequest, NextResponse } from "next/server";
import { BARBER_PIN } from "@/lib/constants";
import { answerQuestion, createQuestion, getQuestions } from "@/lib/questions";

export async function GET(request: NextRequest) {
  const pin = request.headers.get("x-barber-pin");
  if (pin !== BARBER_PIN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const questions = await getQuestions();
  return NextResponse.json(questions);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, message } = body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "Please fill in name, email, and message." },
        { status: 400 }
      );
    }

    const question = await createQuestion({ name, email, message });
    return NextResponse.json(question, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not send your question. Try again." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const pin = request.headers.get("x-barber-pin");
  if (pin !== BARBER_PIN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, answer } = await request.json();
  if (!id || !answer?.trim()) {
    return NextResponse.json({ error: "Missing id or answer" }, { status: 400 });
  }

  const updated = await answerQuestion(id, answer);
  if (!updated) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}
