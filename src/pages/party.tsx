import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { Camera, Image, BookHeart } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { getSiteImages, type SiteImage } from "@/services/siteImagesService";

const packages = [
  {
    name: "DIGITAL",
    description: "Il racconto digitale della festa",
    features: [
      "Consegna in 48h",
      "Fotografie illimitate",
      "Galleria online privata",
      "Scatti spontanei e naturali"
    ],
    icon: Camera,
    highlight: false
  },
  {
    name: "POLAROID",
    description: "Istantanee magiche per i tuoi ospiti",
    features: [
      "Consegna in 48h",
      "Set di Polaroid durante l'evento",
      "Tutte le vogliono: regala un ricordo!",
      "Scatti spontanei e naturali"
    ],
    icon: Image,
    highlight: true
  },
  {
    name: "STORYTELLING",
    description: "L'album della festa da conservare",
    features: [
      "Consegna in 48h",
      "Stampa delle polaroid e consegna a fine serata agli ospiti",
      "Album della festa A4",
      "Scatti spontanei e naturali"
    ],
    icon: BookHeart,
    highlight: false,
    note: "Puoi scegliere pacchetto Polaroid o stampe 10×15 senza variazioni di prezzo"
  }
];

// Hook per caricare le immagini party dal database
function usePartyImages() {
  const [images, setImages] = useState<SiteImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadImages() {
      try {
        const allImages = await getSiteImages();
        const partyImages = allImages.filter(img => img.section === "party");
        setImages(partyImages);
      } catch (error) {
        console.error("Errore caricamento immagini party:", error);
      } finally {
        setLoading(false);
      }
    }
    loadImages();
  }, []);

  return { images, loading };
}

const galleryImages = [
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
  "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&q=80",
  "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80",
  "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&q=80",
  "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=800&q=80"
];

