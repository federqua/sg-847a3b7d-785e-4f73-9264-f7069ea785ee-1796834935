import Head from "next/head";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";

// Blog temporaneamente disabilitato - in sviluppo
export default function BlogIndex() {
  return (
    <>
      <Head>
        <title>Blog | Frontpage Studio</title>
        <meta name="description" content="Articoli e storie dal mondo del wedding photography" />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-serif text-4xl md:text-5xl mb-6">Blog</h1>
            <p className="text-stone-500 text-lg mb-8">
              Sezione in sviluppo. Presto troverai qui articoli e storie dal mondo del wedding photography.
            </p>
            <Link 
              href="/" 
              className="inline-block text-sm tracking-widest uppercase text-stone-500 hover:text-black transition-colors border-b border-stone-300 pb-1"
            >
              Torna alla Home
            </Link>
          </motion.div>
        </div>
      </main>
    </>
  );
}