import { NextResponse, connection } from "next/server";
import { desc } from "drizzle-orm";
import { chatMessages } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const items = await guard.db
    .select()
    .from(chatMessages)
    .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
    .limit(120);

  return NextResponse.json({ items });
}
