import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import type { QuoteLang } from "@/services/quoteService";
import { quoteCopy } from "@/components/quote/quoteCopy";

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

export function useQuoteAudio(audioUrl: string | null, enableMusic: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedByUserRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [requiresInteraction, setRequiresInteraction] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);

  const active = enableMusic && Boolean(audioUrl) && !audioFailed;

  const startFromGesture = useCallback(() => {
    const audio = audioRef.current;
    if (!active || !audio || mutedByUserRef.current) return;
    if (!audio.paused) {
      setRequiresInteraction(false);
      return;
    }
    audio.muted = false;
    audio.volume = 0.12;
    const p = audio.play();
    if (p !== undefined) {
      p.then(() => {
        setRequiresInteraction(false);
        fadeVolume(audio, TARGET_VOLUME);
      }).catch(() => {});
    }
  }, [active]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!active || !audio) return;

    if (!audio.paused) {
      mutedByUserRef.current = true;
      fadeVolume(audio, 0, () => {
        audio.pause();
      });
      return;
    }

    mutedByUserRef.current = false;
    audio.muted = false;
    audio.volume = 0.12;
    const p = audio.play();
    if (p !== undefined) {
      p.then(() => {
        setRequiresInteraction(false);
        fadeVolume(audio, TARGET_VOLUME);
      }).catch(() => {
        setIsPlaying(false);
      });
    }
  }, [active]);

  useEffect(() => {
    setAudioFailed(false);
  }, [audioUrl]);

  useEffect(() => {
    if (!active) {
      setRequiresInteraction(false);
      setIsPlaying(false);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;

    mutedByUserRef.current = false;

    const onPlay = () => {
      setIsPlaying(true);
      setRequiresInteraction(false);
    };
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setAudioFailed(true);
      setRequiresInteraction(false);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);

    audio.muted = false;
    audio.volume = 0.12;
    const p = audio.play();
    if (p !== undefined) {
      p.then(() => {
        if (mutedByUserRef.current) {
          audio.pause();
          return;
        }
        setRequiresInteraction(false);
        fadeVolume(audio, TARGET_VOLUME);
      }).catch(() => {
        // Il browser blocca l'audio senza un gesto utente: la copertina mostra "Apri la proposta"
        // cosi' al click il preventivo si apre con la musica subito udibile (mai in silenzio).
        setRequiresInteraction(true);
      });
    }

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
    };
  }, [active, audioUrl]);

  return {
    active,
    audioRef,
    isPlaying,
    requiresInteraction,
    startFromGesture,
    toggle,
  };
}

interface QuoteAudioPlayerProps {
  lang: QuoteLang;
  audioUrl: string | null;
  active: boolean;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  onToggle: () => void;
}

export function QuoteAudioPlayer({
  lang,
  audioUrl,
  active,
  audioRef,
  isPlaying,
  onToggle,
}: QuoteAudioPlayerProps) {
  const t = quoteCopy[lang];

  if (!active) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src={audioUrl ?? undefined}
        loop
        preload="auto"
        playsInline
        className="hidden"
      />
      <button
        type="button"
        onClick={onToggle}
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
