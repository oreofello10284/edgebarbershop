import { promises as fs } from "fs";
import path from "path";
import type { ContactQuestion } from "./types";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "edgebarbershop-data")
  : path.join(process.cwd(), "data");
const QUESTIONS_FILE = path.join(DATA_DIR, "questions.json");

async function ensureQuestionsFile(): Promise<ContactQuestion[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(QUESTIONS_FILE, "utf-8");
    return JSON.parse(raw) as ContactQuestion[];
  } catch {
    await fs.writeFile(QUESTIONS_FILE, "[]", "utf-8");
    return [];
  }
}

async function saveQuestions(questions: ContactQuestion[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(QUESTIONS_FILE, JSON.stringify(questions, null, 2), "utf-8");
}

export async function getQuestions(): Promise<ContactQuestion[]> {
  const all = await ensureQuestionsFile();
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createQuestion(
  data: Pick<ContactQuestion, "name" | "email" | "message">
): Promise<ContactQuestion> {
  const all = await ensureQuestionsFile();
  const question: ContactQuestion = {
    id: crypto.randomUUID(),
    name: data.name.trim(),
    email: data.email.trim(),
    message: data.message.trim(),
    status: "open",
    createdAt: new Date().toISOString(),
  };
  all.unshift(question);
  await saveQuestions(all);
  return question;
}

export async function answerQuestion(
  id: string,
  answer: string
): Promise<ContactQuestion | null> {
  const all = await ensureQuestionsFile();
  const idx = all.findIndex((q) => q.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    status: "answered",
    answer: answer.trim(),
    answeredAt: new Date().toISOString(),
  };
  await saveQuestions(all);
  return all[idx];
}
