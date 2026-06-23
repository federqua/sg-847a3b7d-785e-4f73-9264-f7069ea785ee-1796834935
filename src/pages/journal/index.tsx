import { useState, useEffect } from "react";
import Head from "next/head";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/router";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MessageCircle } from "lucide-react";
import { getAllPosts, type Post } from "@/services/blogService";
import { SchemaOrg } from "@/components/SchemaOrg";

const categories = [
  { id: "all", label: "Tutti" },
  { id: "reportage", label: "Reportage" },
  { id: "consigli", label: "Consigli" },
  { id: "experience", label: "Experience" }
];

export default function Journal() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    const data = await getAllPosts();
    // Nascondiamo gli articoli extra (solo per scopi SEO) dal feed pubblico
    setPosts(data.filter(post => post.category !== "extra"));
    setLoading(false);
  };

  const filteredPosts = selectedCategory === "all" 
    ? posts 
    : posts.filter(post => post.category === selectedCategory);

  return (
    <>
      <Head>
        <title>Journal | Federico Quagliuolo</title>
        <meta name="description" content="Consigli del professionista, esperienze e recensioni dal mondo del wedding photography. Storie di matrimoni in Irpinia e Campania." />
        <link rel="canonical" href="https://www.frontpagestudio.it/journal" />
        <meta property="og:title" content="Journal | Frontpage Studio" />
        <meta property="og:description" content="Storie, consigli e recensioni dal mondo del wedding photography in Irpinia e Campania." />
        <meta property="og:url" content="https://www.frontpagestudio.it/journal" />
        <meta property="og:type" content="website" />
        <link rel="alternate" hreflang="it" href="https://www.frontpagestudio.it/journal" />
        <link rel="alternate" hreflang="en" href="https://www.frontpagestudio.it/en/blog" />
      </Head>
      <SchemaOrg type="webpage" data={{ title: "Journal | Frontpage Studio", description: "Storie, consigli e recensioni dal mondo del wedding photography in Irpinia e Campania.", url: "https://www.frontpagestudio.it/journal" }} />
      <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
        <Navbar />
        <main className="pt-20">
          {/* Hero */}
          <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#0a0a0a] z-10" />
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519741497674-611481863552?w=1920&q=80')] bg-cover bg-center opacity-30" />
            <div className="relative z-20 text-center px-4">
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="font-serif text-5xl md:text-7xl mb-4"
              >
                Journal
              </motion.h1>
            </div>
          </section>

          {/* Filter Tabs - Temporaneamente nascosti finché non ci sono abbastanza articoli */}
          {/* 
          <section className="py-12 px-4 md:px-8 lg:px-16 border-b border-white/10">
            <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-4">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-6 py-3 rounded-full text-sm transition-all ${
                    selectedCategory === cat.id
                      ? "bg-amber-600 text-white"
                      : "bg-white/5 text-stone-400 hover:bg-white/10"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </section>
          */}

          {/* Posts Grid - Instagram Style */}
          <section className="py-16 px-4 md:px-8 lg:px-16">
            <div className="max-w-6xl mx-auto">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-center py-20"
                  >
                    <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                  </motion.div>
                ) : filteredPosts.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20"
                  >
                    <p className="text-stone-400">Nessun articolo disponibile in questa categoria.</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={selectedCategory}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                  >
                    {filteredPosts.map((post, index) => (
                      <motion.article
                        key={post.id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="group cursor-pointer"
                        onClick={() => router.push(`/journal/${post.slug}`)}
                      >
                        {/* Cover Image */}
                        <div className="relative aspect-square overflow-hidden bg-stone-900 mb-4">
                          <motion.img
                            src={post.cover_image || "https://via.placeholder.com/600x600/1a1a1a/666"}
                            alt={post.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300" />
                          
                          {/* Category Badge */}
                          <div className="absolute top-4 left-4">
                            <span className="px-3 py-1 bg-black/60 backdrop-blur-sm text-xs uppercase tracking-wider">
                              {categories.find(c => c.id === post.category)?.label}
                            </span>
                          </div>

                          {/* Hover Overlay */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <span className="px-6 py-3 bg-amber-600 text-white text-sm uppercase tracking-wider">
                              Leggi
                            </span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="space-y-2">
                          <p className="text-stone-500 text-xs uppercase tracking-wider">
                            {new Date(post.published_at || post.created_at).toLocaleDateString('it-IT', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                          <h3 className="font-serif text-xl group-hover:text-amber-500 transition-colors line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-stone-400 text-sm line-clamp-2">
                            {post.excerpt}
                          </p>
                        </div>
                      </motion.article>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-20 px-4 md:px-8 lg:px-16 bg-gradient-to-b from-transparent to-black/20">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <p className="text-amber-500 text-sm uppercase tracking-[0.3em] mb-4">
                  Hai domande?
                </p>
                <h2 className="font-serif text-3xl md:text-5xl mb-6">
                  Parliamo del tuo progetto
                </h2>
                <p className="text-stone-400 mb-8 max-w-xl mx-auto">
                  Se hai letto qualcosa che ti ha incuriosito o vuoi semplicemente conoscerci meglio, scrivimi su WhatsApp.
                </p>
                <a 
                  href="https://wa.me/393755906426?text=Ciao Federico, ho letto il tuo Journal e vorrei avere più informazioni."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#128C7E] text-white px-8 py-4 rounded-full transition-all transform hover:scale-105"
                >
                  <MessageCircle className="w-5 h-5" />
                  Scrivimi su WhatsApp
                </a>
              </motion.div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}