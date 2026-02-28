import Link from "next/link";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-stone-950 text-white py-20 px-6">
      <div className="container mx-auto max-w-6xl">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <p className="font-serif text-3xl mb-6">Frontpage Studio</p>
            <p className="text-stone-400 font-light leading-relaxed max-w-sm">
              Fotografia di matrimonio con gli standard dell'istituzionale. Zero improvvisazione, massima affidabilità.
            </p>
          </div>
          <div>
            <p className="text-xs tracking-widest uppercase text-stone-500 mb-6">Menu</p>
            <ul className="space-y-3">
              <li><Link href="/chi-sono" className="text-stone-400 hover:text-white transition-colors">Chi Sono</Link></li>
              <li><Link href="/portfolio" className="text-stone-400 hover:text-white transition-colors">Portfolio</Link></li>
              <li><Link href="/film" className="text-stone-400 hover:text-white transition-colors">Film</Link></li>
              <li><Link href="/blog" className="text-stone-400 hover:text-white transition-colors">Journal</Link></li>
              <li><Link href="/contatti" className="text-stone-400 hover:text-white transition-colors">Contatti</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs tracking-widest uppercase text-stone-500 mb-6">Legal</p>
            <ul className="space-y-3">
              <li><Link href="/cookie-policy" className="text-stone-400 hover:text-white transition-colors">Privacy & Cookie Policy</Link></li>
              <li><Link href="/login" className="text-stone-400 hover:text-white transition-colors">Area Riservata</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-stone-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-stone-500">
          <div className="flex flex-col md:flex-row gap-1 md:gap-4 text-center md:text-left">
            <p>© {currentYear} Federico Norberto Quagliuolo.</p>
            <p>P.IVA 09318491215</p>
            <p>Vicolo I Conservatorio 18, 83100 Avellino</p>
          </div>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link href="/cookie-policy" className="hover:text-stone-300 transition-colors">
              Privacy & Cookie Policy
            </Link>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-stone-300 transition-colors">
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}