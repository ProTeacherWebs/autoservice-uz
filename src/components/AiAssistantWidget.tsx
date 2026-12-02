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
import { MagneticButton } from "@/components/MagneticButton";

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
            className="mb-3 flex h-[min(540px,calc(100dvh-110px))] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden border border-[#A89060]/45 bg-[#111315] shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-white/10 bg-[#181B1F] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center bg-[#A89060] text-[#111315]">
                  <Robot size={18} weight="bold" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-medium uppercase tracking-[0.08em] text-[#F7F5F0]">
                    Vektor AI Ассистент
                  </h2>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9AA4B2]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>Прайс в сумах и база знаний</span>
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
                    className="flex h-8 w-8 items-center justify-center text-[#9AA4B2] transition-colors hover:bg-white/10 hover:text-[#F7F5F0]"
                  >
                    <ArrowCounterClockwise
                      size={16}
                      weight="regular"
                      aria-hidden="true"
                    />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Свернуть ассистента"
                  className="flex h-8 w-8 items-center justify-center text-[#9AA4B2] transition-colors hover:bg-white/10 hover:text-[#F7F5F0]"
                >
                  <X size={17} weight="regular" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="border border-white/10 bg-[#181B1F] p-3.5 text-sm leading-relaxed text-[#F7F5F0]">
                    Подскажу цены в сумах, сроки ремонта и свободное время для
                    записи в Ташкенте. Задайте вопрос или выберите готовый
                    запрос.
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendQuestion(q)}
                        className="border border-[#A89060]/40 bg-[#181B1F] px-3 py-2 text-left text-xs text-[#F7F5F0] transition-colors hover:border-[#C5AE7E] hover:bg-[#1E2228]"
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
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.95 }
                        }
                        transition={{ duration: 0.18 }}
                        className={`flex flex-col ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`group relative max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed ${
                            isUser
                              ? "bg-[#A89060] text-[#111315]"
                              : "border border-white/10 bg-[#181B1F] text-[#F7F5F0]"
                          }`}
                        >
                          {isEditing ? (
                            <div className="space-y-2">
                              <textarea
                                value={editDraft}
                                onChange={(e) => setEditDraft(e.target.value)}
                                rows={2}
                                aria-label="Редактировать сообщение"
                                className="w-full min-w-[220px] border border-[#111315]/25 bg-white/95 p-2 text-xs text-[#111315] focus:outline-none"
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(null);
                                    setEditDraft("");
                                  }}
                                  className="bg-black/15 px-2.5 py-1 text-xs font-medium text-[#111315]"
                                >
                                  Отмена
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleSaveEdit(msg.id)}
                                  className="inline-flex items-center gap-1 bg-[#111315] px-2.5 py-1 text-xs font-medium text-[#F7F5F0]"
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
                            <span className="font-mono text-[#C5AE7E]">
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
                                  className="p-0.5 text-[#9AA4B2] transition-colors hover:text-[#F7F5F0]"
                                >
                                  <PencilSimple
                                    size={13}
                                    weight="regular"
                                    aria-hidden="true"
                                  />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void handleDeleteMessage(msg.id)}
                                aria-label="Удалить сообщение"
                                title="Удалить"
                                className="p-0.5 text-[#9AA4B2] transition-colors hover:text-rose-400"
                              >
                                <Trash
                                  size={13}
                                  weight="regular"
                                  aria-hidden="true"
                                />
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
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#C5AE7E]" />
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
              className="border-t border-white/10 bg-[#181B1F] p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Спросите про ремонт или цену в сумах"
                  aria-label="Вопрос AI-ассистенту"
                  className="h-10 flex-1 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] placeholder:text-[#9AA4B2]/70 focus:border-[#C5AE7E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoading || input.trim().length < 2}
                  aria-label="Отправить вопрос"
                  className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#A89060] text-[#111315] transition-colors hover:bg-[#C5AE7E] disabled:opacity-50"
                >
                  <PaperPlaneRight size={17} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <MagneticButton>
        <motion.button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          whileHover={reduceMotion ? undefined : { scale: 1.03 }}
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Закрыть AI-ассистента" : "Открыть AI-ассистента"}
          className="inline-flex items-center gap-2.5 border border-[#C5AE7E]/60 bg-[#111315] px-5 py-3 font-display text-sm font-medium uppercase tracking-[0.12em] text-[#C5AE7E] shadow-xl transition-colors hover:bg-[#A89060] hover:text-[#111315]"
        >
          {isOpen ? (
            <X size={18} weight="bold" aria-hidden="true" />
          ) : (
            <ChatCircleDots size={19} weight="bold" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">AI-помощник</span>
        </motion.button>
      </MagneticButton>
    </div>
  );
}
