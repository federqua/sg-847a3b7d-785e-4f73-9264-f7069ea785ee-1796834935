import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowRight, Play, Mail, Phone, MapPin, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useLocale } from "@/hooks/useLocale";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { getFeaturedProjects, type Project } from "@/services/portfolioService";
import { getSiteImages, type SiteImage } from "@/services/siteImagesService";
import { videoService, type Video } from "@/services/videoService";
import type { Tables } from "@/integrations/supabase/types";
import { Footer } from "@/components/layout/Footer";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { SchemaOrg } from "@/components/SchemaOrg";
import { Head } from "next/head";

// Tipo per le card del portfolio (solo campi necessari)
type ProjectCard = {
  id: string;
  slug: string;
  couple_names: string;
  location: string;
  cover_image: string;
};

function HeroSlider({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  // Preload delle immagini per evitare il flash grigio
  useEffect(() => {
    if (images.length <= 1) return;
    
    // Precarica l'immagine successiva
    const next = (current + 1) % images.length;
    const img = new Image();
    img.src = images[next];
    
    // Precarica anche quella dopo (per sicurezza su connessioni lente)
    const nextNext = (current + 2) % images.length;
    const img2 = new Image();
    img2.src = images[nextNext];
  }, [current, images]);

  useEffect(() => {
    if (images.length <= 1) return;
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
    <div className="absolute inset-0 overflow-hidden bg-black">
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            opacity: { duration: 1.5, ease: "easeInOut" },
            scale: { duration: 8, ease: "linear" },
          }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${images[current]}")` }}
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

function FilmCard({ film }: { film: Video }) {
  const youtubeId = videoService.extractYoutubeId(film.youtube_url);
  const thumbnailUrl = youtubeId ? videoService.getThumbnailUrl(youtubeId, "hq") : "";

  return (
    <a 
      href={`/film`}
      className="group block relative overflow-hidden aspect-video"
    >
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
        style={{ backgroundImage: `url(${thumbnailUrl})` }}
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
  const router = useRouter();
  const { t } = useLocale();
  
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
      newErrors.name = "Required";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "Required";
    }
    
    if (!formData.message.trim()) {
      newErrors.message = "Required";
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

  if (status === "success") {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-full flex flex-col items-center justify-center text-center p-8 bg-stone-50 border border-stone-100 min-h-[400px]"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="font-serif text-2xl text-stone-900 mb-4">{t.contact.success}</h3>
        <p className="text-stone-500 mb-8 max-w-sm">
          {t.contatti?.thankYouDesc || "Ho ricevuto la tua richiesta e ti risponderò al più presto."}
        </p>
        <Button 
          onClick={() => setStatus("idle")} 
          variant="outline"
          className="rounded-none border-stone-300 text-stone-600 hover:text-stone-900 hover:border-stone-900"
        >
          Invia un altro messaggio
        </Button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">{t.contact.name} *</label>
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
          />
        </div>
        <div>
          <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">{t.contact.email} *</label>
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
          />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">{t.contact.phone}</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 focus:border-stone-400 focus:outline-none transition-colors"
          />
        </div>
        <div>
          <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">{t.contact.date}</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 focus:border-stone-400 focus:outline-none transition-colors"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">{t.contact.message} *</label>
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
        />
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full md:w-auto px-10 py-4 bg-stone-900 text-white text-xs tracking-widest uppercase hover:bg-stone-800 transition-colors disabled:opacity-50"
      >
        {status === "loading" ? t.contact.sending : t.contact.send}
      </button>
      
      {status === "error" && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded"
        >
          <p className="font-medium">{t.contact.error}</p>
        </motion.div>
      )}
    </form>
  );
}

function TestimonialsSlider() {
  const { t } = useLocale();
  const reviews = t.home.reviews || [];

  if (!reviews.length) return null;

  return (
    <section className="py-24 px-6 bg-stone-50 overflow-hidden">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <span className="text-stone-400 text-xs tracking-widest uppercase block mb-4">
            Testimonials
          </span>
          <h2 className="text-3xl md:text-4xl font-serif text-stone-900">
            Dicono di me
          </h2>
        </div>
        
        <Carousel
          opts={{
            align: "center",
            loop: true,
          }}
          className="w-full relative px-4 md:px-12"
        >
          <CarouselContent>
            {reviews.map((review: any, index: number) => (
              <CarouselItem key={index}>
                <div className="flex flex-col items-center justify-center text-center px-4 md:px-12 py-6 cursor-grab active:cursor-grabbing">
                  <p className="text-stone-600 font-light text-lg md:text-xl leading-relaxed italic mb-8">
                    "{review.quote}"
                  </p>
                  <p className="text-stone-900 font-medium tracking-widest text-xs uppercase">
                    — {review.author}
                  </p>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="hidden md:flex justify-center mt-12 gap-4 relative left-0 right-0 items-center h-12">
            <CarouselPrevious className="static translate-y-0 translate-x-0 w-12 h-12 bg-white hover:bg-stone-900 hover:text-white border-stone-200 transition-colors" />
            <CarouselNext className="static translate-y-0 translate-x-0 w-12 h-12 bg-white hover:bg-stone-900 hover:text-white border-stone-200 transition-colors" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}

export default function Home() {
  const router = useRouter();
  const { t, locale } = useLocale();

  const [heroImages, setHeroImages] = useState<string[]>([]);
  const [latestWeddings, setLatestWeddings] = useState<ProjectCard[]>([]);
  const [latestFilms, setLatestFilms] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper per i link localizzati
  const getLocalizedHref = (path: string) => {
    return locale === 'en' ? `/en${path}` : path;
  };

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

        // Carica video in evidenza (featured) dal database
        const featuredVideos = await videoService.getFeatured();
        setLatestFilms(featuredVideos.slice(0, 3));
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
      <Head>
        <title>Frontpage Studio | Federico Quagliuolo - Fotografo di Matrimonio</title>
        <meta name="description" content="Fotografo di matrimonio in Irpinia e Campania. Wedding photojournalism, film e eventi. Consegna in 60 giorni." />
        <link rel="canonical" href="https://www.frontpagestudio.it/" />
        <link rel="alternate" hreflang="it" href="https://www.frontpagestudio.it/" />
        <link rel="alternate" hreflang="en" href="https://www.frontpagestudio.it/en" />
      </Head>
      <SchemaOrg type="localbusiness" />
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
                  {t.home.heroTitle1}
                </motion.span>
                <motion.span 
                  className="block italic"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                >
                  {t.home.heroTitle2}
                </motion.span>
              </h1>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              <Link href={getLocalizedHref("/portfolio")}>
                <Button 
                  variant="outline" 
                  className="group bg-transparent text-white border-white/50 hover:border-white hover:bg-white hover:text-black rounded-none px-10 py-6 text-xs tracking-widest uppercase transition-all duration-500 relative overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    {t.home.heroCta}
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
                  {t.home.aboutLabel}
                </span>
                <h2 className="text-4xl md:text-5xl font-serif text-stone-900 leading-tight">
                  {t.home.aboutTitle}
                </h2>
                <div className="w-16 h-px bg-stone-200 mt-8"></div>
              </div>
              <div className="md:col-span-8 space-y-6 text-stone-600 font-light leading-relaxed text-base md:text-lg">
                <p>{t.home.aboutP1}</p>
                <p dangerouslySetInnerHTML={{ __html: t.home.aboutP2.replace("Metodo Frontpage", '<strong class="text-stone-900 font-medium">Metodo Frontpage</strong>') }} />
                <p>{t.home.aboutP3}</p>
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SLIDER */}
        <TestimonialsSlider />

        {/* SOCIAL PROOF - MATRIMONIO.COM */}
        <section className="py-16 px-6 bg-stone-50 border-t border-stone-200">
          <div className="container mx-auto max-w-4xl text-center">
            <span className="text-stone-400 text-xs tracking-widest uppercase block mb-8">
              {t.home.reviewsLabel}
            </span>
            
            {/* Widget Matrimonio.com - Layout orizzontale */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
              <div className="flex items-center gap-4 text-stone-600 text-sm flex-wrap justify-center">
                <span>{t.home.readReviews}</span>
                <a 
                  href="https://www.matrimonio.com/fotografo-matrimonio/frontpage-studio--e304379/opinioni" 
                  rel="nofollow"
                  className="text-stone-900 underline hover:no-underline font-medium"
                >
                  {t.home.ourReviews}
                </a>
                <span>{t.home.on}</span>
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
                {t.home.portfolioTitle}
              </h2>
              <p className="text-stone-500 max-w-2xl mx-auto">
                {t.home.portfolioSubtitle}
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
              <Link href={getLocalizedHref("/portfolio")}>
                <Button 
                  variant="outline" 
                  className="rounded-none px-10 py-6 text-xs tracking-widest uppercase border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white transition-all duration-500"
                >
                  {t.home.portfolioCta}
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
                {t.home.filmsLabel}
              </span>
              <h2 className="text-4xl md:text-5xl font-serif mb-6">
                {t.home.filmsTitle}
              </h2>
              <p className="text-stone-400 max-w-xl mx-auto font-light">
                {t.home.filmsDesc}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              {latestFilms.map((film) => (
                <FilmCard key={film.id} film={film} />
              ))}
            </div>

            <div className="text-center">
              <Link href={getLocalizedHref("/film")}>
                <Button 
                  variant="outline" 
                  className="rounded-none px-10 py-6 text-xs tracking-widest uppercase border-white text-white hover:bg-white hover:text-stone-900 transition-all duration-500"
                >
                  {t.home.filmsCta}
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
                  {t.home.contactLabel}
                </span>
                <h2 className="text-4xl md:text-5xl font-serif text-stone-900 mb-6 leading-tight">
                  {t.home.contactTitle}
                </h2>
                <p className="text-stone-600 font-light mb-8 leading-relaxed">
                  {t.home.contactDesc}
                </p>

                <div className="space-y-6 mb-12">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-stone-100 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-stone-600" />
                    </div>
                    <div>
                      <p className="text-xs text-stone-400 uppercase tracking-wider">{t.contact.email}</p>
                      <a href="mailto:federico@frontpagestudio.it" className="text-stone-900 hover:underline">federico@frontpagestudio.it</a>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-stone-100 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-stone-600" />
                    </div>
                    <div>
                      <p className="text-xs text-stone-400 uppercase tracking-wider">{t.contact.phone}</p>
                      <a href="tel:+393755906426" className="text-stone-900 hover:underline">+39 375 590 6426</a>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-stone-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-stone-600" />
                    </div>
                    <div>
                      <p className="text-xs text-stone-400 uppercase tracking-wider">{t.home.studio}</p>
                      <p className="text-stone-900">{t.home.studioAddress}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-stone-50 p-8 md:p-12">
                <h3 className="font-serif text-2xl text-stone-900 mb-6">{t.home.formTitle}</h3>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <Footer />
      </main>
    </>
  );
}