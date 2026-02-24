import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { getProjectWithImages } from "@/services/portfolioService";
import type { Database } from "@/integrations/supabase/types";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

type Project = Database["public"]["Tables"]["projects"]["Row"];
type ProjectImage = Database["public"]["Tables"]["project_images"]["Row"];

// Lightbox Component
interface LightboxProps {
  images: ProjectImage[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

function Lightbox({ images, currentIndex, isOpen, onClose, onNext, onPrev }: LightboxProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "ArrowLeft") onPrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, onNext, onPrev]);

  if (!isOpen || images.length === 0) return null;

  const currentImage = images[currentIndex];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center"
          onClick={onClose}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-50 text-white/70 hover:text-white transition-colors p-2"
            aria-label="Chiudi"
          >
            <X className="w-8 h-8" />
          </button>

          {/* Image Counter */}
          <div className="absolute top-6 left-6 z-50 text-white/70 text-sm tracking-widest font-medium">
            {currentIndex + 1} / {images.length}
          </div>

          {/* Navigation - Previous */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPrev();
              }}
              className="absolute left-4 md:left-8 z-50 text-white/50 hover:text-white transition-all p-4 hover:bg-white/10 rounded-full"
              aria-label="Immagine precedente"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          {/* Navigation - Next */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              className="absolute right-4 md:right-8 z-50 text-white/50 hover:text-white transition-all p-4 hover:bg-white/10 rounded-full"
              aria-label="Immagine successiva"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}

          {/* Main Image */}
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="relative w-full h-full flex items-center justify-center p-4 md:p-20"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentImage.image_url}
              alt={currentImage.alt_text || `Foto ${currentIndex + 1}`}
              className="max-w-full max-h-full object-contain"
            />
            
            {/* Caption */}
            {currentImage.caption && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-sm text-center max-w-2xl px-4">
                {currentImage.caption}
              </div>
            )}
          </motion.div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex justify-center gap-2 overflow-x-auto pb-2 max-w-full">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      // Jump to this image would need additional prop
                    }}
                    className={`flex-shrink-0 w-16 h-12 rounded overflow-hidden transition-all ${
                      idx === currentIndex ? "ring-2 ring-white opacity-100" : "opacity-50 hover:opacity-75"
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function ProjectPage() {
  const router = useRouter();
  const { slug } = router.query;

  const [project, setProject] = useState<Project | null>(null);
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (slug) {
      loadProject();
    }
  }, [slug]);

  async function loadProject() {
    if (typeof slug !== "string") return;
    
    const { project, images: projectImages } = await getProjectWithImages(slug);
    setProject(project);
    setImages(projectImages);
    setLoading(false);
  }

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-white pt-32 pb-20 px-6">
          <div className="container mx-auto max-w-4xl">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-stone-200 rounded w-1/3" />
              <div className="h-4 bg-stone-200 rounded w-1/4" />
            </div>
          </div>
        </main>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-white pt-32 pb-20 px-6">
          <div className="container mx-auto max-w-4xl text-center">
            <h1 className="font-serif text-3xl mb-4">Progetto non trovato</h1>
            <a href="/portfolio" className="text-stone-500 hover:text-stone-900 underline">
              Torna al portfolio
            </a>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{project.title} | Frontpage Studio</title>
        <meta name="description" content={project.story_text?.slice(0, 160)} />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-24 pb-20">
        {/* Hero Image */}
        <div className="relative h-[70vh] w-full overflow-hidden mb-16">
          <img
            src={project.cover_image}
            alt={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute inset-0 flex items-center justify-center text-center text-white px-6">
            <div>
              <h1 className="font-serif text-5xl md:text-7xl mb-4">{project.title}</h1>
              <p className="text-lg md:text-xl opacity-90 font-light tracking-wide">
                {project.couple_names}
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 max-w-6xl">
          {/* Project Details */}
          <div className="grid md:grid-cols-3 gap-12 mb-20">
            <div className="md:col-span-2">
              <h2 className="font-serif text-2xl mb-6">La Storia</h2>
              <div className="prose prose-stone max-w-none">
                <p className="text-stone-600 leading-relaxed text-lg whitespace-pre-line">
                  {project.story_text}
                </p>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-xs uppercase tracking-widest text-stone-400 mb-2">Location</h3>
                <p className="font-serif text-lg">{project.location}</p>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-widest text-stone-400 mb-2">Data</h3>
                <p className="font-serif text-lg">
                  {new Date(project.date).toLocaleDateString("it-IT", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-widest text-stone-400 mb-2">Categoria</h3>
                <p className="font-serif text-lg capitalize">{project.category}</p>
              </div>
            </div>
          </div>

          {/* Gallery with Lightbox */}
          <div className="mb-20">
            <h2 className="font-serif text-2xl mb-8">Galleria</h2>
            {images.length === 0 ? (
              <p className="text-stone-500 italic">Nessuna immagine disponibile.</p>
            ) : (
              <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
                {images.map((image, index) => (
                  <div
                    key={image.id}
                    className="break-inside-avoid cursor-pointer group relative overflow-hidden"
                    onClick={() => openLightbox(index)}
                  >
                    <img
                      src={image.image_url}
                      alt={image.alt_text || ""}
                      className="w-full h-auto transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                          <svg className="w-6 h-6 text-stone-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center pt-12 border-t border-stone-100">
            <a 
              href="/portfolio/" 
              className="text-xs tracking-widest uppercase text-stone-500 hover:text-black transition-colors"
            >
              ← Torna al portfolio
            </a>
          </div>
        </div>
      </main>

      {/* Lightbox */}
      <Lightbox
        images={images}
        currentIndex={currentImageIndex}
        isOpen={lightboxOpen}
        onClose={closeLightbox}
        onNext={nextImage}
        onPrev={prevImage}
      />
      <div />

      {/* Footer */}
      <footer className="bg-white py-12 border-t border-stone-100">
        <div className="container mx-auto text-center px-6">
          <p className="font-serif text-stone-900 text-xl mb-4">Frontpage Studio</p>
          <div className="flex justify-center gap-6 mb-8 text-xs tracking-widest uppercase text-stone-500">
            <a href="#" className="hover:text-black transition-colors">Instagram</a>
            <a href="#" className="hover:text-black transition-colors">Vimeo</a>
            <a href="/contatti/" className="hover:text-black transition-colors">Contattami</a>
          </div>
          <p className="text-stone-400 text-xs">© 2026 Frontpage Studio. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}