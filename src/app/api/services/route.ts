import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getActiveServices } from "@/db/queries";

export async function GET() {
  await connection();
  const services = await getActiveServices();
  return NextResponse.json({ services });
}
