import { asc, eq } from "drizzle-orm";
import type { ChatMessageItem } from "@/data/default-content";
import type { Database } from "@/db";
import { chatMessages } from "@/db/schema";

export async function listDbMessages(
  db: Database,
  sessionId: string,
): Promise<ChatMessageItem[]> {
  const rows = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.sessionId, sessionId))
    .orderBy(asc(chatMessages.createdAt), asc(chatMessages.id));

  return rows.map((row) => ({
    id: row.id,
    sessionId: row.sessionId,
    role: row.role === "user" ? "user" : "assistant",
    content: row.content,
    source:
      row.source === "admin_kb"
        ? "admin_kb"
        : row.source === "ai"
          ? "ai"
          : "user",
    isEdited: row.isEdited,
    createdAt: row.createdAt.toISOString(),
  }));
}
