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
  const playingRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const t = quoteCopy[lang];

  const active = enableMusic && Boolean(audioUrl);

  useEffect(() => {
    if (!active) return;
    const audio = audioRef.current;
    if (!audio) return;

    let cancelled = false;

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", unlockOnGesture, true);
      window.removeEventListener("touchstart", unlockOnGesture, true);
      window.removeEventListener("click", unlockOnGesture, true);
      window.removeEventListener("keydown", unlockOnGesture, true);
    };

    const startPlayback = async () => {
      if (cancelled || mutedByUserRef.current || playingRef.current) return;
      audio.muted = false;
      audio.volume = 0;
      try {
        await audio.play();
        if (cancelled || mutedByUserRef.current) {
          audio.pause();
          return;
        }
        playingRef.current = true;
        setMuted(false);
        fadeVolume(audio, TARGET_VOLUME);
        removeUnlockListeners();
      } catch {
        // Autoplay bloccato dal browser prima di un'interazione utente: riprova al primo tocco/click.
      }
    };

    function unlockOnGesture(e: Event) {
      if (buttonRef.current && e.target instanceof Node && buttonRef.current.contains(e.target)) {
        return;
      }
      startPlayback();
    }

    window.addEventListener("pointerdown", unlockOnGesture, { capture: true, passive: true });
    window.addEventListener("touchstart", unlockOnGesture, { capture: true, passive: true });
    window.addEventListener("click", unlockOnGesture, { capture: true, passive: true });
    window.addEventListener("keydown", unlockOnGesture, { capture: true });

    startPlayback();

    return () => {
      cancelled = true;
      removeUnlockListeners();
    };
  }, [active, audioUrl]);

  if (!active) return null;

  const toggleMute = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!muted && playingRef.current) {
      mutedByUserRef.current = true;
      playingRef.current = false;
      setMuted(true);
      fadeVolume(audio, 0, () => {
        audio.pause();
      });
      return;
    }

    if (!muted && !playingRef.current) {
      // Se l'utente clicca il tasto prima che l'autoplay si sia sbloccato, considera il click come mute o avvio:
      // se l'icona mostra volume attivo ma il browser non aveva ancora avviato l'audio, lo mette in mute.
      mutedByUserRef.current = true;
      setMuted(true);
      audio.pause();
      return;
    }

    mutedByUserRef.current = false;
    setMuted(false);
    audio.muted = false;
    audio.volume = 0;
    try {
      await audio.play();
      playingRef.current = true;
      fadeVolume(audio, TARGET_VOLUME);
    } catch {
      playingRef.current = false;
      setMuted(true);
    }
  };

  return (
    <>
      <audio ref={audioRef} src={audioUrl ?? undefined} loop preload="auto" playsInline className="hidden" />
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMute}
        aria-label={muted ? t.musicOn : t.musicOff}
        aria-pressed={muted}
        className="fixed bottom-6 right-6 z-[70] h-11 w-11 sm:w-auto sm:px-4 rounded-full bg-white/92 backdrop-blur-md border border-black/20 shadow-sm flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.22em] text-black/80 hover:border-black hover:text-black transition-all duration-300"
      >
        {muted ? <VolumeX className="w-4 h-4" strokeWidth={1.6} /> : <Volume2 className="w-4 h-4" strokeWidth={1.6} />}
        <span className="hidden sm:inline">{muted ? t.musicOff : t.musicOn}</span>
      </button>
    </>
  );
}
