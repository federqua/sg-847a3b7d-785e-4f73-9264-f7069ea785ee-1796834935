import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QuoteLogos } from "@/components/quote/QuoteLogos";

interface QuoteSplashProps {
  logos: string[];
  title: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function QuoteSplash({ logos, title }: QuoteSplashProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!visible) return;
    const dismiss = () => setVisible(false);
    const timer = window.setTimeout(dismiss, 1000);

    window.addEventListener("wheel", dismiss, { passive: true, once: true });
    window.addEventListener("touchmove", dismiss, { passive: true, once: true });
    window.addEventListener("keydown", dismiss, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("wheel", dismiss);
      window.removeEventListener("touchmove", dismiss);
      window.removeEventListener("keydown", dismiss);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          onClick={() => setVisible(false)}
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0.92 }}
          transition={{ duration: 0.95, ease: EASE }}
          className="fixed inset-0 z-[100] bg-white text-black flex flex-col justify-between items-center px-6 py-12 sm:py-16 cursor-pointer select-none"
        >
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="font-editorial text-xs sm:text-sm uppercase tracking-[0.38em] text-black/50"
          >
            Frontpage Studio
          </motion.span>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="text-center max-w-3xl"
          >
            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-light tracking-[-0.01em] leading-[1.05] text-black">
              {title}
            </h1>
            <div className="mx-auto mt-8 h-px w-12 bg-black/25" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: EASE }}
            className="w-full max-w-4xl"
          >
            <QuoteLogos logos={logos} compact />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
