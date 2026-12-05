"use client";

import { useState, type FormEvent } from "react";
import { Check, FloppyDisk } from "@phosphor-icons/react";

export interface AdminContentRow {
  id: number;
  key: string;
  value: string;
  label: string;
}

interface ContentTabProps {
  initialItems: AdminContentRow[];
  onSaved: (items: AdminContentRow[]) => void;
}

export function ContentTab({ initialItems, onSaved }: ContentTabProps) {
  const [items, setItems] = useState<AdminContentRow[]>(initialItems);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleChange(key: string, value: string) {
    setItems((prev) =>
      prev.map((row) => (row.key === key ? { ...row, value } : row)),
    );
    setStatusMsg(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            key: i.key,
            value: i.value,
            label: i.label,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Ошибка сохранения");
        return;
      }
      setItems(data.items);
      onSaved(data.items);
      setStatusMsg("Контент сайта обновлён в базе Neon");
    } catch {
      setErrorMsg("Ошибка сети");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F7F5F0]">
            Контент главной страницы
          </h2>
          <p className="mt-1 text-xs text-[#9AA4B2]">
            Изменения сразу применяются на публичном сайте после сохранения.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#A89060] px-5 py-2.5 font-display text-xs font-medium uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E] disabled:opacity-50"
        >
          {statusMsg ? (
            <Check size={15} weight="bold" aria-hidden="true" />
          ) : (
            <FloppyDisk size={15} weight="bold" aria-hidden="true" />
          )}
          <span>{saving ? "Сохранение..." : "Сохранить изменения"}</span>
        </button>
      </div>

      {statusMsg && (
        <p className="border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {statusMsg}
        </p>
      )}
      {errorMsg && (
        <p className="border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">
          {errorMsg}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((row) => {
          const isLong =
            row.key.includes("subtitle") || row.key.includes("text");
          return (
            <div
              key={row.key}
              className={`flex flex-col gap-2 border border-white/10 bg-[#181B1F] p-4 ${
                isLong ? "md:col-span-2" : ""
              }`}
            >
              <label
                htmlFor={`content-${row.key}`}
                className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5AE7E]"
              >
                <span>{row.label}</span>
                <span className="text-[#9AA4B2]/70">{row.key}</span>
              </label>
              {isLong ? (
                <textarea
                  id={`content-${row.key}`}
                  rows={3}
                  value={row.value}
                  onChange={(e) => handleChange(row.key, e.target.value)}
                  className="border border-white/15 bg-[#111315] p-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
                />
              ) : (
                <input
                  id={`content-${row.key}`}
                  type="text"
                  value={row.value}
                  onChange={(e) => handleChange(row.key, e.target.value)}
                  className="h-10 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
                />
              )}
            </div>
          );
        })}
      </div>
    </form>
  );
}
