import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Lightbox } from "@/components/Lightbox";
import Head from "next/head";
import { 
  Check, 
  ChevronRight, 
  HelpCircle, 
  MessageCircle, 
  Calendar,
  Package,
  Sparkles,
  ArrowRight
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getSiteImages, type SiteImage } from "@/services/siteImagesService";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.8, ease: [0.165, 0.84, 0.44, 1] }
};

const staggerContainer = {
  initial: {},
  whileInView: {
    transition: {
      staggerChildren: 0.15
    }
  }
};

const coverTypes = [
  {
    id: "grafica",
    title: "Copertina Rigida con Grafica",
    description: "Design personalizzato stampato direttamente sulla copertina rigida. Possibilità di personalizzare anche la parte posteriore.",
    ideal: "Ideale per: chi vuole un design moderno e semplice.",
    images: ["http://federqua.it/wp-content/uploads/2025/10/XS207694-1024x683.jpg"]
  },
  {
    id: "premium",
    title: "Copertina in Materiale Premium",
    description: "Scegli tra: Lino (texture naturale ed elegante), Pelle ecologica (raffinata e morbida al tatto), Effetto legno (rustica e calda).",
    ideal: "Ideale per: chi cerca eleganza classica e materiali di pregio.",
    images: [
      "http://federqua.it/wp-content/uploads/2025/10/freepik__adjust__34289-1.png",
      "http://federqua.it/wp-content/uploads/2025/10/XS207699-scaled.jpg",
      "http://federqua.it/wp-content/uploads/2025/10/XS207683-scaled.jpg",
      "http://federqua.it/wp-content/uploads/2025/10/IMG_3957-scaled.jpg"
    ]
  },
  {
    id: "plexiglass",
    title: "Copertina in Plexiglass",
    description: "Lastra trasparente in plexiglass con tua fotografia stampata + dorso personalizzato.",
    ideal: "Ideale per: chi desidera un album contemporaneo e di design.",
    images: [
      "http://federqua.it/wp-content/uploads/2025/10/XS207687-1-scaled.jpg",
      "http://federqua.it/wp-content/uploads/2025/10/XS207689-scaled.jpg",
      "http://federqua.it/wp-content/uploads/2025/10/XS207701-scaled.jpg",
      "http://federqua.it/wp-content/uploads/2025/10/XS207688-1-scaled.jpg"
    ],
    video: "http://federqua.it/wp-content/uploads/2025/08/Fotolibro-40x30-1.mp4"
  }
];

const paperTypes = [
  {
    name: "Lucida",
    description: "Colori vividi e brillanti, effetto patinato",
    image: "http://federqua.it/wp-content/uploads/2025/10/XS207690-scaled.jpg"
  },
  {
    name: "Silk (opaca)",
    description: "Finitura morbida antiriflesso, effetto fine art",
    image: "http://federqua.it/wp-content/uploads/2025/10/XS207685-scaled.jpg"
  }
];

const faqs = [
  {
    question: "Non so quale scegliere, mi aiuti?",
    answer: "Assolutamente! Contattami e ti consiglierò in base al tuo stile e alle tue foto."
  },
  {
    question: "Posso vedere esempi fisici?",
    answer: "Sì, posso mostrarti campioni in videocall o prendendo appuntamento in studio."
  },
  {
    question: "Posso ordinare copie extra?",
    answer: "Sì, contattami per prezzi copie genitori/testimoni."
  },
  {
    question: "Quanto tempo ho per decidere?",
    answer: "I prezzi degli album sono bloccati per 3 mesi dalla data del matrimonio. Oltre tale data, dovremo adeguare i prezzi ai listini."
  }
];

