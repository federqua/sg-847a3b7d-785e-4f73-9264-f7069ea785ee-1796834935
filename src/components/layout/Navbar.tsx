import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { cn } from "@/lib/utils";
import { Menu, X, Globe } from "lucide-react";
import { translations } from "@/locales/translations";

interface NavbarProps {
  variant?: "transparent" | "solid";
}

export function Navbar({ variant = "solid" }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const { locale, asPath } = router;
  const t = translations[locale as keyof typeof translations] || translations.it;

  const navItems = [
    { name: t.nav.chiSono, href: "/chi-sono" },
    { name: t.nav.portfolio, href: "/portfolio" },
    { name: t.nav.film, href: "/film" },
    { name: t.nav.party, href: "/party" },
    { name: t.nav.journal, href: "/blog" },
    { name: t.nav.contatti, href: "/contatti" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Determine text color: dark text when solid, scrolled, or mobile menu is open
  const isDarkText = variant === "solid" || isScrolled || mobileMenuOpen;

  const toggleLanguage = () => {
    const newLocale = locale === "it" ? "en" : "it";
    router.push(asPath, asPath, { locale: newLocale });
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-700 ease-in-out",
          isScrolled || variant === "solid" ? "bg-white/95 backdrop-blur-sm py-4 shadow-sm" : "bg-transparent py-8"
        )}
      >
        <div className="container mx-auto px-6 flex justify-between items-center">
          <Link href="/" className="z-50 relative group">
            <span className={cn(
              "font-serif text-2xl tracking-widest font-medium uppercase transition-colors duration-500",
              isDarkText ? "text-stone-900" : "text-white"
            )}>
              Frontpage Studio
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <nav className="flex gap-8 items-center">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-xs tracking-widest uppercase font-medium transition-all duration-500 relative group",
                    isDarkText ? "text-stone-800 hover:text-black" : "text-white/90 hover:text-white"
                  )}
                >
                  {item.name}
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-px bg-current transition-all duration-500 ease-out group-hover:w-full opacity-50" />
                </Link>
              ))}
            </nav>

            <button
              onClick={toggleLanguage}
              className={cn(
                "text-xs tracking-widest uppercase font-medium border px-2 py-1 transition-all duration-300 hover:bg-white/10",
                isDarkText ? "border-stone-300 text-stone-800" : "border-white/30 text-white"
              )}
            >
              {locale === "it" ? "EN" : "IT"}
            </button>
          </div>

          <div className="md:hidden z-50 flex items-center gap-4">
            <button
              onClick={toggleLanguage}
              className={cn(
                "text-xs tracking-widest uppercase font-bold",
                isDarkText ? "text-stone-900" : "text-white"
              )}
            >
              {locale === "it" ? "EN" : "IT"}
            </button>

            <button
              className="p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-stone-900" />
              ) : (
                <Menu className={cn("w-6 h-6", isDarkText ? "text-stone-900" : "text-white")} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div 
        className={cn(
          "fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 transition-all duration-500 ease-in-out md:hidden",
          "bg-white shadow-2xl",
          mobileMenuOpen ? "opacity-100 visible pointer-events-auto" : "opacity-0 invisible pointer-events-none"
        )}
        onClick={() => setMobileMenuOpen(false)}
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={(e) => e.stopPropagation()}
            className="font-serif text-4xl text-stone-900 hover:italic transition-all duration-300"
          >
            {item.name}
          </Link>
        ))}
      </div>
    </>
  );
}