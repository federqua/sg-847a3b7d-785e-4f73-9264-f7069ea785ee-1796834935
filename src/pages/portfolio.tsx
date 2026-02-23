import Head from "next/head";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { cn } from "@/lib/utils";

// Mock data per i progetti del portfolio
const portfolioItems = [
  {
    id: 1,
    slug: "matrimonio-toscana-luisa-marco",
    title: "Luisa & Marco",
    location: "Toscana, Val d'Orcia",
    category: "Wedding",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop"
  },
  {
    id: 2,
    slug: "elopement-venezia-sarah-john",
    title: "Sarah & John",
    location: "Venezia",
    category: "Elopement",
    image: "https://images.unsplash.com/photo-1511285560982-1356c11d4606?q=80&w=2070&auto=format&fit=crop"
  },
  {
    id: 3,
    slug: "matrimonio-costiera-elena-paolo",
    title: "Elena & Paolo",
    location: "Costiera Amalfitana",
    category: "Wedding",
    image: "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=2070&auto=format&fit=crop"
  },
  {
    id: 4,
    slug: "engagement-milano-chiara-luca",
    title: "Chiara & Luca",
    location: "Milano",
    category: "Engagement",
    image: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2070&auto=format&fit=crop"
  }
];

export default function Portfolio() {
  return (
    <>
      <Head>
        <title>Portfolio | Federqua - Frontpage Studio</title>
        <meta name="description" content="Portfolio matrimoni ed eventi esclusivi." />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-32 pb-20">
        <section className="container mx-auto px-6 mb-16 text-center">
            <span className="text-stone-400 text-xs tracking-widest uppercase block mb-4">
              Selected Works
            </span>
            <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-8">
              Storie d'Amore
            </h1>
            <p className="max-w-xl mx-auto text-stone-500 font-light font-sans">
              Una collezione di racconti visivi. Ogni matrimonio è un capitolo unico.
            </p>
        </section>

        <section className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {portfolioItems.map((item) => (
              <Link key={item.id} href={`/portfolio/${item.slug}`} className="group block">
                <div className="relative aspect-[3/2] overflow-hidden bg-stone-100 mb-6">
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                    style={{ backgroundImage: `url('${item.image}')` }}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
                </div>
                
                <div className="text-center">
                  <span className="text-stone-400 text-[10px] tracking-[0.2em] uppercase block mb-2">
                    {item.category} — {item.location}
                  </span>
                  <h3 className="font-serif text-2xl md:text-3xl text-stone-900 group-hover:italic transition-all duration-300">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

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