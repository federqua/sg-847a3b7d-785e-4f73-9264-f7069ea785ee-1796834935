import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <>
      <Head>
        <title>Frontpage Studio | Wedding Photography</title>
        <meta name="description" content="Fotografia di matrimonio elegante e senza tempo." />
      </Head>

      <Navbar variant="transparent" />

      <main className="min-h-screen bg-white">
        <section className="relative h-screen w-full overflow-hidden flex items-center justify-center">
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: "url('https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop')",
            }}
          >
            <div className="absolute inset-0 bg-black/20" />
          </div>

          <div className="relative z-10 text-center text-white px-4">
            <h2 className="text-xs tracking-widest uppercase mb-8 font-sans font-medium opacity-80">
              Wedding Photographer
            </h2>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif tracking-tight mb-8">
              Timeless Elegance
            </h1>
            <p className="max-w-xl mx-auto text-white/90 font-light text-base md:text-lg mb-12 leading-relaxed font-serif italic opacity-90">
              Catturare l'invisibile, preservare l'emozione, raccontare la vostra storia con silenziosa bellezza.
            </p>
            
            <Button 
              variant="outline" 
              className="bg-transparent text-white border-white/50 hover:border-white hover:bg-white hover:text-black rounded-none px-10 py-6 text-xs tracking-widest uppercase transition-all duration-500"
            >
              Esplora il Portfolio
            </Button>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-white/50 hover:text-white transition-colors cursor-pointer">
            <ArrowDown className="w-5 h-5" />
          </div>
        </section>

        <section className="py-32 px-6 bg-white">
          <div className="container mx-auto max-w-4xl text-center">
            <span className="text-stone-400 text-xs tracking-widest uppercase block mb-6">
              La Filosofia
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-stone-900 leading-tight mb-10">
              Non fotografo solo come appari, <br/>
              <span className="italic text-stone-500 font-light">ma come ti senti.</span>
            </h2>
            <div className="w-12 h-px bg-stone-200 mx-auto mb-10"></div>
            <p className="text-stone-600 font-sans leading-loose text-base md:text-lg font-light max-w-2xl mx-auto">
              Credo in una fotografia che sopravvive alle mode. Immagini che i vostri figli guarderanno tra vent'anni sentendo la stessa emozione di oggi. Il mio approccio è discreto, editoriale, attento ai dettagli che rendono unico il vostro matrimonio.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-0">
          <div className="h-[70vh] bg-stone-100 relative overflow-hidden group cursor-pointer">
             <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[1500ms] ease-out group-hover:scale-105" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1511285560982-1356c11d4606?q=80&w=2070&auto=format&fit=crop')" }} />
             <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500" />
             <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-serif text-4xl italic opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-700">Portfolio</span>
             </div>
          </div>
          <div className="h-[70vh] bg-stone-100 relative overflow-hidden group cursor-pointer">
             <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[1500ms] ease-out group-hover:scale-105" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=2070&auto=format&fit=crop')" }} />
             <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500" />
             <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-serif text-4xl italic opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-700">Real Weddings</span>
             </div>
          </div>
        </section>
        
        <footer className="bg-white py-12 border-t border-stone-100">
            <div className="container mx-auto text-center">
                <p className="font-serif text-stone-900 text-xl mb-4">Frontpage Studio</p>
                <div className="flex justify-center gap-6 mb-8 text-xs tracking-widest uppercase text-stone-500">
                    <a href="#" className="hover:text-black transition-colors">Instagram</a>
                    <a href="#" className="hover:text-black transition-colors">Vimeo</a>
                    <a href="#" className="hover:text-black transition-colors">Contact</a>
                </div>
                <p className="text-stone-400 text-xs">© 2026 Frontpage Studio. All rights reserved.</p>
            </div>
        </footer>
      </main>
    </>
  );
}