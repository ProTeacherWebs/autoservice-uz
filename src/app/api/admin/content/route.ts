import { NextResponse, connection } from "next/server";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { siteContent } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-auth";

const putSchema = z.object({
  items: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(100),
        value: z.string().trim().min(1).max(2000),
        label: z.string().trim().min(1).max(200).optional(),
      }),
    )
    .min(1),
});

export async function GET() {
  await connection();
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const items = await guard.db
    .select()
    .from(siteContent)
    .orderBy(asc(siteContent.id));

  return NextResponse.json({ items });
}

export async function PUT(request: Request) {
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  try {
    const body = await request.json();
    const parsed = putSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Проверьте заполнение полей контента" },
        { status: 400 },
      );
    }

    for (const item of parsed.data.items) {
      await guard.db
        .insert(siteContent)
        .values({
          key: item.key,
          value: item.value,
          label: item.label ?? item.key,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: siteContent.key,
          set: {
            value: item.value,
            updatedAt: new Date(),
          },
        });
    }

    const items = await guard.db
      .select()
      .from(siteContent)
      .orderBy(asc(siteContent.id));

    return NextResponse.json({ ok: true, items });
  } catch {
    return NextResponse.json(
      { error: "Не удалось обновить контент" },
      { status: 500 },
    );
  }
}
