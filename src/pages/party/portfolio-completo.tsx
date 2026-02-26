import { useState, useEffect } from "react";
import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { Camera, Utensils, Users, Sparkles, Music, Image, BookHeart, Calendar, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { getSiteImagesBySection } from "@/services/siteImagesService";
import type { SiteImage } from "@/services/siteImagesService";
import { Button } from "@/components/ui/button";

export default function PartyPortfolioCompleto() {
  const [currentPage, setCurrentPage] = useState(1);
  const [dbImages, setDbImages] = useState<Record<string, SiteImage[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  const sections = [
    { 
      id: "buffet", 
      title: "Buffet e dettagli del locale",
      icon: Utensils,
      description: "Tutte le emozioni ci fanno perdere spesso i colori dei dettagli che contano. E, quando vogliamo raccontare ai nostri amici quant'era buono questo o quel piatto, ci ritroviamo con qualche foto del cellulare. Ma come, il fotografo non dovrebbe pensare solo alla festa? Anche questi dettagli sono centrali nella festa."
    },
    { 
      id: "set", 
      title: "Un set bellissimo",
      icon: Camera,
      description: "Prendiamoci il nostro tempo. Mezz'ora prima dell'inizio della festa scattiamo qualche foto senza pose stucchevoli. Prendiamo anche la famiglia, i fratelli e i migliori amici: ricordiamo un bel tramonto, un momento speciale o un angolo incantevole prima dell'inizio della festa: un giorno amerai guardarti con quel vestito o con quelle persone accanto a te."
    },
    { 
      id: "ingresso", 
      title: "L'inizio e l'ingresso",
      icon: Sparkles,
      description: "Anche qui dipende dai locali e dal festeggiato: alcuni lo desiderano con fuochi d'artificio e ingressi scenici, altri invece preferiscono cominciare la festa sin da subito, senza essere annunciati. Vediamo qualche ingresso insieme."
    },
    { 
      id: "ballo", 
      title: "Balliamo!",
      icon: Music,
      description: "Adesso la festa va nel suo momento più bello: hai chiamato un dj oppure musica dal vivo? Sarò al centro della scena, presente ma senza mai dar fastidio."
    },
    { 
      id: "polaroid", 
      title: "Le polaroid e le stampe",
      icon: Image,
      description: "Le amano tutti, le vogliono tutti. Le polaroid sono il ricordo reale della festa. Che siano con la macchina instax o con le stampe in una cornicetta, sono tutte lì per te. Le distribuiamo ai ragazzi."
    },
    { 
      id: "album", 
      title: "Gli album",
      icon: BookHeart,
      description: "I ricordi non lasciarli in digitale, falli tuoi. Un album semplice, pratico e dalle dimensioni discrete per ricordare la tua festa è ideale. Ma se hai idee diverse, possiamo personalizzarlo come vuoi."
    }
  ];

  const totalPages = sections.length;
  const currentSection = sections[currentPage - 1];
  const currentImages = dbImages[currentSection.id] || [];

  const canGoPrev = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  useEffect(() => {
    loadImages();
  }, []);

  async function loadImages() {
    setIsLoading(true);
    try {
      const allImages = await getSiteImagesBySection("party-portfolio");
      
      // Raggruppa le immagini per subsection (key)
      const grouped: Record<string, SiteImage[]> = {};
      sections.forEach(section => {
        grouped[section.id] = allImages
          .filter(img => img.key === section.id)
          .sort((a, b) => a.order_index - b.order_index);
      });
      
      setDbImages(grouped);
    } catch (error) {
      console.error("Error loading party portfolio images:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const IconComponent = currentSection.icon;

  return (
    <>
      <Head>
        <title>Portfolio Completo Party - Federqua</title>
        <meta name="description" content="Esplora tutti i momenti che immortalo durante le feste" />
      </Head>

      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Navbar />

        {/* Hero Section */}
        <section className="pt-32 pb-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Portfolio Completo Party
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Scopri tutti i momenti che catturiamo durante le feste: dai dettagli del buffet alle emozioni del ballo
              </p>
            </motion.div>
          </div>
        </section>

        {/* Current Section */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Header */}
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-12 text-center"
            >
              <div className="inline-flex items-center gap-3 mb-4">
                <IconComponent className="w-8 h-8 text-purple-600" />
                <h2 className="text-4xl font-bold text-gray-900">
                  {currentSection.title}
                </h2>
              </div>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                {currentSection.description}
              </p>
              <div className="mt-4 text-sm text-gray-500">
                Pagina {currentPage} di {totalPages}
              </div>
            </motion.div>

            {/* Images Grid */}
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
              </div>
            ) : currentImages.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-500 text-lg">Nessuna immagine caricata per questa sezione</p>
                <p className="text-gray-400 text-sm mt-2">Carica le foto dall'admin per vederle qui</p>
              </div>
            ) : (
              <motion.div
                key={currentPage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {currentImages.map((image, idx) => (
                  <div
                    key={image.id}
                    className="group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300"
                  >
                    <img
                      src={image.image_url}
                      alt={`${currentSection.title} ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* Navigation */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <Button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={!canGoPrev}
                variant="outline"
                size="lg"
                className="gap-2"
              >
                <ChevronLeft className="w-5 h-5" />
                Precedente
              </Button>

              <div className="flex gap-2">
                {sections.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(idx + 1)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      currentPage === idx + 1
                        ? "bg-purple-600 w-8"
                        : "bg-gray-300 hover:bg-gray-400"
                    }`}
                  />
                ))}
              </div>

              <Button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={!canGoNext}
                variant="outline"
                size="lg"
                className="gap-2"
              >
                Successivo
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600">
          <div className="max-w-4xl mx-auto text-center px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl font-bold text-white mb-6">
                Pronto a organizzare la tua festa?
              </h2>
              <p className="text-xl text-white/90 mb-8">
                Contattami per discutere i dettagli e personalizzare il servizio fotografico perfetto per te
              </p>
              <Link href="/contatti">
                <Button size="lg" variant="secondary" className="gap-2">
                  Contattami
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
}