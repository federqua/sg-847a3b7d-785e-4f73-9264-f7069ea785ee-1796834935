import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { cn } from "@/lib/utils";

export default function ChiSono() {
  return (
    <>
      <Head>
        <title>Chi Sono | Federqua - Frontpage Studio</title>
        <meta name="description" content="Federqua - Frontpage Studio. Fotografia di matrimonio con un approccio editoriale e senza tempo." />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-white pt-32 pb-20">
        <section className="container mx-auto px-6 mb-24">
          <div className="flex flex-col md:flex-row gap-16 items-start">
            <div className="w-full md:w-1/2 relative aspect-[3/4] overflow-hidden">
               {/* Placeholder per la foto del fotografo */}
               <div 
                 className="absolute inset-0 bg-cover bg-center grayscale hover:grayscale-0 transition-all duration-1000 ease-out"
                 style={{ backgroundImage: "url('https://images.unsplash.com/photo-1554048612-387768052bf7?q=80&w=2070&auto=format&fit=crop')" }}
               />
            </div>
            
            <div className="w-full md:w-1/2 pt-10">
              <span className="text-stone-400 text-xs tracking-widest uppercase block mb-6">
                The Photographer
              </span>
              <h1 className="text-4xl md:text-6xl font-serif text-stone-900 leading-tight mb-10">
                Federqua <br/> 
                <span className="italic text-stone-500 font-light text-3xl md:text-5xl">Frontpage Studio</span>
              </h1>
              
              <div className="space-y-6 text-stone-600 font-sans font-light leading-relaxed text-lg">
                <p>
                  Benvenuti in Frontpage Studio. Sono un fotografo specializzato nel catturare la bellezza autentica e spontanea dei matrimoni.
                </p>
                <p>
                  Il mio approccio è guidato dalla ricerca dell'eleganza senza tempo. Non seguo le tendenze passeggere, ma cerco quella qualità classica che renderà le vostre foto rilevanti anche tra cinquant'anni.
                </p>
                <p>
                  Credo nella discrezione. I momenti migliori accadono quando nessuno sa di essere osservato. È lì che risiede la vera emozione, il vero racconto della vostra giornata.
                </p>
              </div>

              <div className="mt-16 border-l-2 border-stone-200 pl-8">
                <p className="font-serif italic text-2xl text-stone-800 leading-relaxed">
                  "La fotografia è l'arte di fermare il tempo, rendendo eterno ciò che dura solo un istante."
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-stone-50 py-24 px-6">
          <div className="container mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-serif mb-12">Il mio Metodo</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="text-center">
                <h3 className="font-serif text-xl mb-4 italic">Editoriale</h3>
                <p className="text-stone-500 font-light text-sm leading-loose">
                  Curo ogni scatto come se fosse destinato alla copertina di una rivista, con attenzione maniacale alla composizione e alla luce.
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-serif text-xl mb-4 italic">Documentaristico</h3>
                <p className="text-stone-500 font-light text-sm leading-loose">
                  Racconto la storia così come accade, senza interruzioni o pose forzate, preservando la naturalezza degli eventi.
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-serif text-xl mb-4 italic">Emotivo</h3>
                <p className="text-stone-500 font-light text-sm leading-loose">
                  La tecnica è nulla senza il cuore. Cerco le connessioni, gli sguardi, le lacrime di gioia e i sorrisi nascosti.
                </p>
              </div>
            </div>
          </div>
        </section>

        <footer className="bg-white pt-24 pb-12 border-t border-stone-100 mt-12">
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