"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import type { SiteContentMap } from "@/data/default-content";

interface EditorialFeaturesProps {
  content: SiteContentMap;
}

export function EditorialFeatures({ content }: EditorialFeaturesProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="editorial"
      className="border-t border-[#111315]/10 bg-[#EDEBE6] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6 lg:space-y-28 lg:px-8">
        {/* Row 1: Image Left / Text Right */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative aspect-[4/3] overflow-hidden bg-[#181B1F] lg:col-span-6"
          >
            <Image
              src="/images/diagnostics.jpg"
              alt="Компьютерная диагностика OBD-II и обслуживание гибридных систем BYD"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <h2 className="font-display text-3xl font-medium uppercase tracking-[0.02em] text-[#111315] sm:text-5xl">
              Диагностика и гибриды BYD
            </h2>
            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#4F545C]">
              Дилерское сканирование электронных блоков Chevrolet, Kia,
              Hyundai, Toyota и отдельный сертифицированный пост для
              высоковольтных систем BYD и электромобилей. Читаем реальные
              параметры без замены исправных деталей.
            </p>
            <a
              href="#services"
              className="mt-8 inline-flex items-center border border-[#A89060] px-6 py-3 font-display text-xs font-medium uppercase tracking-[0.16em] text-[#111315] transition-colors hover:bg-[#A89060]"
            >
              Рассчитать ТО
            </a>
          </motion.div>
        </div>

        {/* Row 2: Text Left / Image Right */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-6"
          >
            <h2 className="font-display text-3xl font-medium uppercase tracking-[0.02em] text-[#111315] sm:text-5xl">
              {content.about_title}
            </h2>
            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#4F545C]">
              {content.about_text}
            </p>
            <a
              href="#booking"
              className="mt-8 inline-flex items-center border border-[#A89060] px-6 py-3 font-display text-xs font-medium uppercase tracking-[0.16em] text-[#111315] transition-colors hover:bg-[#A89060]"
            >
              Записаться на сервис
            </a>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative order-1 aspect-[4/3] overflow-hidden bg-[#181B1F] lg:order-2 lg:col-span-6"
          >
            <Image
              src="/images/engine-service.jpg"
              alt="Стендовый верстак с динамометрическим ключом, тормозным диском и синтетическим маслом"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
