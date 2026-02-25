import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowRight, Play, Mail, Phone, MapPin } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { getFeaturedProjects, type Project } from "@/services/portfolioService";
import { getSiteImages, type SiteImage } from "@/services/siteImagesService";
import type { Tables } from "@/integrations/supabase/types";

// Tipo per le card del portfolio (solo campi necessari)
type ProjectCard = {
  id: string;
  slug: string;
  couple_names: string;
  location: string;
  cover_image: string;
};

// Mock videos - sostituire con dati reali
const latestFilms = [
  {
    id: "1",
    title: "Marco & Giulia - Villa Rossi",
    youtube_id: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "2",
    title: "Alessandro & Francesca - Castello Monaci",
    youtube_id: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1511285560982-1356c11d4606?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "3",
    title: "Davide & Valentina - Villa Borromeo",
    youtube_id: "dQw4w9WgXcQ",
    thumbnail: "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=800&auto=format&fit=crop",
  },
];

function HeroSlider({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    if (images.length === 0) return;
    const timer = setInterval(() => {
      setDirection(1);
      setCurrent((prev) => (prev + 1) % images.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [images.length]);

  const slideVariants = {
    enter: (direction: number) => ({
      opacity: 0,
      scale: 1.1,
      zIndex: 0,
    }),
    center: {
      zIndex: 1,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      opacity: 0,
      scale: 1.05,
    }),
  };

  if (images.length === 0) {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop)` 
          }}
        />
        <div className="absolute inset-0 bg-black/30" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <AnimatePresence initial={false} custom={direction} mode="wait">
        <motion.div
          key={current}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            opacity: { duration: 1.2, ease: [0.43, 0.13, 0.23, 0.96] },
            scale: { duration: 8, ease: "linear" },
          }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${images[current]})` }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/30 to-black/50" />
      
      {/* Indicatori animati */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
        {images.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setDirection(idx > current ? 1 : -1);
              setCurrent(idx);
            }}
            className="group relative h-1 overflow-hidden rounded-full transition-all duration-500"
            style={{ width: idx === current ? 48 : 24 }}
          >
            <div className="absolute inset-0 bg-white/30" />
            <motion.div 
              className="absolute inset-0 bg-white"
              initial={false}
              animate={{ 
                scaleX: idx === current ? 1 : 0,
                originX: 0,
              }}
              transition={{ 
                duration: idx === current ? 6 : 0.3,
                ease: idx === current ? "linear" : "easeOut"
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function WeddingCard({ wedding }: { wedding: ProjectCard }) {
  return (
    <Link href={`/portfolio/${wedding.slug}`} className="group block relative overflow-hidden aspect-[3/4]">
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 group-hover:grayscale"
        style={{ backgroundImage: `url(${wedding.cover_image})` }}
      />
      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-all duration-500" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <p className="font-serif text-2xl md:text-3xl italic mb-2">{wedding.couple_names}</p>
          <p className="text-xs tracking-widest uppercase opacity-90">{wedding.location}</p>
        </div>
      </div>
    </Link>
  );
}

function FilmCard({ film }: { film: typeof latestFilms[0] }) {
  return (
    <a 
      href={`https://youtube.com/watch?v=${film.youtube_id}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group block relative overflow-hidden aspect-video"
    >
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
        style={{ backgroundImage: `url(${film.thumbnail})` }}
      />
      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-all duration-500" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
          <Play className="w-6 h-6 text-black ml-1" fill="currentColor" />
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
        <p className="text-white font-serif text-lg">{film.title}</p>
      </div>
    </a>
  );
}

function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = "Il nome è obbligatorio";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Il nome deve essere almeno 2 caratteri";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "L'email è obbligatoria";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Inserisci un'email valida";
    }
    
    if (!formData.message.trim()) {
      newErrors.message = "Il messaggio è obbligatorio";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Il messaggio deve essere almeno 10 caratteri";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setStatus("loading");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", phone: "", date: "", message: "" });
        setErrors({});
      } else {
        const data = await response.json();
        setStatus("error");
        console.error("Errore:", data.message);
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Nome *</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => {
              setFormData({ ...formData, name: e.target.value });
              if (errors.name) setErrors({ ...errors, name: "" });
            }}
            className={`w-full px-4 py-3 bg-stone-50 border focus:outline-none transition-colors ${
              errors.name ? "border-red-400" : "border-stone-200 focus:border-stone-400"
            }`}
            placeholder="Il tuo nome"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Email *</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value });
              if (errors.email) setErrors({ ...errors, email: "" });
            }}
            className={`w-full px-4 py-3 bg-stone-50 border focus:outline-none transition-colors ${
              errors.email ? "border-red-400" : "border-stone-200 focus:border-stone-400"
            }`}
            placeholder="La tua email"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Telefono</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 focus:border-stone-400 focus:outline-none transition-colors"
            placeholder="+39 3xx xxxxxxx"
          />
        </div>
        <div>
          <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Data matrimonio</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 focus:border-stone-400 focus:outline-none transition-colors"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Messaggio *</label>
        <textarea
          rows={5}
          value={formData.message}
          onChange={(e) => {
            setFormData({ ...formData, message: e.target.value });
            if (errors.message) setErrors({ ...errors, message: "" });
          }}
          className={`w-full px-4 py-3 bg-stone-50 border focus:outline-none transition-colors resize-none ${
            errors.message ? "border-red-400" : "border-stone-200 focus:border-stone-400"
          }`}
          placeholder="Raccontami il vostro sogno..."
        />
        {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full md:w-auto px-10 py-4 bg-stone-900 text-white text-xs tracking-widest uppercase hover:bg-stone-800 transition-colors disabled:opacity-50"
      >
        {status === "loading" ? "Invio in corso..." : "Invia richiesta"}
      </button>
      
      {status === "success" && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded"
        >
          <p className="font-medium">Grazie per la tua richiesta!</p>
          <p className="text-sm">Ti risponderò entro 24 ore.</p>
        </motion.div>
      )}
      
      {status === "error" && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded"
        >
          <p className="font-medium">Si è verificato un errore.</p>
          <p className="text-sm">Riprova più tardi o contattami direttamente via email/telefono.</p>
        </motion.div>
      )}
    </form>
  );
}

export default function Home() {
  const [heroImages, setHeroImages] = useState<string[]>([]);
  const [latestWeddings, setLatestWeddings] = useState<ProjectCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // Carica immagini hero dal database (MULTIPLE per slider)
        const siteImages = await getSiteImages();
        const heroImagesList = siteImages
          .filter(img => img.section === "hero")
          .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
          .map(img => img.image_url);
        
        if (heroImagesList.length > 0) {
          setHeroImages(heroImagesList);
        } else {
          // Fallback: usa i matrimoni featured come hero
          const projects = await getFeaturedProjects();
          const images = projects
            .map(p => p.cover_image)
            .filter((url): url is string => !!url);
          setHeroImages(images.length > 0 ? images : [
            "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop",
          ]);
        }

        // Carica matrimoni featured
        const projects = await getFeaturedProjects();
        const weddings = projects.slice(0, 3).map(p => ({
          id: p.id,
          slug: p.slug,
          couple_names: p.couple_names,
          location: p.location || "Location non specificata",
          cover_image: p.cover_image || "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop",
        }));
        setLatestWeddings(weddings);
      } catch (error) {
        console.error("Error loading homepage data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <>

      <Navbar variant="transparent" />

      <main className="bg-white">
        {/* HERO SECTION */}
        <section className="relative h-screen w-full overflow-hidden flex items-center justify-center">
          <HeroSlider images={heroImages} />
          
          <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif tracking-tight mb-8">
                <motion.span 
                  className="block"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                >
                  La precisione del reportage,
                </motion.span>
                <motion.span 
                  className="block italic"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                >
                  l'anima del matrimonio
                </motion.span>
              </h1>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              <Link href="/portfolio">
                <Button 
                  variant="outline" 
                  className="group bg-transparent text-white border-white/50 hover:border-white hover:bg-white hover:text-black rounded-none px-10 py-6 text-xs tracking-widest uppercase transition-all duration-500 relative overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    Esplora i miei wedding reportage
                    <motion.span
                      className="inline-block"
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </motion.span>
                  </span>
                </Button>
              </Link>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 text-white/50 hover:text-white transition-colors cursor-pointer"
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowDown className="w-5 h-5" />
            </motion.div>
          </motion.div>
        </section>

        {/* CHI SIAMO SECTION */}
        <section id="chi-siamo" className="py-32 px-6 bg-white">
          <div className="container mx-auto max-w-5xl">
            <div className="grid md:grid-cols-12 gap-12 items-start">
              <div className="md:col-span-4">
                <span className="text-stone-400 text-xs tracking-widest uppercase block mb-4">
                  Chi Siamo
                </span>
                <h2 className="text-4xl md:text-5xl font-serif text-stone-900 leading-tight">
                  Quindici anni di esperienza istituzionale
                </h2>
                <div className="w-16 h-px bg-stone-200 mt-8"></div>
              </div>
              <div className="md:col-span-8 space-y-6 text-stone-600 font-light leading-relaxed text-base md:text-lg">
                <p>
                  Ho lavorato con le spalle al muro: eventi istituzionali dove non puoi sbagliare, deadline da agenzia stampa, protocolli di sicurezza nazionale. Ho girato l'Italia e l'Europa al fianco di top manager e istituzioni, dal Quirinale ai summit internazionali.
                </p>
                <p>
                  Oggi porto quella stessa ossessione per l'affidabilità nel mondo dei matrimoni. Ogni scatto è pianificato, ogni momento è anticipato, ogni consegna è garantita. Questo è il <strong className="text-stone-900 font-medium">Metodo Frontpage</strong>: zero improvvisazione, backup triplo, consegna in 60 giorni.
                </p>
                <p>
                  Non do istruzioni imbarazzanti, non interrompo momenti spontanei. Catturo l'autenticità con la tecnica di chi ha fotografato presidenti e capi di stato. Stessi standard, zero compromessi.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SOCIAL PROOF - MATRIMONIO.COM */}
        <section className="py-16 px-6 bg-stone-50 border-y border-stone-100">
          <div className="container mx-auto max-w-4xl text-center">
            <span className="text-stone-400 text-xs tracking-widest uppercase block mb-8">
              Recensioni Verificate
            </span>
            
            {/* Widget Matrimonio.com - Layout orizzontale */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
              <div className="flex items-center gap-4 text-stone-600 text-sm flex-wrap justify-center">
                <span>Leggi</span>
                <a 
                  href="https://www.matrimonio.com/fotografo-matrimonio/frontpage-studio--e304379/opinioni" 
                  rel="nofollow"
                  className="text-stone-900 underline hover:no-underline font-medium"
                >
                  le nostre recensioni
                </a>
                <span>a</span>
                <a href="https://www.matrimonio.com" rel="nofollow" className="inline-flex items-center">
                  <img 
                    src="https://cdn1.matrimonio.com/assets/img/logos/gen_logoHeader.svg" 
                    alt="Matrimonio.com" 
                    className="h-5"
                  />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* PORTFOLIO PREVIEW */}
        <section id="portfolio" className="py-24 px-6 bg-white">
          <div className="container mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="font-serif text-4xl md:text-5xl text-stone-900 mb-4">
                I matrimoni firmati Frontpage
              </h2>
              <p className="text-stone-500 max-w-2xl mx-auto">
                Storie uniche, emozioni autentiche, ricordi eterni
              </p>
            </motion.div>

            {loading ? (
              <div className="grid md:grid-cols-3 gap-6 mb-12">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aspect-[3/4] bg-stone-200 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6 mb-12">
                {latestWeddings.map((wedding) => (
                  <WeddingCard key={wedding.id} wedding={wedding} />
                ))}
              </div>
            )}

            <div className="text-center">
              <Link href="/portfolio">
                <Button 
                  variant="outline" 
                  className="rounded-none px-10 py-6 text-xs tracking-widest uppercase border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white transition-all duration-500"
                >
                  Vedi tutto il portfolio
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* FILM SECTION */}
        <section className="py-32 px-6 bg-stone-900 text-white">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <span className="text-stone-500 text-xs tracking-widest uppercase block mb-4">
                Film
              </span>
              <h2 className="text-4xl md:text-5xl font-serif mb-6">
                Wedding Films
              </h2>
              <p className="text-stone-400 max-w-xl mx-auto font-light">
                Oltre alla fotografia, realizzo film di matrimonio che catturano l'emozione del vostro giorno più bello.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              {latestFilms.map((film) => (
                <FilmCard key={film.id} film={film} />
              ))}
            </div>

            <div className="text-center">
              <Link href="/film">
                <Button 
                  variant="outline" 
                  className="rounded-none px-10 py-6 text-xs tracking-widest uppercase border-white text-white hover:bg-white hover:text-stone-900 transition-all duration-500"
                >
                  Vedi tutti i film
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* CONTATTI SECTION */}
        <section className="py-32 px-6 bg-white">
          <div className="container mx-auto max-w-6xl">
            <div className="grid md:grid-cols-2 gap-16 items-start">
              <div>
                <span className="text-stone-400 text-xs tracking-widest uppercase block mb-4">
                  Contatti
                </span>
                <h2 className="text-4xl md:text-5xl font-serif text-stone-900 mb-6 leading-tight">
                  Iniziamo a scrivere la vostra storia insieme
                </h2>
                <p className="text-stone-600 font-light mb-8 leading-relaxed">
                  Disponibilità limitata: solo 20 matrimoni all'anno per garantire la massima qualità. Prenota una consulenza gratuita per conoscerci e raccontarmi il vostro sogno.
                </p>

                <div className="space-y-6 mb-12">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-stone-100 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-stone-600" />
                    </div>
                    <div>
                      <p className="text-xs text-stone-400 uppercase tracking-wider">Email</p>
                      <a href="mailto:info@frontpagestudio.it" className="text-stone-900 hover:underline">info@frontpagestudio.it</a>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-stone-100 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-stone-600" />
                    </div>
                    <div>
                      <p className="text-xs text-stone-400 uppercase tracking-wider">Telefono</p>
                      <a href="tel:+393331234567" className="text-stone-900 hover:underline">+39 333 123 4567</a>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-stone-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-stone-600" />
                    </div>
                    <div>
                      <p className="text-xs text-stone-400 uppercase tracking-wider">Studio</p>
                      <p className="text-stone-900">Napoli, Italia - Disponibile in tutta Europa</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-stone-50 p-8 md:p-12">
                <h3 className="font-serif text-2xl text-stone-900 mb-6">Richiedi una consulenza</h3>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="bg-stone-950 text-white py-20 px-6">
          <div className="container mx-auto max-w-6xl">
            <div className="grid md:grid-cols-4 gap-12 mb-16">
              <div className="md:col-span-2">
                <p className="font-serif text-3xl mb-6">Frontpage Studio</p>
                <p className="text-stone-400 font-light leading-relaxed max-w-sm">
                  Fotografia di matrimonio con gli standard dell'istituzionale. Zero improvvisazione, massima affidabilità.
                </p>
              </div>
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-500 mb-6">Menu</p>
                <ul className="space-y-3">
                  <li><Link href="/chi-sono" className="text-stone-400 hover:text-white transition-colors">Chi Sono</Link></li>
                  <li><Link href="/portfolio" className="text-stone-400 hover:text-white transition-colors">Portfolio</Link></li>
                  <li><Link href="/film" className="text-stone-400 hover:text-white transition-colors">Film</Link></li>
                  <li><Link href="/blog" className="text-stone-400 hover:text-white transition-colors">Journal</Link></li>
                  <li><Link href="/contatti" className="text-stone-400 hover:text-white transition-colors">Contatti</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-500 mb-6">Privacy</p>
                <ul className="space-y-3">
                  <li><Link href="/privacy" className="text-stone-400 hover:text-white transition-colors">Privacy Policy</Link></li>
                  <li><Link href="/cookie" className="text-stone-400 hover:text-white transition-colors">Cookie Policy</Link></li>
                </ul>
              </div>
            </div>
            <div className="pt-8 border-t border-stone-900 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-stone-500 text-xs">© 2026 Frontpage Studio. Tutti i diritti riservati.</p>
              <div className="flex gap-6 text-xs text-stone-500">
                <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}