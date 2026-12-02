import { asc, eq, sql } from "drizzle-orm";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  SERVICE_CATEGORIES,
  type ServiceCategory,
  type ServiceItem,
  type SiteContentMap,
} from "@/data/default-content";
import { getDb, isDatabaseConfigured } from "@/db";
import { feedbackRequests, services, siteContent } from "@/db/schema";

function normalizeCategory(raw: string): ServiceCategory {
  if (SERVICE_CATEGORIES.includes(raw as ServiceCategory)) {
    return raw as ServiceCategory;
  }
  return "ТО и масла";
}

export async function getSiteContent(): Promise<SiteContentMap> {
  const db = getDb();
  if (!db) return DEFAULT_SITE_CONTENT;

  try {
    const rows = await db.select().from(siteContent);
    if (rows.length === 0) return DEFAULT_SITE_CONTENT;

    const merged: SiteContentMap = { ...DEFAULT_SITE_CONTENT };
    for (const row of rows) {
      if (row.key in merged) {
        merged[row.key as keyof SiteContentMap] = row.value;
      }
    }
    return merged;
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export async function getActiveServices(): Promise<ServiceItem[]> {
  const db = getDb();
  if (!db) return DEFAULT_SERVICES;

  try {
    const rows = await db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(asc(services.sortOrder), asc(services.id));

    if (rows.length === 0) return DEFAULT_SERVICES;

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      category: normalizeCategory(row.category),
      description: row.description,
      priceUzs: row.priceUzs,
      durationMin: row.durationMin,
      isActive: row.isActive,
      sortOrder: row.sortOrder,
    }));
  } catch {
    return DEFAULT_SERVICES;
  }
}

export interface CreateFeedbackInput {
  name: string;
  phone: string;
  carModel: string;
  serviceSummary?: string;
  estimatedUzs?: number;
  message?: string;
  source?: "web" | "tma";
  telegramUserId?: string | null;
}

export async function createFeedbackRequest(input: CreateFeedbackInput): Promise<{
  persisted: boolean;
  id: number;
}> {
  const db = getDb();
  if (!db) {
    return { persisted: false, id: Date.now() };
  }

  try {
    const [inserted] = await db
      .insert(feedbackRequests)
      .values({
        name: input.name,
        phone: input.phone,
        carModel: input.carModel,
        serviceSummary: input.serviceSummary ?? "",
        estimatedUzs: input.estimatedUzs ?? 0,
        message: input.message ?? "",
        source: input.source ?? "web",
        telegramUserId: input.telegramUserId ?? null,
        status: "new",
        telegramSent: false,
      })
      .returning({ id: feedbackRequests.id });

    return { persisted: true, id: inserted.id };
  } catch {
    return { persisted: false, id: Date.now() };
  }
}

export async function checkDatabaseHealth(): Promise<{
  databaseConfigured: boolean;
  databaseConnected: boolean;
}> {
  const configured = isDatabaseConfigured();
  const db = getDb();
  if (!configured || !db) {
    return { databaseConfigured: configured, databaseConnected: false };
  }

  try {
    await db.execute(sql`SELECT 1`);
    return { databaseConfigured: true, databaseConnected: true };
  } catch {
    return { databaseConfigured: true, databaseConnected: false };
  }
}
