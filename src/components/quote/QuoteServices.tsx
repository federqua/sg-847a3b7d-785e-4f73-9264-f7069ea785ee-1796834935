import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { QuoteLang, QuoteServiceItem } from "@/services/quoteService";
import { formatEuro, quoteCopy } from "@/components/quote/quoteCopy";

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
    <section className="max-w-3xl mx-auto px-5 py-24 sm:py-32">
      <h2 className="font-serif text-3xl sm:text-5xl text-[#0c1e3a] mb-4">{t.proposalTitle}</h2>
      <p className="text-[#0c1e3a]/60 text-sm sm:text-base leading-relaxed max-w-xl">{t.proposalIntro}</p>
      {editable && <p className="text-[#2f5d8a] text-sm mt-3">{t.customizeHint}</p>}
      <ul className="divide-y divide-[#0c1e3a]/10 border-y border-[#0c1e3a]/10 mt-10">
        {visible.map((s) => {
          const active = s.optional ? selected.includes(s.id) : true;
          const canToggle = editable && s.optional;
          const name = lang === "en" && s.name_en ? s.name_en : s.name_it;
          const desc = lang === "en" ? s.description_en || s.description_it : s.description_it;
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!canToggle}
                onClick={() => onToggle(s.id)}
                className={`w-full flex items-start gap-4 py-6 text-left transition-opacity duration-500 ${
                  active ? "opacity-100" : "opacity-40"
                } ${canToggle ? "cursor-pointer" : "cursor-default"}`}
              >
                <span
                  className={`mt-1 h-5 w-5 shrink-0 rounded-full border flex items-center justify-center transition-all duration-300 ${
                    active ? "bg-[#0c1e3a] border-[#0c1e3a] scale-100" : "border-[#0c1e3a]/30 scale-90"
                  }`}
                >
                  {active && <Check className="w-3 h-3 text-[#eef4fa]" strokeWidth={3} />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[#0c1e3a] text-base sm:text-lg font-serif">{name}</span>
                  {desc && <span className="block text-[#0c1e3a]/60 text-sm mt-1 leading-relaxed">{desc}</span>}
                  {canToggle && (
                    <span className="block text-[10px] uppercase tracking-[0.3em] text-[#2f5d8a] mt-2">{t.optional}</span>
                  )}
                </span>
                {s.optional ? (
                  <span className="text-[#0c1e3a]/80 tabular-nums text-sm sm:text-base whitespace-nowrap">
                    + {formatEuro(Number(s.price), lang)}
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-[0.3em] text-[#2f5d8a] whitespace-nowrap mt-1.5">{t.included}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex items-baseline justify-between pt-10">
        <span className="text-xs uppercase tracking-[0.3em] text-[#0c1e3a]/60">{t.total}</span>
        <span className="font-serif text-4xl sm:text-6xl text-[#0c1e3a] tabular-nums">{formatEuro(Math.round(animated), lang)}</span>
      </div>
    </section>
  );
}