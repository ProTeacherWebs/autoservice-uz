"use client";

import { motion, useReducedMotion } from "motion/react";
import { DEFAULT_REVIEWS } from "@/data/default-content";

export function ReviewsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-t border-white/10 bg-[#151920]/35 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[#F3F5F7] sm:text-4xl">
            Отзывы автовладельцев Ташкента
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {DEFAULT_REVIEWS.map((review, index) => (
            <motion.blockquote
              key={review.id}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#151920] p-6"
            >
              <p className="text-base leading-relaxed text-[#F3F5F7]">
                &laquo;{review.quote}&raquo;
              </p>
              <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-sm">
                <span className="font-medium text-[#F3F5F7]">
                  {review.author}
                </span>
                <span className="font-mono text-xs text-[#9AA4B2]">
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
