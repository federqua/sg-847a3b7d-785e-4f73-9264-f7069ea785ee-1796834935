import { useRef, useState } from "react";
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
    <header className="fixed top-0 inset-x-0 z-50 bg-[#eef4fa]/80 backdrop-blur-md border-b border-[#0c1e3a]/10">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <span className="font-serif text-sm sm:text-base tracking-[0.3em] uppercase text-[#0c1e3a]">
          Frontpage Studio
        </span>
        <div className="flex items-center gap-3">
          {showMusic && (
            <button
              onClick={toggleMusic}
              aria-label={playing ? t.musicOff : t.musicOn}
              className="flex items-center gap-2 h-9 px-3 rounded-full border border-[#0c1e3a]/20 text-xs uppercase tracking-[0.2em] text-[#0c1e3a]/70 hover:border-[#6f9bc2] hover:text-[#2f5d8a] transition-colors"
            >
              {playing ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{playing ? t.musicOn : t.musicOff}</span>
            </button>
          )}
          <div className="flex h-9 rounded-full border border-[#0c1e3a]/20 p-0.5">
            {(["it", "en"] as QuoteLang[]).map((l) => (
              <button
                key={l}
                onClick={() => onLangChange(l)}
                className={`px-3 rounded-full text-xs uppercase tracking-[0.2em] transition-colors ${
                  lang === l ? "bg-[#0c1e3a] text-white" : "text-[#0c1e3a]/60 hover:text-[#0c1e3a]"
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