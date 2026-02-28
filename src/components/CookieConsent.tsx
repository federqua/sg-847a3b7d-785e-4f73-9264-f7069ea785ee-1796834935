import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Cookie, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CookieConsentProps {
  onConsentUpdate?: (consent: "accepted" | "declined") => void;
}

export function CookieConsent({ onConsentUpdate }: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      // Show banner after a small delay for better UX
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    } else {
        // Se c'è già una scelta, comunichiamola subito all'app
        if (onConsentUpdate && (consent === "accepted" || consent === "declined")) {
            onConsentUpdate(consent as "accepted" | "declined");
        }
    }
  }, [onConsentUpdate]);

  const acceptCookies = () => {
    localStorage.setItem("cookie-consent", "accepted");
    setIsVisible(false);
    if (onConsentUpdate) onConsentUpdate("accepted");
  };

  const declineCookies = () => {
    localStorage.setItem("cookie-consent", "declined");
    setIsVisible(false);
    if (onConsentUpdate) onConsentUpdate("declined");
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.5, ease: "circOut" }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50"
        >
          <div className="bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border border-stone-200 dark:border-stone-800 p-6 shadow-2xl rounded-sm">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-stone-100 dark:bg-stone-800 rounded-full">
                  <Cookie className="w-5 h-5 text-stone-700 dark:text-stone-300" />
                </div>
                <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-white">
                  Rispetto della tua Privacy
                </h3>
              </div>
              <button 
                onClick={declineCookies}
                className="text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-sm text-stone-600 dark:text-stone-400 mb-6 leading-relaxed">
              Utilizziamo i cookie per migliorare la tua esperienza di navigazione, 
              mostrare contenuti personalizzati e analizzare il nostro traffico. 
              Cliccando su "Accetta tutto", acconsenti al nostro utilizzo dei cookie.
              <br />
              <Link href="/cookie-policy" className="underline hover:text-stone-900 dark:hover:text-white mt-1 inline-block">
                Leggi la Privacy & Cookie Policy
              </Link>
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline" 
                onClick={declineCookies}
                className="flex-1 border-stone-300 hover:bg-stone-100 text-stone-700"
              >
                Solo necessari
              </Button>
              <Button 
                onClick={acceptCookies}
                className="flex-1 bg-stone-900 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-200"
              >
                <ShieldCheck className="w-4 h-4 mr-2" />
                Accetta tutto
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}