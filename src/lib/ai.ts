import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";
import { eq, sql } from "drizzle-orm";
import type { ServiceItem, SiteContentMap } from "@/data/default-content";
import type { Database } from "@/db";
import { getActiveServices, getSiteContent } from "@/db/queries";
import { qaEntries } from "@/db/schema";
import { formatUzs } from "@/lib/format";

const STOP_WORDS = new Set([
  "сколько",
  "стоит",
  "стоят",
  "цена",
  "цены",
  "можно",
  "нужно",
  "какой",
  "какая",
  "какие",
  "если",
  "есть",
  "меня",
  "вас",
  "вам",
  "или",
  "для",
  "при",
  "где",
  "как",
  "что",
  "это",
  "подскажите",
  "скажите",
]);

export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function findMatchingQaEntry(db: Database, question: string) {
  const normalized = normalizeQuestion(question);
  if (!normalized) return null;

  const entries = await db.select().from(qaEntries);
  if (entries.length === 0) return null;

  const sorted = [...entries].sort((a, b) => {
    if (a.source === b.source) return b.hitCount - a.hitCount;
    return a.source === "admin" ? -1 : 1;
  });

  const exact = sorted.find((e) => e.normalizedQuestion === normalized);
  if (exact) {
    await db
      .update(qaEntries)
      .set({ hitCount: sql`${qaEntries.hitCount} + 1`, updatedAt: new Date() })
      .where(eq(qaEntries.id, exact.id));
    return exact;
  }

  const allTokens = normalized.split(" ").filter((t) => t.length >= 3);
  const meaningfulTokens = allTokens.filter((t) => !STOP_WORDS.has(t));
  const queryTokens =
    meaningfulTokens.length > 0 ? meaningfulTokens : allTokens;
  if (queryTokens.length === 0) return null;

  const threshold = queryTokens.length >= 3 ? 0.55 : 0.65;
  let bestEntry: (typeof sorted)[number] | null = null;
  let bestScore = 0;

  for (const entry of sorted) {
    const haystack = `${entry.normalizedQuestion} ${entry.keywords}`;
    let matched = 0;
    for (const token of queryTokens) {
      if (haystack.includes(token)) matched += 1;
    }
    const score = matched / queryTokens.length;
    if (score >= threshold && score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry) {
    await db
      .update(qaEntries)
      .set({ hitCount: sql`${qaEntries.hitCount} + 1`, updatedAt: new Date() })
      .where(eq(qaEntries.id, bestEntry.id));
  }

  return bestEntry;
}

function buildSystemInstruction(
  content: SiteContentMap,
  services: ServiceItem[],
): string {
  const catalogLines = services
    .map(
      (s) =>
        `- ${s.title} (${s.category}): ${formatUzs(s.priceUzs)}, около ${s.durationMin} мин`,
    )
    .join("\n");

  return [
    `Ты вежливый и точный технический консультант автосервиса ${content.brand_name} в Ташкенте (Узбекистан).`,
    `Адрес: ${content.address}. Телефон: ${content.phone}. График: ${content.hours}.`,
    "Гарантия на работы и запчасти: 6 месяцев или 10 000 км пробега.",
    "Отвечай кратко (2-4 предложения), по делу, на русском языке, указывай цены исключительно в узбекских сумах (сум) и не используй длинные тире.",
    "Актуальный прайс-лист услуг:",
    catalogLines,
  ].join("\n");
}

async function callGemini(
  question: string,
  systemInstruction: string,
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
    const response = await ai.models.generateContent({
      model,
      contents: question,
      config: { systemInstruction },
    });
    const text = response.text?.trim();
    return text && text.length > 0 ? text : null;
  } catch {
    return null;
  }
}

async function callGroq(
  question: string,
  systemInstruction: string,
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const groq = new Groq({ apiKey });
    const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
    const completion = await groq.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: question },
      ],
      temperature: 0.3,
      max_tokens: 350,
    });
    const text = completion.choices[0]?.message?.content?.trim();
    return text && text.length > 0 ? text : null;
  } catch {
    return null;
  }
}

function generateCatalogFallbackAnswer(
  question: string,
  content: SiteContentMap,
  services: ServiceItem[],
): string {
  const normalized = normalizeQuestion(question);
  const queryTokens = normalized.split(" ").filter((t) => t.length >= 3);

  let bestService: ServiceItem | null = null;
  let bestScore = 0;

  for (const service of services) {
    const haystack = normalizeQuestion(
      `${service.title} ${service.category} ${service.description}`,
    );
    let hits = 0;
    for (const token of queryTokens) {
      if (haystack.includes(token)) hits += 1;
    }
    if (hits > bestScore) {
      bestScore = hits;
      bestService = service;
    }
  }

  if (bestService && bestScore >= 1) {
    return `${bestService.title} в ${content.brand_name} стоит ${formatUzs(bestService.priceUzs)} (время выполнения около ${bestService.durationMin} мин). Записаться можно через форму на сайте или по телефону ${content.phone}.`;
  }

  return `В ${content.brand_name} (${content.address}) мы выполняем плановое ТО от 280 000 сум, компьютерную диагностику от 180 000 сум, ремонт ходовой и обслуживание гибридов BYD. Для точного расчета оставьте заявку на сайте или позвоните по номеру ${content.phone}.`;
}

export async function generateLlmAnswer(
  question: string,
  content: SiteContentMap,
  services: ServiceItem[],
): Promise<string> {
  const systemInstruction = buildSystemInstruction(content, services);
  const preferred = process.env.AI_PROVIDER?.trim().toLowerCase();

  if (preferred === "groq") {
    const groqText = await callGroq(question, systemInstruction);
    if (groqText) return groqText;
    const geminiText = await callGemini(question, systemInstruction);
    if (geminiText) return geminiText;
  } else {
    const geminiText = await callGemini(question, systemInstruction);
    if (geminiText) return geminiText;
    const groqText = await callGroq(question, systemInstruction);
    if (groqText) return groqText;
  }

  return generateCatalogFallbackAnswer(question, content, services);
}

export async function answerAndPersistQuestion(
  db: Database,
  question: string,
): Promise<{
  answer: string;
  source: "admin_kb" | "ai";
  qaEntryId: number;
  createdNewQa: boolean;
}> {
  const matched = await findMatchingQaEntry(db, question);
  if (matched) {
    return {
      answer: matched.answer,
      source: matched.source === "admin" ? "admin_kb" : "ai",
      qaEntryId: matched.id,
      createdNewQa: false,
    };
  }

  const [content, activeServices] = await Promise.all([
    getSiteContent(),
    getActiveServices(),
  ]);

  const answer = await generateLlmAnswer(question, content, activeServices);
  const normalized = normalizeQuestion(question);

  const [inserted] = await db
    .insert(qaEntries)
    .values({
      question: question.trim(),
      normalizedQuestion: normalized,
      keywords: normalized,
      answer,
      source: "ai",
      hitCount: 1,
    })
    .returning({ id: qaEntries.id });

  return {
    answer,
    source: "ai",
    qaEntryId: inserted.id,
    createdNewQa: true,
  };
}
