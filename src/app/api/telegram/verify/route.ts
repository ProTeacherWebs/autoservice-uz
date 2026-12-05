import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyTelegramInitData } from "@/lib/telegram";

const verifySchema = z.object({
  initData: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, user: null, reason: "missing_init_data" },
        { status: 400 },
      );
    }

    const result = verifyTelegramInitData(parsed.data.initData);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { valid: false, user: null, reason: "invalid_request" },
      { status: 400 },
    );
  }
}
