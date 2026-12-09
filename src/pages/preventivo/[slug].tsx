import { useCallback, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { motion } from "framer-motion";
import { QuoteHeader } from "@/components/quote/QuoteHeader";
import { QuoteEditorialGallery, QuoteHorizontalGallery } from "@/components/quote/QuoteGalleries";
import { QuoteServices } from "@/components/quote/QuoteServices";
import { QuoteCheckout } from "@/components/quote/QuoteCheckout";
import { formatEventDate, quoteCopy } from "@/components/quote/quoteCopy";
import { computeTotal, getPublicQuote, initialSelection, submitSelection, type PublicQuote, type QuoteLang } from "@/services/quoteService";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
};

export default function QuotePage() {
  const router = useRouter();
  const slug = typeof router.query.slug === "string" ? router.query.slug : "";
  const [quote, setQuote] = useState<PublicQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<QuoteLang>("it");
  const [selected, setSelected] = useState<string[]>([]);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!slug) return;
    getPublicQuote(slug).then((q) => {
      setQuote(q);
      if (q) {
        setLang(q.client.language);
        setSelected(initialSelection(q.services, q.selected_service_ids));
        setExpired(q.client.status === "persa");
      }
      setLoading(false);
    });
  }, [slug]);

  const handleExpire = useCallback(() => setExpired(true), []);
  const total = useMemo(() => (quote ? computeTotal(quote.services, selected) : 0), [quote, selected]);
  const t = quoteCopy[lang];

  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
    setSelected(next);
    submitSelection(slug, next);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="h-px w-24 bg-amber-500/60 animate-pulse" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-6">
        <p className="font-serif text-2xl text-white text-center">{t.notFound}</p>
      </div>
    );
  }

  const names = quote.client.partner_one + " & " + quote.client.partner_two;
  const hero = quote.gallery_1[0];
  const editable = quote.enable_customization && !expired && quote.client.status !== "confermata";

  return (
    <>
      <Head>
        <title>{names} | Frontpage Studio</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <QuoteHeader lang={lang} onLangChange={setLang} audioUrl={quote.audio_url} enableMusic={quote.enable_music} />

        <section className="relative h-[100svh] flex items-end overflow-hidden">
          {hero && (
            <motion.img
              src={hero}
              alt=""
              initial={{ scale: 1.08, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/50 to-[#0a0a0a]/20" />
          <div className="relative max-w-6xl mx-auto w-full px-5 pb-20 sm:pb-28">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 1 }}
              className="text-xs uppercase tracking-[0.3em] text-amber-500 mb-5"
            >
              {t.forYou}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-5xl sm:text-7xl lg:text-8xl leading-[0.95]"
            >
              {names}
            </motion.h1>
            {quote.client.event_date && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.3, duration: 1 }}
                className="mt-6 text-stone-300 text-sm tracking-[0.2em] uppercase"
              >
                {t.eventDate} · {formatEventDate(quote.client.event_date, lang)}
                {quote.client.venue ? " · " + quote.client.venue : ""}
              </motion.p>
            )}
          </div>
        </section>

        {quote.enable_letter && quote.letter && (
          <motion.section {...reveal} className="max-w-2xl mx-auto px-5 py-24 sm:py-36">
            <p className="text-xs uppercase tracking-[0.3em] text-amber-500 mb-8">{t.letterTitle}</p>
            <div className="font-serif text-xl sm:text-2xl leading-relaxed text-stone-200 whitespace-pre-line">{quote.letter}</div>
            <p className="mt-10 font-serif italic text-stone-400">Federico</p>
          </motion.section>
        )}

        <QuoteEditorialGallery images={quote.gallery_1.slice(hero ? 1 : 0)} title={t.galleryTitle} />

        {quote.needs && (
          <motion.section {...reveal} className="max-w-2xl mx-auto px-5 py-24 sm:py-32 border-t border-white/10">
            <p className="text-xs uppercase tracking-[0.3em] text-amber-500 mb-8">{t.needsTitle}</p>
            <div className="text-stone-300 text-base sm:text-lg leading-relaxed whitespace-pre-line">{quote.needs}</div>
          </motion.section>
        )}

        <QuoteHorizontalGallery images={quote.gallery_2} title={t.gallery2Title} hint={t.swipe} />

        <QuoteServices lang={lang} services={quote.services} selected={selected} total={total} editable={editable} onToggle={toggle} />

        <QuoteCheckout quote={quote} lang={lang} total={total} expired={expired} onExpire={handleExpire} />

        <footer className="py-16 text-center text-[11px] uppercase tracking-[0.3em] text-stone-600">
          © {new Date(quote.created_at).getUTCFullYear()} Frontpage Studio
        </footer>
      </div>
    </>
  );
}