export default function GuidaAlbum() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImages, setCurrentImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [albumImages, setAlbumImages] = useState<SiteImage[]>([]);

  useEffect(() => {
    async function loadImages() {
      try {
        const data = await getSiteImages();
        const sortedAlbumImages = data
          .filter(img => img.section === "album_portfolio")
          .sort((a, b) => a.order_index - b.order_index);
        setAlbumImages(sortedAlbumImages);
      } catch (error) {
        console.error("Error loading album images:", error);
      }
    }
    loadImages();
  }, []);

  const openLightbox = (images: string[], index: number = 0) => {
    setCurrentImages(images);
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  const getDynamicImages = (typeId: string, defaultImages: string[]) => {
    const dbImages = albumImages.filter(img => img.key === `album_${typeId}`);
    if (dbImages.length > 0) {
      return dbImages.map(img => img.image_url);
    }
    return defaultImages;
  };

  return (
    <>
      <Head>
        <title>Guida alla Scelta dell'Album | Federico Quagliuolo</title>
        <meta name="description" content="Configura il tuo album fotografico contemporaneo. Guida completa alla scelta di formato, copertina e carta." />
      </Head>

      <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
        <Navbar />

        {/* Hero Section */}
        <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-transparent to-[#0a0a0a] z-10" />
          <motion.div 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-[url('http://federqua.it/wp-content/uploads/2025/10/IMG_4004-1024x747.jpg')] bg-cover bg-center opacity-40" />
          </motion.div>
          
          <div className="relative z-20 text-center px-4 max-w-5xl mx-auto">
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-amber-500 text-sm tracking-[0.3em] uppercase mb-6"
            >
              Il tuo album fotografico
            </motion.p>
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-4xl md:text-6xl lg:text-7xl font-light mb-6 leading-tight"
            >
              Guida alla Scelta
              <br />
              <span className="font-serif italic text-amber-500">dell'Album Contemporaneo</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-stone-400 text-lg max-w-2xl mx-auto"
            >
              Configura il tuo album in 4 semplici passi. Un pezzo di storia da custodire.
            </motion.p>
          </div>
        </section>

        {/* Introduzione */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div {...fadeInUp}>
              <h2 className="text-3xl md:text-4xl font-light mb-8">
                Prima di scegliere, <span className="font-serif italic text-amber-500">leggi attentamente</span>
              </h2>
              <div className="bg-stone-900/50 border border-stone-800 rounded-2xl p-8 md:p-12">
                <p className="text-xl text-stone-300 mb-6 leading-relaxed">
                  Per il tuo album <span className="text-amber-500 font-medium">pacchetto contemporaneo</span> devi selezionare e inviarmi <span className="text-white font-medium">70 fotografie</span>.
                </p>
                <div className="grid md:grid-cols-2 gap-6 mt-8">
                  <div className="bg-[#0a0a0a] rounded-xl p-6 border border-stone-800">
                    <p className="text-green-400 font-medium mb-2 flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      Fino a 70 foto
                    </p>
                    <p className="text-stone-400">Incluse nel prezzo</p>
                  </div>
                  <div className="bg-[#0a0a0a] rounded-xl p-6 border border-stone-800">
                    <p className="text-amber-500 font-medium mb-2 flex items-center justify-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Oltre 70 foto
                    </p>
                    <p className="text-stone-400">Supplemento di 5€ ogni 4 foto aggiuntive</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 4 Steps */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeInUp} className="text-center mb-16">
              <p className="text-amber-500 text-sm tracking-[0.3em] uppercase mb-4">La tua configurazione</p>
              <h2 className="text-4xl md:text-5xl font-light">
                4 Step per il tuo <span className="font-serif italic">Album Perfetto</span>
              </h2>
            </motion.div>

            {/* Step 1 */}
            <motion.div {...fadeInUp} className="mb-20">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                  <span className="text-2xl font-light text-amber-500">01</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-light">Scegli il Formato</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-stone-900/30 border border-stone-800 rounded-xl p-8 hover:border-amber-500/30 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-xl font-medium">30×30 cm</h4>
                    <span className="bg-green-500/10 text-green-400 text-sm px-3 py-1 rounded-full">Incluso</span>
                  </div>
                  <p className="text-stone-400">Quadrato – formato classico ed elegante</p>
                </div>
                <div className="bg-stone-900/30 border border-stone-800 rounded-xl p-8 hover:border-amber-500/30 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-xl font-medium">40×30 cm</h4>
                    <span className="bg-amber-500/10 text-amber-400 text-sm px-3 py-1 rounded-full">+80€</span>
                  </div>
                  <p className="text-stone-400">Panoramico – per foto più impact</p>
                </div>
              </div>
              <p className="text-stone-500 mt-6 flex items-center gap-2">
                <Package className="w-4 h-4" />
                Opzione aggiuntiva: cofanetto protettivo (dai 50 agli 80€)
              </p>
            </motion.div>

            {/* Step 2 */}
            <motion.div {...fadeInUp} className="mb-20">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                  <span className="text-2xl font-light text-amber-500">02</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-light">Scegli il tipo di Copertina</h3>
              </div>
              
              <div className="space-y-8">
                {coverTypes.map((cover) => {
                  const displayImages = getDynamicImages(cover.id, cover.images);
                  return (
                  <div key={cover.id} className="bg-stone-900/20 border border-stone-800 rounded-2xl overflow-hidden">
                    <div className="grid lg:grid-cols-2 gap-0">
                      <div className="p-8 lg:p-10 flex flex-col justify-center">
                        <h4 className="text-2xl font-medium mb-4 text-amber-500">{cover.title}</h4>
                        <p className="text-stone-300 mb-4 leading-relaxed">{cover.description}</p>
                        <p className="text-stone-500 italic">{cover.ideal}</p>
                      </div>
                      <div className="bg-[#0a0a0a] p-6">
                        <div className={`grid gap-3 ${displayImages.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {displayImages.map((img, idx) => (
                            <motion.div
                              key={idx}
                              whileHover={{ scale: 1.02 }}
                              className="aspect-square rounded-lg overflow-hidden cursor-pointer relative group"
                              onClick={() => openLightbox(displayImages, idx)}
                            >
                              <img 
                                src={img} 
                                alt={`${cover.title} ${idx + 1}`}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                            </motion.div>
                          ))}
                        </div>
                        {cover.video && (
                          <div className="mt-4 rounded-lg overflow-hidden">
                            <video 
                              src={cover.video} 
                              controls 
                              className="w-full"
                              poster={displayImages[0]}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Step 3 */}
            <motion.div {...fadeInUp} className="mb-20">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                  <span className="text-2xl font-light text-amber-500">03</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-light">Scegli la Carta Fotografica</h3>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {paperTypes.map((paper) => (
                  <motion.div
                    key={paper.name}
                    whileHover={{ y: -5 }}
                    className="bg-stone-900/30 border border-stone-800 rounded-xl overflow-hidden cursor-pointer"
                    onClick={() => openLightbox([paper.image], 0)}
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img 
                        src={paper.image} 
                        alt={paper.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-6">
                      <h4 className="text-xl font-medium mb-2">{paper.name}</h4>
                      <p className="text-stone-400">{paper.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Step 4 */}
            <motion.div {...fadeInUp}>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                  <span className="text-2xl font-light text-amber-500">04</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-light">Seleziona le Tue 70 Foto</h3>
              </div>
              
              <div className="bg-gradient-to-r from-amber-500/10 to-stone-900/30 border border-amber-500/20 rounded-2xl p-8 md:p-10">
                <p className="text-lg text-stone-300 mb-6">
                  Scegli le immagini che vuoi includere nell'album e inviamele con un link (WeTransfer, Google Drive, Dropbox, etc.)
                </p>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 text-stone-400">
                    <Check className="w-5 h-5 text-green-400" />
                    <span>Qualità originale</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-400">
                    <Check className="w-5 h-5 text-green-400" />
                    <span>Formato JPG o RAW</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-400">
                    <Check className="w-5 h-5 text-green-400" />
                    <span>Numerate preferibilmente</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Riepilogo */}
        <section className="py-20 px-4 bg-stone-950">
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeInUp} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-light mb-4">
                La Tua <span className="font-serif italic text-amber-500">Scelta</span>
              </h2>
              <p className="text-stone-400">Esempio di configurazione completa</p>
            </motion.div>

            <motion.div {...fadeInUp} className="bg-[#0a0a0a] border border-stone-800 rounded-2xl p-8 md:p-10">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex justify-between py-3 border-b border-stone-800">
                    <span className="text-stone-400">Formato</span>
                    <span className="text-white">40×30 cm</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-stone-800">
                    <span className="text-stone-400">Copertina</span>
                    <span className="text-white">Lino</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-stone-800">
                    <span className="text-stone-400">Carta</span>
                    <span className="text-white">Silk</span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span className="text-stone-400">Foto</span>
                    <span className="text-white">70 immagini</span>
                  </div>
                </div>
                <div className="bg-stone-900/50 rounded-xl p-6">
                  <h4 className="text-amber-500 font-medium mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Tutti gli album includono
                  </h4>
                  <ul className="space-y-3 text-stone-300">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-400 mt-0.5 shrink-0" />
                      Rilegatura professionale
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-400 mt-0.5 shrink-0" />
                      Anteprima digitale per approvazione
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-400 mt-0.5 shrink-0" />
                      Stampa di qualità professionale
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Come Procedere */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeInUp} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-light mb-4">
                Come <span className="font-serif italic text-amber-500">Procedere</span>
              </h2>
            </motion.div>

            <motion.div {...fadeInUp} className="space-y-6">
              {[
                "Compila le tue scelte per i 4 passi sopra",
                "Comunicami la tua scelta completa via WhatsApp. Se sono presenti scelte a pagamento, ti presento il preventivo con la differenza",
                "Inviami la selezione delle 70 fotografie",
                "Ti manderò la bozza dell'impaginato finale entro 10 giorni",
                "Una volta approvata, attendi circa 2 settimane per la realizzazione"
              ].map((step, idx) => (
                <div key={idx} className="flex items-start gap-6">
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0 mt-1">
                    <span className="text-amber-500 font-medium">{idx + 1}</span>
                  </div>
                  <p className="text-stone-300 text-lg pt-2">{step}</p>
                </div>
              ))}
            </motion.div>

            <motion.div {...fadeInUp} className="mt-12 text-center">
              <a 
                href="https://wa.me/393755906426?text=Ciao Federico, ho scelto la configurazione del mio album..."
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="bg-green-600 hover:bg-green-700 text-white px-8 py-6 text-lg rounded-full">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Invia configurazione su WhatsApp
                </Button>
              </a>
            </motion.div>
          </div>
        </section>

        {/* Linea Luxury */}
        <section className="py-20 px-4 bg-gradient-to-b from-stone-950 to-[#0a0a0a]">
          <div className="max-w-5xl mx-auto">
            <motion.div {...fadeInUp} className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-amber-500 text-sm tracking-[0.3em] uppercase mb-4">Upgrade</p>
                <h2 className="text-3xl md:text-4xl font-light mb-6">
                  Cerchi Qualcosa di <span className="font-serif italic text-amber-500">Personalizzato?</span>
                </h2>
                <p className="text-stone-300 text-lg mb-6 leading-relaxed">
                  Se desideri formati XL, rilegature artigianali, album coordinati o lavorazioni speciali, scopri la nostra <span className="text-amber-500 font-medium">Linea Album Luxury</span>.
                </p>
                <p className="text-stone-400 mb-8">A partire da 500€</p>
                <Button className="bg-amber-500 hover:bg-amber-600 text-black px-8 py-6 rounded-full">
                  Scopri la Linea Luxury
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="rounded-2xl overflow-hidden cursor-pointer"
                onClick={() => openLightbox(["http://federqua.it/wp-content/uploads/2025/10/IMG_4004-1024x747.jpg"], 0)}
              >
                <img 
                  src="http://federqua.it/wp-content/uploads/2025/10/IMG_4004-1024x747.jpg" 
                  alt="Linea Luxury"
                  className="w-full h-auto"
                />
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div {...fadeInUp} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-light mb-4">
                Domande <span className="font-serif italic text-amber-500">Frequenti</span>
              </h2>
            </motion.div>

            <motion.div {...fadeInUp}>
              <Accordion type="single" collapsible className="space-y-4">
                {faqs.map((faq, idx) => (
                  <AccordionItem key={idx} value={`item-${idx}`} className="border border-stone-800 rounded-xl px-6 bg-stone-900/20">
                    <AccordionTrigger className="text-left text-lg hover:text-amber-500 transition-colors py-6">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-stone-400 pb-6">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </motion.div>
          </div>
        </section>

        {/* CTA Finale */}
        <section className="py-20 px-4 bg-stone-950">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div {...fadeInUp}>
              <h2 className="text-3xl md:text-4xl font-light mb-6">
                Pronto a creare il tuo <span className="font-serif italic text-amber-500">Album?</span>
              </h2>
              <p className="text-stone-400 mb-8 text-lg">
                Configuralo ora e trasforma i tuoi ricordi in un capolavoro da conservare per sempre.
              </p>
              <a 
                href="https://wa.me/393755906426?text=Ciao Federico, vorrei configurare il mio album..."
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="bg-amber-500 hover:bg-amber-600 text-black px-10 py-7 text-lg rounded-full">
                  Inizia la Configurazione
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
            </motion.div>
          </div>
        </section>

        <Footer />
        
        <Lightbox
          images={currentImages}
          currentIndex={currentIndex}
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          onNavigate={setCurrentIndex}
        />
      </div>
    </>
  );
}