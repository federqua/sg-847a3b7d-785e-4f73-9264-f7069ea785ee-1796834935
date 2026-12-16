import type { QuoteLang } from "@/services/quoteService";

export interface QuoteReviewItem {
  quote: string;
  author: string;
}

const it = {
  musicOn: "Musica",
  musicOff: "Silenzio",
  diary: "The Frontpage Wedding Diary",
  motto: "Osservare · Raccontare · Conservare",
  forYou: "Una proposta pensata per",
  letterTitle: "Una lettera per voi",
  galleryTitle: "osservare raccontare conservare",
  aboutTitle: "About Us",
  aboutBody:
    "Sono narratore di professione, in ogni aspetto della mia vita. Ho documentato oltre 2.000 eventi fra Italia, Svizzera e Cina, passando dal Quirinale ai matrimoni privati. Nella vita privata, sono il fondatore di due progetti di promozione del territorio, fra i più seguiti in Italia. Raccontare storie è la mia vita, non solo un lavoro.",
  promiseTitle: "La Mia Promessa",
  promiseBody:
    "Non troverai un artista stravagante e tantomeno le solite foto di chi dice di fare reportage e poi ti mette in posa.",
  gallery2Title: "Immaginatevi qui",
  swipe: "Scorri",
  proposalTitle: "La vostra soluzione",
  customizeHint: "Potete modellare la soluzione: l'investimento si aggiorna mentre scegliete.",
  included: "Incluso",
  optional: "Facoltativo",
  total: "Investimento",
  reviewsEyebrow: "Testimonianze",
  reviewsTitle: "Dicono di me",
  reviews: [
    {
      quote:
        "Federico è, ancora prima che un ottimo professionista, una persona meravigliosa. Sa metterti a tuo agio e raccontare ogni dettaglio con i suoi occhi. Sceglietelo e lo scoprirete anche voi.",
      author: "Alessandra & Giovanni",
    },
    {
      quote:
        "Mi ha stupito rivedere me stessa in quelle foto rappresentata esattamente come mi sono sentita quel giorno, felice, una felicità che ha catturato in tutte le sue sfumature, con una discrezione che è forse lo strumento segreto di questo fotografo.",
      author: "Gretha & Andrea",
    },
    {
      quote:
        "Non è stato solo un fotografo, ma una presenza rassicurante che ha saputo farmi sorridere anche nei momenti di maggiore agitazione. Ha catturato ogni istante con discrezione e sensibilità: naturali, spontanee e autentiche.",
      author: "Rosa & David",
    },
    {
      quote:
        "Avevamo aspettative alte ma sono riuscite a superarle tutte. Le foto sono incredibili, roba da cinema! Flessibile con le nostre richieste, mai invasivo.",
      author: "Stefano & Laura",
    },
    {
      quote:
        "Ha centrato quello che volevamo: la luce, i colori, la spontaneità degli scatti. Abbiamo ripercorso tutta la giornata e ci è venuta voglia di rifarla.",
      author: "Daniele & Rosa",
    },
  ] as QuoteReviewItem[],
  accreditationsLabel: "Accreditamenti internazionali",
  depositTitle: "Confermaci subito e non perdere la data",
  balance: "Saldo residuo",
  countdownTitle: "Questa proposta resta riservata per voi per",
  days: "giorni",
  hours: "ore",
  minutes: "min",
  seconds: "sec",
  expiredTitle: "Questa proposta non è più riservata",
  expiredBody: "Scrivetemi pure: verificheremo insieme la disponibilità.",
  confirmedTitle: "Il nostro incarico è confermato",
  confirmedBody: "Grazie per la fiducia. Ci sentiamo presto per iniziare a raccontare la vostra storia.",
  checkoutTitle: "I nostri riferimenti",
  bankTransfer: "Bonifico bancario",
  holder: "Intestatario",
  reason: "Causale",
  reasonText: "Acconto matrimonio",
  copy: "Copia",
  copied: "Copiato",
  paypal: "Paga con PayPal",
  klarna: "Paga con Klarna",
  notify: "Ho effettuato il pagamento",
  notified: "Grazie. Verificherò l'accredito e vi scriverò a breve.",
  eventDate: "Matrimonio",
  notFound: "Questa proposta non è disponibile.",
  closing: "La serenità con cui vivrete quel giorno sarà il primo ricordo che porterete con voi. Il mio compito sarà conservarlo.",
};

