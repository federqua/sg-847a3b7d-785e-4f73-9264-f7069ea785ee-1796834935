import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { QuoteLang, QuoteServiceItem } from "@/services/quoteService";
import { formatEuro, quoteCopy } from "@/components/quote/quoteCopy";

const EASE = [0.22, 1, 0.36, 1] as const;

function useAnimatedNumber(value: number): number {
  const [display, setDisplay] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / 700, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = from + (value - from) * eased;
      current.current = v;
      setDisplay(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return display;
}

interface QuoteServicesProps {
  lang: QuoteLang;
  services: QuoteServiceItem[];
  selected: string[];
  total: number;
  editable: boolean;
  onToggle: (id: string) => void;
}

export function QuoteServices({ lang, services, selected, total, editable, onToggle }: QuoteServicesProps) {
  const t = quoteCopy[lang];
  const animated = useAnimatedNumber(total);
  const visible = services.filter((s) => s.optional || s.included);

  return (
    <section className="max-w-3xl mx-auto px-5 py-28 sm:py-40 border-t border-black/10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease: EASE }}
        className="text-center"
      >
        <h2 className="font-editorial text-4xl sm:text-6xl font-light text-black">{t.proposalTitle}</h2>
        <div className="mx-auto mt-6 h-px w-10 bg-black/20" />
        {editable && <p className="text-black/55 text-xs uppercase tracking-[0.22em] mt-6">{t.customizeHint}</p>}
      </motion.div>

      <ul className="divide-y divide-black/10 border-y border-black/10 mt-14 sm:mt-16">
        {visible.map((s, i) => {
          const active = s.optional ? selected.includes(s.id) : true;
          const canToggle = editable && s.optional;
          const name = lang === "en" && s.name_en ? s.name_en : s.name_it;
          const desc = lang === "en" ? s.description_en || s.description_it : s.description_it;
          return (
            <motion.li
              key={s.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.85, delay: Math.min(i * 0.05, 0.25), ease: EASE }}
            >
              <button
                type="button"
                disabled={!canToggle}
                onClick={() => onToggle(s.id)}
                className={`group w-full flex items-start gap-4 sm:gap-5 py-7 px-2 -mx-2 text-left transition-all duration-500 hover:bg-black/[0.025] ${
                  active ? "opacity-100" : "opacity-40"
                } ${canToggle ? "cursor-pointer" : "cursor-default"}`}
              >
                <span
                  className={`mt-1.5 h-5 w-5 shrink-0 rounded-full border flex items-center justify-center transition-all duration-300 ${
                    active ? "bg-black border-black scale-100" : "border-black/30 scale-90 group-hover:border-black/60"
                  }`}
                >
                  {active && <Check className="w-3 h-3 text-white" strokeWidth={2.5} />}
                </span>
                <span className="flex-1 min-w-0 transition-transform duration-500 ease-out group-hover:translate-x-1">
                  <span className="block font-editorial text-xl sm:text-2xl text-black font-normal leading-snug">{name}</span>
                  {desc && <span className="block text-black/60 text-sm mt-1.5 leading-relaxed">{desc}</span>}
                  {canToggle && (
                    <span className="block text-[10px] uppercase tracking-[0.3em] text-black/50 mt-2.5">{t.optional}</span>
                  )}
                </span>
                {s.optional ? (
                  <span className="text-black/80 tabular-nums text-sm sm:text-base whitespace-nowrap mt-1">
                    + {formatEuro(Number(s.price), lang)}
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-[0.28em] text-black/45 whitespace-nowrap mt-2">{t.included}</span>
                )}
              </button>
            </motion.li>
          );
        })}
      </ul>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.9, ease: EASE }}
        className="flex items-baseline justify-between pt-12"
      >
        <span className="text-xs uppercase tracking-[0.3em] text-black/50">{t.total}</span>
        <span className="font-editorial text-4xl sm:text-6xl font-light text-black tabular-nums">
          {formatEuro(Math.round(animated), lang)}
        </span>
      </motion.div>
    </section>
  );
}
