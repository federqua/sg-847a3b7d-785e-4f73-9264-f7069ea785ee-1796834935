import Head from "next/head";
import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { useState, useEffect } from "react";
import { getSiteImagesBySection } from "@/services/siteImagesService";
import type { SiteImage } from "@/services/siteImagesService";
import { Sparkles, Camera, ImageIcon, Calendar, ArrowRight, Heart, PartyPopper, Disc3, BookOpen } from "lucide-react";

export default function Party() {
  const [images, setImages] = useState<SiteImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadImages();
  }, []);

  async function loadImages() {
    setIsLoading(true);
    try {
      const data = await getSiteImagesBySection("party");
      setImages(data);
    } catch (error) {
      console.error("Error loading party images:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.165, 0.84, 0.44, 1],
      },
    },
  };

  return (
    <>
      <Head>
        <title>Party | Fotografo Matrimonio</title>
        <meta name="description" content="Servizio fotografico per party e feste di matrimonio" />
      </Head>

      <Navbar />

      <div className="min-h-screen bg-stone-50">
        {/* Hero */}
        <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1920&q=80"
              alt="Party celebration"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40" />
          </div>
          <div className="relative z-10 text-center text-white px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <PartyPopper className="w-16 h-16 mx-auto mb-6 text-amber-400" />
              <h1 className="text-5xl md:text-7xl font-serif mb-4">La festa continua</h1>
              <p className="text-xl md:text-2xl font-light max-w-2xl mx-auto">
                Immagini spontanee e divertenti che catturano l'atmosfera della tua festa
              </p>
            </motion.div>
          </div>
        </section>

        {/* Presentazione */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Sparkles className="w-10 h-10 mx-auto mb-6 text-amber-600" />
              <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-6">
                Un approccio naturale
              </h2>
              <p className="text-lg text-stone-600 leading-relaxed">
                Durante il party mi muovo in modo discreto, catturando momenti autentici senza disturbare 
                i vostri invitati. La musica, le risate, i balli spontanei: ogni istante della festa 
                merita di essere ricordato con immagini che trasmettono la stessa energia e gioia 
                che avete vissuto.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Galleria */}
        <section className="py-20 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <Camera className="w-10 h-10 mx-auto mb-4 text-amber-600" />
              <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-4">GALLERIA</h2>
              <p className="text-stone-600">Scatti spontanei dalla festa</p>
            </motion.div>

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="aspect-[3/4] bg-stone-200 animate-pulse rounded-lg" />
                ))}
              </div>
            ) : images.length > 0 ? (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
              >
                {images.slice(0, 8).map((image, index) => (
                  <motion.div
                    key={image.id}
                    variants={itemVariants}
                    className="relative aspect-[3/4] overflow-hidden rounded-lg group cursor-pointer"
                  >
                    <img
                      src={image.image_url}
                      alt={image.description || `Party photo ${index + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="relative aspect-[3/4] overflow-hidden rounded-lg group">
                    <img
                      src={`https://images.unsplash.com/photo-${[
                        "1492684223066-81342ee5ff30",
                        "1516450360452-9312f5e86fc7",
                        "1527529482837-4698170dc611",
                        "1533174072545-e8d4aa97edf9"
                      ][i]}?w=600&q=80`}
                      alt={`Party ${i + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA Portfolio Completo */}
        <section className="py-20 px-4 bg-stone-100">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <BookOpen className="w-12 h-12 mx-auto mb-6 text-amber-600" />
              <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-4">
                Vuoi vedere un esempio completo?
              </h2>
              <p className="text-lg text-stone-600 mb-8 max-w-2xl mx-auto">
                Esplora un portfolio party completo con tutti i momenti della festa: 
                dal buffet al primo ballo, dagli scatti divertenti con gli invitati 
                ai ricordi più intimi.
              </p>
              <Link href="/party/portfolio-completo">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-3 bg-stone-900 text-white px-8 py-4 rounded-full text-lg font-medium hover:bg-stone-800 transition-colors"
                >
                  Visualizza un portfolio completo
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Pacchetti */}
        <section className="py-20 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <Heart className="w-10 h-10 mx-auto mb-4 text-amber-600" />
              <h2 className="text-3xl md:text-4xl font-serif text-stone-900 mb-4">PACCHETTI PARTY</h2>
              <p className="text-stone-600">Soluzioni su misura per ogni esigenza</p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Camera,
                  title: "Digital",
                  price: "Da €400",
                  features: [
                    "Copertura 3 ore di party",
                    "Foto digitali in alta risoluzione",
                    "Galleria online privata",
                    "Selezione delle migliori foto",
                  ],
                },
                {
                  icon: Disc3,
                  title: "Polaroid",
                  price: "Da €600",
                  features: [
                    "Tutto il pacchetto Digital",
                    "Stampa immediata polaroid",
                    "Corner foto allestito",
                    "Album ricordo degli ospiti",
                  ],
                  highlighted: true,
                },
                {
                  icon: ImageIcon,
                  title: "Storytelling",
                  price: "Da €800",
                  features: [
                    "Tutto il pacchetto Polaroid",
                    "Video highlights del party",
                    "Interviste agli ospiti",
                    "Montaggio cinematografico",
                  ],
                },
              ].map((pkg, index) => (
                <motion.div
                  key={pkg.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className={`p-8 rounded-2xl ${
                    pkg.highlighted
                      ? "bg-stone-900 text-white ring-4 ring-amber-400"
                      : "bg-stone-50 text-stone-900"
                  }`}
                >
                  <pkg.icon className={`w-12 h-12 mb-6 ${pkg.highlighted ? "text-amber-400" : "text-amber-600"}`} />
                  <h3 className="text-2xl font-serif mb-2">{pkg.title}</h3>
                  <p className={`text-3xl font-light mb-6 ${pkg.highlighted ? "text-amber-400" : "text-stone-900"}`}>
                    {pkg.price}
                  </p>
                  <ul className="space-y-3">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <span className={pkg.highlighted ? "text-amber-400" : "text-amber-600"}>✓</span>
                        <span className={pkg.highlighted ? "text-stone-300" : "text-stone-600"}>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4 bg-stone-900 text-white">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Calendar className="w-12 h-12 mx-auto mb-6 text-amber-400" />
              <h2 className="text-3xl md:text-4xl font-serif mb-4">Pronto a festeggiare?</h2>
              <p className="text-lg text-stone-300 mb-8">
                Contattami per raccontarmi del tuo evento e ricevere un preventivo personalizzato
              </p>
              <Link href="/contatti">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-amber-600 text-white px-8 py-4 rounded-full text-lg font-medium hover:bg-amber-700 transition-colors"
                >
                  Richiedi informazioni
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-stone-950 text-stone-400 py-12 px-4">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <p>© 2026 Federico Quaglia Photography. Tutti i diritti riservati.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-amber-400 transition-colors">Instagram</a>
              <a href="#" className="hover:text-amber-400 transition-colors">Facebook</a>
              <a href="#" className="hover:text-amber-400 transition-colors">Pinterest</a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}