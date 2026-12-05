import { NextResponse, connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { qaEntries } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-auth";
import { normalizeQuestion } from "@/lib/ai";

const createQaSchema = z.object({
  question: z.string().trim().min(3, "Введите вопрос").max(600),
  answer: z.string().trim().min(3, "Введите ответ").max(2000),
  keywords: z.string().trim().max(400).optional(),
});

export async function GET(request: Request) {
  await connection();
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const { searchParams } = new URL(request.url);
  const source = searchParams.get("source");
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";

  const rows =
    source === "admin" || source === "ai"
      ? await guard.db
          .select()
          .from(qaEntries)
          .where(eq(qaEntries.source, source))
          .orderBy(desc(qaEntries.updatedAt), desc(qaEntries.id))
      : await guard.db
          .select()
          .from(qaEntries)
          .orderBy(desc(qaEntries.updatedAt), desc(qaEntries.id));

  const items = q
    ? rows.filter(
        (r) =>
          r.question.toLowerCase().includes(q) ||
          r.answer.toLowerCase().includes(q) ||
          r.keywords.toLowerCase().includes(q),
      )
    : rows;

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  try {
    const body = await request.json();
    const parsed = createQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные Q&A" },
        { status: 400 },
      );
    }

    const normalized = normalizeQuestion(parsed.data.question);
    const [created] = await guard.db
      .insert(qaEntries)
      .values({
        question: parsed.data.question,
        normalizedQuestion: normalized,
        keywords: parsed.data.keywords?.trim() || normalized,
        answer: parsed.data.answer,
        source: "admin",
        hitCount: 0,
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Не удалось создать запись Q&A" },
      { status: 500 },
    );
  }
}
