import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { translations } from "@/locales/translations";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { getAllProjects } from "@/services/portfolioService";
import type { Tables } from "@/integrations/supabase/types";

type Project = Tables<"projects">;

export default function Portfolio() {
  const router = useRouter();
  const t = translations[router.locale as keyof typeof translations] || translations.it;
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProjects() {
      const data = await getAllProjects();
      setProjects(data);
      setLoading(false);
    }
    loadProjects();
  }, []);

  return (
    <>
      <Head>
        <title>{t.portfolio.title} | Federqua - Frontpage Studio</title>
        <meta name="description" content={t.portfolio.subtitle} />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-32 pb-20">
        <section className="container mx-auto px-6 mb-16 text-center">
          <span className="text-stone-400 text-xs tracking-widest uppercase block mb-4">
            {t.portfolio.label}
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-8">
            {t.portfolio.title}
          </h1>
          <p className="max-w-xl mx-auto text-stone-500 font-light font-sans">
            {t.portfolio.subtitle}
          </p>
        </section>

        {loading ? (
          <div className="container mx-auto px-4 text-center py-20">
            <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin mx-auto"></div>
          </div>
        ) : projects.length === 0 ? (
          <div className="container mx-auto px-4 text-center py-20">
            <p className="text-stone-500">{t.portfolio.empty}</p>
          </div>
        ) : (
          <section className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
              {projects.map((item, index) => (
                <Link 
                  key={item.id} 
                  href={`/portfolio/${item.slug}`} 
                  className="group relative block aspect-[4/5] overflow-hidden"
                >
                  {/* Immagine con effetto hover bianco e nero */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="absolute inset-0"
                  >
                    <div 
                      className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out group-hover:grayscale group-hover:scale-105"
                      style={{ backgroundImage: `url('${item.cover_image}')` }}
                    />
                    {/* Overlay scuro su hover */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500" />
                  </motion.div>
                  
                  {/* Testo SOPRA la foto */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-10">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6, delay: index * 0.1 + 0.2 }}
                    >
                      <span className="text-white/70 text-[10px] tracking-[0.3em] uppercase block mb-3 drop-shadow-lg">
                        {item.location}
                      </span>
                      <h3 className="font-serif text-3xl md:text-4xl text-white drop-shadow-2xl group-hover:scale-105 transition-transform duration-500">
                        {item.couple_names}
                      </h3>
                    </motion.div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <footer className="bg-white pt-24 pb-12 border-t border-stone-100 mt-24">
          <div className="container mx-auto text-center">
            <p className="font-serif text-stone-900 text-xl mb-4">Federqua</p>
            <div className="flex justify-center gap-6 mb-8 text-xs tracking-widest uppercase text-stone-500">
              <a href="#" className="hover:text-black transition-colors">Instagram</a>
              <a href="#" className="hover:text-black transition-colors">Vimeo</a>
              <a href="#" className="hover:text-black transition-colors">Email</a>
            </div>
            <p className="text-stone-400 text-xs font-light">Copyright: Frontpage Studio di Federico, è fatto divieto assoluto di riproduzione, anche parziale, di qualsiasi contenuto sul sito.</p>
          </div>
        </footer>
      </main>
    </>
  );
}