import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowLeft, Sparkles, Camera, Music, Palette, BookOpen, Flame, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { PartyPackages } from "@/components/PartyPackages";

// Tipi
interface PartyImage {
  id: string;
  image_url: string;
  title?: string;
  description?: string;
  key: string;
  order_index: number;
}

interface Category {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  imageKey: string;
}

const categories: Category[] = [
  {
    id: "buffet",
    title: "Buffet e dettagli del locale",
    subtitle: "I colori che contano",
    description: "Tutte le emozioni ci fanno perdere spesso i colori dei dettagli che contano. E, quando vogliamo raccontare ai nostri amici quant'era buono questo o quel piatto, ci ritroviamo con qualche foto del cellulare. Ma come, il fotografo non dovrebbe pensare solo alla festa? Anche questi dettagli sono centrali nella festa.",
    icon: <Palette className="w-6 h-6" />,
    imageKey: "party_buffet"
  },
  {
    id: "set",
    title: "Un set bellissimo",
    subtitle: "Prendiamoci il nostro tempo",
    description: "Mezz'ora prima dell'inizio della festa scattiamo qualche foto senza pose stucchevoli. Prendiamo anche la famiglia, i fratelli e i migliori amici: ricordiamo un bel tramonto, un momento speciale o un angolo incantevole prima dell'inizio della festa: un giorno amerai guardarti con quel vestito o con quelle persone accanto a te.",
    icon: <Camera className="w-6 h-6" />,
    imageKey: "party_set"
  },
  {
    id: "ingresso",
    title: "L'inizio e l'ingresso",
    subtitle: "Il tuo momento",
    description: "Anche qui dipende dai locali e dal festeggiato: alcuni lo desiderano con fuochi d'artificio e ingressi scenici, altri invece preferiscono cominciare la festa sin da subito, senza essere annunciati. Vediamo qualche ingresso insieme.",
    icon: <Flame className="w-6 h-6" />,
    imageKey: "party_ingresso"
  },
  {
    id: "ballo",
    title: "Balliamo!",
    subtitle: "La festa nel suo momento più bello",
    description: "Adesso la festa va nel suo momento più bello: hai chiamato un dj oppure musica dal vivo? Sarò al centro della scena, presente ma senza mai dar fastidio.",
    icon: <Music className="w-6 h-6" />,
    imageKey: "party_ballo"
  },
  {
    id: "polaroid",
    title: "Le polaroid e le stampe",
    subtitle: "Il ricordo reale",
    description: "Le amano tutti, le vogliono tutti. Le polaroid sono il ricordo reale della festa. Che siano con la macchina instax o con le stampe in una cornicetta, sono tutte lì per te. Le distribuiamo ai ragazzi.",
    icon: <Sparkles className="w-6 h-6" />,
    imageKey: "party_polaroid"
  },
  {
    id: "album",
    title: "Gli album",
    subtitle: "I ricordi non lasciarli in digitale",
    description: "I ricordi non lasciarli in digitale, falli tuoi. Un album semplice, pratico e dalle dimensioni discrete per ricordare la tua festa è ideale. Ma se hai idee diverse, possiamo personalizzarlo come vuoi.",
    icon: <BookOpen className="w-6 h-6" />,
    imageKey: "party_album"
  }
];

// Componente per le linee decorative
function DecorativeLine({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="h-px bg-gradient-to-r from-transparent via-amber-200/50 to-amber-200/50 flex-1" />
      <div className="w-1.5 h-1.5 rounded-full bg-amber-200/50" />
      <div className="h-px bg-gradient-to-l from-transparent via-amber-200/50 to-amber-200/50 flex-1" />
    </div>
  );
}

