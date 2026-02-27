import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { Camera, Utensils, Users, Sparkles, Music, Image, BookHeart, Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";

const sections = [
  {
    id: "buffet",
    title: "Buffet e dettagli del locale",
    icon: Utensils,
    description: "Tutte le emozioni ci fanno perdere spesso i colori dei dettagli che contano. E, quando vogliamo raccontare ai nostri amici quant'era buono questo o quel piatto, ci ritroviamo con qualche foto del cellulare. Ma come, il fotografo non dovrebbe pensare solo alla festa? Anche questi dettagli sono centrali nella festa.",
    images: [
      "https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80"
    ]
  },
  {
    id: "set",
    title: "Un set bellissimo",
    icon: Camera,
    description: "Prendiamoci il nostro tempo. Mezz'ora prima dell'inizio della festa scattiamo qualche foto senza pose stucchevoli. Prendiamo anche la famiglia, i fratelli e i migliori amici: ricordiamo un bel tramonto, un momento speciale o un angolo incantevole prima dell'inizio della festa: un giorno amerai guardarti con quel vestito o con quelle persone accanto a te.",
    images: [
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80",
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80"
    ]
  },
  {
    id: "ingresso",
    title: "L'inizio e l'ingresso",
    icon: Sparkles,
    description: "Anche qui dipende dai locali e dal festeggiato: alcuni lo desiderano con fuochi d'artificio e ingressi scenici, altri invece preferiscono cominciare la festa sin da subito, senza essere annunciati. Vediamo qualche ingresso insieme.",
    images: [
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&q=80",
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80"
    ]
  },
  {
    id: "ballo",
    title: "Balliamo!",
    icon: Music,
    description: "Adesso la festa va nel suo momento più bello: hai chiamato un dj oppure musica dal vivo? Sarò al centro della scena, presente ma senza mai dar fastidio.",
    images: [
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80",
      "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&q=80",
      "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=800&q=80"
    ]
  },
  {
    id: "polaroid",
    title: "Le polaroid e le stampe",
    icon: Image,
    description: "Le amano tutti, le vogliono tutti. Le polaroid sono il ricordo reale della festa. Che siano con la macchina instax o con le stampe in una cornicetta, sono tutte lì per te. Le distribuiamo ai ragazzi.",
    images: [
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80",
      "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=800&q=80",
      "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800&q=80"
    ]
  },
  {
    id: "album",
    title: "Gli album",
    icon: BookHeart,
    description: "I ricordi non lasciarli in digitale, falli tuoi. Un album semplice, pratico e dalle dimensioni discrete per ricordare la tua festa è ideale. Ma se hai idee diverse, possiamo personalizzarlo come vuoi.",
    images: [
      "https://images.unsplash.com/photo-1544148103-0773bf10d330?w=800&q=80",
      "https://images.unsplash.com/photo-1512474932049-78ac69ede12c?w=800&q=80",
      "https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?w=800&q=80"
    ]
  }
];

export default function PartyPortfolio() {
  return (
    <>
      <Head>
        <title>Portfolio Feste e Party | Fotografo Eventi Napoli - Federqua</title>
        <meta name="description" content="Portfolio completo delle feste fotografate: diciottesimi, comunioni, battesimi e party. Servizio professionale a Napoli e Campania con polaroid, stampe e album." />
        <meta name="keywords" content="fotografo feste Napoli, fotografo diciottesimo, fotografo battesimo, fotografo comunione, polaroid feste, album foto party" />
      </Head>

      <Navbar variant="solid" />

      <main className="min-h-screen bg-white">
        {/* HERO */}
        <section className="relative h-[70vh] w-full overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1920&q=80" 
              alt="Portfolio feste e party"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50" />
          </div>
          
          <div className="relative z-10 h-full flex items-center justify-center text-center text-white px-4">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs md:text-sm tracking-[0.3em] uppercase mb-6 text-white/80"
              >
                Portfolio Completo
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="font-serif text-4xl md:text-6xl lg:text-7xl mb-6"
              >
                Le tue feste,<br />i tuoi ricordi
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed"
              >
                Non tutti amano farsi tante foto. Ma tutti amiamo avere bei ricordi delle nostre giornate più importanti. Ecco perché è importante sapersi affidare ai professionisti giusti.
              </motion.p>
            </div>
          </div>
        </section>

        {/* INTRO SEO */}
        <section className="py-20 md:py-32 px-6 bg-stone-50">
          <div className="container mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="font-serif text-3xl md:text-4xl mb-8 text-stone-900">
                Oltre 1000 feste in 16 anni
              </h2>
              <p className="text-stone-600 text-lg leading-relaxed mb-6">
                Ho all'attivo più di mille feste in 16 anni di lavoro fra Napoli e tutta la Campania. Mi tengo sempre aggiornato su tutti i trend del momento ed è per questo che ti garantisco un <strong>servizio di qualità e affidabilità impareggiabile</strong>.
              </p>
              <p className="text-stone-500 italic">
                Scegli il momento che vuoi scoprire:
              </p>
            </motion.div>
          </div>
        </section>

        {/* SEZIONI DETTAGLIATE */}
        {sections.map((section, index) => {
          const IconComponent = section.icon;
          const isEven = index % 2 === 0;
          
          return (
            <section 
              key={section.id} 
              id={section.id}
              className={`py-20 md:py-32 px-6 ${isEven ? 'bg-white' : 'bg-stone-50'}`}
            >
              <div className="container mx-auto max-w-6xl">
                <div className={`grid md:grid-cols-2 gap-12 items-center ${isEven ? '' : 'md:grid-flow-dense'}`}>
                  {/* Testo */}
                  <motion.div
                    initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className={isEven ? '' : 'md:col-start-2'}
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-stone-900 text-white flex items-center justify-center">
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <h2 className="font-serif text-3xl md:text-4xl text-stone-900">
                        {section.title}
                      </h2>
                    </div>
                    <p className="text-stone-600 text-lg leading-relaxed">
                      {section.description}
                    </p>
                  </motion.div>

                  {/* Immagini */}
                  <motion.div
                    initial={{ opacity: 0, x: isEven ? 30 : -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className={`grid grid-cols-2 gap-4 ${isEven ? '' : 'md:col-start-1 md:row-start-1'}`}
                  >
                    <div className="space-y-4">
                      <div className="aspect-[4/5] overflow-hidden">
                        <img 
                          src={section.images[0]} 
                          alt={`${section.title} - foto 1`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                      <div className="aspect-square overflow-hidden">
                        <img 
                          src={section.images[2]} 
                          alt={`${section.title} - foto 3`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                    </div>
                    <div className="pt-8">
                      <div className="aspect-[3/4] overflow-hidden">
                        <img 
                          src={section.images[1]} 
                          alt={`${section.title} - foto 2`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </section>
          );
        })}

        {/* CTA FINALE */}
        <section className="py-20 md:py-32 px-6 bg-stone-900 text-white">
          <div className="container mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="w-16 h-16 bg-white/10 flex items-center justify-center mx-auto mb-8">
                <Calendar className="w-8 h-8" />
              </div>
              <h2 className="font-serif text-4xl md:text-5xl mb-6">
                Blocca la data e contattami subito
              </h2>
              <p className="text-white/70 text-lg mb-10 max-w-2xl mx-auto">
                Disponibilità limitata per garantire la massima qualità. Prenota ora il tuo evento a Napoli o in tutta la Campania.
              </p>
              <Link 
                href="/contatti"
                className="inline-flex items-center gap-3 bg-white text-stone-900 px-10 py-5 text-xs tracking-[0.2em] uppercase hover:bg-stone-100 transition-colors"
              >
                Richiedi informazioni
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer semplice */}
      <footer className="bg-stone-950 text-white py-12">
        <div className="container mx-auto px-6 text-center">
          <p className="font-serif text-2xl mb-4">Frontpage Studio</p>
          <p className="text-stone-500 text-sm">© 2026 Federqua. Tutti i diritti riservati.</p>
        </div>
      </footer>
    </>
  );
}