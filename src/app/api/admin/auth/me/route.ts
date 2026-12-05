import { NextResponse, connection } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET() {
  await connection();
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    username: session?.username ?? null,
  });
}
