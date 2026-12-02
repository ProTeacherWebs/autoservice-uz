import { NextResponse } from "next/server";
import { connection } from "next/server";
import { checkDatabaseHealth } from "@/db/queries";

export async function GET() {
  await connection();
  const health = await checkDatabaseHealth();
  return NextResponse.json({
    ok: true,
    ...health,
    timestamp: new Date().toISOString(),
  });
}
