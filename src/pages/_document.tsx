import { Html, Head, Main, NextScript } from "next/document";
import { SEOElements } from "@/components/SEO";

export default function Document() {
  return (
    <Html>
      <Head>
        <SEOElements />
        <link rel="manifest" href="/manifest.json" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Frontpage Studio",
              "alternateName": "Federico Quagliuolo",
              "url": "https://www.frontpagestudio.it",
              "logo": "https://www.frontpagestudio.it/og-image.png",
              "description": "Fotografo di matrimonio in Irpinia e Campania. Wedding photojournalism nelle masserie e nei borghi più belli della provincia di Avellino.",
              "founder": {
                "@type": "Person",
                "name": "Federico Quagliuolo",
                "jobTitle": "Fotografo di Matrimonio"
              },
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Avellino",
                "addressRegion": "Campania",
                "addressCountry": "IT"
              },
              "areaServed": [
                { "@type": "Place", "name": "Avellino" },
                { "@type": "Place", "name": "Napoli" },
                { "@type": "Place", "name": "Caserta" },
                { "@type": "Place", "name": "Salerno" },
                { "@type": "Place", "name": "Benevento" },
                { "@type": "Place", "name": "Costiera Amalfitana" },
                { "@type": "Place", "name": "Capri" }
              ]
            })
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}