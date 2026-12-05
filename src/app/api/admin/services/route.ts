import { NextResponse, connection } from "next/server";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { SERVICE_CATEGORIES } from "@/data/default-content";
import { services } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-auth";

const createServiceSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.enum(
    SERVICE_CATEGORIES as [string, ...string[]],
  ),
  description: z.string().trim().min(4).max(600),
  priceUzs: z.number().int().nonnegative(),
  durationMin: z.number().int().positive().max(2000),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
});

export async function GET() {
  await connection();
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const items = await guard.db
    .select()
    .from(services)
    .orderBy(asc(services.sortOrder), asc(services.id));

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  try {
    const body = await request.json();
    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные услуги" },
        { status: 400 },
      );
    }

    const [created] = await guard.db
      .insert(services)
      .values(parsed.data)
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Не удалось создать услугу" },
      { status: 500 },
    );
  }
}
