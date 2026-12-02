import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const siteContent = pgTable("site_content", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  label: text("label").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  priceUzs: integer("price_uzs").notNull(),
  durationMin: integer("duration_min").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const qaEntries = pgTable("qa_entries", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  normalizedQuestion: text("normalized_question").notNull(),
  keywords: text("keywords").default("").notNull(),
  answer: text("answer").notNull(),
  source: text("source").notNull(),
  hitCount: integer("hit_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const chatSessions = pgTable("chat_sessions", {
  id: text("id").primaryKey(),
  clientType: text("client_type").default("web").notNull(),
  telegramUserId: text("telegram_user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => chatSessions.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  source: text("source").notNull(),
  qaEntryId: integer("qa_entry_id").references(() => qaEntries.id, {
    onDelete: "set null",
  }),
  isEdited: boolean("is_edited").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const feedbackRequests = pgTable("feedback_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  carModel: text("car_model").notNull(),
  serviceSummary: text("service_summary").default("").notNull(),
  estimatedUzs: integer("estimated_uzs").default(0).notNull(),
  message: text("message").default("").notNull(),
  source: text("source").default("web").notNull(),
  telegramUserId: text("telegram_user_id"),
  status: text("status").default("new").notNull(),
  telegramSent: boolean("telegram_sent").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
