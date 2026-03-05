import { useRouter } from "next/router";
import { translations } from "@/locales/translations";

export function useLocale() {
  const router = useRouter();
  
  // Rilevamento manuale basato sul percorso URL
  // Se l'URL inizia con /en, siamo in inglese
  const isEn = router.asPath.startsWith("/en");
  const locale = isEn ? "en" : "it";
  const t = translations[locale];

  // Funzione per generare il link all'altra lingua
  const getToggleLink = () => {
    const currentPath = router.asPath;
    
    if (isEn) {
      // Da EN a IT: Rimuovi /en
      // Esempio: /en/contatti -> /contatti
      const newPath = currentPath.replace(/^\/en/, "");
      return newPath || "/";
    } else {
      // Da IT a EN: Aggiungi /en
      // Esempio: /contatti -> /en/contatti
      return `/en${currentPath === "/" ? "" : currentPath}`;
    }
  };

  const getLocalizedHref = (path: string) => {
    return isEn ? `/en${path}` : path;
  };

  return { locale, t, isEn, getToggleLink, getLocalizedHref };
}