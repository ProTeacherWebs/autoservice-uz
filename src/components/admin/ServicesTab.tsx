"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash, Check, PencilSimple, X } from "@phosphor-icons/react";
import { SERVICE_CATEGORIES } from "@/data/default-content";
import { formatUzs } from "@/lib/format";

export interface AdminServiceRow {
  id: number;
  title: string;
  category: string;
  description: string;
  priceUzs: number;
  durationMin: number;
  isActive: boolean;
  sortOrder: number;
}

interface ServicesTabProps {
  initialItems: AdminServiceRow[];
  onRefresh: () => Promise<void>;
}

export function ServicesTab({ initialItems, onRefresh }: ServicesTabProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(SERVICE_CATEGORIES[0]);
  const [priceUzs, setPriceUzs] = useState("250000");
  const [durationMin, setDurationMin] = useState("45");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<AdminServiceRow>>({});
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description,
          priceUzs: Number(priceUzs) || 0,
          durationMin: Number(durationMin) || 30,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Не удалось добавить услугу");
        return;
      }
      setTitle("");
      setDescription("");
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
      const res = await fetch(`/api/admin/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editDraft.title,
          category: editDraft.category,
          description: editDraft.description,
          priceUzs: Number(editDraft.priceUzs),
          durationMin: Number(editDraft.durationMin),
          isActive: editDraft.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Ошибка обновления");
        return;
      }
      setEditingId(null);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: number) {
    setBusy(true);
    try {
      await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F7F5F0]">
          Услуги и цены в узбекских сумах (UZS)
        </h2>
        <p className="mt-1 text-xs text-[#9AA4B2]">
          Цены автоматически используются на сайте, в калькуляторе ТО и в
          контексте AI-ассистента.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 border border-[#A89060]/35 bg-[#181B1F] p-5 md:grid-cols-12"
      >
        <div className="flex flex-col gap-1.5 md:col-span-4">
          <label
            htmlFor="svc-title"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
          >
            Название услуги
          </label>
          <input
            id="svc-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Замена свечей зажигания"
            className="h-10 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-3">
          <label
            htmlFor="svc-category"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
          >
            Категория
          </label>
          <select
            id="svc-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          >
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-3">
          <label
            htmlFor="svc-price"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
          >
            Цена (сум)
          </label>
          <input
            id="svc-price"
            type="number"
            min={0}
            required
            value={priceUzs}
            onChange={(e) => setPriceUzs(e.target.value)}
            className="h-10 border border-white/15 bg-[#111315] px-3 font-mono text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label
            htmlFor="svc-dur"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
          >
            Время (мин)
          </label>
          <input
            id="svc-dur"
            type="number"
            min={5}
            required
            value={durationMin}
            onChange={(e) => setDurationMin(e.target.value)}
            className="h-10 border border-white/15 bg-[#111315] px-3 font-mono text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-9">
          <label
            htmlFor="svc-desc"
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
          >
            Описание
          </label>
          <input
            id="svc-desc"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Краткое описание регламента работ"
            className="h-10 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
          />
        </div>

        <div className="flex items-end md:col-span-3">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 w-full items-center justify-center gap-2 bg-[#A89060] px-4 font-display text-xs font-medium uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E] disabled:opacity-50"
          >
            <Plus size={15} weight="bold" aria-hidden="true" />
            <span>Добавить услугу</span>
          </button>
        </div>
      </form>

      {errorMsg && (
        <p className="border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-300">
          {errorMsg}
        </p>
      )}

      <div className="space-y-3">
        {initialItems.map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div
              key={item.id}
              className="border border-white/10 bg-[#181B1F] p-4"
            >
              {isEditing ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <input
                    value={editDraft.title ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, title: e.target.value }))
                    }
                    className="h-9 border border-white/20 bg-[#111315] px-3 text-sm text-[#F7F5F0] md:col-span-4"
                  />
                  <select
                    value={editDraft.category ?? SERVICE_CATEGORIES[0]}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, category: e.target.value }))
                    }
                    className="h-9 border border-white/20 bg-[#111315] px-3 text-sm text-[#F7F5F0] md:col-span-3"
                  >
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={editDraft.priceUzs ?? 0}
                    onChange={(e) =>
                      setEditDraft((d) => ({
                        ...d,
                        priceUzs: Number(e.target.value),
                      }))
                    }
                    className="h-9 border border-white/20 bg-[#111315] px-3 font-mono text-sm text-[#F7F5F0] md:col-span-2"
                  />
                  <input
                    type="number"
                    value={editDraft.durationMin ?? 30}
                    onChange={(e) =>
                      setEditDraft((d) => ({
                        ...d,
                        durationMin: Number(e.target.value),
                      }))
                    }
                    className="h-9 border border-white/20 bg-[#111315] px-3 font-mono text-sm text-[#F7F5F0] md:col-span-2"
                  />
                  <label className="flex items-center gap-2 text-xs text-[#F7F5F0] md:col-span-1">
                    <input
                      type="checkbox"
                      checked={Boolean(editDraft.isActive)}
                      onChange={(e) =>
                        setEditDraft((d) => ({
                          ...d,
                          isActive: e.target.checked,
                        }))
                      }
                    />
                    Активна
                  </label>
                  <input
                    value={editDraft.description ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({
                        ...d,
                        description: e.target.value,
                      }))
                    }
                    className="h-9 border border-white/20 bg-[#111315] px-3 text-sm text-[#F7F5F0] md:col-span-9"
                  />
                  <div className="flex justify-end gap-2 md:col-span-3">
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
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]">
                        {item.category}
                      </span>
                      {!item.isActive && (
                        <span className="bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#9AA4B2]">
                          СКРЫТА
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-xl uppercase text-[#F7F5F0]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#9AA4B2]">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <div className="text-right">
                      <p className="font-display text-xl text-[#C5AE7E] tabular-nums">
                        {formatUzs(item.priceUzs)}
                      </p>
                      <p className="font-mono text-[11px] text-[#9AA4B2]">
                        {item.durationMin} мин
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditDraft(item);
                      }}
                      aria-label="Редактировать услугу"
                      className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#9AA4B2] transition-colors hover:border-[#C5AE7E] hover:text-[#F7F5F0]"
                    >
                      <PencilSimple size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      aria-label="Удалить услугу"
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
