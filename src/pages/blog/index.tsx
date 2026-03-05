import Head from "next/head";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { useLocale } from "@/hooks/useLocale";

// Blog temporaneamente disabilitato - in sviluppo
export default function BlogIndex() {
  const { t, getLocalizedHref } = useLocale();

  return (
    <>
      <Head>
        <title>{t.blog.metaTitle}</title>
        <meta name="description" content={t.blog.metaDesc} />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-serif text-4xl md:text-5xl mb-6">{t.blog.title}</h1>
            <p className="text-stone-500 text-lg mb-8">
              {t.blog.subtitle}
            </p>
            <Link 
              href={getLocalizedHref("/")} 
              className="inline-block text-sm tracking-widest uppercase text-stone-500 hover:text-black transition-colors border-b border-stone-300 pb-1"
            >
              {t.blog.backHome}
            </Link>
          </motion.div>
        </div>
      </main>
    </>
  );
}