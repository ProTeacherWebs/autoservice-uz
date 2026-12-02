import { NextResponse } from "next/server";
import { z } from "zod";
import {
  askPreviewAssistant,
  clearSessionMessages,
  getSessionMessages,
} from "@/lib/preview-chat-store";

const postSchema = z.object({
  sessionId: z.string().min(4).max(100),
  question: z.string().trim().min(2, "Введите вопрос").max(600),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ messages: [] });
  }
  return NextResponse.json({ messages: getSessionMessages(sessionId) });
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

    const result = askPreviewAssistant(
      parsed.data.sessionId,
      parsed.data.question,
    );
    return NextResponse.json({
      ...result,
      messages: getSessionMessages(parsed.data.sessionId),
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
  if (sessionId) {
    clearSessionMessages(sessionId);
  }
  return NextResponse.json({ ok: true });
}
