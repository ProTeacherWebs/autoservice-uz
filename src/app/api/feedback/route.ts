import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { createFeedbackRequest } from "@/db/queries";
import { feedbackRequests } from "@/db/schema";
import { isValidUzPhone } from "@/lib/format";
import { sendFeedbackToTelegram } from "@/lib/telegram";

const feedbackSchema = z.object({
  name: z.string().trim().min(2, "Укажите имя").max(80),
  phone: z
    .string()
    .trim()
    .refine(isValidUzPhone, "Введите номер в формате +998 (XX) XXX-XX-XX"),
  carModel: z.string().trim().min(2, "Укажите марку и модель авто").max(100),
  serviceSummary: z.string().trim().max(500).optional().default(""),
  estimatedUzs: z.number().int().nonnegative().optional().default(0),
  message: z.string().trim().max(1000).optional().default(""),
  source: z.enum(["web", "tma"]).optional().default("web"),
  telegramUserId: z.string().trim().max(64).nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Проверьте поля формы",
        },
        { status: 400 },
      );
    }

    const saved = await createFeedbackRequest(parsed.data);
    const tg = await sendFeedbackToTelegram({
      requestId: saved.id,
      name: parsed.data.name,
      phone: parsed.data.phone,
      carModel: parsed.data.carModel,
      serviceSummary: parsed.data.serviceSummary,
      estimatedUzs: parsed.data.estimatedUzs,
      message: parsed.data.message,
      source: parsed.data.source,
    });

    if (tg.sent && saved.persisted) {
      const db = getDb();
      if (db) {
        await db
          .update(feedbackRequests)
          .set({ telegramSent: true })
          .where(eq(feedbackRequests.id, saved.id));
      }
    }

    return NextResponse.json({
      ok: true,
      persisted: saved.persisted,
      telegramSent: tg.sent,
      requestId: saved.id,
      data: parsed.data,
    });
  } catch {
    return NextResponse.json(
      { error: "Не удалось отправить заявку" },
      { status: 500 },
    );
  }
}
