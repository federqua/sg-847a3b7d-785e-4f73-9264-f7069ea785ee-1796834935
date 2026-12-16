import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Cormorant_Garamond } from "next/font/google";
import { motion, useScroll, useTransform } from "framer-motion";
import { QuoteSplash } from "@/components/quote/QuoteSplash";
import { QuoteHeader } from "@/components/quote/QuoteHeader";
import { QuoteAudioPlayer, useQuoteAudio } from "@/components/quote/QuoteAudioPlayer";
import { QuoteCompactCarousel, QuoteImagineGallery } from "@/components/quote/QuoteGalleries";
import { QuoteServices } from "@/components/quote/QuoteServices";
import { QuoteReviews } from "@/components/quote/QuoteReviews";
import { QuoteCheckout } from "@/components/quote/QuoteCheckout";
import { formatEventDate, quoteCopy } from "@/components/quote/quoteCopy";
import { computeTotal, getPublicQuote, initialSelection, submitSelection, type PublicQuote, type QuoteLang } from "@/services/quoteService";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const EASE = [0.22, 1, 0.36, 1] as const;

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 1.05, ease: EASE },
};

function HeroSection({
  hero,
  names,
  eventDate,
  venue,
  lang,
  t,
}: {
  hero?: string;
  names: string;
  eventDate: string | null;
  venue: string | null;
  lang: QuoteLang;
  t: (typeof quoteCopy)["it"];
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  if (!hero) {
    return (
      <section ref={ref} className="min-h-[82svh] pt-28 pb-20 px-5 flex flex-col items-center justify-center text-center bg-white text-black border-b border-black/10">
        <p className="text-[11px] uppercase tracking-[0.38em] text-black/45 mb-5">{t.diary}</p>
        <p className="text-xs uppercase tracking-[0.3em] text-black/55 mb-6">{t.forYou}</p>
        <h1 className="font-editorial text-5xl sm:text-7xl lg:text-8xl font-light leading-[0.98] text-black">{names}</h1>
        {eventDate && (
          <p className="mt-8 text-black/60 text-xs sm:text-sm tracking-[0.25em] uppercase">
            {t.eventDate} · {formatEventDate(eventDate, lang)}
            {venue ? " · " + venue : ""}
          </p>
        )}
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[100svh] flex items-end overflow-hidden bg-black">
      <motion.img
        src={hero}
        alt=""
        style={{ y: imgY }}
        initial={{ scale: 1.06, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: EASE }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
      <motion.div style={{ opacity: textOpacity }} className="relative max-w-6xl mx-auto w-full px-5 pb-20 sm:pb-28 text-white">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 1, ease: EASE }}
          className="text-[11px] uppercase tracking-[0.38em] text-white/75 mb-3"
        >
          {t.diary}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 1, ease: EASE }}
          className="text-xs uppercase tracking-[0.3em] text-white/70 mb-5"
        >
          {t.forYou}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.15, duration: 1.2, ease: EASE }}
          className="font-editorial text-5xl sm:text-7xl lg:text-8xl font-light leading-[0.95] text-white"
        >
          {names}
        </motion.h1>
        {eventDate && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.45, duration: 1, ease: EASE }}
            className="mt-6 text-white/85 text-xs sm:text-sm tracking-[0.24em] uppercase"
          >
            {t.eventDate} · {formatEventDate(eventDate, lang)}
            {venue ? " · " + venue : ""}
          </motion.p>
        )}
      </motion.div>
    </section>
  );
}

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
  const total = useMemo(() => (quote ? computeTotal(quote.services, selected, quote.package_price) : 0), [quote, selected]);
  const t = quoteCopy[lang];
  const audio = useQuoteAudio(quote?.audio_url ?? null, Boolean(quote?.enable_music));

  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
    setSelected(next);
    submitSelection(slug, next);
  };

  if (loading) {
    return (
      <div className={`${cormorant.variable} quote-editorial min-h-screen bg-white flex items-center justify-center`}>
        <div className="h-px w-24 bg-black/40 animate-pulse" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className={`${cormorant.variable} quote-editorial min-h-screen bg-white flex items-center justify-center px-6`}>
        <p className="font-editorial text-2xl text-black text-center">{t.notFound}</p>
      </div>
    );
  }

  const names = quote.client.partner_one + " & " + quote.client.partner_two;
  const hero = quote.gallery_1[0];
  const gallery1Images = quote.gallery_1.slice(hero ? 1 : 0);
  const editable = quote.enable_customization && !expired && quote.client.status !== "confermata";
  const hasServices = quote.services.some((s) => s.optional || s.included) || Number(quote.package_price) > 0;
  const logos = quote.logos ?? [];

  return (
    <>
      <Head>
        <title>{names} | Frontpage Studio</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="theme-color" content="#ffffff" />
        <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/telegraf" />
      </Head>

      <div className={`${cormorant.variable} quote-editorial min-h-screen bg-white text-black`}>
        <QuoteSplash
          logos={logos}
          title={t.diary}
          enterLabel={t.enterProposal}
          audioActive={audio.active}
          audioPlaying={audio.isPlaying}
          waitForAudioGesture={audio.requiresInteraction}
          onEnter={audio.startFromGesture}
        />

        <QuoteHeader lang={lang} onLangChange={setLang} />

        <QuoteAudioPlayer
          lang={lang}
          audioUrl={quote.audio_url}
          active={audio.active}
          audioRef={audio.audioRef}
          isPlaying={audio.isPlaying}
          onToggle={audio.toggle}
        />

        <HeroSection
          hero={hero}
          names={names}
          eventDate={quote.client.event_date}
          venue={quote.client.venue}
          lang={lang}
          t={t}
        />

        {quote.enable_letter && quote.letter && (
          <motion.section {...reveal} className="max-w-2xl mx-auto px-5 py-28 sm:py-40 text-center">
            <p className="text-[11px] uppercase tracking-[0.35em] text-black/45 mb-8">{t.letterTitle}</p>
            <div className="font-editorial text-2xl sm:text-3xl font-light leading-relaxed text-black whitespace-pre-line">
              {quote.letter}
            </div>
            <p className="mt-10 font-editorial italic text-xl text-black/65">Federico</p>
          </motion.section>
        )}

        {/* Prima galleria: carosello orizzontale compatto */}
        <QuoteCompactCarousel images={gallery1Images} title={t.galleryTitle} />

        {/* Sezione About Us (descrizione aggiornata) */}
        <motion.section {...reveal} className="max-w-2xl mx-auto px-5 py-28 sm:py-36 text-center border-t border-black/10">
          <h2 className="font-editorial text-3xl sm:text-5xl font-light text-black">{t.aboutTitle}</h2>
          <div className="mx-auto mt-6 mb-12 h-px w-10 bg-black/20" />
          <p className="text-black/75 text-base sm:text-lg leading-[1.9] tracking-[0.01em]">{t.aboutBody}</p>
        </motion.section>

        {/* Sezione Preventivo ("La vostra soluzione", senza sottotitolo) */}
        {hasServices && (
          <QuoteServices
            lang={lang}
            services={quote.services}
            selected={selected}
            total={total}
            editable={editable}
            onToggle={toggle}
          />
        )}

        {/* Seconda galleria (DOPO il preventivo): "Immaginatevi qui" */}
        <QuoteImagineGallery images={quote.gallery_2} title={t.gallery2Title} />

        {/* Sezione Recensioni + Fascia Loghi reali (media.frontpagestudio.it/loghi) */}
        <QuoteReviews t={t} logos={logos} />

        {/* Blocco conferma e riferimenti */}
        <QuoteCheckout quote={quote} lang={lang} total={total} expired={expired} onExpire={handleExpire} />

        {/* Chiusura editoriale */}
        <motion.section {...reveal} className="max-w-3xl mx-auto px-5 py-24 sm:py-32 text-center border-t border-black/10">
          <p className="font-editorial text-2xl sm:text-4xl font-light leading-snug text-black">{t.closing}</p>
          <p className="mt-10 font-editorial italic text-xl text-black/60">Federico</p>
        </motion.section>

        <footer className="border-t border-black/10 py-14 text-center space-y-3 bg-white">
          <p className="font-editorial text-base tracking-[0.32em] uppercase text-black">Frontpage Studio</p>
          <p className="text-[10px] uppercase tracking-[0.32em] text-black/45">{t.motto}</p>
          <p className="text-[10px] uppercase tracking-[0.3em] text-black/35">© {new Date(quote.created_at).getUTCFullYear()}</p>
        </footer>
      </div>
    </>
  );
}
