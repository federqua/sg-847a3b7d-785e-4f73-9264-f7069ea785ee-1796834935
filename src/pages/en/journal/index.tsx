import { useState, useEffect } from "react";
import Head from "next/head";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/router";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MessageCircle } from "lucide-react";
import { getAllPosts, normalizeJournalCategory, type JournalCategory, type Post } from "@/services/blogService";
import { SchemaOrg } from "@/components/SchemaOrg";

const tabs: Array<{ id: JournalCategory; label: string; description: string }> = [
  { id: "storie", label: "Stories", description: "" },
  { id: "guide", label: "Advice", description: "" }
];

const hasEnglishVersion = (post: Post): boolean => {
  if (post.title_en) {
    return true;
  }

  const contentEn = typeof post.content_en === "string" ? JSON.parse(post.content_en) : post.content_en;
  return Array.isArray(contentEn?.blocks) && contentEn.blocks.length > 0;
};

function JournalCard({ post, categoryLabel, onClick }: { post: Post; categoryLabel: string; onClick: () => void }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative block cursor-pointer overflow-hidden aspect-[4/5] w-full"
      onClick={onClick}
    >
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105" 
        style={{ backgroundImage: `url('${post.cover_image || "https://via.placeholder.com/1200x1500/1a1a1a/666"}')` }} 
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
      
      <div className="absolute top-6 left-6">
        <span className="bg-stone-900/80 backdrop-blur-sm text-white text-[10px] uppercase tracking-[0.2em] px-4 py-2">
          {categoryLabel}
        </span>
      </div>

      <div className="absolute bottom-8 left-8 right-8 text-left">
        <h2 className="font-serif text-3xl md:text-4xl lg:text-[2.5rem] leading-[1.1] text-white drop-shadow-lg">
          {post.title_en || post.title}
        </h2>
      </div>
    </motion.article>
  );
}

export default function JournalEN() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<JournalCategory>("storie");

  useEffect(() => {
    async function loadPosts() {
      const data = await getAllPosts();
      const normalizedPosts = data
        .filter((post) => hasEnglishVersion(post))
        .map((post) => ({
          ...post,
          category: normalizeJournalCategory(post.category)
        })) as Post[];

      setPosts(normalizedPosts);
      setLoading(false);
    }

    loadPosts();
  }, []);

  const visiblePosts = posts.filter((post) => normalizeJournalCategory(post.category) === activeTab);
  const featuredStory = activeTab === "storie" ? visiblePosts[0] : null;
  const remainingStories = activeTab === "storie" ? visiblePosts.slice(1) : [];

  return (
    <>
      <Head>
        <title>Journal | Federico Quagliuolo</title>
        <meta name="description" content="Real wedding stories and refined advice from the world of wedding photography." />
        <link rel="canonical" href="https://www.frontpagestudio.it/en/journal" />
        <meta property="og:title" content="Journal | Frontpage Studio" />
        <meta property="og:description" content="Stories and advice from the world of wedding photography." />
        <meta property="og:url" content="https://www.frontpagestudio.it/en/journal" />
        <meta property="og:type" content="website" />
        <link rel="alternate" hrefLang="en" href="https://www.frontpagestudio.it/en/journal" />
        <link rel="alternate" hrefLang="it" href="https://www.frontpagestudio.it/journal" />
        <link rel="alternate" hrefLang="x-default" href="https://www.frontpagestudio.it/journal" />
      </Head>
      <SchemaOrg
        type="webpage"
        data={{
          title: "Journal | Frontpage Studio",
          description: "Real wedding stories and refined advice from the world of wedding photography.",
          url: "https://www.frontpagestudio.it/en/journal"
        }}
      />
      <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
        <Navbar />
        <main className="pt-20">
          <section className="relative overflow-hidden px-4 pb-10 pt-28 md:px-8 lg:px-16">
            <div className="mx-auto max-w-6xl">
              <div className="flex flex-wrap gap-3 border-b border-white/10 pb-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-full border px-5 py-3 text-sm uppercase tracking-[0.24em] transition-all ${
                      activeTab === tab.id
                        ? "border-amber-500 bg-amber-500 text-black"
                        : "border-white/10 bg-white/[0.03] text-stone-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="px-4 pb-20 md:px-8 lg:px-16">
            <div className="mx-auto max-w-6xl">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-center py-24"
                  >
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
                  </motion.div>
                ) : visiblePosts.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-24 text-center text-stone-500"
                  >
                    No articles available in this section yet.
                  </motion.div>
                ) : activeTab === "storie" ? (
                  <motion.div
                    key="stories"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.35 }}
                    className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12"
                  >
                    {visiblePosts.map((post) => (
                      <JournalCard
                        key={post.id}
                        post={post}
                        categoryLabel="Stories"
                        onClick={() => router.push(`/en/journal/${post.slug}`)}
                      />
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="guides"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.35 }}
                    className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12"
                  >
                    {visiblePosts.map((post) => (
                      <JournalCard
                        key={post.id}
                        post={post}
                        categoryLabel="Advice"
                        onClick={() => router.push(`/en/journal/${post.slug}`)}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          <section className="bg-gradient-to-b from-transparent to-black/20 px-4 py-20 md:px-8 lg:px-16">
            <div className="mx-auto max-w-4xl text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <p className="mb-4 text-sm uppercase tracking-[0.3em] text-amber-500">
                  Contact
                </p>
                <h2 className="font-serif text-4xl md:text-6xl">
                  Let&apos;s talk about you
                </h2>
                <p className="mx-auto mt-6 max-w-xl text-stone-400">
                  Let&apos;s get to know each other. Send me a message to book a private call.
                </p>
                <a
                  href="https://wa.me/393755906426?text=Hi Federico, I read your Journal and would like to book a private call."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#25D366] px-8 py-4 text-white transition-all hover:scale-105 hover:bg-[#128C7E]"
                >
                  <MessageCircle className="h-5 w-5" />
                  Send me a message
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