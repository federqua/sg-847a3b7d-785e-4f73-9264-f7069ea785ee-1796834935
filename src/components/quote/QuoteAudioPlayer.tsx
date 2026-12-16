import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import type { QuoteLang } from "@/services/quoteService";
import { quoteCopy } from "@/components/quote/quoteCopy";

interface QuoteAudioPlayerProps {
  lang: QuoteLang;
  audioUrl: string | null;
  enableMusic: boolean;
}

const TARGET_VOLUME = 0.55;

function fadeVolume(audio: HTMLAudioElement, target: number, done?: () => void) {
  const step = () => {
    const diff = target - audio.volume;
    if (Math.abs(diff) < 0.02) {
      audio.volume = target;
      done?.();
      return;
    }
    audio.volume = Math.max(0, Math.min(1, audio.volume + diff * 0.14));
    requestAnimationFrame(step);
  };
  step();
}

export function QuoteAudioPlayer({ lang, audioUrl, enableMusic }: QuoteAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const mutedByUserRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const t = quoteCopy[lang];

  const active = enableMusic && Boolean(audioUrl);

  useEffect(() => {
    if (!active) return;
    const audio = audioRef.current;
    if (!audio) return;

    mutedByUserRef.current = false;

    const removeUnlockListeners = () => {
      window.removeEventListener("click", unlockOnGesture, true);
      window.removeEventListener("touchend", unlockOnGesture, true);
      window.removeEventListener("pointerup", unlockOnGesture, true);
      window.removeEventListener("keydown", unlockOnGesture, true);
    };

    // Chiamata sincrona a audio.play() per compatibilita' con le policy di user-activation di Safari/Chrome.
    const tryPlay = () => {
      if (mutedByUserRef.current || !audio.paused) return;
      audio.muted = false;
      if (audio.volume < 0.05) audio.volume = 0.08;
      const promise = audio.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            if (mutedByUserRef.current) {
              audio.pause();
              return;
            }
            fadeVolume(audio, TARGET_VOLUME);
            removeUnlockListeners();
          })
          .catch(() => {
            // Se il browser blocca l'autoplay senza gesto, resta in ascolto del primo click/tap.
          });
      }
    };

    function unlockOnGesture(e: Event) {
      if (buttonRef.current && e.target instanceof Node && buttonRef.current.contains(e.target)) {
        return;
      }
      tryPlay();
    }

    const onCanPlay = () => tryPlay();
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    window.addEventListener("click", unlockOnGesture, true);
    window.addEventListener("touchend", unlockOnGesture, true);
    window.addEventListener("pointerup", unlockOnGesture, true);
    window.addEventListener("keydown", unlockOnGesture, true);

    tryPlay();

    return () => {
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      removeUnlockListeners();
    };
  }, [active, audioUrl]);

  if (!active) return null;

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      mutedByUserRef.current = true;
      fadeVolume(audio, 0, () => {
        audio.pause();
      });
      return;
    }

    mutedByUserRef.current = false;
    audio.muted = false;
    audio.volume = 0.08;
    const promise = audio.play();
    if (promise !== undefined) {
      promise
        .then(() => {
          fadeVolume(audio, TARGET_VOLUME);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={audioUrl ?? undefined}
        autoPlay
        loop
        preload="auto"
        playsInline
        className="hidden"
      />
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleAudio}
        aria-label={isPlaying ? t.musicOff : t.musicOn}
        aria-pressed={!isPlaying}
        className="fixed bottom-6 right-6 z-[70] h-11 w-11 sm:w-auto sm:px-4 rounded-full bg-white/92 backdrop-blur-md border border-black/20 shadow-sm flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.22em] text-black/80 hover:border-black hover:text-black transition-all duration-300"
      >
        {isPlaying ? <Volume2 className="w-4 h-4" strokeWidth={1.6} /> : <VolumeX className="w-4 h-4" strokeWidth={1.6} />}
        <span className="hidden sm:inline">{isPlaying ? t.musicOn : t.musicOff}</span>
      </button>
    </>
  );
}
