import { NextResponse, connection } from "next/server";
import { sendTelegramStartMessage } from "@/lib/telegram";

export async function GET() {
  await connection();
  return NextResponse.json({
    ok: true,
    botConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim()),
    adminChatConfigured: Boolean(process.env.TELEGRAM_ADMIN_CHAT_ID?.trim()),
    appUrl: process.env.NEXT_PUBLIC_APP_URL?.trim() || "",
  });
}

export async function POST(request: Request) {
  try {
    const update = (await request.json()) as {
      message?: {
        text?: string;
        chat?: { id?: number };
      };
    };

    const text = update.message?.text?.trim() ?? "";
    const chatId = update.message?.chat?.id;

    if (chatId && (text.startsWith("/start") || text.startsWith("/app"))) {
      await sendTelegramStartMessage(chatId);
      return NextResponse.json({ ok: true, handled: "start" });
    }

    return NextResponse.json({ ok: true, handled: "ignored" });
  } catch {
    return NextResponse.json({ ok: true, handled: "error_ignored" });
  }
}
