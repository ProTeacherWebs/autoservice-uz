"use client";

import { motion, useReducedMotion } from "motion/react";
import { DEFAULT_REVIEWS } from "@/data/default-content";

export function ReviewsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-t border-[#111315]/10 bg-[#EDEBE6] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-medium uppercase tracking-[0.02em] text-[#111315] sm:text-5xl">
            Отзывы владельцев в Ташкенте
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {DEFAULT_REVIEWS.map((review, index) => (
            <motion.blockquote
              key={review.id}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="flex flex-col justify-between border border-[#111315]/10 bg-[#F7F5F0] p-7"
            >
              <p className="text-base leading-relaxed text-[#111315]">
                &laquo;{review.quote}&raquo;
              </p>
              <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#111315]/10 pt-4 text-sm">
                <span className="font-medium text-[#111315]">
                  {review.author}
                </span>
                <span className="font-mono text-xs text-[#7D673B]">
                  {review.carModel}, {review.district}
                </span>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