// Componente per il testo animato
function AnimatedText({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function Party() {
  const [images, setImages] = useState<Record<string, PartyImage[]>>({});
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImages, setCurrentImages] = useState<PartyImage[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 1.1]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, 100]);
  
  const { toast } = useToast();

  // Carica le immagini dal database
  useEffect(() => {
    async function loadImages() {
      try {
        const { data, error } = await supabase
          .from("site_images")
          .select("*")
          .eq("section", "party_portfolio")
          .order("order_index", { ascending: true })
          .order("created_at", { ascending: false }); // Mostra le più recenti per prime a parità di ordine
          
        if (error) throw error;
        
        // Raggruppa per categoria in base al prefisso della key
        const grouped: Record<string, PartyImage[]> = {};
        categories.forEach(cat => {
          grouped[cat.imageKey] = [];
        });
        
        (data as PartyImage[] | null)?.forEach((img) => {
          // key nel formato: party_<categoria>_<suffix univoco>
          const key = img.key || "";
          let matchedCategoryKey: string | null = null;
  
          for (const cat of categories) {
            // Supporta sia la chiave esatta (vecchia) che il prefisso univoco (nuova)
            // Es: "party_ballo" oppure "party_ballo_123456_abc"
            if (key === cat.imageKey || key.startsWith(`${cat.imageKey}_`)) {
              matchedCategoryKey = cat.imageKey;
              break;
            }
          }
  
          if (matchedCategoryKey && grouped[matchedCategoryKey]) {
            grouped[matchedCategoryKey].push(img);
          }
        });
        
        setImages(grouped);
      } catch (error) {
        console.error("Error loading images:", error);
        toast({
          title: "Errore",
          description: "Impossibile caricare le immagini",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }
    
    loadImages();
  }, [toast]);

  // Apri lightbox
  const openLightbox = (categoryImages: PartyImage[], index: number) => {
    setCurrentImages(categoryImages);
    setCurrentIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = "hidden";
  };

  // Chiudi lightbox
  const closeLightbox = () => {
    setLightboxOpen(false);
    document.body.style.overflow = "auto";
  };

  // Navigazione lightbox
  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % currentImages.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + currentImages.length) % currentImages.length);
  };

  return (
    <>
      <Head>
        <title>Party | Federico Quagliarella</title>
        <meta name="description" content="Feste di 18 anni, lauree, compleanni speciali. Racconto le vostre giornate più importanti con empatia e professionalità." />
      </Head>

      <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
        <Navbar />

        {/* HERO CINEMATOGRAFICO */}
        <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
          {/* Background con parallax */}
          <motion.div 
            style={{ scale: heroScale, opacity: heroOpacity }}
            className="absolute inset-0 z-0"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#0a0a0a] z-10" />
            <Image
              src="https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1920&q=80"
              alt="Festa"
              fill
              className="object-cover"
              priority
            />
          </motion.div>

          {/* Contenuto Hero */}
          <motion.div 
            style={{ y: heroY, opacity: heroOpacity }}
            className="relative z-20 max-w-5xl mx-auto px-6 text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              <span className="inline-block px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-amber-200 text-sm tracking-widest uppercase mb-8 border border-white/20">
                Photography
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="text-5xl md:text-7xl lg:text-8xl font-light mb-8 leading-tight"
            >
              <span className="block italic font-serif text-amber-100/90">La festa</span>
              <span className="block font-light tracking-tight">continua</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto leading-relaxed font-light"
            >
              Non tutti amano farsi tante foto. Ma tutti amiamo avere bei ricordi delle nostre giornate più importanti. 
              Ecco perché è importante sapersi affidare ai professionisti giusti, che sanno entrare in empatia con i protagonisti della serata.
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
              className="mt-16"
            >
              <p className="text-white/40 text-sm tracking-widest uppercase mb-4">Scorri per esplorare</p>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <ChevronDown className="w-6 h-6 mx-auto text-white/40" />
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Tasto torna indietro */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 1.2 }}
            className="absolute top-32 left-6 z-30"
          >
            <Button variant="ghost" asChild className="text-white/60 hover:text-white hover:bg-white/10">
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Torna alla Home
              </Link>
            </Button>
          </motion.div>
        </section>

        {/* SEZIONE ESPERIENZA */}
        <section className="py-32 px-6 relative">
          <div className="max-w-4xl mx-auto text-center">
            <AnimatedText>
              <DecorativeLine className="mb-12" />
            </AnimatedText>
            
            <AnimatedText delay={0.1}>
              <h2 className="text-3xl md:text-5xl font-light mb-8 leading-tight">
                Più di <span className="italic font-serif text-amber-200">mille feste</span> in 13 anni
              </h2>
            </AnimatedText>
            
            <AnimatedText delay={0.2}>
              <p className="text-lg md:text-xl text-white/60 leading-relaxed mb-6">
                Fra Napoli e tutta la Campania, mi tengo sempre aggiornato su tutti i trend del momento. 
                Ed è per questo che ti garantisco un servizio di qualità e affidabilità impareggiabile.
              </p>
            </AnimatedText>
            
            <AnimatedText delay={0.3}>
              <p className="text-white/40 text-sm tracking-widest uppercase">
                Clicca sul momento che vuoi scoprire
              </p>
            </AnimatedText>

            <AnimatedText delay={0.4}>
              <DecorativeLine className="mt-12" />
            </AnimatedText>
          </div>
        </section>

        {/* PACCHETTI PREZZI */}
        <PartyPackages />

        {/* SEZIONI CATEGORIE CON FOTO REALI */}
        {categories.map((category, index) => {
          const categoryImages = images[category.imageKey] || [];
          const isEven = index % 2 === 0;
          
          return (
            <section 
              key={category.id}
              id={category.id}
              className="py-24 md:py-32 px-6 relative"
            >
              <div className={`max-w-7xl mx-auto grid md:grid-cols-2 gap-12 md:gap-20 items-center ${isEven ? "" : "md:grid-flow-dense"}`}>
                {/* Testo */}
                <div className={`${isEven ? "md:pr-12" : "md:pl-12 md:col-start-2"}`}>
                  <AnimatedText>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 rounded-full bg-amber-500/10 text-amber-400">
                        {category.icon}
                      </div>
                      <span className="text-amber-200/60 text-sm tracking-widest uppercase">
                        {category.subtitle}
                      </span>
                    </div>
                  </AnimatedText>

                  <AnimatedText delay={0.1}>
                    <h3 className="text-3xl md:text-4xl lg:text-5xl font-light mb-6 leading-tight">
                      {category.title}
                    </h3>
                  </AnimatedText>

                  <AnimatedText delay={0.2}>
                    <p className="text-white/60 text-lg leading-relaxed mb-8">
                      {category.description}
                    </p>
                  </AnimatedText>

                  {categoryImages.length > 0 && (
                    <AnimatedText delay={0.3}>
                      <p className="text-amber-200/60 text-sm">
                        {categoryImages.length} {categoryImages.length === 1 ? "foto" : "foto"} in questa sezione
                      </p>
                    </AnimatedText>
                  )}
                </div>

                {/* Galleria con foto reali */}
                <div className={`${isEven ? "" : "md:col-start-1 md:row-start-1"}`}>
                  {loading ? (
                    <div className="aspect-[4/5] bg-white/5 rounded-2xl animate-pulse" />
                  ) : categoryImages.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                      {categoryImages.slice(0, 4).map((image, imgIndex) => (
                        <motion.div
                          key={image.id}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.6, delay: imgIndex * 0.1 }}
                          whileHover={{ scale: 1.02 }}
                          className={`relative overflow-hidden rounded-xl cursor-pointer group ${imgIndex === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"}`}
                          onClick={() => openLightbox(categoryImages, imgIndex)}
                        >
                          <Image
                            src={image.image_url}
                            alt={image.title || category.title}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300" />
                          
                          {imgIndex === 3 && categoryImages.length > 4 && (
                            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                              <span className="text-2xl font-light text-white">
                                +{categoryImages.length - 4}
                              </span>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="aspect-[4/3] bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                      <p className="text-white/30 text-sm">Immagini in arrivo</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Separatore */}
              {index < categories.length - 1 && (
                <div className="max-w-4xl mx-auto mt-24 md:mt-32">
                  <DecorativeLine />
                </div>
              )}
            </section>
          );
        })}

        {/* CTA FINALE */}
        <section className="py-32 px-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-950/20 to-transparent" />
          
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <AnimatedText>
              <Sparkles className="w-12 h-12 mx-auto text-amber-400 mb-8" />
            </AnimatedText>
            
            <AnimatedText delay={0.1}>
              <h2 className="text-4xl md:text-6xl font-light mb-8">
                Blocca la data
              </h2>
            </AnimatedText>
            
            <AnimatedText delay={0.2}>
              <p className="text-xl text-white/60 mb-12 max-w-2xl mx-auto">
                E contattami subito. Ogni festa merita di essere ricordata.
              </p>
            </AnimatedText>
            
            <AnimatedText delay={0.3}>
              <Button 
                asChild
                size="lg"
                className="bg-amber-500 hover:bg-amber-600 text-black px-12 py-6 text-lg rounded-full"
              >
                <Link href="/contatti">
                  Contattami ora
                </Link>
              </Button>
            </AnimatedText>
          </div>
        </section>

        {/* Footer minimale */}
        <footer className="py-12 px-6 border-t border-white/10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-white/40 text-sm">
              Copyright: Frontpage Studio di Federico Quagliuolo - P.IVA 09318491215. Tutti i diritti riservati, è fatto divieto assoluto di riproduzione, anche parziale, di qualsiasi contenuto sul sito.
            </p>
            <div className="flex items-center gap-6">
              <Link href="/" className="text-white/40 hover:text-white text-sm transition-colors">Home</Link>
              <Link href="/portfolio" className="text-white/40 hover:text-white text-sm transition-colors">Portfolio</Link>
              <Link href="/contatti" className="text-white/40 hover:text-white text-sm transition-colors">Contatti</Link>
            </div>
          </div>
        </footer>

        {/* LIGHTBOX */}
        <AnimatePresence>
          {lightboxOpen && currentImages.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center"
              onClick={closeLightbox}
            >
              {/* Close button */}
              <button
                onClick={closeLightbox}
                className="absolute top-6 right-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>

              {/* Navigation */}
              <button
                onClick={(e) => { e.stopPropagation(); prevImage(); }}
                className="absolute left-6 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-white" />
              </button>

              <button
                onClick={(e) => { e.stopPropagation(); nextImage(); }}
                className="absolute right-6 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-white rotate-180" />
              </button>

              {/* Image */}
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="relative max-w-[90vw] max-h-[85vh]"
                onClick={(e) => e.stopPropagation()}
              >
                <Image
                  src={currentImages[currentIndex].image_url}
                  alt={currentImages[currentIndex].title || "Foto"}
                  width={1200}
                  height={800}
                  className="max-w-full max-h-[85vh] w-auto h-auto object-contain rounded-lg"
                />
                
                {/* Caption */}
                {(currentImages[currentIndex]?.title || currentImages[currentIndex]?.description) && (
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent rounded-b-lg">
                    {currentImages[currentIndex]?.title && (
                      <h4 className="text-white font-medium text-lg">
                        {currentImages[currentIndex].title}
                      </h4>
                    )}
                    {currentImages[currentIndex]?.description && (
                      <p className="text-white/70 text-sm mt-1">
                        {currentImages[currentIndex].description}
                      </p>
                    )}
                  </div>
                )}
              </motion.div>

              {/* Counter */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-sm">
                {currentIndex + 1} / {currentImages.length}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}