export type QuoteCopy = typeof it;

const en: QuoteCopy = {
  musicOn: "Music",
  musicOff: "Silence",
  diary: "The Frontpage Wedding Diary",
  motto: "Observe · Tell · Preserve",
  forYou: "A proposal crafted for",
  letterTitle: "A letter for you",
  galleryTitle: "observe tell preserve",
  aboutTitle: "About Us",
  aboutBody:
    "I am a storyteller by profession, in every aspect of my life. I have documented over 2,000 events across Italy, Switzerland and China, from the Quirinale Presidential Palace to private weddings. In my private life, I am the founder of two cultural heritage projects among the most followed in Italy. Telling stories is my life, not just a job.",
  promiseTitle: "My Promise",
  promiseBody:
    "You won't find an extravagant artist, nor the usual photos of someone who claims to do reportage and then puts you in poses.",
  gallery2Title: "Picture yourselves here",
  swipe: "Swipe",
  proposalTitle: "Your solution",
  customizeHint: "You can shape this solution: the investment updates as you choose.",
  included: "Included",
  optional: "Optional",
  total: "Investment",
  reviewsEyebrow: "Testimonials",
  reviewsTitle: "Kind words",
  reviews: [
    {
      quote:
        "With great discretion and professionalism, they captured every special moment without ever being intrusive. Beautiful, natural, and spontaneous photos just as we wanted, delivered in less than a month.",
      author: "Carmen & Mike",
    },
    {
      quote:
        "Federico is, even before being an excellent professional, a wonderful person. He knows how to put you at ease and tell every detail through his eyes.",
      author: "Alessandra & Giovanni",
    },
    {
      quote:
        "I was amazed to see myself in those photos represented exactly as I felt that day — a happiness he captured in all its nuances, with a discretion that is perhaps his secret tool.",
      author: "Gretha & Andrea",
    },
    {
      quote:
        "We had high expectations and they exceeded them all. The photos are incredible, truly cinematic — flexible with our requests and never invasive.",
      author: "Stefano & Laura",
    },
    {
      quote:
        "He hit exactly what we wanted: the light, the tones, the spontaneity of the shots. Looking through the gallery made us want to live the whole day over again.",
      author: "Daniele & Rosa",
    },
  ],
  accreditationsLabel: "International accreditations",
  depositTitle: "Confirm now and secure your date",
  balance: "Remaining balance",
  countdownTitle: "This proposal remains reserved for you for",
  days: "days",
  hours: "hrs",
  minutes: "min",
  seconds: "sec",
  expiredTitle: "This proposal is no longer reserved",
  expiredBody: "Write to me: we will check availability together.",
  confirmedTitle: "Our collaboration is confirmed",
  confirmedBody: "Thank you for your trust. We will talk soon to start telling your story.",
  checkoutTitle: "Our details",
  bankTransfer: "Bank transfer",
  holder: "Account holder",
  reason: "Reference",
  reasonText: "Wedding deposit",
  copy: "Copy",
  copied: "Copied",
  paypal: "Pay with PayPal",
  klarna: "Pay with Klarna",
  notify: "I have completed the payment",
  notified: "Thank you. I will check the transfer and write to you shortly.",
  eventDate: "Wedding",
  notFound: "This proposal is not available.",
  closing: "The serenity with which you will live that day will be the first memory you carry with you. My task will be to preserve it.",
};

export const quoteCopy: Record<QuoteLang, QuoteCopy> = { it, en };

export function formatEuro(value: number, lang: QuoteLang): string {
  return new Intl.NumberFormat(lang === "it" ? "it-IT" : "en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatEventDate(date: string | null, lang: QuoteLang): string {
  if (!date) return "";
  return new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Rome",
  }).format(new Date(date + "T12:00:00Z"));
}