export default function Party() {
  const { images, loading } = usePartyImages();

  return (
    <>
      <Head>
        <title>Party & Eventi | Frontpage Studio</title>
        <meta name="description" content="Fotografo per feste, party ed eventi privati: battesimi, diciottesimi, comunioni e ogni occasione speciale. Approccio naturale e spontaneo." />
      </Head>

      <Navbar variant="solid" />

      <main className="min-h-screen bg-white">
        {/* HERO */}
        <section className="relative h-[80vh] w-full overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1920&q=80" 
              alt="Party e eventi"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40" />
          </div>
          
          <div className="relative z-10 h-full flex items-center justify-center text-center text-white px-4">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-xs md:text-sm tracking-[0.3em] uppercase mb-6 text-white/80"
              >
                Party & Eventi
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="font-serif text-4xl md:text-6xl lg:text-7xl mb-6"
              >
                La festa continua
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto"
              >
                Battesimi, diciottesimi, comunioni e ogni momento che merita di essere ricordato
              </motion.p>
            </div>
          </div>
        </section>

        {/* PRESENTAZIONE */}
        <section className="py-20 md:py-32 px-6">
          <div className="container mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="font-serif text-3xl md:text-4xl mb-8">
                Entro nella festa in modo naturale
              </h2>
              <p className="text-stone-600 text-lg leading-relaxed mb-6">
                Non creo imbarazzi, non interrompo i momenti. Sono quel fotografo che si mescola agli ospiti, 
                cattura le risate genuine, i brindisi spontanei, i balli improvvisati. 
              </p>
              <p className="text-stone-600 text-lg leading-relaxed mb-6">
                Specialmente i ragazzi vogliono divertirsi, non posare. E io lo capisco perfettamente: 
                il mio approccio è invisibile, il mio obiettivo è raccontare la vera atmosfera della festa.
              </p>
              <p className="text-stone-500 italic">
                Perché i migliori ricordi sono quelli che vivi senza accorgerti della macchina fotografica.
              </p>
            </motion.div>
          </div>
        </section>

        {/* GALLERIA */}
        <section className="py-20 bg-stone-50 px-6">
          <div className="container mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-serif text-3xl md:text-4xl text-center mb-16"
            >
              Momenti di pura festa
            </motion.h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {loading ? (
                // Skeleton loading
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-square bg-stone-200 animate-pulse" />
                ))
              ) : images.length > 0 ? (
                images.map((image, index) => (
                  <motion.div
                    key={image.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="aspect-square overflow-hidden"
                  >
                    <img
                      src={image.image_url}
                      alt={image.title || `Party moment ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </motion.div>
                ))
              ) : (
                // Fallback alle immagini statiche se non ci sono immagini nel DB
                galleryImages.map((image, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="aspect-square overflow-hidden"
                  >
                    <img
                      src={image}
                      alt={`Party moment ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* CTA PORTFOLIO COMPLETO */}
        <section className="py-12 bg-white px-6 border-t border-stone-100">
          <div className="container mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-stone-500 mb-4">Vuoi vedere un esempio completo?</p>
              <Link 
                href="/party/portfolio-completo"
                className="inline-block bg-stone-900 text-white px-8 py-4 text-xs tracking-[0.2em] uppercase hover:bg-stone-800 transition-colors"
              >
                Visualizza un portfolio completo
              </Link>
            </motion.div>
          </div>
        </section>

        {/* PACCHETTI */}
        <section className="py-20 md:py-32 px-6">
          <div className="container mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <p className="text-xs tracking-[0.3em] uppercase text-stone-400 mb-4">I miei pacchetti</p>
              <h2 className="font-serif text-3xl md:text-4xl">Scegli come ricordare</h2>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {packages.map((pkg, index) => {
                const IconComponent = pkg.icon;
                return (
                  <motion.div
                    key={pkg.name}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className={`relative p-8 border ${pkg.highlight ? 'border-black bg-black text-white' : 'border-stone-200'}`}
                  >
                    {pkg.highlight && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-xs px-4 py-1 tracking-widest uppercase">
                        Più richiesto
                      </div>
                    )}
                    
                    <div className="mb-6">
                      <IconComponent className={`w-8 h-8 ${pkg.highlight ? 'text-white' : 'text-stone-400'}`} />
                    </div>
                    
                    <h3 className="font-serif text-2xl mb-2">{pkg.name}</h3>
                    <p className={`text-sm mb-6 ${pkg.highlight ? 'text-white/70' : 'text-stone-500'}`}>
                      {pkg.description}
                    </p>
                    
                    <ul className="space-y-3 mb-6">
                      {pkg.features.map((feature, i) => (
                        <li key={i} className={`text-sm flex items-start gap-3 ${pkg.highlight ? 'text-white/80' : 'text-stone-600'}`}>
                          <span className="mt-1">•</span>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    {pkg.note && (
                      <p className="text-xs text-stone-400 italic border-t border-stone-200 pt-4 mt-4">
                        {pkg.note}
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mt-12"
            >
              <p className="text-stone-500 text-sm mb-6">
                Ogni festa è unica. Scrivimi per personalizzare il tuo pacchetto.
              </p>
              <Link 
                href="/contatti"
                className="inline-block bg-black text-white px-8 py-4 text-xs tracking-[0.2em] uppercase hover:bg-stone-800 transition-colors"
              >
                Richiedi informazioni
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-stone-100 py-12">
        <div className="container mx-auto text-center px-6">
          <p className="font-serif text-stone-900 text-xl mb-4">Frontpage Studio</p>
          <div className="flex justify-center gap-6 mb-8 text-xs tracking-widest uppercase text-stone-500">
            <a 
              href="https://www.instagram.com/frontpage.studio/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-black transition-colors"
            >
              Instagram
            </a>
            <Link href="/contatti" className="hover:text-black transition-colors">Contattami</Link>
          </div>
          <p className="text-stone-400 text-xs">© 2026 Frontpage Studio. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}