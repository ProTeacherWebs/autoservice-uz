import { NextResponse } from "next/server";
import { and, asc, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { chatMessages } from "@/db/schema";
import { answerAndPersistQuestion } from "@/lib/ai";
import { listDbMessages } from "@/lib/chat-db";
import {
  deletePreviewMessage,
  updatePreviewMessage,
} from "@/lib/preview-chat-store";

const patchSchema = z.object({
  sessionId: z.string().min(4),
  content: z.string().trim().min(1).max(600),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const messageId = Number(id);
    if (!Number.isInteger(messageId) || messageId <= 0) {
      return NextResponse.json(
        { error: "Неверный ID сообщения" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Текст сообщения не может быть пустым" },
        { status: 400 },
      );
    }

    const { sessionId, content } = parsed.data;
    const db = getDb();

    if (!db) {
      const updated = updatePreviewMessage(sessionId, messageId, content);
      if (!updated) {
        return NextResponse.json(
          { error: "Сообщение не найдено" },
          { status: 404 },
        );
      }
      return NextResponse.json({ messages: updated });
    }

    const [target] = await db
      .select()
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, messageId),
          eq(chatMessages.sessionId, sessionId),
        ),
      )
      .limit(1);

    if (!target) {
      return NextResponse.json(
        { error: "Сообщение не найдено" },
        { status: 404 },
      );
    }

    await db
      .update(chatMessages)
      .set({
        content: content.trim(),
        isEdited: true,
        updatedAt: new Date(),
      })
      .where(eq(chatMessages.id, messageId));

    if (target.role === "user") {
      const [nextMsg] = await db
        .select()
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.sessionId, sessionId),
            gt(chatMessages.id, messageId),
          ),
        )
        .orderBy(asc(chatMessages.id))
        .limit(1);

      if (nextMsg && nextMsg.role === "assistant") {
        const aiResult = await answerAndPersistQuestion(db, content);
        await db
          .update(chatMessages)
          .set({
            content: aiResult.answer,
            source: aiResult.source,
            qaEntryId: aiResult.qaEntryId,
            isEdited: true,
            updatedAt: new Date(),
          })
          .where(eq(chatMessages.id, nextMsg.id));
      }
    }

    const messages = await listDbMessages(db, sessionId);
    return NextResponse.json({ messages });
  } catch {
    return NextResponse.json(
      { error: "Не удалось обновить сообщение" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const messageId = Number(id);
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");

  if (!Number.isInteger(messageId) || messageId <= 0 || !sessionId) {
    return NextResponse.json(
      { error: "Некорректные параметры" },
      { status: 400 },
    );
  }

  const db = getDb();
  if (!db) {
    const remaining = deletePreviewMessage(sessionId, messageId);
    if (!remaining) {
      return NextResponse.json(
        { error: "Сообщение не найдено" },
        { status: 404 },
      );
    }
    return NextResponse.json({ messages: remaining });
  }

  const deleted = await db
    .delete(chatMessages)
    .where(
      and(
        eq(chatMessages.id, messageId),
        eq(chatMessages.sessionId, sessionId),
      ),
    )
    .returning({ id: chatMessages.id });

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "Сообщение не найдено" },
      { status: 404 },
    );
  }

  const messages = await listDbMessages(db, sessionId);
  return NextResponse.json({ messages });
}
