import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { feedbackRequests } from "@/db/schema";
import { parsePositiveId, requireAdminAndDb } from "@/lib/admin-auth";

const patchSchema = z.object({
  status: z.enum(["new", "in_progress", "done"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const { id } = await context.params;
  const reqId = parsePositiveId(id);
  if (!reqId) {
    return NextResponse.json({ error: "Неверный ID заявки" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректный статус" },
        { status: 400 },
      );
    }

    const [updated] = await guard.db
      .update(feedbackRequests)
      .set({ status: parsed.data.status })
      .where(eq(feedbackRequests.id, reqId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }

    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json(
      { error: "Не удалось обновить статус заявки" },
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
  const reqId = parsePositiveId(id);
  if (!reqId) {
    return NextResponse.json({ error: "Неверный ID заявки" }, { status: 400 });
  }

  const deleted = await guard.db
    .delete(feedbackRequests)
    .where(eq(feedbackRequests.id, reqId))
    .returning({ id: feedbackRequests.id });

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
