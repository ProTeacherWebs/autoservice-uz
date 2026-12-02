"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  Cpu,
  ShieldCheck,
  Clock,
  BatteryChargingVertical,
} from "@phosphor-icons/react";
import type { SiteContentMap } from "@/data/default-content";

interface CapabilitiesBentoProps {
  content: SiteContentMap;
}

export function CapabilitiesBento({ content }: CapabilitiesBentoProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section id="capabilities" className="py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[#F3F5F7] sm:text-4xl">
            {content.about_title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9AA4B2]">
            {content.about_text}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#151920] md:col-span-7"
          >
            <div className="relative h-72 w-full sm:h-80">
              <Image
                src="/images/diagnostics.jpg"
                alt="Компьютерная диагностика двигателя OBD-II сканером"
                fill
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F12] via-[#0D0F12]/45 to-transparent" />
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2.5 text-[#F97316]">
                <Cpu size={18} weight="regular" aria-hidden="true" />
                <span className="text-sm font-medium">Дилерские сканеры</span>
              </div>
              <h3 className="mt-2 text-xl font-semibold text-[#F3F5F7]">
                Диагностика ЭБУ, гибридных систем и трансмиссий
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
                Читаем заводские параметры блоков управления Chevrolet, Kia,
                Hyundai, Toyota и BYD без догадок и замены исправных датчиков.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1C222B] p-6 md:col-span-5"
          >
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F97316]/15 text-[#F97316]">
                <ShieldCheck size={20} weight="regular" aria-hidden="true" />
              </div>
              <p className="mt-8 font-mono text-5xl font-semibold tracking-tight text-[#F3F5F7] tabular-nums">
                6 мес
              </p>
              <h3 className="mt-3 text-xl font-semibold text-[#F3F5F7]">
                Гарантия на работы и узлы
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#9AA4B2]">
              Фиксируем пробег и перечень выполненных операций в заказ-наряде.
              Предоставляем фотоотчет по изношенным деталям.
            </p>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#151920] p-6 md:col-span-4"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#1C222B] text-[#F97316]">
                <Clock size={18} weight="regular" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#F3F5F7]">
                Смета в сумах до ремонта
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
                Согласуем каждую позицию в UZS до того, как мастер начнет
                разборку. Никаких скрытых доплат при выдаче.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.16 }}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#151920] p-6 md:col-span-4"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#1C222B] text-[#F97316]">
                <BatteryChargingVertical
                  size={18}
                  weight="regular"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-[#F3F5F7]">
                Пост для BYD и электромобилей
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
                Сертифицированный допуск к высоковольтным батареям, охлаждению
                инверторов и замене масла в редукторах EV.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#151920] md:col-span-4"
          >
            <div className="relative h-44 w-full">
              <Image
                src="/images/engine-service.jpg"
                alt="Стендовый верстак с тормозным диском, динамометрическим ключом и синтетическим маслом"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151920] via-[#151920]/30 to-transparent" />
            </div>
            <div className="p-6 pt-2">
              <h3 className="text-lg font-semibold text-[#F3F5F7]">
                Динамометрический контроль
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
                Затяжка колесных болтов, узлов подвески и ГБЦ строго по моментам
                завода-изготовителя.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
