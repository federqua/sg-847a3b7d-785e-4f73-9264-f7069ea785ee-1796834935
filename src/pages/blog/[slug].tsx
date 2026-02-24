import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getWordPressArticleBySlug } from "@/services/wordpressSyncService";
import type { Tables } from "@/integrations/supabase/types";

type WordPressArticle = Tables<"wordpress_articles">;

export default function ArticleDetail() {
  const router = useRouter();
  const { slug } = router.query;
  
  const [article, setArticle] = useState<WordPressArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    
    async function loadArticle() {
      const data = await getWordPressArticleBySlug(slug as string);
      setArticle(data);
      setLoading(false);
    }
    loadArticle();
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

  if (!article) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white pt-32 text-center px-4">
          <p className="text-stone-500">Articolo non trovato.</p>
          <Link href="/blog">
            <Button variant="outline" className="mt-4">Torna al Journal</Button>
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{article.title} | Federqua Journal</title>
        <meta name="description" content={article.excerpt || `${article.title} - Articolo di Federqua Frontpage Studio`} />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-32 pb-20">
        <article className="container mx-auto px-4 max-w-4xl">
          <Link href="/blog" className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors mb-12 text-sm tracking-widest uppercase">
            <ArrowLeft className="w-4 h-4" /> Torna al Journal
          </Link>

          <header className="mb-12">
            <div className="flex items-center gap-4 mb-6 text-xs tracking-widest uppercase text-stone-400">
              <span>{article.published_date ? new Date(article.published_date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</span>
              {article.author_name && (
                <>
                  <span>•</span>
                  <span>di {article.author_name}</span>
                </>
              )}
              {article.categories && article.categories.length > 0 && (
                <>
                  <span>•</span>
                  <span>{article.categories.join(', ')}</span>
                </>
              )}
            </div>
            
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-stone-900 leading-tight mb-8">
              {article.title}
            </h1>

            {article.featured_image && (
              <div className="relative aspect-[16/9] overflow-hidden bg-stone-100">
                <div 
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url('${article.featured_image}')` }}
                />
              </div>
            )}
          </header>

          <div 
            className="prose prose-stone prose-lg max-w-none font-light prose-headings:font-serif prose-headings:font-normal prose-p:leading-loose prose-a:text-stone-900 prose-a:underline-offset-4 hover:prose-a:text-stone-600"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {article.tags && article.tags.length > 0 && (
            <div className="mt-16 pt-8 border-t border-stone-200">
              <div className="flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <span key={tag} className="text-xs tracking-widest uppercase text-stone-400 px-3 py-1 bg-stone-50">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </article>

        <section className="container mx-auto px-4 max-w-4xl mt-24 pt-16 border-t border-stone-100">
          <h3 className="font-serif text-2xl mb-8 text-center">Altri articoli</h3>
          <div className="flex justify-center">
            <Link href="/blog">
              <Button variant="outline" className="rounded-none px-8 py-6 border-stone-300 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-all duration-300 uppercase tracking-widest text-xs">
                <ArrowLeft className="w-4 h-4 mr-2" /> Torna al Journal
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}