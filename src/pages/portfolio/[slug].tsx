import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Lightbox } from "@/components/Lightbox";
import { MasonryGallery } from "@/components/MasonryGallery";
import { getProjectBySlug, getProjectImages, type Project } from "@/services/portfolioService";
import { ArrowLeft, Calendar, MapPin, Heart } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";

interface ProjectImage {
  id: string;
  image_url: string;
  order_index: number;
  caption?: string;
  alt_text?: string;
}

export default function PortfolioDetailPage() {
  const router = useRouter();
  const { slug } = router.query;
  
  const [project, setProject] = useState<Project | null>(null);
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (slug && typeof slug === "string") {
      loadProject(slug);
    }
  }, [slug]);

  async function loadProject(projectSlug: string) {
    setLoading(true);
    const [projectData, imagesData] = await Promise.all([
      getProjectBySlug(projectSlug),
      getProjectImagesBySlug(projectSlug),
    ]);
    
    if (!projectData) {
      router.push("/404");
      return;
    }
    
    setProject(projectData);
    setImages(imagesData);
    setLoading(false);
  }

  async function getProjectImagesBySlug(projectSlug: string): Promise<ProjectImage[]> {
    // Prima ottengo il progetto per avere l'ID
    const proj = await getProjectBySlug(projectSlug);
    if (!proj) return [];
    
    // Poi carico le immagini con l'ID
    const { getProjectImages } = await import("@/services/portfolioService");
    return getProjectImages(proj.id);
  }

  function openLightbox(index: number) {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  }

  if (loading) {
    return (
      <>
        <Head>
          <title>Caricamento... | Frontpage Studio</title>
        </Head>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-2 border-stone-900 border-t-transparent rounded-full" />
        </div>
      </>
    );
  }

  if (!project) return null;

  const lightboxImages = images.map(img => img.image_url);

  return (
    <>
      <Head>
        <title>{project.couple_names} | Frontpage Studio</title>
        <meta name="description" content={project.story_text?.slice(0, 160) || `${project.couple_names} - Matrimonio a ${project.location}`} />
      </Head>

      <Navbar />

      {/* Header Image */}
      <div className="relative h-[70vh] w-full overflow-hidden">
        <motion.img
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
          src={project.header_image || project.cover_image}
          alt={project.couple_names}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <Link 
                href="/portfolio" 
                className="inline-flex items-center text-white/80 hover:text-white mb-4 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Torna al portfolio
              </Link>
              
              <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl text-white mb-4">
                {project.couple_names}
              </h1>
              
              <div className="flex flex-wrap items-center gap-6 text-white/80">
                {project.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    <span>{project.location}</span>
                  </div>
                )}
                {project.date && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    <span>{format(new Date(project.date), "d MMMM yyyy", { locale: it })}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Story Section */}
      {project.story_text && (
        <section className="py-20 px-6 bg-white">
          <div className="container mx-auto max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <Heart className="w-8 h-8 text-rose-400 mx-auto mb-6" />
              <h2 className="font-serif text-2xl md:text-3xl mb-6">La loro storia</h2>
              <p className="text-stone-600 leading-relaxed text-lg whitespace-pre-line">
                {project.story_text}
              </p>
            </motion.div>
          </div>
        </section>
      )}

      {/* Gallery Section */}
      <section className="py-12 px-6 bg-stone-50">
        <div className="container mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-serif text-2xl md:text-3xl text-center mb-12"
          >
            Galleria
          </motion.h2>

          {images.length > 0 ? (
            <MasonryGallery
              images={images.map((img, i) => ({
                src: img.image_url,
                alt: img.alt_text || `${project.couple_names} - foto ${i + 1}`,
                caption: img.caption,
              }))}
              onImageClick={(_, index) => openLightbox(index)}
            />
          ) : (
            <div className="text-center py-20 text-stone-500">
              <p>Nessuna immagine nella galleria</p>
              <p className="text-sm mt-2">Carica le foto dall&apos;admin panel</p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <Lightbox
        images={lightboxImages}
        currentIndex={currentImageIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNext={() => setCurrentImageIndex(prev => (prev + 1) % images.length)}
        onPrev={() => setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length)}
      />

      {/* Footer */}
      <footer className="bg-stone-900 text-white py-12 px-6">
        <div className="container mx-auto text-center">
          <p className="text-stone-400 text-sm">
            Copyright: Frontpage Studio di Federico, è fatto divieto assoluto di riproduzione, anche parziale, di qualsiasi contenuto sul sito.
          </p>
        </div>
      </footer>
    </>
  );
}