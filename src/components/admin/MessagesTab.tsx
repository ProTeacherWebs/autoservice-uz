"use client";

import { useState } from "react";
import { Check, PencilSimple, Trash, X } from "@phosphor-icons/react";

export interface AdminMessageRow {
  id: number;
  sessionId: string;
  role: string;
  content: string;
  source: string;
  isEdited: boolean;
  createdAt: string;
}

interface MessagesTabProps {
  initialItems: AdminMessageRow[];
  onRefresh: () => Promise<void>;
}

export function MessagesTab({ initialItems, onRefresh }: MessagesTabProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSave(id: number) {
    if (!draft.trim()) return;
    setBusy(true);
    try {
      await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft.trim() }),
      });
      setEditingId(null);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: number) {
    setBusy(true);
    try {
      await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F7F5F0]">
          Модерация сообщений чата
        </h2>
        <p className="mt-1 text-xs text-[#9AA4B2]">
          Последние 120 сообщений из виджета AI-ассистента с возможностью
          редактирования и удаления.
        </p>
      </div>

      {initialItems.length === 0 ? (
        <p className="border border-dashed border-white/15 bg-[#181B1F] p-6 text-sm text-[#9AA4B2]">
          Сообщений в чате пока нет.
        </p>
      ) : (
        <div className="space-y-3">
          {initialItems.map((msg) => {
            const isEditing = editingId === msg.id;
            return (
              <div
                key={msg.id}
                className="border border-white/10 bg-[#181B1F] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 font-mono text-[11px] text-[#9AA4B2]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 uppercase ${
                        msg.role === "user"
                          ? "bg-white/10 text-[#F7F5F0]"
                          : "bg-[#A89060]/20 text-[#C5AE7E]"
                      }`}
                    >
                      {msg.role === "user" ? "Клиент" : `Ответ (${msg.source})`}
                    </span>
                    <span>Сессия: {msg.sessionId.slice(0, 12)}</span>
                    {msg.isEdited && (
                      <span className="text-[#C5AE7E]">изменено</span>
                    )}
                  </div>
                  <span>{new Date(msg.createdAt).toLocaleString("ru-RU")}</span>
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      rows={3}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      className="w-full border border-white/20 bg-[#111315] p-3 text-sm text-[#F7F5F0]"
                    />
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
                        disabled={busy}
                        onClick={() => void handleSave(msg.id)}
                        className="inline-flex items-center gap-1 bg-[#A89060] px-3 py-1.5 text-xs font-semibold text-[#111315]"
                      >
                        <Check size={14} weight="bold" aria-hidden="true" />
                        Сохранить
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex items-start justify-between gap-4">
                    <p className="text-sm leading-relaxed text-[#F7F5F0] whitespace-pre-wrap">
                      {msg.content}
                    </p>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(msg.id);
                          setDraft(msg.content);
                        }}
                        aria-label="Редактировать сообщение"
                        className="flex h-8 w-8 items-center justify-center border border-white/15 text-[#9AA4B2] transition-colors hover:border-[#C5AE7E] hover:text-[#F7F5F0]"
                      >
                        <PencilSimple size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDelete(msg.id)}
                        aria-label="Удалить сообщение"
                        className="flex h-8 w-8 items-center justify-center border border-white/15 text-[#9AA4B2] transition-colors hover:border-rose-400 hover:text-rose-400"
                      >
                        <Trash size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
