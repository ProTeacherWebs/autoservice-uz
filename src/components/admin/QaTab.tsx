"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Check,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
  X,
} from "@phosphor-icons/react";

export interface AdminQaRow {
  id: number;
  question: string;
  normalizedQuestion: string;
  keywords: string;
  answer: string;
  source: string;
  hitCount: number;
  updatedAt: string;
}

interface QaTabProps {
  initialItems: AdminQaRow[];
  onRefresh: () => Promise<void>;
}

export function QaTab({ initialItems, onRefresh }: QaTabProps) {
  const [filterSource, setFilterSource] = useState<"all" | "admin" | "ai">("all");
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [keywords, setKeywords] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<{
    question: string;
    answer: string;
    keywords: string;
    source: "admin" | "ai";
  }>({ question: "", answer: "", keywords: "", source: "admin" });
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialItems.filter((item) => {
      if (filterSource !== "all" && item.source !== filterSource) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
      );
    });
  }, [initialItems, filterSource, search]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer, keywords }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Не удалось добавить запись Q&A");
        return;
      }
      setQuestion("");
      setAnswer("");
      setKeywords("");
      await onRefresh();
    } catch {
      setErrorMsg("Ошибка сети");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(id: number) {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/qa/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editDraft),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Не удалось обновить запись");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handlePromoteToAdmin(item: AdminQaRow) {
    setBusy(true);
    try {
      await fetch(`/api/admin/qa/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "admin" }),
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: number) {
    setBusy(true);
    try {
      await fetch(`/api/admin/qa/${id}`, { method: "DELETE" });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F7F5F0]">
          База знаний Q&amp;A для AI-ассистента
        </h2>
        <p className="mt-1 text-xs text-[#9AA4B2]">
          Записи с источником <span className="text-[#C5AE7E]">admin</span>{" "}
          выдаются пользователю напрямую в первую очередь. Новые ответы от ИИ
          попадают сюда автоматически с меткой{" "}
          <span className="text-[#C5AE7E]">ai</span>.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 border border-[#A89060]/35 bg-[#181B1F] p-5 md:grid-cols-12"
      >
        <div className="flex flex-col gap-1.5 md:col-span-6">
          <label
            htmlFor="qa-question"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
          >
            Вопрос клиента
          </label>
          <input
            id="qa-question"
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Есть ли безналичная оплата через Payme и Click?"
            className="h-10 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-6">
          <label
            htmlFor="qa-keywords"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
          >
            Ключевые слова (через пробел)
          </label>
          <input
            id="qa-keywords"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="оплата payme click uzcard humo перечисление"
            className="h-10 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-9">
          <label
            htmlFor="qa-answer"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
          >
            Эталонный ответ
          </label>
          <textarea
            id="qa-answer"
            rows={2}
            required
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Да, принимаем наличные в сумах, карты Uzcard/Humo, Payme, Click и перечисление для юрлиц."
            className="border border-white/15 bg-[#111315] p-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          />
        </div>

        <div className="flex items-end md:col-span-3">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 w-full items-center justify-center gap-2 bg-[#A89060] px-4 font-display text-xs font-medium uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E] disabled:opacity-50"
          >
            <Plus size={15} weight="bold" aria-hidden="true" />
            <span>Добавить в базу</span>
          </button>
        </div>
      </form>

      {errorMsg && (
        <p className="border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-300">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(
            [
              { id: "all", label: `Все (${initialItems.length})` },
              {
                id: "admin",
                label: `Админ (${initialItems.filter((i) => i.source === "admin").length})`,
              },
              {
                id: "ai",
                label: `AI-агент (${initialItems.filter((i) => i.source === "ai").length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterSource(tab.id)}
              className={`border px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] transition-colors ${
                filterSource === tab.id
                  ? "border-[#A89060] bg-[#A89060] text-[#111315]"
                  : "border-white/15 bg-[#181B1F] text-[#9AA4B2] hover:text-[#F7F5F0]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <MagnifyingGlass
            size={15}
            aria-hidden="true"
            className="absolute top-1/2 left-3 -translate-y-1/2 text-[#9AA4B2]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по вопросам и ответам"
            className="h-10 w-full border border-white/15 bg-[#181B1F] pr-3 pl-9 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        {visibleItems.map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div
              key={item.id}
              className="border border-white/10 bg-[#181B1F] p-5"
            >
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    value={editDraft.question}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, question: e.target.value }))
                    }
                    className="h-10 w-full border border-white/20 bg-[#111315] px-3 text-sm text-[#F7F5F0]"
                  />
                  <textarea
                    rows={3}
                    value={editDraft.answer}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, answer: e.target.value }))
                    }
                    className="w-full border border-white/20 bg-[#111315] p-3 text-sm text-[#F7F5F0]"
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      value={editDraft.keywords}
                      onChange={(e) =>
                        setEditDraft((d) => ({ ...d, keywords: e.target.value }))
                      }
                      placeholder="Ключевые слова"
                      className="h-9 border border-white/20 bg-[#111315] px-3 text-xs text-[#F7F5F0]"
                    />
                    <select
                      value={editDraft.source}
                      onChange={(e) =>
                        setEditDraft((d) => ({
                          ...d,
                          source: e.target.value === "ai" ? "ai" : "admin",
                        }))
                      }
                      className="h-9 border border-white/20 bg-[#111315] px-3 text-xs text-[#F7F5F0]"
                    >
                      <option value="admin">Источник: admin (приоритет)</option>
                      <option value="ai">Источник: ai</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 border border-white/20 px-3 py-1.5 text-xs text-[#9AA4B2]"
                    >
                      <X size={14} aria-hidden="true" />
                      Отмена
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(item.id)}
                      className="inline-flex items-center gap-1 bg-[#A89060] px-3 py-1.5 text-xs font-semibold text-[#111315]"
                    >
                      <Check size={14} weight="bold" aria-hidden="true" />
                      Сохранить
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
                      <span
                        className={`px-2 py-0.5 uppercase ${
                          item.source === "admin"
                            ? "bg-[#A89060] text-[#111315]"
                            : "border border-[#C5AE7E]/40 text-[#C5AE7E]"
                        }`}
                      >
                        {item.source === "admin" ? "АДМИН" : "AI-АГЕНТ"}
                      </span>
                      <span className="text-[#9AA4B2]">
                        Обращений: {item.hitCount}
                      </span>
                    </div>
                    <h3 className="text-base font-medium text-[#F7F5F0]">
                      {item.question}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#D8D6CF]">
                      {item.answer}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {item.source === "ai" && (
                      <button
                        type="button"
                        onClick={() => void handlePromoteToAdmin(item)}
                        className="border border-[#A89060]/60 px-2.5 py-1.5 font-mono text-[11px] text-[#C5AE7E] transition-colors hover:bg-[#A89060] hover:text-[#111315]"
                      >
                        Утвердить
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditDraft({
                          question: item.question,
                          answer: item.answer,
                          keywords: item.keywords,
                          source: item.source === "ai" ? "ai" : "admin",
                        });
                      }}
                      aria-label="Редактировать запись Q&A"
                      className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#9AA4B2] transition-colors hover:border-[#C5AE7E] hover:text-[#F7F5F0]"
                    >
                      <PencilSimple size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      aria-label="Удалить запись Q&A"
                      className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#9AA4B2] transition-colors hover:border-rose-400 hover:text-rose-400"
                    >
                      <Trash size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
