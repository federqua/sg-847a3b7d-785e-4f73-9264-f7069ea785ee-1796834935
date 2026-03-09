import Link from "next/link";
import { useLocale } from "@/hooks/useLocale";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { t, getLocalizedHref } = useLocale();

  return (
    <footer className="bg-stone-950 text-white py-20 px-6">
      <div className="container mx-auto max-w-6xl">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <p className="font-serif text-3xl mb-6">Frontpage Studio</p>
            <p className="text-stone-400 font-light leading-relaxed max-w-sm">
              {t.footer.description}
            </p>
          </div>
          <div>
            <p className="text-xs tracking-widest uppercase text-stone-500 mb-6">{t.footer.menu}</p>
            <ul className="space-y-3">
              <li><Link href={getLocalizedHref("/chi-sono")} className="text-stone-400 hover:text-amber-500 transition-colors">{t.nav.chiSono}</Link></li>
              <li><Link href={getLocalizedHref("/portfolio")} className="text-stone-400 hover:text-amber-500 transition-colors">{t.nav.portfolio}</Link></li>
              <li><Link href={getLocalizedHref("/film")} className="text-stone-400 hover:text-amber-500 transition-colors">{t.nav.film}</Link></li>
              <li><Link href={getLocalizedHref("/party")} className="text-stone-400 hover:text-amber-500 transition-colors">{t.nav.party}</Link></li>
              <li><Link href={getLocalizedHref("/guida-album")} className="text-stone-400 hover:text-amber-500 transition-colors">{t.footer.albumGuide}</Link></li>
              <li><Link href={getLocalizedHref("/contatti")} className="text-stone-400 hover:text-amber-500 transition-colors">{t.nav.contatti}</Link></li>
              <li><Link href={getLocalizedHref("/cookie-policy")} className="text-stone-400 hover:text-amber-500 transition-colors">{t.footer.cookie}</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs tracking-widest uppercase text-stone-500 mb-6">{t.footer.legal}</p>
            <ul className="space-y-3">
              <li><Link href={getLocalizedHref("/cookie-policy")} className="text-stone-400 hover:text-white transition-colors">{t.footer.privacy}</Link></li>
              <li><Link href={getLocalizedHref("/login")} className="text-stone-400 hover:text-white transition-colors">{t.footer.reserved}</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-stone-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-stone-500">
          <div className="flex flex-col md:flex-row gap-1 md:gap-4 text-center md:text-left">
            <p>© {currentYear} {t.footer.copyrightOwner}.</p>
            <p>{t.footer.vat} 09318491215</p>
            <p>{t.footer.address}</p>
          </div>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link href={getLocalizedHref("/cookie-policy")} className="hover:text-stone-300 transition-colors">
              {t.footer.privacy}
            </Link>
            <a href="https://instagram.com/frontpage.studio/" target="_blank" rel="noopener noreferrer" className="hover:text-stone-300 transition-colors">
              Instagram
            </a>
            <a href="mailto:federico@frontpagestudio.it" className="hover:text-stone-300 transition-colors">
              Email
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}