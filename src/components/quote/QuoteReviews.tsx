import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { QuoteCopy } from "@/components/quote/quoteCopy";
import { QuoteLogos } from "@/components/quote/QuoteLogos";

const EASE = [0.22, 1, 0.36, 1] as const;

interface QuoteReviewsProps {
  t: QuoteCopy;
  logos: string[];
}

export function QuoteReviews({ t, logos }: QuoteReviewsProps) {
  const [index, setIndex] = useState(0);
  const reviews = t.reviews;
  const current = reviews[index % reviews.length];

  const step = (dir: -1 | 1) => {
    setIndex((i) => (i + dir + reviews.length) % reviews.length);
  };

  return (
    <section className="max-w-4xl mx-auto px-5 py-28 sm:py-40 border-t border-black/10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease: EASE }}
        className="text-center"
      >
        <p className="text-[10px] uppercase tracking-[0.35em] text-black/45 mb-4">{t.reviewsEyebrow}</p>
        <h2 className="font-editorial text-3xl sm:text-5xl font-light text-black">{t.reviewsTitle}</h2>
        <div className="mx-auto mt-6 h-px w-10 bg-black/20" />
      </motion.div>

      <div className="mt-14 sm:mt-20 max-w-2xl mx-auto text-center min-h-[200px] sm:min-h-[180px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={index}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="space-y-8"
          >
            <p className="text-black/75 text-base sm:text-lg leading-[1.9] tracking-[0.01em]">
              “{current.quote}”
            </p>
            <footer className="space-y-2">
              <div className="text-sm tracking-[0.15em]" aria-label="5 stelle su 5">⭐⭐⭐⭐⭐</div>
              <div className="text-[11px] uppercase tracking-[0.32em] text-black/55">— {current.author}</div>
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      {reviews.length > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Recensione precedente"
            className="h-9 w-9 rounded-full border border-black/15 flex items-center justify-center text-black/65 hover:border-black hover:text-black transition-colors duration-300"
          >
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <span className="text-[10px] uppercase tracking-[0.3em] text-black/40 tabular-nums">
            {String(index + 1).padStart(2, "0")} / {String(reviews.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Recensione successiva"
            className="h-9 w-9 rounded-full border border-black/15 flex items-center justify-center text-black/65 hover:border-black hover:text-black transition-colors duration-300"
          >
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.95, ease: EASE }}
        className="mt-20 sm:mt-24 pt-12 border-t border-black/10 text-center space-y-8"
      >
        <p className="text-[10px] uppercase tracking-[0.35em] text-black/40">{t.accreditationsLabel}</p>
        <QuoteLogos logos={logos} />
      </motion.div>
    </section>
  );
}
