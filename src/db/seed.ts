import { config } from "dotenv";
import { count } from "drizzle-orm";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  type SiteContentMap,
} from "../data/default-content";
import { getDb } from "./index";
import { qaEntries, services, siteContent } from "./schema";

config({ path: ".env.local" });
config();

const CONTENT_LABELS: Record<keyof SiteContentMap, string> = {
  brand_name: "Название бренда",
  hero_eyebrow: "Верхняя подпись Hero",
  hero_title: "Главный заголовок Hero",
  hero_subtitle: "Подзаголовок Hero",
  address: "Адрес техцентра",
  phone: "Телефон (+998)",
  hours: "График работы",
  about_title: "Заголовок раздела о подходе",
  about_text: "Текст раздела о подходе",
};

async function runSeed() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL не задан в .env.local или .env");
    process.exit(1);
  }

  console.log("Seeding site_content...");
  const contentEntries = (
    Object.entries(DEFAULT_SITE_CONTENT) as [keyof SiteContentMap, string][]
  ).map(([key, value]) => ({
    key,
    value,
    label: CONTENT_LABELS[key],
  }));

  await db
    .insert(siteContent)
    .values(contentEntries)
    .onConflictDoNothing({ target: siteContent.key });

  const [{ value: serviceCount }] = await db
    .select({ value: count() })
    .from(services);

  if (serviceCount === 0) {
    console.log("Seeding services (UZS)...");
    await db.insert(services).values(
      DEFAULT_SERVICES.map((item) => ({
        title: item.title,
        category: item.category,
        description: item.description,
        priceUzs: item.priceUzs,
        durationMin: item.durationMin,
        isActive: item.isActive,
        sortOrder: item.sortOrder,
      })),
    );
  }

  const [{ value: qaCount }] = await db
    .select({ value: count() })
    .from(qaEntries);

  if (qaCount === 0) {
    console.log("Seeding qa_entries...");
    await db.insert(qaEntries).values(
      DEFAULT_QA_ENTRIES.map((item) => ({
        question: item.question,
        normalizedQuestion: item.normalizedQuestion,
        keywords: item.keywords,
        answer: item.answer,
        source: item.source,
        hitCount: item.hitCount,
      })),
    );
  }

  console.log("Seed completed successfully.");
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
