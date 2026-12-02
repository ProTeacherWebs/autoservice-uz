import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getSiteContent } from "@/db/queries";

export async function GET() {
  await connection();
  const content = await getSiteContent();
  return NextResponse.json({ content });
}
