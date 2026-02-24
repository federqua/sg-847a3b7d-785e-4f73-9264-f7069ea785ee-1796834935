import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";

// Pagina articolo temporaneamente disabilitata - in sviluppo
export default function BlogPost() {
  const router = useRouter();
  const { slug } = router.query;

  return (
    <>
      <Head>
        <title>Articolo | Frontpage Studio</title>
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
            <h1 className="font-serif text-3xl mb-6">Articolo in arrivo</h1>
            <p className="text-stone-500 mb-8">
              Slug: {slug}
            </p>
            <p className="text-stone-500 mb-8">
              Questa sezione è in sviluppo. Gli articoli saranno disponibili prossimamente.
            </p>
            <Link 
              href="/blog" 
              className="inline-block text-sm tracking-widest uppercase text-stone-500 hover:text-black transition-colors border-b border-stone-300 pb-1"
            >
              ← Torna al Blog
            </Link>
          </motion.div>
        </div>
      </main>
    </>
  );
}