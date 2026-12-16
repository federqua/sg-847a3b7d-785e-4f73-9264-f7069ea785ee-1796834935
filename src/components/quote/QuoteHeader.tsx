import { useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import type { QuoteLang } from "@/services/quoteService";
import { quoteCopy } from "@/components/quote/quoteCopy";

interface QuoteHeaderProps {
  lang: QuoteLang;
  onLangChange: (lang: QuoteLang) => void;
  audioUrl: string | null;
  enableMusic: boolean;
}

function fadeVolume(audio: HTMLAudioElement, target: number, done?: () => void) {
  const step = () => {
    const diff = target - audio.volume;
    if (Math.abs(diff) < 0.02) {
      audio.volume = target;
      done?.();
      return;
    }
    audio.volume = Math.max(0, Math.min(1, audio.volume + diff * 0.12));
    requestAnimationFrame(step);
  };
  step();
}

export function QuoteHeader({ lang, onLangChange, audioUrl, enableMusic }: QuoteHeaderProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const t = quoteCopy[lang];
  const showMusic = enableMusic && Boolean(audioUrl);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      fadeVolume(audio, 0, () => audio.pause());
      setPlaying(false);
      return;
    }
    audio.volume = 0;
    try {
      await audio.play();
      fadeVolume(audio, 0.6);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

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
          {showMusic && (
            <button
              onClick={toggleMusic}
              aria-label={playing ? t.musicOff : t.musicOn}
              className="flex items-center gap-2 h-9 px-3.5 rounded-full border border-black/15 text-[11px] uppercase tracking-[0.22em] text-black/70 hover:border-black hover:text-black transition-colors duration-300"
            >
              {playing ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{playing ? t.musicOn : t.musicOff}</span>
            </button>
          )}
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
      <audio ref={audioRef} src={audioUrl ?? undefined} loop preload="none" className="hidden" />
    </header>
  );
}
