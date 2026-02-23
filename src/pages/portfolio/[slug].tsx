import { useRouter } from "next/router";
import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

// Mock data per la pagina singola (dovrebbe venire da un'API/Database in futuro)
const projectData = {
  title: "Luisa & Marco",
  location: "Val d'Orcia, Toscana",
  date: "Settembre 2025",
  description: "Un matrimonio intimo immerso nelle colline toscane. La luce dorata del tramonto ha accompagnato una cerimonia emozionante tra gli ulivi secolari. Luisa e Marco hanno voluto una festa che fosse prima di tutto una celebrazione dell'amicizia e della famiglia, senza formalità eccessive ma con un'eleganza naturale.",
  images: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511285560982-1356c11d4606?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1520854221256-17451cc330e7?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2070&auto=format&fit=crop"
  ]
};

export default function ProjectDetail() {
  const router = useRouter();
  const { slug } = router.query;

  // In un caso reale, qui faremmo il fetch dei dati basato su {slug}
  
  return (
    <>
      <Head>
        <title>{projectData.title} | Federqua Portfolio</title>
        <meta name="description" content={`Matrimonio di ${projectData.title} a ${projectData.location}`} />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white">
        {/* Hero Image */}
        <div className="h-[60vh] md:h-[80vh] w-full relative">
           <div 
             className="absolute inset-0 bg-cover bg-center"
             style={{ backgroundImage: `url('${projectData.images[0]}')` }}
           />
           <div className="absolute inset-0 bg-black/20" />
           <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
             <span className="text-xs tracking-[0.3em] uppercase mb-6 opacity-90">{projectData.location}</span>
             <h1 className="text-5xl md:text-7xl font-serif">{projectData.title}</h1>
           </div>
        </div>

        {/* Story Section */}
        <section className="py-24 px-6 container mx-auto max-w-3xl text-center">
           <span className="block text-stone-400 text-xs tracking-widest uppercase mb-4">{projectData.date}</span>
           <p className="text-lg md:text-xl text-stone-600 font-serif leading-relaxed italic">
             "{projectData.description}"
           </p>
           <div className="mt-12 w-12 h-px bg-stone-300 mx-auto" />
        </section>

        {/* Gallery Grid */}
        <section className="container mx-auto px-4 pb-32">
          <div className="columns-1 md:columns-2 gap-8 space-y-8">
            {projectData.images.map((img, idx) => (
              <div key={idx} className="break-inside-avoid relative group cursor-pointer">
                <img 
                  src={img} 
                  alt={`Scatto ${idx + 1}`} 
                  className="w-full h-auto shadow-sm transition-opacity duration-500 hover:opacity-95"
                />
              </div>
            ))}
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