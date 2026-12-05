import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { chatMessages } from "@/db/schema";
import { parsePositiveId, requireAdminAndDb } from "@/lib/admin-auth";

const patchSchema = z.object({
  content: z.string().trim().min(1, "Текст не может быть пустым").max(2000),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const { id } = await context.params;
  const messageId = parsePositiveId(id);
  if (!messageId) {
    return NextResponse.json({ error: "Неверный ID сообщения" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректный текст" },
        { status: 400 },
      );
    }

    const [updated] = await guard.db
      .update(chatMessages)
      .set({
        content: parsed.data.content,
        isEdited: true,
        updatedAt: new Date(),
      })
      .where(eq(chatMessages.id, messageId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Сообщение не найдено" },
        { status: 404 },
      );
    }

    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json(
      { error: "Не удалось обновить сообщение" },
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
  const messageId = parsePositiveId(id);
  if (!messageId) {
    return NextResponse.json({ error: "Неверный ID сообщения" }, { status: 400 });
  }

  const deleted = await guard.db
    .delete(chatMessages)
    .where(eq(chatMessages.id, messageId))
    .returning({ id: chatMessages.id });

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "Сообщение не найдено" },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}
