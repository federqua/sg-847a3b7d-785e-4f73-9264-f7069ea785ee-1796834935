import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Lightbox } from "@/components/Lightbox";
import Head from "next/head";
import {
  Check,
  ChevronRight,
  MessageCircle,
  Package,
  Sparkles,
  ArrowRight,
  PlayCircle,
  Link as LinkIcon,
  Phone
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getSiteImagesBySection, type SiteImage } from "@/services/siteImagesService";
import { getSetting } from "@/services/siteSettingsService";

const SECTION = "album2027_portfolio";
const VIDEO_SETTING_KEY = "album_2027_video_url";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" },
  transition: { duration: 0.8, ease: [0.165, 0.84, 0.44, 1] as [number, number, number, number] },
};

const coverTypes = [
  {
    id: "grafica",
    title: "Copertina Rigida con Grafica",
    description: "Design personalizzato stampato direttamente sulla copertina rigida. Possibilità di personalizzare anche la parte posteriore.",
    ideal: "Ideale per: chi vuole un design moderno e semplice.",
  },
  {
    id: "premium",
    title: "Copertina in Materiale Premium",
    description: "Scegli tra: Lino (texture naturale ed elegante), Pelle ecologica (raffinata e morbida al tatto), Effetto legno (rustica e calda).",
    ideal: "Ideale per: chi cerca eleganza classica e materiali di pregio.",
  },
  {
    id: "plexiglass",
    title: "Copertina in Plexiglass",
    description: "Lastra trasparente in plexiglass con tua fotografia stampata + dorso personalizzato.",
    ideal: "Ideale per: chi desidera un album contemporaneo e di design.",
  },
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
    answer: "Assolutamente! Contattami e ti consiglierò in base al tuo stile e alle tue foto.",
  },
  {
    question: "Posso vedere esempi fisici?",
    answer: "Sì, posso mostrarti campioni in videocall o prendendo appuntamento in studio.",
  },
  {
    question: "Posso ordinare copie extra?",
    answer: "Sì, contattami per prezzi copie genitori/testimoni.",
  },
  {
    question: "Quanto tempo ho per decidere?",
    answer: "I prezzi degli album sono bloccati per 3 mesi dalla data del matrimonio. Oltre tale data, dovremo adeguare i prezzi ai listini.",
  },
];

function getYoutubeEmbedUrl(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }
  return null;
}

