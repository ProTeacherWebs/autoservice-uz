"use client";

import { useState } from "react";
import { Trash } from "@phosphor-icons/react";
import { formatUzs } from "@/lib/format";

export interface AdminFeedbackRow {
  id: number;
  name: string;
  phone: string;
  carModel: string;
  serviceSummary: string;
  estimatedUzs: number;
  message: string;
  source: string;
  status: string;
  telegramSent: boolean;
  createdAt: string;
}

interface FeedbackTabProps {
  initialItems: AdminFeedbackRow[];
  onRefresh: () => Promise<void>;
}

const STATUS_LABELS: Record<string, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Завершена",
};

export function FeedbackTab({ initialItems, onRefresh }: FeedbackTabProps) {
  const [busyId, setBusyId] = useState<number | null>(null);

  async function handleStatusChange(id: number, status: string) {
    setBusyId(id);
    try {
      await fetch(`/api/admin/feedback/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    setBusyId(id);
    try {
      await fetch(`/api/admin/feedback/${id}`, { method: "DELETE" });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F7F5F0]">
          Заявки и обратная связь
        </h2>
        <p className="mt-1 text-xs text-[#9AA4B2]">
          Все обращения с сайта и Telegram Mini App.
        </p>
      </div>

      {initialItems.length === 0 ? (
        <p className="border border-dashed border-white/15 bg-[#181B1F] p-6 text-sm text-[#9AA4B2]">
          Заявок пока нет.
        </p>
      ) : (
        <div className="space-y-4">
          {initialItems.map((req) => (
            <div
              key={req.id}
              className="border border-white/10 bg-[#181B1F] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
                    <span className="bg-[#A89060] px-2 py-0.5 uppercase text-[#111315]">
                      {req.source === "tma" ? "Telegram Mini App" : "Сайт"}
                    </span>
                    <span className="text-[#C5AE7E]">
                      {STATUS_LABELS[req.status] ?? req.status}
                    </span>
                    <span className="text-[#9AA4B2]">
                      {new Date(req.createdAt).toLocaleString("ru-RU")}
                    </span>
                    {req.telegramSent && (
                      <span className="text-emerald-400">Отправлено в TG</span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-xl uppercase text-[#F7F5F0]">
                    {req.name} · {req.carModel}
                  </h3>
                  <p className="mt-1 font-mono text-sm text-[#C5AE7E]">
                    {req.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Статус заявки"
                    disabled={busyId === req.id}
                    value={req.status}
                    onChange={(e) =>
                      void handleStatusChange(req.id, e.target.value)
                    }
                    className="h-9 border border-white/20 bg-[#111315] px-3 text-xs text-[#F7F5F0]"
                  >
                    <option value="new">Новая</option>
                    <option value="in_progress">В работе</option>
                    <option value="done">Завершена</option>
                  </select>
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => void handleDelete(req.id)}
                    aria-label="Удалить заявку"
                    className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#9AA4B2] transition-colors hover:border-rose-400 hover:text-rose-400"
                  >
                    <Trash size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {(req.serviceSummary || req.estimatedUzs > 0) && (
                <div className="mt-4 border-t border-white/10 pt-3 text-xs text-[#D8D6CF]">
                  <span className="font-mono text-[#C5AE7E]">
                    Смета {formatUzs(req.estimatedUzs)}:
                  </span>{" "}
                  {req.serviceSummary || "Услуги не выбраны"}
                </div>
              )}

              {req.message && (
                <p className="mt-2 text-sm text-[#9AA4B2]">{req.message}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
