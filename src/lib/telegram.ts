import { createHmac, timingSafeEqual } from "node:crypto";
import { formatUzs } from "@/lib/format";

export interface TelegramWebAppUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

export function verifyTelegramInitData(initData: string): {
  valid: boolean;
  user: TelegramWebAppUser | null;
  reason?: string;
} {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!botToken) {
    return { valid: false, user: null, reason: "bot_token_missing" };
  }

  try {
    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    if (!hash) {
      return { valid: false, user: null, reason: "hash_missing" };
    }

    const authDate = Number(params.get("auth_date") ?? "0");
    const nowSec = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(authDate) || nowSec - authDate > 86400) {
      return { valid: false, user: null, reason: "expired_auth_date" };
    }

    const pairs: string[] = [];
    for (const [key, value] of params.entries()) {
      if (key !== "hash") {
        pairs.push(`${key}=${value}`);
      }
    }
    pairs.sort((a, b) => a.localeCompare(b));
    const dataCheckString = pairs.join("\n");

    const secretKey = createHmac("sha256", "WebAppData")
      .update(botToken)
      .digest();
    const expectedHash = createHmac("sha256", secretKey)
      .update(dataCheckString)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedHash, "hex");
    const providedBuf = Buffer.from(hash, "hex");
    if (
      expectedBuf.length !== providedBuf.length ||
      !timingSafeEqual(expectedBuf, providedBuf)
    ) {
      return { valid: false, user: null, reason: "invalid_signature" };
    }

    const rawUser = params.get("user");
    const user = rawUser ? (JSON.parse(rawUser) as TelegramWebAppUser) : null;
    return { valid: true, user };
  } catch {
    return { valid: false, user: null, reason: "malformed_init_data" };
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export async function sendFeedbackToTelegram(payload: {
  requestId: number;
  name: string;
  phone: string;
  carModel: string;
  serviceSummary: string;
  estimatedUzs: number;
  message: string;
  source: "web" | "tma";
}): Promise<{ sent: boolean; reason?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!token || !chatId) {
    return { sent: false, reason: "not_configured" };
  }

  const sourceLabel =
    payload.source === "tma" ? "Telegram Mini App" : "Веб-сайт";
  const lines = [
    `<b>Новая заявка Vektor Auto #${payload.requestId}</b>`,
    `<b>Источник:</b> ${sourceLabel}`,
    `<b>Клиент:</b> ${escapeHtml(payload.name)}`,
    `<b>Телефон:</b> <code>${escapeHtml(payload.phone)}</code>`,
    `<b>Автомобиль:</b> ${escapeHtml(payload.carModel)}`,
  ];

  if (payload.serviceSummary) {
    lines.push(`<b>Услуги:</b> ${escapeHtml(payload.serviceSummary)}`);
  }
  if (payload.estimatedUzs > 0) {
    lines.push(`<b>Предварительная смета:</b> ${formatUzs(payload.estimatedUzs)}`);
  }
  if (payload.message) {
    lines.push(`<b>Комментарий:</b> ${escapeHtml(payload.message)}`);
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
        }),
      },
    );
    if (!res.ok) {
      return { sent: false, reason: `telegram_http_${res.status}` };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: "network_error" };
  }
}

export async function sendTelegramStartMessage(chatId: number): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return false;

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") || "";
  const tmaUrl = appUrl ? `${appUrl}/tma` : "";
  const canUseWebAppButton = tmaUrl.startsWith("https://");

  const body: Record<string, unknown> = {
    chat_id: chatId,
    text: canUseWebAppButton
      ? "Добро пожаловать в Vektor Auto (Ташкент). Откройте мини-приложение, чтобы рассчитать ТО в сумах, записаться в бокс или задать вопрос ассистенту."
      : `Добро пожаловать в Vektor Auto (Ташкент). Мини-приложение доступно по адресу: ${tmaUrl || "/tma"}`,
  };

  if (canUseWebAppButton) {
    body.reply_markup = {
      inline_keyboard: [
        [
          {
            text: "Открыть Vektor Auto",
            web_app: { url: tmaUrl },
          },
        ],
      ],
    };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}
