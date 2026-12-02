"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChatCircleDots,
  X,
  PaperPlaneRight,
  PencilSimple,
  Trash,
  Check,
  ArrowCounterClockwise,
  Robot,
} from "@phosphor-icons/react";
import type { ChatMessageItem } from "@/data/default-content";

const QUICK_QUESTIONS = [
  "Сколько стоит замена масла?",
  "Где вы находитесь в Ташкенте?",
  "Обслуживаете ли BYD и гибриды?",
];

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "ssr-session";
  const key = "vektor_auto_chat_session_v1";
  const existing = window.localStorage.getItem(key);
  if (existing) return existing;
  const created =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  window.localStorage.setItem(key, created);
  return created;
}

export function AiAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const sessionIdRef = useRef<string>("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [errorText, setErrorText] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const sid = getOrCreateSessionId();
    sessionIdRef.current = sid;
    fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.messages) {
          setMessages(data.messages);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    const sid = sessionIdRef.current || getOrCreateSessionId();
    sessionIdRef.current = sid;
    if (!trimmed || !sid || isLoading) return;

    setErrorText(null);
    setIsLoading(true);
    setInput("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sid, question: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorText(data.error ?? "Не удалось получить ответ");
        return;
      }
      setMessages(data.messages ?? []);
    } catch {
      setErrorText("Ошибка соединения с сервером");
    } finally {
      setIsLoading(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  async function handleSaveEdit(messageId: number) {
    const trimmed = editDraft.trim();
    const sid = sessionIdRef.current;
    if (!trimmed || !sid) return;

    setIsLoading(true);
    setErrorText(null);
    try {
      const res = await fetch(`/api/chat/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sid, content: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorText(data.error ?? "Не удалось обновить сообщение");
        return;
      }
      setMessages(data.messages ?? []);
      setEditingId(null);
      setEditDraft("");
    } catch {
      setErrorText("Ошибка сохранения");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteMessage(messageId: number) {
    const sid = sessionIdRef.current;
    if (!sid) return;
    setErrorText(null);
    try {
      const res = await fetch(
        `/api/chat/messages/${messageId}?sessionId=${encodeURIComponent(sid)}`,
        { method: "DELETE" },
      );
      const data = await res.json();
      if (res.ok && data.messages) {
        setMessages(data.messages);
      }
    } catch {
      setErrorText("Не удалось удалить сообщение");
    }
  }

  async function handleClearChat() {
    const sid = sessionIdRef.current;
    if (!sid) return;
    await fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}`, {
      method: "DELETE",
    });
    setMessages([]);
    setEditingId(null);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            aria-label="Чат с AI-ассистентом Vektor Auto"
            initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.96 }
            }
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="mb-3 flex h-[min(540px,calc(100dvh-110px))] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#151920] shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-white/10 bg-[#1C222B] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F97316] text-[#0D0F12]">
                  <Robot size={18} weight="bold" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#F3F5F7]">
                    Vektor AI Ассистент
                  </h2>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9AA4B2]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>Прайс и база знаний онлайн</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title="Очистить историю"
                    aria-label="Очистить историю чата"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9AA4B2] transition-colors hover:bg-white/10 hover:text-[#F3F5F7]"
                  >
                    <ArrowCounterClockwise size={16} weight="regular" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Свернуть ассистента"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9AA4B2] transition-colors hover:bg-white/10 hover:text-[#F3F5F7]"
                >
                  <X size={17} weight="regular" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-white/10 bg-[#1C222B] p-3.5 text-sm leading-relaxed text-[#F3F5F7]">
                    Подскажу цены в сумах, сроки ремонта и свободное время для
                    записи в Ташкенте. Задайте вопрос или выберите частый запрос.
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendQuestion(q)}
                        className="rounded-xl border border-white/10 bg-[#0D0F12] px-3 py-2 text-left text-xs text-[#F3F5F7] transition-colors hover:border-[#F97316]/60 hover:bg-[#1C222B]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {messages.map((msg) => {
                    const isUser = msg.role === "user";
                    const isEditing = editingId === msg.id;

                    return (
                      <motion.div
                        key={msg.id}
                        layout
                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.18 }}
                        className={`flex flex-col ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`group relative max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            isUser
                              ? "bg-[#F97316] text-[#0D0F12]"
                              : "border border-white/10 bg-[#1C222B] text-[#F3F5F7]"
                          }`}
                        >
                          {isEditing ? (
                            <div className="space-y-2">
                              <textarea
                                value={editDraft}
                                onChange={(e) => setEditDraft(e.target.value)}
                                rows={2}
                                aria-label="Редактировать сообщение"
                                className="w-full min-w-[220px] rounded-lg border border-[#0D0F12]/25 bg-white/90 p-2 text-xs text-[#0D0F12] focus:outline-none"
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(null);
                                    setEditDraft("");
                                  }}
                                  className="rounded-lg bg-black/15 px-2.5 py-1 text-xs font-medium text-[#0D0F12]"
                                >
                                  Отмена
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleSaveEdit(msg.id)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#0D0F12] px-2.5 py-1 text-xs font-medium text-[#F3F5F7]"
                                >
                                  <Check size={12} weight="bold" aria-hidden="true" />
                                  <span>Сохранить</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                          )}
                        </div>

                        <div className="mt-1 flex items-center gap-2 px-1 text-[11px] text-[#9AA4B2]">
                          {!isUser && (
                            <span className="font-mono">
                              {msg.source === "admin_kb"
                                ? "База знаний"
                                : "AI-ассистент"}
                            </span>
                          )}
                          {msg.isEdited && <span>изменено</span>}
                          {!isEditing && (
                            <div className="flex items-center gap-1.5">
                              {isUser && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(msg.id);
                                    setEditDraft(msg.content);
                                  }}
                                  aria-label="Редактировать сообщение"
                                  title="Редактировать"
                                  className="rounded p-0.5 text-[#9AA4B2] transition-colors hover:text-[#F3F5F7]"
                                >
                                  <PencilSimple size={13} weight="regular" aria-hidden="true" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void handleDeleteMessage(msg.id)}
                                aria-label="Удалить сообщение"
                                title="Удалить"
                                className="rounded p-0.5 text-[#9AA4B2] transition-colors hover:text-rose-400"
                              >
                                <Trash size={13} weight="regular" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-[#9AA4B2]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#F97316]" />
                  <span>Ассистент подбирает ответ...</span>
                </div>
              )}

              {errorText && (
                <p role="alert" className="text-xs text-rose-400">
                  {errorText}
                </p>
              )}
              <div ref={listEndRef} />
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="border-t border-white/10 bg-[#0D0F12] p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Спросите про ремонт или цену в сумах"
                  aria-label="Вопрос AI-ассистенту"
                  className="h-10 flex-1 rounded-xl border border-white/15 bg-[#151920] px-3 text-sm text-[#F3F5F7] placeholder:text-[#9AA4B2]/70 focus:border-[#F97316] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoading || input.trim().length < 2}
                  aria-label="Отправить вопрос"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F97316] text-[#0D0F12] transition-colors hover:bg-[#EA580C] disabled:opacity-50"
                >
                  <PaperPlaneRight size={17} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={reduceMotion ? undefined : { scale: 1.03 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Закрыть AI-ассистента" : "Открыть AI-ассистента"}
        className="inline-flex items-center gap-2.5 rounded-2xl border border-[#F97316]/40 bg-[#F97316] px-4 py-3 text-sm font-semibold text-[#0D0F12] shadow-lg transition-colors hover:bg-[#EA580C]"
      >
        {isOpen ? (
          <X size={19} weight="bold" aria-hidden="true" />
        ) : (
          <ChatCircleDots size={20} weight="bold" aria-hidden="true" />
        )}
        <span className="whitespace-nowrap">AI-помощник</span>
      </motion.button>
    </div>
  );
}
