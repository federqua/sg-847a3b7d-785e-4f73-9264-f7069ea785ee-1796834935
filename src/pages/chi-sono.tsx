import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { Globe, BookOpen, Heart, Camera, Award } from "lucide-react";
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
        <meta name="description" content="Federico Quaranta - Fotografo di matrimonio. Fondatore di Storie di Napoli. Oltre 2000 eventi documentati in tutto il mondo." />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white">
        {/* Hero Section */}
        <section className="relative h-[70vh] w-full overflow-hidden">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
            style={{ 
              backgroundImage: headerImage 
                ? `url('${headerImage.image_url}')` 
                : "url('https://images.unsplash.com/photo-1554048612-b6a482bc67e5?q=80&w=2070&auto=format&fit=crop')",
            }}
          >
            <div className="absolute inset-0 bg-black/40" />
          </div>

          <div className="relative z-10 h-full flex items-center justify-center text-center px-6 pt-20">
            <div>
              <span className="text-white/80 text-xs tracking-[0.3em] uppercase block mb-6">
                {t.chiSono.heroLabel}
              </span>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-white mb-6">
                {t.chiSono.heroTitle}
              </h1>
              <p className="text-white/90 text-lg md:text-xl font-light italic max-w-2xl mx-auto">
                {t.chiSono.heroSubtitle}
              </p>
            </div>
          </div>
        </section>

        {/* Bio Content */}
        <section className="py-24 px-6 bg-white">
          <div className="container mx-auto max-w-4xl">
            
            {/* Intro Quote */}
            <div className="text-center mb-20">
              <div className="w-20 h-px bg-stone-300 mx-auto mb-10"></div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif text-stone-900 leading-tight mb-8">
                {t.chiSono.introTitle} <br/>
                <span className="italic text-stone-500">{t.chiSono.introTitleItalic}</span>
              </h2>
            </div>

            {/* Main Bio Text */}
            <div className="prose prose-lg prose-stone mx-auto">
              <div className="text-xl md:text-2xl text-stone-700 leading-relaxed font-light mb-10 text-center italic space-y-6">
                {Array.isArray(t.chiSono.bio) ? t.chiSono.bio.map((paragraph: string, i: number) => (
                  <p key={i}>{paragraph}</p>
                )) : <p>{t.chiSono.bio}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 my-16">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Globe className="w-5 h-5 text-stone-600" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-stone-900 mb-2">{t.chiSono.cards.global.title}</h3>
                    <p className="text-stone-600 leading-relaxed">
                      {t.chiSono.cards.global.desc}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-stone-600" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-stone-900 mb-2">{t.chiSono.cards.napoli.title}</h3>
                    <p className="text-stone-600 leading-relaxed">
                      {t.chiSono.cards.napoli.desc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-stone-50 p-8 md:p-12 my-16">
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center flex-shrink-0">
                    <Heart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl text-stone-900 mb-4">{t.chiSono.cards.philosophy.title}</h3>
                    <p className="text-stone-700 text-lg leading-relaxed italic">
                      {t.chiSono.cards.philosophy.desc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Camera className="w-5 h-5 text-stone-600" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-stone-900 mb-2">{t.chiSono.cards.studio.title}</h3>
                  <p className="text-stone-600 leading-relaxed">
                    {t.chiSono.cards.studio.desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Accreditations Section */}
        <section className="py-20 px-6 bg-stone-50 border-t border-stone-200">
          <div className="container mx-auto max-w-4xl text-center">
            <div className="w-20 h-px bg-stone-300 mx-auto mb-10"></div>
            
            <p className="text-stone-600 text-lg md:text-xl leading-relaxed mb-12 max-w-2xl mx-auto">
              {t.chiSono.accreditations}
            </p>

            <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-20 flex-wrap">
              {/* ANFM Logo */}
              <a 
                href="https://anfm.it/fotografo/3867-federico-quagliuolo/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center group"
              >
                <div className="w-32 h-32 bg-white border border-stone-200 rounded-lg overflow-hidden flex items-center justify-center mb-4 shadow-sm transition-transform duration-300 group-hover:scale-105">
                  <img 
                    src="https://www.creativecouplestudio.com/wp-content/uploads/2018/02/associazione-nazionale-fotografi-matrimonialisti-anfm.jpg" 
                    alt="ANFM - Associazione Nazionale Fotografi Matrimonialisti"
                    className="w-full h-full object-contain p-2"
                  />
                </div>
                <span className="text-stone-600 text-sm font-medium group-hover:text-stone-900 transition-colors">ANFM</span>
              </a>

              {/* Fearless Logo */}
              <a 
                href="https://www.fearlessphotographers.com/photographer/1465/federico-quagliuolo" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center group"
              >
                <div className="w-32 h-32 bg-white border border-stone-200 rounded-lg overflow-hidden flex items-center justify-center mb-4 shadow-sm transition-transform duration-300 group-hover:scale-105">
                  <img 
                    src="https://www.fearlessphotographers.com/images/posts/000-fearless-member-white.jpg" 
                    alt="Fearless Photographers"
                    className="w-full h-full object-contain p-2"
                  />
                </div>
                <span className="text-stone-600 text-sm font-medium group-hover:text-stone-900 transition-colors">Fearless Photographers</span>
              </a>

              {/* Matrimonio.com Logo */}
              <a 
                href="https://www.matrimonio.com/fotografo-matrimonio/frontpage-studio--e304379" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center group"
              >
                <div className="w-32 h-32 bg-white border border-stone-200 rounded-lg overflow-hidden flex items-center justify-center mb-4 shadow-sm transition-transform duration-300 group-hover:scale-105">
                  <img 
                    src="https://cdn1.matrimonio.com/assets/img/logos/gen_logoHeaderPro.svg" 
                    alt="Matrimonio.com"
                    className="w-full h-full object-contain p-4"
                  />
                </div>
                <span className="text-stone-600 text-sm font-medium group-hover:text-stone-900 transition-colors">Matrimonio.com</span>
              </a>

              {/* Mywed Logo */}
              <a 
                href="https://mywed.com/it/photographer/frontpage/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex flex-col items-center group"
              >
                <div className="w-32 h-32 bg-white border border-stone-200 rounded-lg overflow-hidden flex items-center justify-center mb-4 shadow-sm transition-transform duration-300 group-hover:scale-105">
                  <img 
                    src="https://wayak.es/wp-content/uploads/logo-mywed.png" 
                    alt="Mywed"
                    className="w-full h-full object-contain p-4"
                  />
                </div>
                <span className="text-stone-600 text-sm font-medium group-hover:text-stone-900 transition-colors">Mywed</span>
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