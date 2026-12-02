"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Plus, Trash, Clock, Wrench } from "@phosphor-icons/react";
import {
  SERVICE_CATEGORIES,
  type ServiceCategory,
  type ServiceItem,
} from "@/data/default-content";
import { formatDurationMin, formatUzs } from "@/lib/format";

interface ServiceCatalogProps {
  services: ServiceItem[];
  selectedIds: number[];
  onToggleService: (id: number) => void;
  onClearSelected: () => void;
  onProceedToBooking: () => void;
}

export function ServiceCatalog({
  services,
  selectedIds,
  onToggleService,
  onClearSelected,
  onProceedToBooking,
}: ServiceCatalogProps) {
  const [activeCategory, setActiveCategory] =
    useState<ServiceCategory>("ТО и масла");
  const reduceMotion = useReducedMotion();

  const activeServices = useMemo(
    () =>
      services.filter(
        (item) => item.isActive && item.category === activeCategory,
      ),
    [services, activeCategory],
  );

  const selectedList = useMemo(
    () => services.filter((item) => selectedIds.includes(item.id)),
    [services, selectedIds],
  );

  const totals = useMemo(() => {
    return selectedList.reduce(
      (acc, item) => ({
        priceUzs: acc.priceUzs + item.priceUzs,
        durationMin: acc.durationMin + item.durationMin,
      }),
      { priceUzs: 0, durationMin: 0 },
    );
  }, [selectedList]);

  return (
    <section
      id="services"
      className="border-t border-white/10 bg-[#151920]/40 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[#F3F5F7] sm:text-4xl">
            Услуги и калькулятор стоимости в сумах
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9AA4B2]">
            Выберите нужные работы в прайсе, чтобы сразу получить предварительную
            смету в UZS и передать список мастеру при записи.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Категории услуг"
          className="mt-8 flex flex-wrap gap-2"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#0D0F12]"
                    : "border border-white/10 bg-[#151920] text-[#9AA4B2] hover:border-white/20 hover:text-[#F3F5F7]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={reduceMotion ? undefined : "activeCategoryPill"}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#F97316]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 lg:col-span-8">
            {activeServices.map((service) => {
              const selected = selectedIds.includes(service.id);
              return (
                <div
                  key={service.id}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 transition-colors sm:flex-row sm:items-center ${
                    selected
                      ? "border-[#F97316]/60 bg-[#1C222B]"
                      : "border-white/10 bg-[#151920] hover:border-white/20"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-medium text-[#F3F5F7]">
                        {service.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#9AA4B2]">
                      {service.description}
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-xs text-[#9AA4B2]">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Clock size={14} weight="regular" aria-hidden="true" />
                        {formatDurationMin(service.durationMin)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <span className="font-mono text-lg font-semibold text-[#F3F5F7] tabular-nums">
                      {formatUzs(service.priceUzs)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleService(service.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors active:scale-[0.98] ${
                        selected
                          ? "bg-[#F97316] text-[#0D0F12] hover:bg-[#EA580C]"
                          : "border border-white/15 bg-[#1C222B] text-[#F3F5F7] hover:border-white/30"
                      }`}
                    >
                      {selected ? (
                        <>
                          <Check size={14} weight="bold" aria-hidden="true" />
                          <span>В смете</span>
                        </>
                      ) : (
                        <>
                          <Plus size={14} weight="bold" aria-hidden="true" />
                          <span>Добавить</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-white/10 bg-[#1C222B] p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#F3F5F7]">
                  <Wrench size={18} weight="regular" className="text-[#F97316]" aria-hidden="true" />
                  <h3 className="text-lg font-semibold">Ваша смета</h3>
                </div>
                {selectedList.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearSelected}
                    className="inline-flex items-center gap-1 text-xs text-[#9AA4B2] transition-colors hover:text-[#F3F5F7]"
                  >
                    <Trash size={14} weight="regular" aria-hidden="true" />
                    <span>Очистить</span>
                  </button>
                )}
              </div>

              {selectedList.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-white/10 bg-[#151920] p-4 text-sm text-[#9AA4B2]">
                  Отметьте нужные услуги слева, чтобы рассчитать ориентировочную
                  стоимость работ и время визита.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  <ul className="space-y-2.5">
                    {selectedList.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-3 text-sm"
                      >
                        <span className="text-[#F3F5F7]">{item.title}</span>
                        <span className="shrink-0 font-mono text-xs text-[#9AA4B2] tabular-nums">
                          {formatUzs(item.priceUzs)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between text-xs text-[#9AA4B2]">
                      <span>Ориентировочное время</span>
                      <span className="font-mono tabular-nums">
                        {formatDurationMin(totals.durationMin)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="text-sm font-medium text-[#F3F5F7]">
                        Итого по работам
                      </span>
                      <span className="font-mono text-2xl font-semibold text-[#F97316] tabular-nums">
                        {formatUzs(totals.priceUzs)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onProceedToBooking}
                className="mt-6 flex w-full items-center justify-center rounded-xl bg-[#F97316] px-4 py-3 text-sm font-semibold text-[#0D0F12] transition-colors hover:bg-[#EA580C] active:scale-[0.98]"
              >
                Записаться на сервис
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
