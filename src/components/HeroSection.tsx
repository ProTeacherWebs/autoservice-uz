"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDownRight, Calculator } from "@phosphor-icons/react";
import type { SiteContentMap } from "@/data/default-content";

interface HeroSectionProps {
  content: SiteContentMap;
}

export function HeroSection({ content }: HeroSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-[100dvh] items-center pt-12 pb-16 lg:pt-16 lg:pb-20"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-[#F97316]">
            {content.hero_eyebrow}
          </p>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-[#F3F5F7] sm:text-5xl lg:text-[54px]">
            {content.hero_title}
          </h1>
          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#9AA4B2] sm:text-lg">
            {content.hero_subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#booking"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#F97316] px-6 py-3.5 text-sm font-semibold text-[#0D0F12] transition-colors hover:bg-[#EA580C] active:scale-[0.98]"
            >
              <span>Записаться на сервис</span>
              <ArrowDownRight size={17} weight="bold" aria-hidden="true" />
            </a>
            <a
              href="#services"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-[#151920] px-5 py-3.5 text-sm font-medium text-[#F3F5F7] transition-colors hover:border-white/25 hover:bg-[#1C222B] active:scale-[0.98]"
            >
              <Calculator size={17} weight="regular" aria-hidden="true" />
              <span>Рассчитать ТО</span>
            </a>
          </div>
        </motion.div>

        <div className="lg:col-span-6">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={reduceMotion ? undefined : { y: imageY }}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#151920]"
          >
            <div className="relative aspect-[4/3] w-full">
              <Image
                src="/images/hero-garage.jpg"
                alt="Технический бокс Vektor Auto в Ташкенте с подъемником и диагностическим постом"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
