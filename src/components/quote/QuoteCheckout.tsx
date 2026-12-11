import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { PublicQuote, QuoteLang } from "@/services/quoteService";
import { notifyPayment } from "@/services/quoteService";
import { formatEuro, quoteCopy } from "@/components/quote/quoteCopy";
import { QuoteCountdown } from "@/components/quote/QuoteCountdown";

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
    <div className="flex items-center justify-between gap-3 py-3 border-b border-white/10">
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.3em] text-[#c7d9ea]/60">{label}</div>
        <div className="text-white text-sm break-all mt-1">{value}</div>
      </div>
      <button onClick={copy} className="shrink-0 flex items-center gap-1.5 text-xs text-[#dbe8f3] hover:text-[#9fc3e3] transition-colors">
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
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
      <section className="max-w-2xl mx-auto px-5 py-28 text-center">
        <h2 className="font-serif text-3xl sm:text-5xl text-white mb-6">{t.confirmedTitle}</h2>
        <p className="text-[#c7d9ea]/80 leading-relaxed">{t.confirmedBody}</p>
      </section>
    );
  }

  if (expired) {
    return (
      <section className="max-w-2xl mx-auto px-5 py-28 text-center">
        <h2 className="font-serif text-3xl sm:text-4xl text-white mb-6">{t.expiredTitle}</h2>
        <p className="text-[#c7d9ea]/80 leading-relaxed">{t.expiredBody}</p>
      </section>
    );
  }

  const handleNotify = async (method: string) => {
    const ok = await notifyPayment(quote.slug, method);
    if (ok) setNotified(true);
  };

  return (
    <section className="max-w-2xl mx-auto px-5 py-24 sm:py-32 space-y-20">
      {quote.enable_deposit && (
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-[#c7d9ea]/80 mb-4">{t.depositTitle}</p>
          <div className="font-serif text-5xl sm:text-7xl text-[#9fc3e3] tabular-nums">{formatEuro(deposit, lang)}</div>
          <p className="text-[#c7d9ea]/60 text-sm mt-4 tabular-nums">
            {t.balance}: {formatEuro(Math.max(0, total - deposit), lang)}
          </p>
        </div>
      )}

      <QuoteCountdown expiresAt={quote.expires_at} t={t} onExpire={onExpire} />

      <div>
        <h3 className="font-serif text-2xl sm:text-3xl text-white mb-8 text-center">{t.checkoutTitle}</h3>
        {quote.iban && (
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.3em] text-[#9fc3e3] mb-2">{t.bankTransfer}</p>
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
              className="h-14 flex items-center justify-center bg-[#9fc3e3] text-[#0c1e3a] text-sm uppercase tracking-[0.2em] hover:bg-[#b4d2ec] active:scale-[0.99] transition-all"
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
              className="h-14 flex items-center justify-center border border-white/20 text-white text-sm uppercase tracking-[0.2em] hover:border-[#9fc3e3] hover:text-[#9fc3e3] transition-colors"
            >
              {t.klarna}
            </a>
          )}
          {quote.iban && (
            notified ? (
              <p className="text-center text-[#c7d9ea]/80 text-sm py-4">{t.notified}</p>
            ) : (
              <button
                onClick={() => handleNotify("bonifico")}
                className="h-14 border border-white/10 text-[#dbe8f3] text-sm uppercase tracking-[0.2em] hover:border-white/30 hover:text-white transition-colors"
              >
                {t.notify}
              </button>
            )
          )}
        </div>
      </div>
    </section>
  );
}