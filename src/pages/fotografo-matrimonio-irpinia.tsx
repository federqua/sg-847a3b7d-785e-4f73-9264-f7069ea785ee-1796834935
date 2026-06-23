import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Head from "next/head";
import { SchemaOrg } from "@/components/SchemaOrg";
import { motion } from "framer-motion";

export default function FotografoMatrimonioIrpinia() {
  return (
    <>
      <Head>
        <title>Fotografo Matrimonio Irpinia | Frontpage Studio</title>
        <meta name="description" content="Fotografo di matrimonio in Irpinia e provincia di Avellino. Wedding photojournalism nelle masserie, borghi e location più belle dell'Irpinia. Frontpage Studio di Federico Quagliuolo." />
        <link rel="canonical" href="https://www.frontpagestudio.it/fotografo-matrimonio-irpinia" />
        <meta property="og:title" content="Fotografo Matrimonio Irpinia | Frontpage Studio" />
        <meta property="og:description" content="Fotografo di matrimonio in Irpinia e provincia di Avellino. Wedding photojournalism nelle masserie, borghi e location più belle dell'Irpinia." />
        <meta property="og:url" content="https://www.frontpagestudio.it/fotografo-matrimonio-irpinia" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1774650754209-lq4ool.webp" />
        <link rel="alternate" hrefLang="it" href="https://www.frontpagestudio.it/fotografo-matrimonio-irpinia" />
      </Head>
      <SchemaOrg type="localbusiness" />

      <Navbar />

      <main className="bg-white">
        {/* SEZIONE 1 — Hero */}
        <section className="relative h-screen w-full overflow-hidden flex items-center justify-center">
          <div className="absolute inset-0">
            <img
              src="https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1774650754209-lq4ool.webp"
              alt="Fotografo matrimonio Irpinia - reportage in masseria"
              className="w-full h-full object-cover"
              loading="eager"
            />
            <div className="absolute inset-0 bg-black/40" />
          </div>
          
          <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              <span className="text-xs tracking-[0.3em] uppercase block mb-6 text-white/80">
                Irpinia · Campania
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif tracking-tight mb-6">
                Fotografo di Matrimonio in Irpinia
              </h1>
              <p className="text-lg md:text-xl font-light mb-10 max-w-2xl mx-auto text-white/90">
                Wedding photojournalism nelle masserie e nei borghi più belli della provincia di Avellino
              </p>
              <Link href="/contatti">
                <Button 
                  variant="outline" 
                  className="group bg-transparent text-white border-white/50 hover:border-white hover:bg-white hover:text-black rounded-none px-10 py-6 text-xs tracking-widest uppercase transition-all duration-500"
                >
                  <span className="flex items-center gap-2">
                    Richiedi disponibilità
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* SEZIONE 2 — Testo introduttivo */}
        <section className="py-32 px-6 bg-white">
          <div className="max-w-[680px] mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-6 text-stone-600 font-light leading-relaxed text-base md:text-lg text-center"
            >
              <p>
                L'Irpinia è una delle terre più fotogeniche e meno raccontate della Campania. <Link href="/portfolio" className="text-stone-900 underline hover:no-underline">Masserie storiche</Link> immerse nei vigneti dell'Aglianico, <Link href="/portfolio" className="text-stone-900 underline hover:no-underline">borghi medievali</Link> arroccati sulle colline, luci dorate che cambiano stagione per stagione: ogni matrimonio in provincia di Avellino porta con sé un'identità visiva che non si trova altrove.
              </p>
              <p>
                Fotografo di matrimonio in Irpinia da oltre dieci anni, ho documentato cerimonie nelle location più belle della provincia — da Grottaminarda a Nusco, da Montella a Gesualdo — con lo stesso approccio che mi ha formato come <Link href="/chi-sono" className="text-stone-900 underline hover:no-underline">fotoreporter</Link>: nessuna posa forzata, solo il racconto autentico del giorno più importante della vostra vita.
              </p>
              <p>
                Il <Link href="/chi-sono" className="text-stone-900 underline hover:no-underline font-medium">Metodo Frontpage</Link> — zero improvvisazione, <Link href="/contatti" className="text-stone-900 underline hover:no-underline">consegna garantita in 60 giorni</Link> — nasce proprio qui, in questa terra che conosco centimetro per centimetro.
              </p>
            </motion.div>
          </div>
        </section>

        {/* SEZIONE 3 — Griglia foto */}
        <section className="py-16 px-6 bg-stone-50">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="aspect-[3/4] overflow-hidden"
              >
                <img
                  src="https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1774650754209-lq4ool.webp"
                  alt="Wedding reportage Irpinia"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="aspect-[3/4] overflow-hidden"
              >
                <img
                  src="https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1774650766341-op18l.webp"
                  alt="Wedding reportage Irpinia"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="aspect-[3/4] overflow-hidden"
              >
                <img
                  src="https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-alessia-e-rene-gallery/1772026441916-famyw.webp"
                  alt="Wedding reportage Irpinia"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
              </motion.div>
            </div>
          </div>
        </section>

        {/* SEZIONE 4 — Blocco differenziante */}
        <section className="py-32 px-6 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="space-y-6"
              >
                <h2 className="text-3xl md:text-4xl font-serif text-stone-900">
                  Perché scegliere un fotografo irpino
                </h2>
                <div className="space-y-4 text-stone-600 font-light leading-relaxed">
                  <p>
                    Conoscere il territorio cambia tutto. So come cambia la luce in una masseria alle 17:00 di agosto, conosco le sagrestie delle chiese di Avellino, so dove fermarmi dieci minuti prima che arrivi il tramonto sulle colline di Nusco. Non arrivo con un piano generico: arrivo con un piano tuo.
                  </p>
                </div>
                <Link 
                  href="/chi-sono" 
                  className="inline-flex items-center gap-2 text-stone-900 text-sm tracking-widest uppercase hover:gap-3 transition-all duration-300"
                >
                  Scopri il Metodo Frontpage
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="aspect-[4/5] overflow-hidden"
              >
                <img
                  src="https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1772549773962-utkd8t.webp"
                  alt="Matrimonio in provincia di Avellino - Frontpage Studio"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </motion.div>
            </div>
          </div>
        </section>

        {/* SEZIONE 5 — Portfolio CTA */}
        <section className="py-32 px-6 bg-stone-900 text-white">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <h2 className="text-3xl md:text-4xl font-serif">
                Guarda i matrimoni irpini nel portfolio
              </h2>
              <p className="text-stone-400 font-light text-lg max-w-2xl mx-auto">
                Ogni storia è unica. Sfoglia i wedding reportage dalla provincia di Avellino.
              </p>
              <Link href="/portfolio">
                <Button 
                  variant="outline" 
                  className="group bg-transparent text-white border-white/50 hover:border-white hover:bg-white hover:text-stone-900 rounded-none px-10 py-6 text-xs tracking-widest uppercase transition-all duration-500 mt-8"
                >
                  <span className="flex items-center gap-2">
                    Vai al Portfolio
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* SEZIONE 6 — Contatti */}
        <section className="py-32 px-6 bg-white">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-6 mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-serif text-stone-900">
                Raccontami il tuo matrimonio in Irpinia
              </h2>
              <p className="text-stone-600 font-light text-lg max-w-2xl mx-auto">
                Hai già scelto la location? Stai ancora cercando il posto perfetto? Parlami del tuo progetto e ti risponderò entro 24 ore.
              </p>
            </motion.div>
            <Link href="/contatti">
              <Button 
                className="bg-stone-900 text-white hover:bg-stone-800 rounded-none px-10 py-6 text-xs tracking-widest uppercase transition-all duration-500"
              >
                <span className="flex items-center gap-2">
                  Richiedi disponibilità
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}