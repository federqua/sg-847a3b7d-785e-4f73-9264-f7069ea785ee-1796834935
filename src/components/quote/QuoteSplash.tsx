import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { QuoteLogos } from "@/components/quote/QuoteLogos";

interface QuoteSplashProps {
  logos: string[];
  title: string;
  enterLabel: string;
  audioActive?: boolean;
  audioPlaying?: boolean;
  waitForAudioGesture?: boolean;
  onEnter?: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function QuoteSplash({
  logos,
  title,
  enterLabel,
  audioActive = false,
  audioPlaying = false,
  waitForAudioGesture = false,
  onEnter,
}: QuoteSplashProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!visible) return;

    if (waitForAudioGesture) {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
          onEnter?.();
          setVisible(false);
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }

    // Se la musica e' attiva, attendiamo che parta da sola (o che il browser segnali requiresInteraction)
    // prima di far scattare la chiusura automatica di 1s.
    if (audioActive && !audioPlaying) {
      return;
    }

    const dismiss = () => setVisible(false);
    const timer = window.setTimeout(dismiss, 900);

    window.addEventListener("wheel", dismiss, { passive: true, once: true });
    window.addEventListener("touchmove", dismiss, { passive: true, once: true });
    window.addEventListener("keydown", dismiss, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("wheel", dismiss);
      window.removeEventListener("touchmove", dismiss);
      window.removeEventListener("keydown", dismiss);
    };
  }, [visible, audioActive, audioPlaying, waitForAudioGesture, onEnter]);

  const handleClick = () => {
    onEnter?.();
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          onClick={handleClick}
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

            {waitForAudioGesture && (
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClick();
                }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="mt-10 inline-flex items-center justify-center h-11 px-8 border border-black/25 text-[11px] uppercase tracking-[0.32em] text-black hover:bg-black hover:text-white hover:border-black transition-all duration-300"
              >
                {enterLabel}
              </motion.button>
            )}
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
