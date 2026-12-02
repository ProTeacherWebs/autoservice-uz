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
      className="border-t border-[#111315]/10 bg-[#EDEBE6] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-medium uppercase tracking-[0.02em] text-[#111315] sm:text-5xl">
            Калькулятор стоимости ТО в сумах
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#4F545C]">
            Выберите категории и отметьте необходимые работы, чтобы получить
            точную смету в UZS и передать ее мастеру при записи.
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
                className={`relative px-4 py-2.5 font-display text-sm uppercase tracking-[0.1em] transition-colors ${
                  isActive
                    ? "text-[#F7F5F0]"
                    : "border border-[#111315]/15 bg-[#F7F5F0] text-[#4F545C] hover:border-[#A89060] hover:text-[#111315]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={reduceMotion ? undefined : "activeCategoryPill"}
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 bg-[#111315]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 lg:col-span-8">
            {activeServices.map((service, idx) => {
              const selected = selectedIds.includes(service.id);
              return (
                <motion.div
                  key={service.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className={`flex flex-col justify-between gap-4 border p-6 transition-all sm:flex-row sm:items-center ${
                    selected
                      ? "border-[#A89060] bg-[#F7F5F0] shadow-[0_8px_24px_rgba(17,19,21,0.08)]"
                      : "border-[#111315]/10 bg-[#F7F5F0] hover:border-[#A89060]/60"
                  }`}
                >
                  <div className="min-w-0">
                    <h3 className="font-display text-2xl font-medium uppercase tracking-[0.01em] text-[#111315]">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4F545C]">
                      {service.description}
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-xs text-[#5B6068]">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Clock size={14} weight="regular" aria-hidden="true" />
                        {formatDurationMin(service.durationMin)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <span className="font-display text-2xl font-medium text-[#7D673B] tabular-nums">
                      {formatUzs(service.priceUzs)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleService(service.id)}
                      className={`inline-flex items-center gap-1.5 border px-4 py-2 font-display text-xs uppercase tracking-[0.14em] transition-colors active:scale-[0.98] ${
                        selected
                          ? "border-[#111315] bg-[#111315] text-[#F7F5F0]"
                          : "border-[#A89060] bg-transparent text-[#111315] hover:bg-[#A89060]"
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
                </motion.div>
              );
            })}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 border border-[#A89060]/40 bg-[#111315] p-6 text-[#F7F5F0]">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Wrench
                    size={18}
                    weight="regular"
                    className="text-[#C5AE7E]"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-xl font-medium uppercase tracking-[0.06em]">
                    Предварительная смета
                  </h3>
                </div>
                {selectedList.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearSelected}
                    className="inline-flex items-center gap-1 text-xs text-[#9AA4B2] transition-colors hover:text-[#F7F5F0]"
                  >
                    <Trash size={14} weight="regular" aria-hidden="true" />
                    <span>Сбросить</span>
                  </button>
                )}
              </div>

              {selectedList.length === 0 ? (
                <p className="mt-5 border border-dashed border-white/15 bg-[#181B1F] p-4 text-sm leading-relaxed text-[#9AA4B2]">
                  Отметьте нужные услуги слева, чтобы сразу рассчитать стоимость
                  работ в узбекских сумах и время нахождения авто в боксе.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  <ul className="space-y-3">
                    {selectedList.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-3 text-sm"
                      >
                        <span className="text-[#F7F5F0]">{item.title}</span>
                        <span className="shrink-0 font-mono text-xs text-[#C5AE7E] tabular-nums">
                          {formatUzs(item.priceUzs)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between text-xs text-[#9AA4B2]">
                      <span>Время выполнения</span>
                      <span className="font-mono tabular-nums">
                        {formatDurationMin(totals.durationMin)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-sm font-medium text-[#D8D6CF]">
                        Итого по работам
                      </span>
                      <span className="font-display text-3xl font-medium text-[#C5AE7E] tabular-nums">
                        {formatUzs(totals.priceUzs)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onProceedToBooking}
                className="mt-6 flex w-full items-center justify-center bg-[#A89060] px-4 py-3.5 font-display text-sm font-medium uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E] active:scale-[0.98]"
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
