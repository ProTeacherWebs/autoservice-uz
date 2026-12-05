import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { qaEntries } from "@/db/schema";
import { parsePositiveId, requireAdminAndDb } from "@/lib/admin-auth";
import { normalizeQuestion } from "@/lib/ai";

const updateQaSchema = z.object({
  question: z.string().trim().min(3).max(600).optional(),
  answer: z.string().trim().min(3).max(2000).optional(),
  keywords: z.string().trim().max(400).optional(),
  source: z.enum(["admin", "ai"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const { id } = await context.params;
  const qaId = parsePositiveId(id);
  if (!qaId) {
    return NextResponse.json({ error: "Неверный ID записи" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updateQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные Q&A" },
        { status: 400 },
      );
    }

    const updateValues: {
      question?: string;
      normalizedQuestion?: string;
      keywords?: string;
      answer?: string;
      source?: string;
      updatedAt: Date;
    } = { updatedAt: new Date() };

    if (parsed.data.question !== undefined) {
      updateValues.question = parsed.data.question;
      updateValues.normalizedQuestion = normalizeQuestion(parsed.data.question);
    }
    if (parsed.data.answer !== undefined) {
      updateValues.answer = parsed.data.answer;
    }
    if (parsed.data.keywords !== undefined) {
      updateValues.keywords = parsed.data.keywords;
    }
    if (parsed.data.source !== undefined) {
      updateValues.source = parsed.data.source;
    }

    const [updated] = await guard.db
      .update(qaEntries)
      .set(updateValues)
      .where(eq(qaEntries.id, qaId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
    }

    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json(
      { error: "Не удалось обновить запись Q&A" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const { id } = await context.params;
  const qaId = parsePositiveId(id);
  if (!qaId) {
    return NextResponse.json({ error: "Неверный ID записи" }, { status: 400 });
  }

  const deleted = await guard.db
    .delete(qaEntries)
    .where(eq(qaEntries.id, qaId))
    .returning({ id: qaEntries.id });

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
