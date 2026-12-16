interface QuoteLogosProps {
  logos: string[];
  compact?: boolean;
}

const fallbackBadges = ["ANFM", "Fearless Photographers", "MyWed"];

export function QuoteLogos({ logos, compact = false }: QuoteLogosProps) {
  if (logos && logos.length > 0) {
    return (
      <div className={`flex flex-wrap items-center justify-center ${compact ? "gap-6 sm:gap-10" : "gap-8 sm:gap-14"}`}>
        {logos.map((src, i) => (
          <img
            key={src + i}
            src={src}
            alt={`Riconoscimento ${i + 1}`}
            loading="eager"
            decoding="async"
            className={`${compact ? "h-6 sm:h-8" : "h-7 sm:h-10"} w-auto object-contain opacity-80 hover:opacity-100 transition-opacity duration-500`}
          />
        ))}
      </div>
    );
  }

  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
      {fallbackBadges.map((label) => (
        <li
          key={label}
          className="text-[10px] sm:text-[11px] uppercase tracking-[0.3em] text-black/60"
        >
          {label}
        </li>
      ))}
    </ul>
  );
}
