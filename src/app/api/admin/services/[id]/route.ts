import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { SERVICE_CATEGORIES } from "@/data/default-content";
import { services } from "@/db/schema";
import { parsePositiveId, requireAdminAndDb } from "@/lib/admin-auth";

const updateServiceSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  category: z.enum(SERVICE_CATEGORIES as [string, ...string[]]).optional(),
  description: z.string().trim().min(4).max(600).optional(),
  priceUzs: z.number().int().nonnegative().optional(),
  durationMin: z.number().int().positive().max(2000).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const { id } = await context.params;
  const serviceId = parsePositiveId(id);
  if (!serviceId) {
    return NextResponse.json({ error: "Неверный ID услуги" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные для обновления" },
        { status: 400 },
      );
    }

    const [updated] = await guard.db
      .update(services)
      .set(parsed.data)
      .where(eq(services.id, serviceId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
    }

    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json(
      { error: "Не удалось обновить услугу" },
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
  const serviceId = parsePositiveId(id);
  if (!serviceId) {
    return NextResponse.json({ error: "Неверный ID услуги" }, { status: 400 });
  }

  const deleted = await guard.db
    .delete(services)
    .where(eq(services.id, serviceId))
    .returning({ id: services.id });

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
