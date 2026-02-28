import { Toaster } from "@/components/ui/toaster";
import { CookieConsent } from "@/components/CookieConsent";
import Script from 'next/script'
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { useState, useEffect } from "react";

export default function App({ Component, pageProps }: AppProps) {
  const [consentGiven, setConsentGiven] = useState(false);

  // Controlliamo il consenso al caricamento
  useEffect(() => {
    const storedConsent = localStorage.getItem("cookie-consent");
    if (storedConsent === "accepted") {
      setConsentGiven(true);
    }
  }, []);

  const handleConsentUpdate = (consent: "accepted" | "declined") => {
    setConsentGiven(consent === "accepted");
  };

  return (
    <>
      {consentGiven && (
        <>
            {/* Google Analytics 4 - Caricato solo dopo consenso */}
            <Script
                id="google-analytics-4"
                src="https://www.googletagmanager.com/gtag/js?id=G-H6B6XJ869C"
                strategy="afterInteractive"
            />
            <Script
                id="google-analytics-4-inline"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', 'G-H6B6XJ869C', {
                        page_path: window.location.pathname,
                        anonymize_ip: true
                    });`
                }}
            />
            
            {/* Microsoft Clarity - Caricato solo dopo consenso */}
            <Script
                id="microsoft-clarity"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `(function(c,l,a,r,i,t,y){
                        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                    })(window, document, "clarity", "script", "vmnpp7ohp3");`
                }}
            />
        </>
      )}

      <Component {...pageProps} />
      <CookieConsent onConsentUpdate={handleConsentUpdate} />
      <Toaster />
    </>
  );
}
