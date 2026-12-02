import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  type ChatMessageItem,
  type QaEntry,
} from "@/data/default-content";
import { formatUzs } from "@/lib/format";

interface ChatStoreState {
  qaEntries: QaEntry[];
  messagesBySession: Map<string, ChatMessageItem[]>;
  nextQaId: number;
  nextMsgId: number;
}

const globalForStore = globalThis as unknown as {
  __vektorPreviewChatStore?: ChatStoreState;
};

function getStore(): ChatStoreState {
  if (!globalForStore.__vektorPreviewChatStore) {
    globalForStore.__vektorPreviewChatStore = {
      qaEntries: DEFAULT_QA_ENTRIES.map((item) => ({ ...item })),
      messagesBySession: new Map<string, ChatMessageItem[]>(),
      nextQaId: DEFAULT_QA_ENTRIES.length + 1,
      nextMsgId: 1,
    };
  }
  return globalForStore.__vektorPreviewChatStore;
}

export function normalizeQuestionText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findBestQaEntry(query: string, entries: QaEntry[]): QaEntry | null {
  const normalized = normalizeQuestionText(query);
  if (!normalized) return null;

  const sorted = [...entries].sort((a, b) => {
    if (a.source === b.source) return b.hitCount - a.hitCount;
    return a.source === "admin" ? -1 : 1;
  });

  const exact = sorted.find((e) => e.normalizedQuestion === normalized);
  if (exact) return exact;

  const queryTokens = normalized.split(" ").filter((t) => t.length > 2);
  if (queryTokens.length === 0) return null;

  let bestEntry: QaEntry | null = null;
  let bestScore = 0;

  for (const entry of sorted) {
    const haystack = `${entry.normalizedQuestion} ${entry.keywords}`;
    let matched = 0;
    for (const token of queryTokens) {
      if (haystack.includes(token)) matched += 1;
    }
    const score = matched / queryTokens.length;
    if (score >= 0.5 && score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestEntry;
}

function generatePreviewFallbackAnswer(question: string): string {
  const normalized = normalizeQuestionText(question);
  const matchedService = DEFAULT_SERVICES.find((service) => {
    const titleNorm = normalizeQuestionText(service.title);
    const words = titleNorm.split(" ").filter((w) => w.length > 3);
    return words.some((w) => normalized.includes(w));
  });

  if (matchedService) {
    return `${matchedService.title} в нашем сервисе в Ташкенте стоит ${formatUzs(matchedService.priceUzs)}. Ориентировочное время выполнения: ${matchedService.durationMin} минут. Вы можете записаться через форму ниже или по номеру +998 (71) 200-45-80.`;
  }

  return "Мы выполняем диагностику, плановое ТО, ремонт ходовой, двигателя и обслуживание гибридов BYD. Точная смета в сумах составляется перед началом работ. Оставьте заявку в форме записи или позвоните по номеру +998 (71) 200-45-80.";
}

export function getSessionMessages(sessionId: string): ChatMessageItem[] {
  const store = getStore();
  return store.messagesBySession.get(sessionId) ?? [];
}

export function clearSessionMessages(sessionId: string): void {
  const store = getStore();
  store.messagesBySession.set(sessionId, []);
}

export function askPreviewAssistant(
  sessionId: string,
  question: string,
): { userMessage: ChatMessageItem; assistantMessage: ChatMessageItem } {
  const store = getStore();
  const list = store.messagesBySession.get(sessionId) ?? [];
  const now = new Date().toISOString();

  const userMessage: ChatMessageItem = {
    id: store.nextMsgId++,
    sessionId,
    role: "user",
    content: question.trim(),
    source: "user",
    isEdited: false,
    createdAt: now,
  };

  const matched = findBestQaEntry(question, store.qaEntries);
  let answerText: string;
  let answerSource: "admin_kb" | "ai";

  if (matched) {
    matched.hitCount += 1;
    answerText = matched.answer;
    answerSource = matched.source === "admin" ? "admin_kb" : "ai";
  } else {
    answerText = generatePreviewFallbackAnswer(question);
    answerSource = "ai";
    const normalized = normalizeQuestionText(question);
    store.qaEntries.push({
      id: store.nextQaId++,
      question: question.trim(),
      normalizedQuestion: normalized,
      keywords: normalized,
      answer: answerText,
      source: "ai",
      hitCount: 1,
    });
  }

  const assistantMessage: ChatMessageItem = {
    id: store.nextMsgId++,
    sessionId,
    role: "assistant",
    content: answerText,
    source: answerSource,
    isEdited: false,
    createdAt: new Date().toISOString(),
  };

  store.messagesBySession.set(sessionId, [...list, userMessage, assistantMessage]);
  return { userMessage, assistantMessage };
}

export function updatePreviewMessage(
  sessionId: string,
  messageId: number,
  content: string,
): ChatMessageItem[] | null {
  const store = getStore();
  const list = store.messagesBySession.get(sessionId);
  if (!list) return null;

  const idx = list.findIndex((m) => m.id === messageId);
  if (idx === -1) return null;

  const target = list[idx];
  const updatedList = [...list];
  updatedList[idx] = {
    ...target,
    content: content.trim(),
    isEdited: true,
  };

  if (target.role === "user") {
    const nextMsg = updatedList[idx + 1];
    const matched = findBestQaEntry(content, store.qaEntries);
    const answerText = matched
      ? matched.answer
      : generatePreviewFallbackAnswer(content);
    const answerSource: "admin_kb" | "ai" =
      matched && matched.source === "admin" ? "admin_kb" : "ai";

    if (!matched) {
      const normalized = normalizeQuestionText(content);
      store.qaEntries.push({
        id: store.nextQaId++,
        question: content.trim(),
        normalizedQuestion: normalized,
        keywords: normalized,
        answer: answerText,
        source: "ai",
        hitCount: 1,
      });
    }

    if (nextMsg && nextMsg.role === "assistant") {
      updatedList[idx + 1] = {
        ...nextMsg,
        content: answerText,
        source: answerSource,
        isEdited: true,
      };
    }
  }

  store.messagesBySession.set(sessionId, updatedList);
  return updatedList;
}

export function deletePreviewMessage(
  sessionId: string,
  messageId: number,
): ChatMessageItem[] | null {
  const store = getStore();
  const list = store.messagesBySession.get(sessionId);
  if (!list) return null;

  const filtered = list.filter((m) => m.id !== messageId);
  if (filtered.length === list.length) return null;

  store.messagesBySession.set(sessionId, filtered);
  return filtered;
}
