"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretDown, Check } from "@phosphor-icons/react";
import { PROCESS_STEPS } from "@/data/default-content";
import { cappedDelay, EASE_OUT_EXPO } from "@/lib/motion";

const STEP_DETAILS: Record<string, string[]> = {
  "01": [
    "Фиксация пробега и жалоб владельца в заказ-наряде",
    "Защитные чехлы на сиденье, руль и селектор КПП",
  ],
  "02": [
    "Сканирование ошибок ЭБУ и параметров топливной системы",
    "Инструментальный осмотр ходовой, тормозов и течей на подъемнике",
  ],
  "03": [
    "Фиксированная стоимость работ и деталей в узбекских сумах",
    "Согласование фото/видео по изношенным узлам до замены",
  ],
  "04": [
    "Контроль моментов затяжки динамометрическим ключом",
    "Выдача автомобиля с гарантией 6 месяцев или 10 000 км",
  ],
};

export function ProcessSection() {
  const [expandedStep, setExpandedStep] = useState<string | null>("01");
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="process"
      className="border-t border-[#111315]/10 bg-[#EDEBE6] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-medium uppercase tracking-[0.02em] text-[#111315] sm:text-5xl">
            Регламент обслуживания автомобиля
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#4F545C]">
            Нажмите на любой этап, чтобы посмотреть контрольный чек-лист мастера.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item, idx) => {
            const isExpanded = expandedStep === item.step;
            const checks = STEP_DETAILS[item.step] ?? [];

            return (
              <motion.div
                key={item.step}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: cappedDelay(idx),
                  ease: EASE_OUT_EXPO,
                }}
                className={`border transition-colors ${
                  isExpanded
                    ? "border-[#A89060] bg-[#F7F5F0]"
                    : "border-[#111315]/10 bg-[#F7F5F0] hover:border-[#A89060]/60"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedStep((prev) =>
                      prev === item.step ? null : item.step,
                    )
                  }
                  className="flex w-full flex-col p-6 text-left"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono text-sm font-medium text-[#7D673B]">
                      {item.step}
                    </span>
                    <CaretDown
                      size={16}
                      weight="bold"
                      aria-hidden="true"
                      className={`text-[#7D673B] transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-medium uppercase tracking-[0.02em] text-[#111315]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4F545C]">
                    {item.description}
                  </p>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, height: 0 }
                      }
                      animate={{ opacity: 1, height: "auto" }}
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, height: 0 }
                      }
                      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                      className="overflow-hidden border-t border-[#111315]/10"
                    >
                      <ul className="space-y-2 bg-[#111315] p-4 text-xs text-[#D8D6CF]">
                        {checks.map((check) => (
                          <li key={check} className="flex items-start gap-2">
                            <Check
                              size={13}
                              weight="bold"
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-[#C5AE7E]"
                            />
                            <span>{check}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
