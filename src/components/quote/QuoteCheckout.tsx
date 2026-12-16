import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check } from "lucide-react";
import type { PublicQuote, QuoteLang } from "@/services/quoteService";
import { notifyPayment } from "@/services/quoteService";
import { formatEuro, quoteCopy } from "@/components/quote/quoteCopy";
import { QuoteCountdown } from "@/components/quote/QuoteCountdown";

const EASE = [0.22, 1, 0.36, 1] as const;

interface QuoteCheckoutProps {
  quote: PublicQuote;
  lang: QuoteLang;
  total: number;
  expired: boolean;
  onExpire: () => void;
}

function CopyRow({ label, value, t }: { label: string; value: string; t: { copy: string; copied: string } }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-black/10 transition-colors duration-300 hover:bg-black/[0.02] px-2 -mx-2">
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.3em] text-black/45">{label}</div>
        <div className="text-black text-sm break-all mt-1">{value}</div>
      </div>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-black/60 hover:text-black transition-colors duration-300"
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? t.copied : t.copy}
      </button>
    </div>
  );
}

export function QuoteCheckout({ quote, lang, total, expired, onExpire }: QuoteCheckoutProps) {
  const t = quoteCopy[lang];
  const [notified, setNotified] = useState(Boolean(quote.payment_notified_at));
  const status = quote.client.status;
  const deposit = Number(quote.deposit_amount);
  const names = quote.client.partner_one + " & " + quote.client.partner_two;
  const reason = t.reasonText + " " + names + (quote.client.event_date ? " " + quote.client.event_date : "");

  if (status === "confermata") {
    return (
      <section className="max-w-2xl mx-auto px-5 py-28 sm:py-36 text-center border-t border-black/10">
        <h2 className="font-editorial text-3xl sm:text-5xl font-light text-black mb-6">{t.confirmedTitle}</h2>
        <p className="text-black/60 leading-relaxed">{t.confirmedBody}</p>
      </section>
    );
  }

  if (expired) {
    return (
      <section className="max-w-2xl mx-auto px-5 py-28 sm:py-36 text-center border-t border-black/10">
        <h2 className="font-editorial text-3xl sm:text-4xl font-light text-black mb-6">{t.expiredTitle}</h2>
        <p className="text-black/60 leading-relaxed">{t.expiredBody}</p>
      </section>
    );
  }

  const handleNotify = async (method: string) => {
    const ok = await notifyPayment(quote.slug, method);
    if (ok) setNotified(true);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1, ease: EASE }}
      className="max-w-2xl mx-auto px-5 py-28 sm:py-40 space-y-20 border-t border-black/10"
    >
      <div className="text-center">
        <h2 className="font-editorial text-3xl sm:text-5xl font-light text-black leading-tight">
          {t.depositTitle}
        </h2>
        {quote.enable_deposit && (
          <>
            <div className="font-editorial text-5xl sm:text-7xl font-light text-black tabular-nums mt-8">
              {formatEuro(deposit, lang)}
            </div>
            <p className="text-black/50 text-xs uppercase tracking-[0.25em] mt-4 tabular-nums">
              {t.balance}: {formatEuro(Math.max(0, total - deposit), lang)}
            </p>
          </>
        )}
      </div>

      <QuoteCountdown expiresAt={quote.expires_at} t={t} onExpire={onExpire} />

      <div>
        <h3 className="font-editorial text-2xl sm:text-4xl font-light text-black mb-10 text-center">
          {t.checkoutTitle}
        </h3>
        {quote.iban && (
          <div className="mb-10 border-t border-black/10">
            <p className="text-[11px] uppercase tracking-[0.3em] text-black/50 pt-6 pb-2">{t.bankTransfer}</p>
            <CopyRow label="IBAN" value={quote.iban} t={t} />
            {quote.iban_holder && <CopyRow label={t.holder} value={quote.iban_holder} t={t} />}
            <CopyRow label={t.reason} value={reason} t={t} />
          </div>
        )}
        <div className="grid gap-3">
          {quote.paypal_url && (
            <a
              href={quote.paypal_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleNotify("paypal")}
              className="h-14 flex items-center justify-center bg-black text-white text-xs uppercase tracking-[0.25em] hover:bg-neutral-800 active:scale-[0.99] transition-all duration-300"
            >
              {t.paypal}
            </a>
          )}
          {quote.klarna_url && (
            <a
              href={quote.klarna_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleNotify("klarna")}
              className="h-14 flex items-center justify-center border border-black/25 text-black text-xs uppercase tracking-[0.25em] hover:border-black hover:bg-black hover:text-white transition-all duration-300"
            >
              {t.klarna}
            </a>
          )}
          {quote.iban &&
            (notified ? (
              <p className="text-center text-black/60 text-sm py-4">{t.notified}</p>
            ) : (
              <button
                type="button"
                onClick={() => handleNotify("bonifico")}
                className="h-14 border border-black/20 text-black text-xs uppercase tracking-[0.25em] hover:border-black hover:bg-black hover:text-white transition-all duration-300"
              >
                {t.notify}
              </button>
            ))}
        </div>
      </div>
    </motion.section>
  );
}
