"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { SiteContentMap } from "@/data/default-content";
import { MagneticButton } from "@/components/MagneticButton";
import { EASE_OUT_EXPO } from "@/lib/motion";

interface EditorialFeaturesProps {
  content: SiteContentMap;
}

function EditorialImageReveal({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1.09, 1.0]);

  return (
    <motion.div
      ref={frameRef}
      initial={
        reduceMotion
          ? false
          : { clipPath: "inset(8% 0% 8% 0%)", opacity: 0.7 }
      }
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
      className="relative aspect-[4/3] overflow-hidden bg-[#181B1F]"
    >
      <motion.div
        style={reduceMotion ? undefined : { scale }}
        className="relative h-full w-full"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </motion.div>
    </motion.div>
  );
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
          <div className="lg:col-span-6">
            <EditorialImageReveal
              src="/images/diagnostics.jpg"
              alt="Компьютерная диагностика OBD-II и обслуживание гибридных систем BYD"
            />
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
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
            <MagneticButton className="mt-8">
              <a
                href="#services"
                className="inline-flex items-center border border-[#A89060] px-6 py-3 font-display text-xs font-medium uppercase tracking-[0.16em] text-[#111315] transition-colors hover:bg-[#A89060] active:scale-[0.97]"
              >
                Рассчитать ТО
              </a>
            </MagneticButton>
          </motion.div>
        </div>

        {/* Row 2: Text Left / Image Right */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="order-2 lg:order-1 lg:col-span-6"
          >
            <h2 className="font-display text-3xl font-medium uppercase tracking-[0.02em] text-[#111315] sm:text-5xl">
              {content.about_title}
            </h2>
            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#4F545C]">
              {content.about_text}
            </p>
            <MagneticButton className="mt-8">
              <a
                href="#booking"
                className="inline-flex items-center border border-[#A89060] px-6 py-3 font-display text-xs font-medium uppercase tracking-[0.16em] text-[#111315] transition-colors hover:bg-[#A89060] active:scale-[0.97]"
              >
                Записаться на сервис
              </a>
            </MagneticButton>
          </motion.div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <EditorialImageReveal
              src="/images/engine-service.jpg"
              alt="Стендовый верстак с динамометрическим ключом, тормозным диском и синтетическим маслом"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
