import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { getProjectWithImages } from "@/services/portfolioService";
import type { Database } from "@/integrations/supabase/types";
import { MasonryGallery } from "@/components/MasonryGallery";

type Project = Database["public"]["Tables"]["projects"]["Row"];
type ProjectImage = Database["public"]["Tables"]["project_images"]["Row"];

export default function ProjectPage() {
  const router = useRouter();
  const { slug } = router.query;

  const [project, setProject] = useState<Project | null>(null);
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);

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

  // Convert images for MasonryGallery
  const galleryImages = images.map((img) => ({
    src: img.image_url,
    alt: img.alt_text || `Foto ${img.order_index}`,
    caption: img.caption || undefined,
    aspectRatio: 1.5, // Default, could be calculated from actual dimensions
  }));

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
            <Link href="/portfolio" className="text-stone-500 hover:text-stone-900 underline">
              Torna al portfolio
            </Link>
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

          {/* Gallery with Masonry Layout */}
          <div className="mb-20">
            <h2 className="font-serif text-2xl mb-8">Galleria</h2>
            {images.length === 0 ? (
              <p className="text-stone-500 italic">Nessuna immagine disponibile.</p>
            ) : (
              <MasonryGallery
                images={galleryImages}
                columns={3}
                gap={16}
              />
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center pt-12 border-t border-stone-100">
            <Link
              href="/portfolio"
              className="text-xs tracking-widest uppercase text-stone-500 hover:text-black transition-colors"
            >
              ← Torna al portfolio
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white py-12 border-t border-stone-100">
        <div className="container mx-auto text-center px-6">
          <p className="font-serif text-stone-900 text-xl mb-4">Frontpage Studio</p>
          <div className="flex justify-center gap-6 mb-8 text-xs tracking-widest uppercase text-stone-500">
            <a href="#" className="hover:text-black transition-colors">Instagram</a>
            <a href="#" className="hover:text-black transition-colors">Vimeo</a>
            <Link href="/contatti" className="hover:text-black transition-colors">Contattami</Link>
          </div>
          <p className="text-stone-400 text-xs">© {new Date().getFullYear()} Frontpage Studio. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}