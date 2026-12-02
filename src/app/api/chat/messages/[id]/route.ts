import { NextResponse } from "next/server";
import { z } from "zod";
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
      return NextResponse.json({ error: "Неверный ID сообщения" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Текст сообщения не может быть пустым" },
        { status: 400 },
      );
    }

    const updated = updatePreviewMessage(
      parsed.data.sessionId,
      messageId,
      parsed.data.content,
    );
    if (!updated) {
      return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
    }

    return NextResponse.json({ messages: updated });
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
    return NextResponse.json({ error: "Некорректные параметры" }, { status: 400 });
  }

  const remaining = deletePreviewMessage(sessionId, messageId);
  if (!remaining) {
    return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
  }

  return NextResponse.json({ messages: remaining });
}
