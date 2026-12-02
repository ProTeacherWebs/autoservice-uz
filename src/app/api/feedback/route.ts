import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidUzPhone } from "@/lib/format";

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

    return NextResponse.json({
      ok: true,
      requestId: Date.now(),
      data: parsed.data,
    });
  } catch {
    return NextResponse.json(
      { error: "Не удалось отправить заявку" },
      { status: 500 },
    );
  }
}
