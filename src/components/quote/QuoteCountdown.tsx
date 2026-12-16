import { useEffect, useState } from "react";
import type { QuoteCopy } from "@/components/quote/quoteCopy";

interface QuoteCountdownProps {
  expiresAt: string;
  t: QuoteCopy;
  onExpire: () => void;
}

export function QuoteCountdown({ expiresAt, t, onExpire }: QuoteCountdownProps) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(expiresAt).getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      setRemaining(diff);
      if (diff === 0) onExpire();
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  if (remaining === null) return <div className="h-24" />;

  const units = [
    { v: Math.floor(remaining / 86400000), l: t.days },
    { v: Math.floor((remaining / 3600000) % 24), l: t.hours },
    { v: Math.floor((remaining / 60000) % 60), l: t.minutes },
    { v: Math.floor((remaining / 1000) % 60), l: t.seconds },
  ];

  return (
    <div className="text-center">
      <p className="text-[11px] uppercase tracking-[0.3em] text-black/50 mb-7">{t.countdownTitle}</p>
      <div className="flex justify-center gap-6 sm:gap-10">
        {units.map((u) => (
          <div key={u.l} className="min-w-[56px]">
            <div className="font-editorial text-4xl sm:text-5xl font-light text-black tabular-nums">
              {String(u.v).padStart(2, "0")}
            </div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-black/45 mt-2">{u.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
