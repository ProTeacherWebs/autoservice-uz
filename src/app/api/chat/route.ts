import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { chatMessages, chatSessions } from "@/db/schema";
import { answerAndPersistQuestion } from "@/lib/ai";
import { listDbMessages } from "@/lib/chat-db";
import {
  askPreviewAssistant,
  clearSessionMessages,
  getSessionMessages,
} from "@/lib/preview-chat-store";

const postSchema = z.object({
  sessionId: z.string().min(4).max(100),
  question: z.string().trim().min(2, "Введите вопрос").max(600),
  clientType: z.enum(["web", "tma"]).optional().default("web"),
  telegramUserId: z.string().trim().max(64).nullable().optional(),
});

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ messages: [] });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ messages: getSessionMessages(sessionId) });
  }

  const messages = await listDbMessages(db, sessionId);
  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректный вопрос" },
        { status: 400 },
      );
    }

    const { sessionId, question, clientType, telegramUserId } = parsed.data;
    const db = getDb();

    if (!db) {
      const result = askPreviewAssistant(sessionId, question);
      return NextResponse.json({
        ...result,
        createdNewQa: false,
        messages: getSessionMessages(sessionId),
      });
    }

    await db
      .insert(chatSessions)
      .values({
        id: sessionId,
        clientType,
        telegramUserId: telegramUserId ?? null,
      })
      .onConflictDoNothing({ target: chatSessions.id });

    const [insertedUser] = await db
      .insert(chatMessages)
      .values({
        sessionId,
        role: "user",
        content: question.trim(),
        source: "user",
      })
      .returning();

    const aiResult = await answerAndPersistQuestion(db, question);

    const [insertedAssistant] = await db
      .insert(chatMessages)
      .values({
        sessionId,
        role: "assistant",
        content: aiResult.answer,
        source: aiResult.source,
        qaEntryId: aiResult.qaEntryId,
      })
      .returning();

    const messages = await listDbMessages(db, sessionId);

    return NextResponse.json({
      userMessage: {
        id: insertedUser.id,
        sessionId: insertedUser.sessionId,
        role: "user",
        content: insertedUser.content,
        source: "user",
        isEdited: insertedUser.isEdited,
        createdAt: insertedUser.createdAt.toISOString(),
      },
      assistantMessage: {
        id: insertedAssistant.id,
        sessionId: insertedAssistant.sessionId,
        role: "assistant",
        content: insertedAssistant.content,
        source: aiResult.source,
        isEdited: insertedAssistant.isEdited,
        createdAt: insertedAssistant.createdAt.toISOString(),
      },
      createdNewQa: aiResult.createdNewQa,
      messages,
    });
  } catch {
    return NextResponse.json(
      { error: "Ошибка обработки сообщения" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ ok: true });
  }

  const db = getDb();
  if (!db) {
    clearSessionMessages(sessionId);
    return NextResponse.json({ ok: true });
  }

  await db.delete(chatMessages).where(eq(chatMessages.sessionId, sessionId));
  return NextResponse.json({ ok: true });
}
