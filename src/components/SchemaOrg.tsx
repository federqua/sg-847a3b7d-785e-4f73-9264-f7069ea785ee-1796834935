import Head from "next/head";

interface SchemaOrgProps {
  type: "organization" | "localbusiness" | "article" | "webpage";
  data?: Record<string, any>;
}

const organizationSchema = {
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
  ],
  "sameAs": []
};

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Frontpage Studio - Federico Quagliuolo",
  "image": "https://www.frontpagestudio.it/og-image.png",
  "url": "https://www.frontpagestudio.it",
  "telephone": "+393755906426",
  "priceRange": "€€-€€€",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Avellino",
    "addressRegion": "Campania",
    "addressCountry": "IT"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 40.9142,
    "longitude": 14.7681
  },
  "areaServed": [
    { "@type": "Place", "name": "Irpinia" },
    { "@type": "Place", "name": "Avellino" },
    { "@type": "Place", "name": "Napoli" },
    { "@type": "Place", "name": "Caserta" },
    { "@type": "Place", "name": "Salerno" },
    { "@type": "Place", "name": "Benevento" },
    { "@type": "Place", "name": "Costiera Amalfitana" },
    { "@type": "Place", "name": "Capri" }
  ],
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    "opens": "00:00",
    "closes": "23:59"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Servizi Fotografici",
    "itemListElement": [
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Fotografia Matrimonio" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Wedding Film" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Fotografia Eventi" } },
      { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Proposal Photography" } }
    ]
  }
};

export function SchemaOrg({ type, data }: SchemaOrgProps) {
  let schema: Record<string, any> = {};

  if (type === "organization") {
    schema = organizationSchema;
  } else if (type === "localbusiness") {
    schema = localBusinessSchema;
  } else if (type === "article" && data) {
    schema = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": data.title,
      "description": data.excerpt || data.meta_description,
      "image": data.cover_image,
      "datePublished": data.published_at || data.created_at,
      "dateModified": data.updated_at,
      "author": {
        "@type": "Person",
        "name": "Federico Quagliuolo",
        "url": "https://www.frontpagestudio.it/chi-sono"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Frontpage Studio",
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.frontpagestudio.it/og-image.png"
        }
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `https://www.frontpagestudio.it/journal/${data.slug}`
      }
    };
  } else if (type === "webpage" && data) {
    schema = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": data.title,
      "description": data.description,
      "url": data.url,
      "publisher": {
        "@type": "Organization",
        "name": "Frontpage Studio",
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.frontpagestudio.it/og-image.png"
        }
      }
    };
  }

  return (
    <Head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </Head>
  );
}