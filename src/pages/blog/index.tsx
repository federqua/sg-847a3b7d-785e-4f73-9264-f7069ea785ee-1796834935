import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { getAllWordPressArticles } from "@/services/wordpressSyncService";
import type { Tables } from "@/integrations/supabase/types";

type WordPressArticle = Tables<"wordpress_articles">;

export default function Blog() {
  const [articles, setArticles] = useState<WordPressArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadArticles() {
      const data = await getAllWordPressArticles();
      setArticles(data);
      setLoading(false);
    }
    loadArticles();
  }, []);

  return (
    <>
      <Head>
        <title>Journal | Federqua - Frontpage Studio</title>
        <meta name="description" content="Articoli, storie e ispirazioni dal mondo dei matrimoni." />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-32 pb-20">
        <section className="container mx-auto px-6 mb-16 text-center">
          <span className="text-stone-400 text-xs tracking-widest uppercase block mb-4">
            Stories & Insights
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-8">
            Journal
          </h1>
          <p className="max-w-xl mx-auto text-stone-500 font-light font-sans">
            Riflessioni, consigli e storie dal mondo dei matrimoni. L'archivio di Frontpage Studio.
          </p>
        </section>

        {loading ? (
          <div className="container mx-auto px-4 text-center py-20">
            <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin mx-auto"></div>
          </div>
        ) : articles.length === 0 ? (
          <div className="container mx-auto px-4 text-center py-20">
            <p className="text-stone-500 mb-4">Nessun articolo disponibile al momento.</p>
            <p className="text-stone-400 text-sm">
              Gli articoli verranno sincronizzati automaticamente da WordPress.
            </p>
          </div>
        ) : (
          <section className="container mx-auto px-4 max-w-5xl">
            <div className="grid gap-12">
              {articles.map((article) => (
                <article key={article.id} className="group">
                  <Link href={`/blog/${article.slug}`} className="block">
                    {article.featured_image && (
                      <div className="relative aspect-[21/9] overflow-hidden bg-stone-100 mb-8">
                        <div 
                          className="absolute inset-0 bg-cover bg-center transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                          style={{ backgroundImage: `url('${article.featured_image}')` }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
                      </div>
                    )}
                    
                    <div className="max-w-3xl">
                      <div className="flex items-center gap-4 mb-4 text-xs tracking-widest uppercase text-stone-400">
                        <span>{article.published_date ? new Date(article.published_date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</span>
                        {article.categories && article.categories.length > 0 && (
                          <>
                            <span>•</span>
                            <span>{article.categories[0]}</span>
                          </>
                        )}
                      </div>
                      
                      <h2 className="font-serif text-3xl md:text-4xl text-stone-900 mb-4 group-hover:italic transition-all duration-300 leading-tight">
                        {article.title}
                      </h2>
                      
                      {article.excerpt && (
                        <p className="text-stone-600 font-light leading-relaxed line-clamp-3">
                          {article.excerpt}
                        </p>
                      )}
                      
                      <span className="inline-block mt-6 text-xs tracking-widest uppercase text-stone-900 border-b border-stone-900 pb-1 group-hover:border-stone-400 transition-colors">
                        Leggi l'articolo
                      </span>
                    </div>
                  </Link>
                </article>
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
            <p className="text-stone-400 text-xs font-light">© 2026 Federqua Photography. All rights reserved.</p>
          </div>
        </footer>
      </main>
    </>
  );
}