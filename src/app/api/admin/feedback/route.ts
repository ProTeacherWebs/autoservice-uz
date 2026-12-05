import { NextResponse, connection } from "next/server";
import { desc } from "drizzle-orm";
import { feedbackRequests } from "@/db/schema";
import { requireAdminAndDb } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const guard = await requireAdminAndDb();
  if (guard.error) return guard.error;

  const items = await guard.db
    .select()
    .from(feedbackRequests)
    .orderBy(desc(feedbackRequests.createdAt), desc(feedbackRequests.id));

  return NextResponse.json({ items });
}
