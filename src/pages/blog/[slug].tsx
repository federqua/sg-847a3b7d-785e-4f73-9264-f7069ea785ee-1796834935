import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { useLocale } from "@/hooks/useLocale";

// Pagina articolo temporaneamente disabilitata - in sviluppo
export default function BlogPost() {
  const router = useRouter();
  const { slug } = router.query;
  const { t, getLocalizedHref } = useLocale();

  return (
    <>
      <Head>
        <title>{t.blog.postTitle} | Frontpage Studio</title>
        <meta name="robots" content="noindex" />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-serif text-3xl mb-6">{t.blog.postTitle}</h1>
            <p className="text-stone-500 mb-8">
              {t.blog.postSlug} {slug}
            </p>
            <p className="text-stone-500 mb-8">
              {t.blog.postDesc}
            </p>
            <Link 
              href={getLocalizedHref("/blog")} 
              className="inline-block text-sm tracking-widest uppercase text-stone-500 hover:text-black transition-colors border-b border-stone-300 pb-1"
            >
              {t.blog.backBlog}
            </Link>
          </motion.div>
        </div>
      </main>
    </>
  );
}