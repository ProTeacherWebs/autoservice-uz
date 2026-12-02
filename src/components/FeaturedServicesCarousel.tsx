"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ArrowLeft, ArrowRight, Check, Plus } from "@phosphor-icons/react";
import type { ServiceItem } from "@/data/default-content";
import { formatDurationMin, formatUzs } from "@/lib/format";
import { EASE_OUT_QUINT, SPRING_SNAPPY } from "@/lib/motion";

interface FeaturedServicesCarouselProps {
  services: ServiceItem[];
  selectedIds: number[];
  onToggleService: (id: number) => void;
}

const CARD_IMAGES = [
  "/images/scene-1.jpg",
  "/images/scene-2.jpg",
  "/images/scene-3.jpg",
  "/images/scene-4.jpg",
  "/images/scene-5.jpg",
  "/images/diagnostics.jpg",
  "/images/engine-service.jpg",
  "/images/hero-garage.jpg",
];

function TiltServiceCard({
  service,
  imgSrc,
  selected,
  onToggle,
}: {
  service: ServiceItem;
  imgSrc: string;
  selected: boolean;
  onToggle: () => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (
      reduceMotion ||
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      !cardRef.current
    ) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    cardRef.current.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);

    rawRotateX.set((0.5 - py) * 7);
    rawRotateY.set((px - 0.5) * 7);
  }

  function handlePointerLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
  }

  return (
    <motion.article
      ref={cardRef}
      style={
        reduceMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
            }
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="card-glare group flex flex-col justify-between bg-[#F7F5F0] shadow-[0_10px_30px_rgba(17,19,21,0.06)] transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(17,19,21,0.12)]"
    >
      <div>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#181B1F]">
          <Image
            src={imgSrc}
            alt={service.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="px-5 pt-6 pb-4 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5B6068]">
            {service.category}
          </p>
          <h3 className="mt-2 font-display text-xl font-medium uppercase leading-tight tracking-[0.02em] text-[#111315]">
            {service.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4F545C]">
            {service.description}
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#5B6068]">
            {formatDurationMin(service.durationMin)} · Гарантия 6 мес
          </p>
          <p className="mt-3 font-display text-2xl font-medium uppercase tracking-[0.02em] text-[#7D673B] tabular-nums">
            {formatUzs(service.priceUzs)}
          </p>
        </div>
      </div>

      <div className="relative z-10 px-5 pb-5">
        <button
          type="button"
          onClick={onToggle}
          className={`flex w-full items-center justify-center gap-2 border px-4 py-2.5 font-display text-xs uppercase tracking-[0.14em] transition-colors active:scale-[0.97] ${
            selected
              ? "border-[#111315] bg-[#111315] text-[#F7F5F0]"
              : "border-[#A89060] bg-transparent text-[#111315] hover:bg-[#A89060]"
          }`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={selected ? "selected" : "add"}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
              transition={SPRING_SNAPPY}
              className="inline-flex items-center gap-2"
            >
              {selected ? (
                <>
                  <Check size={14} weight="bold" aria-hidden="true" />
                  <span>В смете</span>
                </>
              ) : (
                <>
                  <Plus size={14} weight="bold" aria-hidden="true" />
                  <span>В калькулятор</span>
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </motion.article>
  );
}

export function FeaturedServicesCarousel({
  services,
  selectedIds,
  onToggleService,
}: FeaturedServicesCarouselProps) {
  const [page, setPage] = useState(0);
  const reduceMotion = useReducedMotion();

  const featured = useMemo(
    () => services.filter((s) => s.isActive).slice(0, 8),
    [services],
  );
  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(featured.length / pageSize));
  const currentServices = featured.slice(
    page * pageSize,
    page * pageSize + pageSize,
  );

  function handlePrev() {
    setPage((prev) => (prev - 1 + totalPages) % totalPages);
  }

  function handleNext() {
    setPage((prev) => (prev + 1) % totalPages);
  }

  return (
    <section id="featured" className="bg-[#EDEBE6] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-3xl font-medium uppercase tracking-[0.02em] text-[#111315] sm:text-4xl">
            Ключевые услуги сервиса в Ташкенте
          </h2>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#5B6068] tabular-nums">
              0{page + 1} / 0{totalPages}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Предыдущие услуги"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#A89060] text-[#111315] transition-colors hover:bg-[#A89060] active:scale-[0.95]"
            >
              <ArrowLeft size={18} weight="regular" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Следующие услуги"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#A89060] text-[#111315] transition-colors hover:bg-[#A89060] active:scale-[0.95]"
            >
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={reduceMotion ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: EASE_OUT_QUINT }}
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {currentServices.map((service, idx) => {
              const globalIdx = page * pageSize + idx;
              const imgSrc = CARD_IMAGES[globalIdx % CARD_IMAGES.length];
              const selected = selectedIds.includes(service.id);

              return (
                <TiltServiceCard
                  key={service.id}
                  service={service}
                  imgSrc={imgSrc}
                  selected={selected}
                  onToggle={() => onToggleService(service.id)}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex justify-start">
          <a
            href="#services"
            className="inline-flex items-center border border-[#A89060] px-6 py-3 font-display text-xs font-medium uppercase tracking-[0.16em] text-[#111315] transition-colors hover:bg-[#A89060] active:scale-[0.97]"
          >
            Открыть полный прайс в сумах
          </a>
        </div>
      </div>
    </section>
  );
}
