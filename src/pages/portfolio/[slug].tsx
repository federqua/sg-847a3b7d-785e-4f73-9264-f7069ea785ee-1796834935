import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getProjectWithImages } from "@/services/portfolioService";
import type { Tables } from "@/integrations/supabase/types";

type Project = Tables<"projects">;
type ProjectImage = Tables<"project_images">;

export default function ProjectDetail() {
  const router = useRouter();
  const { slug } = router.query;
  
  const [project, setProject] = useState<Project | null>(null);
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    
    async function loadProject() {
      const { project: data, images: imgs } = await getProjectWithImages(slug as string);
      setProject(data);
      setImages(imgs);
      setLoading(false);
    }
    loadProject();
  }, [slug]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white pt-32 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin"></div>
        </div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white pt-32 text-center">
          <p className="text-stone-500">Progetto non trovato.</p>
          <Link href="/portfolio">
            <Button variant="outline" className="mt-4">Torna al Portfolio</Button>
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{project.couple_names} | Federqua Portfolio</title>
        <meta name="description" content={`Matrimonio di ${project.couple_names} a ${project.location}`} />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white">
        {/* Hero Image */}
        <div className="h-[60vh] md:h-[80vh] w-full relative">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${project.cover_image}')` }}
          />
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
            <span className="text-xs tracking-[0.3em] uppercase mb-6 opacity-90">{project.location}</span>
            <h1 className="text-5xl md:text-7xl font-serif">{project.couple_names}</h1>
          </div>
        </div>

        {/* Story Section */}
        <section className="py-24 px-6 container mx-auto max-w-3xl text-center">
          <span className="block text-stone-400 text-xs tracking-widest uppercase mb-4">
            {new Date(project.date).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
          </span>
          <p className="text-lg md:text-xl text-stone-600 font-serif leading-relaxed italic">
            "{project.story_text}"
          </p>
          <div className="mt-12 w-12 h-px bg-stone-300 mx-auto" />
        </section>

        {/* Gallery Grid */}
        <section className="container mx-auto px-4 pb-32">
          <div className="columns-1 md:columns-2 gap-8 space-y-8">
            {images.length === 0 ? (
              <p className="text-center text-stone-500">Nessuna immagine nella galleria.</p>
            ) : (
              images.map((img, idx) => (
                <div key={img.id} className="break-inside-avoid relative group cursor-pointer">
                  <img 
                    src={img.image_url} 
                    alt={img.alt_text || `Scatto ${idx + 1}`} 
                    className="w-full h-auto shadow-sm transition-opacity duration-500 hover:opacity-95"
                    loading="lazy"
                  />
                  {img.caption && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {img.caption}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* Navigation Footer */}
        <section className="bg-stone-50 py-20 border-t border-stone-100 text-center">
          <h3 className="font-serif text-2xl mb-8">Vuoi vedere altre storie?</h3>
          <Link href="/portfolio">
            <Button variant="outline" className="rounded-none px-8 py-6 border-stone-300 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-all duration-300 uppercase tracking-widest text-xs">
              <ArrowLeft className="w-4 h-4 mr-2" /> Torna al Portfolio
            </Button>
          </Link>
        </section>
      </main>
    </>
  );
}