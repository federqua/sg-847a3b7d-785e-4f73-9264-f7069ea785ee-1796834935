import { motion, useScroll, useSpring } from "framer-motion";
import type { QuoteLang } from "@/services/quoteService";

interface QuoteHeaderProps {
  lang: QuoteLang;
  onLangChange: (lang: QuoteLang) => void;
}

export function QuoteHeader({ lang, onLangChange }: QuoteHeaderProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/88 backdrop-blur-md border-b border-black/10">
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[1.5px] bg-black origin-left z-[60]"
      />
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <span className="font-editorial text-sm sm:text-base tracking-[0.32em] uppercase text-black">
          Frontpage Studio
        </span>
        <div className="flex items-center gap-3">
          <div className="flex h-9 rounded-full border border-black/15 p-0.5">
            {(["it", "en"] as QuoteLang[]).map((l) => (
              <button
                key={l}
                onClick={() => onLangChange(l)}
                className={`px-3 rounded-full text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                  lang === l ? "bg-black text-white" : "text-black/50 hover:text-black"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
