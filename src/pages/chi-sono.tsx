import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { useState, useEffect } from "react";
import { getSiteImageByKey } from "@/services/siteImagesService";
import type { SiteImage } from "@/services/siteImagesService";
import { useLocale } from "@/hooks/useLocale";

export default function ChiSono() {
  const { t } = useLocale();
  const [headerImage, setHeaderImage] = useState<SiteImage | null>(null);

  useEffect(() => {
    async function loadHeaderImage() {
      const image = await getSiteImageByKey("chi-sono-header");
      if (image) {
        setHeaderImage(image);
      }
    }
    loadHeaderImage();
  }, []);

  return (
    <>
      <Head>
        <title>{t.chiSono.heroTitle} | Frontpage Studio - Wedding Photography</title>
        <meta name="description" content="Federico Quagliuolo - Fotografo di matrimonio. Oltre 2000 eventi documentati in tutto il mondo." />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white selection:bg-stone-200">
        {/* Hero Section */}
        <section className="relative h-[80vh] w-full overflow-hidden">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
            style={{ 
              backgroundImage: headerImage 
                ? `url('${headerImage.image_url}')` 
                : "url('https://images.unsplash.com/photo-1554048612-b6a482bc67e5?q=80&w=2070&auto=format&fit=crop')",
            }}
          >
            <div className="absolute inset-0 bg-black/40" />
          </div>

          <div className="relative z-10 h-full flex flex-col items-center justify-end pb-24 text-center px-6">
            <span className="text-white/80 text-xs tracking-[0.3em] uppercase block mb-6 fade-in-up">
              {t.chiSono.heroLabel}
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-white fade-in-up delay-100">
              {t.chiSono.heroTitle}
            </h1>
          </div>
        </section>

        {/* Incipit - Large text */}
        <section className="py-24 md:py-32 px-6 bg-white">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif text-stone-900 leading-tight">
              {t.chiSono.incipit}
            </h2>
          </div>
        </section>

        {/* Experience - Staggered layout */}
        <section className="py-16 md:py-32 px-6 bg-stone-50 border-y border-stone-100">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-20 items-center">
            <div className="md:col-span-5">
              <span className="text-xs tracking-widest uppercase text-stone-400 block mb-6">Background</span>
              <h3 className="text-4xl md:text-5xl font-serif text-stone-900 leading-tight">
                {t.chiSono.experienceTitle}
              </h3>
            </div>
            <div className="md:col-span-7 space-y-8">
              <p className="text-xl md:text-3xl text-stone-700 leading-relaxed font-light">
                {t.chiSono.experienceText1}
              </p>
              <p className="text-lg md:text-xl text-stone-500 leading-relaxed">
                {t.chiSono.experienceText2}
              </p>
            </div>
          </div>
        </section>

        {/* Bridge - Full width quote */}
        <section className="py-24 md:py-40 px-6 bg-white">
          <div className="max-w-4xl mx-auto text-center relative">
            <div className="text-[120px] md:text-[180px] text-stone-100 font-serif leading-none absolute -top-16 md:-top-24 left-1/2 -translate-x-1/2 z-0 select-none">"</div>
            <p className="text-3xl md:text-5xl font-serif text-stone-800 leading-relaxed italic relative z-10">
              {t.chiSono.bridgeQuote}
            </p>
          </div>
        </section>

        {/* Philosophy - Dark Mode contrast */}
        <section className="py-24 md:py-32 px-6 bg-stone-900 text-white">
          <div className="max-w-6xl mx-auto">
            <div className="w-16 h-px bg-white/20 mb-16"></div>
            <h3 className="text-xs tracking-widest uppercase text-white/50 mb-12">
              {t.chiSono.philosophyTitle}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24">
              <p className="text-2xl md:text-4xl font-serif leading-relaxed text-white/90">
                {t.chiSono.philosophyText1}
              </p>
              <p className="text-xl md:text-2xl leading-relaxed text-white/60 font-light pt-2">
                {t.chiSono.philosophyText2}
              </p>
            </div>
          </div>
        </section>

        {/* Stats & Numbers */}
        <section className="py-24 md:py-32 px-6 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-stone-100">
              <div className="pt-8 md:pt-0 px-4">
                <div className="text-6xl md:text-7xl font-serif text-stone-900 mb-6">{t.chiSono.stats.events.number}</div>
                <p className="text-stone-500 leading-relaxed text-lg max-w-xs mx-auto">{t.chiSono.stats.events.label}</p>
              </div>
              <div className="pt-8 md:pt-0 px-4">
                <div className="text-6xl md:text-7xl font-serif text-stone-900 mb-6">{t.chiSono.stats.napoli.number}</div>
                <p className="text-stone-500 leading-relaxed text-lg max-w-xs mx-auto">{t.chiSono.stats.napoli.label}</p>
              </div>
              <div className="pt-8 md:pt-0 px-4">
                <div className="text-6xl md:text-7xl font-serif text-stone-900 mb-6">{t.chiSono.stats.mission.number}</div>
                <p className="text-stone-500 leading-relaxed text-lg max-w-xs mx-auto">{t.chiSono.stats.mission.label}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Accreditations Section */}
        <section className="py-20 px-6 bg-stone-50 border-t border-stone-200">
          <div className="container mx-auto max-w-4xl text-center">
            <div className="w-20 h-px bg-stone-300 mx-auto mb-10"></div>
            
            <p className="text-stone-600 text-lg md:text-xl leading-relaxed mb-16 max-w-2xl mx-auto font-light">
              {t.chiSono.accreditations}
            </p>

            <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-20 flex-wrap">
              {/* ANFM Logo */}
              <a 
                href="https://anfm.it/fotografo/3867-federico-quagliuolo/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center group opacity-80 hover:opacity-100 transition-opacity"
              >
                <div className="w-32 h-32 bg-white border border-stone-200/60 rounded-sm overflow-hidden flex items-center justify-center mb-4 shadow-sm transition-transform duration-500 group-hover:-translate-y-2">
                  <img 
                    src="https://www.creativecouplestudio.com/wp-content/uploads/2018/02/associazione-nazionale-fotografi-matrimonialisti-anfm.jpg" 
                    alt="ANFM - Associazione Nazionale Fotografi Matrimonialisti"
                    className="w-full h-full object-contain p-3 grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>
              </a>

              {/* Fearless Logo */}
              <a 
                href="https://www.fearlessphotographers.com/photographer/1465/federico-quagliuolo" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center group opacity-80 hover:opacity-100 transition-opacity"
              >
                <div className="w-32 h-32 bg-white border border-stone-200/60 rounded-sm overflow-hidden flex items-center justify-center mb-4 shadow-sm transition-transform duration-500 group-hover:-translate-y-2">
                  <img 
                    src="https://www.fearlessphotographers.com/images/posts/000-fearless-member-white.jpg" 
                    alt="Fearless Photographers"
                    className="w-full h-full object-contain p-3 grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>
              </a>

              {/* Matrimonio.com Logo */}
              <a 
                href="https://www.matrimonio.com/fotografo-matrimonio/frontpage-studio--e304379" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center group opacity-80 hover:opacity-100 transition-opacity"
              >
                <div className="w-32 h-32 bg-white border border-stone-200/60 rounded-sm overflow-hidden flex items-center justify-center mb-4 shadow-sm transition-transform duration-500 group-hover:-translate-y-2">
                  <img 
                    src="https://cdn1.matrimonio.com/assets/img/logos/gen_logoHeaderPro.svg" 
                    alt="Matrimonio.com"
                    className="w-full h-full object-contain p-5 grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>
              </a>

              {/* Mywed Logo */}
              <a 
                href="https://mywed.com/it/photographer/frontpage/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center group opacity-80 hover:opacity-100 transition-opacity"
              >
                <div className="w-32 h-32 bg-white border border-stone-200/60 rounded-sm overflow-hidden flex items-center justify-center mb-4 shadow-sm transition-transform duration-500 group-hover:-translate-y-2">
                  <img 
                    src="https://wayak.es/wp-content/uploads/logo-mywed.png" 
                    alt="Mywed"
                    className="w-full h-full object-contain p-5 grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-white py-16 px-6 border-t border-stone-100">
          <div className="container mx-auto text-center">
            <p className="font-serif text-stone-900 text-2xl mb-6">Frontpage Studio</p>
            <p className="text-stone-500 text-sm font-light mb-8">
              Wedding Photography & Cinematography
            </p>
            <div className="flex justify-center gap-8 mb-8 text-xs tracking-[0.2em] uppercase text-stone-500">
              <a href="#" className="hover:text-stone-900 transition-colors duration-300">Instagram</a>
              <a href="#" className="hover:text-stone-900 transition-colors duration-300">Vimeo</a>
              <a href="#" className="hover:text-stone-900 transition-colors duration-300">Youtube</a>
              <a href="#" className="hover:text-stone-900 transition-colors duration-300">Email</a>
            </div>
            <p className="text-stone-400 text-xs">Copyright: Frontpage Studio di Federico Quagliuolo, è fatto divieto assoluto di riproduzione, anche parziale, di qualsiasi contenuto sul sito.</p>
          </div>
        </footer>
      </main>
    </>
  );
}