export default function GuidaAlbum2027() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImages, setCurrentImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [albumImages, setAlbumImages] = useState<SiteImage[]>([]);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [images, video] = await Promise.all([
          getSiteImagesBySection(SECTION),
          getSetting(VIDEO_SETTING_KEY),
        ]);
        setAlbumImages(images);
        setVideoUrl(video || "");
      } catch (error) {
        console.error("Error loading guida album 2027 data:", error);
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, []);

  const openLightbox = (images: string[], index: number = 0) => {
    setCurrentImages(images);
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  const getImagesForType = (typeId: string): string[] => {
    return albumImages
      .filter((img) => img.key === `album2027_${typeId}`)
      .sort((a, b) => a.order_index - b.order_index)
      .map((img) => img.image_url);
  };

  const youtubeEmbed = videoUrl ? getYoutubeEmbedUrl(videoUrl) : null;

  return (
    <>
      <Head>
        <title>Guida alla Scelta dell'Album 2027 | Federico Quagliuolo</title>
        <meta
          name="description"
          content="Configura il tuo album fotografico contemporaneo. Guida completa alla scelta di formato, copertina e carta, con video dimostrativo."
        />
      </Head>

      <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
        <Navbar />

        <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-transparent to-[#0a0a0a] z-10" />
          <div className="relative z-20 text-center px-4 max-w-5xl mx-auto">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-amber-500 text-sm tracking-[0.3em] uppercase mb-6"
            >
              Il tuo album fotografico · Edizione 2027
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

        {videoUrl && (
          <section className="py-16 px-4">
            <div className="max-w-5xl mx-auto">
              <motion.div {...fadeInUp} className="text-center mb-8">
                <p className="text-amber-500 text-sm tracking-[0.3em] uppercase mb-3 flex items-center justify-center gap-2">
                  <PlayCircle className="w-4 h-4" />
                  Video Dimostrativo
                </p>
                <h2 className="text-2xl md:text-3xl font-light">
                  Guarda come <span className="font-serif italic text-amber-500">prende vita</span> il tuo album
                </h2>
              </motion.div>
              <motion.div
                {...fadeInUp}
                className="rounded-2xl overflow-hidden border border-stone-800 bg-stone-900/30 aspect-video shadow-2xl"
              >
                {youtubeEmbed ? (
                  <iframe
                    src={youtubeEmbed}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={videoUrl} controls className="w-full h-full object-cover" />
                )}
              </motion.div>
            </div>
          </section>
        )}

        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div {...fadeInUp}>
              <h2 className="text-3xl md:text-4xl font-light mb-8">
                Prima di scegliere, <span className="font-serif italic text-amber-500">leggi attentamente</span>
              </h2>
              <div className="bg-stone-900/50 border border-stone-800 rounded-2xl p-8 md:p-12 shadow-xl">
                <p className="text-xl text-stone-300 mb-6 leading-relaxed">
                  Per il tuo <span className="text-amber-500 font-medium">album sposi</span> devi selezionare e inviarmi{" "}
                  <span className="text-white font-medium">70 fotografie</span>.
                </p>
                <div className="grid md:grid-cols-2 gap-6 mt-8">
                  <div className="bg-[#0a0a0a] rounded-xl p-6 border border-stone-800 transition-colors hover:border-stone-600">
                    <p className="text-green-400 font-medium mb-2 flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" />
                      Fino a 70 foto
                    </p>
                    <p className="text-stone-400">Incluse nel prezzo</p>
                  </div>
                  <div className="bg-[#0a0a0a] rounded-xl p-6 border border-stone-800 transition-colors hover:border-stone-600">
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

        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div {...fadeInUp} className="text-center mb-24">
              <p className="text-amber-500 text-sm tracking-[0.3em] uppercase mb-4">La tua configurazione</p>
              <h2 className="text-4xl md:text-5xl font-light">
                4 Step per il tuo <span className="font-serif italic">Album Perfetto</span>
              </h2>
            </motion.div>

            {/* Step 1: Formato */}
            <motion.div {...fadeInUp} className="mb-32">
              <div className="flex items-center gap-6 mb-10">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <span className="text-2xl font-light text-amber-500">01</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-light">Scegli il Formato</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-stone-900/30 border border-stone-800 rounded-xl p-8 hover:border-amber-500/30 transition-colors cursor-default">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-2xl font-medium">30×30 cm</h4>
                    <span className="bg-green-500/10 text-green-400 text-sm px-3 py-1 rounded-full">Incluso</span>
                  </div>
                  <p className="text-stone-400 text-lg">Quadrato – formato classico ed elegante</p>
                </div>
                <div className="bg-stone-900/30 border border-stone-800 rounded-xl p-8 hover:border-amber-500/30 transition-colors cursor-default">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-2xl font-medium">40×30 cm</h4>
                    <span className="bg-amber-500/10 text-amber-400 text-sm px-3 py-1 rounded-full">+80€</span>
                  </div>
                  <p className="text-stone-400 text-lg">Panoramico – per foto di grande impatto</p>
                </div>
              </div>
              <p className="text-stone-500 mt-6 flex items-center gap-2 text-lg">
                <Package className="w-5 h-5 text-amber-500/50" />
                Opzione aggiuntiva: cofanetto protettivo (dai 50 agli 80€)
              </p>
            </motion.div>

            {/* Step 2: Carta */}
            <motion.div {...fadeInUp} className="mb-32">
              <div className="flex items-center gap-6 mb-10">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <span className="text-2xl font-light text-amber-500">02</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-light">Scegli la Carta Fotografica</h3>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                {paperTypes.map((paper) => (
                  <motion.div
                    key={paper.name}
                    whileHover={{ y: -5 }}
                    className="bg-stone-900/30 border border-stone-800 rounded-xl overflow-hidden cursor-pointer shadow-lg"
                    onClick={() => openLightbox([paper.image], 0)}
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img 
                        src={paper.image} 
                        alt={paper.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-8">
                      <h4 className="text-2xl font-medium mb-3">{paper.name}</h4>
                      <p className="text-stone-400 text-lg">{paper.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Step 3: Copertina */}
            <motion.div {...fadeInUp} className="mb-32">
              <div className="flex items-center gap-6 mb-10">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <span className="text-2xl font-light text-amber-500">03</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-light">Scegli la Copertina</h3>
              </div>

              <div className="space-y-12">
                {coverTypes.map((cover) => {
                  const images = getImagesForType(cover.id);
                  return (
                    <div key={cover.id} className="bg-stone-900/20 border border-stone-800 rounded-2xl overflow-hidden shadow-xl">
                      <div className="grid lg:grid-cols-2 gap-0">
                        <div className="p-8 lg:p-12 flex flex-col justify-center">
                          <h4 className="text-3xl font-light mb-6 text-amber-500">{cover.title}</h4>
                          <p className="text-stone-300 mb-6 text-lg leading-relaxed">{cover.description}</p>
                          <p className="text-stone-500 italic text-lg">{cover.ideal}</p>
                        </div>
                        <div className="bg-[#0a0a0a] p-8">
                          {images.length > 0 ? (
                            <div className={`grid gap-4 ${images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                              {images.map((img, idx) => (
                                <motion.div
                                  key={idx}
                                  whileHover={{ scale: 1.02 }}
                                  className="aspect-square rounded-xl overflow-hidden cursor-pointer relative group"
                                  onClick={() => openLightbox(images, idx)}
                                >
                                  <img
                                    src={img}
                                    alt={`${cover.title} ${idx + 1}`}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                  />
                                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                                </motion.div>
                              ))}
                            </div>
                          ) : (
                            loaded && (
                              <div className="h-full min-h-[200px] flex items-center justify-center text-stone-600 text-lg italic border border-dashed border-stone-800 rounded-xl">
                                Nessuna foto caricata per questa sezione
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Step 4: Invio Foto */}
            <motion.div {...fadeInUp}>
              <div className="flex items-center gap-6 mb-10">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <span className="text-2xl font-light text-amber-500">04</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-light">Invia le tue foto selezionate</h3>
              </div>
              
              <div className="bg-gradient-to-r from-stone-900 to-[#0a0a0a] border border-stone-800 rounded-2xl p-10 md:p-14 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl" />
                
                <p className="text-xl text-stone-300 mb-10 relative z-10 leading-relaxed">
                  Prendile direttamente dalla cartella del matrimonio e inviamele scegliendo uno di questi due metodi:
                </p>
                <div className="space-y-6 relative z-10">
                  <div className="flex items-start gap-4">
                    <Check className="w-6 h-6 text-amber-500 mt-1 shrink-0" />
                    <p className="text-lg text-stone-300">
                      Invia un WeTransfer o link di download qualsiasi a <a href="mailto:federico@frontpagestudio.it" className="text-white hover:text-amber-500 transition-colors underline decoration-stone-600 underline-offset-4">federico@frontpagestudio.it</a>
                    </p>
                  </div>
                  <div className="flex items-start gap-4">
                    <Check className="w-6 h-6 text-amber-500 mt-1 shrink-0" />
                    <p className="text-lg text-stone-300">
                      Condividimi una cartella Drive
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Riepilogo (Esempio) */}
        <section className="py-24 px-4 bg-stone-950">
          <div className="max-w-5xl mx-auto">
            <motion.div {...fadeInUp} className="text-center mb-16">
              <p className="text-amber-500 text-sm tracking-[0.3em] uppercase mb-4">Riepilogo</p>
              <h2 className="text-4xl md:text-5xl font-light mb-4">
                Esempio di <span className="font-serif italic text-amber-500">Scelta</span>
              </h2>
              <p className="text-stone-400 text-lg">Come si presenterà la tua configurazione finale</p>
            </motion.div>

            <motion.div {...fadeInUp} className="bg-[#0a0a0a] border border-stone-800 rounded-2xl p-10 md:p-12 shadow-xl">
              <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="flex justify-between py-4 border-b border-stone-800/50">
                    <span className="text-stone-400 text-lg">Formato</span>
                    <span className="text-white text-lg">40×30 cm</span>
                  </div>
                  <div className="flex justify-between py-4 border-b border-stone-800/50">
                    <span className="text-stone-400 text-lg">Carta</span>
                    <span className="text-white text-lg">Silk (opaca)</span>
                  </div>
                  <div className="flex justify-between py-4 border-b border-stone-800/50">
                    <span className="text-stone-400 text-lg">Copertina</span>
                    <span className="text-white text-lg">Premium (Lino)</span>
                  </div>
                  <div className="flex justify-between py-4">
                    <span className="text-stone-400 text-lg">Foto</span>
                    <span className="text-white text-lg">70 immagini selezionate</span>
                  </div>
                </div>
                <div className="bg-stone-900/40 rounded-xl p-8 border border-stone-800/50">
                  <h4 className="text-amber-500 text-xl font-light mb-6 flex items-center gap-3">
                    <Sparkles className="w-5 h-5" />
                    Tutti gli album includono:
                  </h4>
                  <ul className="space-y-5 text-stone-300">
                    <li className="flex items-start gap-4">
                      <Check className="w-5 h-5 text-green-400 shrink-0" />
                      <span className="text-lg">Rilegatura artigianale professionale</span>
                    </li>
                    <li className="flex items-start gap-4">
                      <Check className="w-5 h-5 text-green-400 shrink-0" />
                      <span className="text-lg">Anteprima digitale per approvazione</span>
                    </li>
                    <li className="flex items-start gap-4">
                      <Check className="w-5 h-5 text-green-400 shrink-0" />
                      <span className="text-lg">Stampa calibrata e profilata</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Come Procedere */}
        <section className="py-24 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeInUp} className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-light mb-4">
                Come <span className="font-serif italic text-amber-500">Procedere</span>
              </h2>
            </motion.div>

            <motion.div {...fadeInUp} className="space-y-8">
              {[
                "Compila le tue scelte per i 4 passi sopra",
                "Comunicami la tua scelta completa via WhatsApp. Se sono presenti scelte a pagamento, ti presento il preventivo con l'integrazione",
                "Inviami la selezione delle 70 fotografie",
                "Ti manderò la bozza dell'impaginato finale entro 10 giorni",
                "Una volta approvata, attendi circa 2 settimane per la realizzazione"
              ].map((step, idx) => (
                <div key={idx} className="flex items-start gap-8 bg-stone-900/20 p-6 rounded-2xl border border-stone-800/50 transition-colors hover:bg-stone-900/40">
                  <div className="w-12 h-12 rounded-full bg-stone-800 flex items-center justify-center shrink-0">
                    <span className="text-amber-500 font-light text-xl">{idx + 1}</span>
                  </div>
                  <p className="text-stone-300 text-xl pt-2 font-light leading-relaxed">{step}</p>
                </div>
              ))}
            </motion.div>

            <motion.div {...fadeInUp} className="mt-16 text-center">
              <a 
                href="https://wa.me/393755906426?text=Questa è la mia scelta dell'album"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="bg-[#25D366] hover:bg-[#20bd5a] text-white px-10 py-8 text-xl rounded-full shadow-lg hover:shadow-[#25D366]/20 transition-all">
                  <Phone className="w-6 h-6 mr-3 fill-current" />
                  Invia configurazione su WhatsApp
                </Button>
              </a>
            </motion.div>
          </div>
        </section>

        {/* Linea Luxury */}
        <section className="py-24 px-4 bg-gradient-to-b from-stone-950 to-[#0a0a0a]">
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeInUp} className="bg-stone-900/20 border border-stone-800 rounded-3xl p-6 md:p-10 shadow-2xl">
              <div className="flex flex-row items-center gap-6 md:gap-12">
                <div className="w-1/3 md:w-1/4 shrink-0">
                  <div 
                    className="aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer relative group"
                    onClick={() => openLightbox(["http://federqua.it/wp-content/uploads/2025/10/IMG_4004-1024x747.jpg"], 0)}
                  >
                    <img 
                      src="http://federqua.it/wp-content/uploads/2025/10/IMG_4004-1024x747.jpg" 
                      alt="Linea Luxury"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                  </div>
                </div>
                <div className="w-2/3 md:w-3/4 flex flex-col justify-center text-left">
                  <p className="text-stone-500 text-xs md:text-sm tracking-[0.3em] uppercase mb-2 md:mb-4">Upgrade</p>
                  <h2 className="text-2xl md:text-4xl font-light mb-3 md:mb-6">
                    Vuoi una personalizzazione <span className="font-serif italic text-amber-500">unica?</span>
                  </h2>
                  <p className="text-stone-300 text-sm md:text-lg mb-4 md:mb-6 leading-relaxed font-light hidden sm:block">
                    Se desideri formati XL, rilegature artigianali, album coordinati o lavorazioni particolari, sono a disposizione opzioni completamente su misura.
                  </p>
                  <p className="text-stone-300 text-sm mb-4 leading-relaxed font-light sm:hidden">
                    Formati XL, rilegature artigianali e lavorazioni particolari su misura.
                  </p>
                  <div className="flex items-center justify-start">
                    <p className="text-[#25D366] text-base md:text-xl font-light border-l-2 border-[#25D366] pl-3 md:pl-4">
                      A partire da 700€
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FAQ - Elegante */}
        <section className="py-24 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeInUp} className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-light mb-4">
                Domande <span className="font-serif italic text-amber-500">Frequenti</span>
              </h2>
            </motion.div>

            <motion.div {...fadeInUp} className="bg-stone-900/20 border border-stone-800 rounded-3xl p-8 md:p-12 shadow-2xl">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, idx) => (
                  <AccordionItem 
                    key={idx} 
                    value={`item-${idx}`} 
                    className={idx === faqs.length - 1 ? "border-b-0" : "border-b border-stone-800/60"}
                  >
                    <AccordionTrigger className="text-left text-xl md:text-2xl hover:text-amber-500 transition-colors py-6 md:py-8 font-light [&[data-state=open]]:text-amber-500">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-stone-400 text-lg md:text-xl font-light leading-relaxed pb-8">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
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