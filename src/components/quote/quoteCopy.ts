import type { QuoteLang } from "@/services/quoteService";

const it = {
  musicOn: "Musica",
  musicOff: "Silenzio",
  diary: "The Frontpage Wedding Diary",
  motto: "Osservare · Raccontare · Conservare",
  forYou: "Una proposta pensata per",
  letterTitle: "Una lettera per voi",
  galleryTitle: "Il modo in cui guardo",
  gallery2Title: "Frammenti di altre storie",
  swipe: "Scorri",
  proposalTitle: "La vostra proposta",
  proposalIntro: "Ogni dettaglio è pensato per raccontare il vostro giorno con discrezione e cura.",
  customizeHint: "Potete modellare la proposta: l'investimento si aggiorna mentre scegliete.",
  included: "Incluso",
  optional: "Facoltativo",
  total: "Investimento",
  depositTitle: "Acconto per formalizzare l'accordo",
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
  checkoutTitle: "Confermate l'incarico",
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
  accredited: "Riconoscimenti e appartenenze",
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
  galleryTitle: "The way I see",
  gallery2Title: "Fragments of other stories",
  swipe: "Swipe",
  proposalTitle: "Your proposal",
  proposalIntro: "Every detail is designed to tell the story of your day with discretion and care.",
  customizeHint: "You can shape this proposal: the investment updates as you choose.",
  included: "Included",
  optional: "Optional",
  total: "Investment",
  depositTitle: "Deposit to formalise our agreement",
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
  checkoutTitle: "Confirm our collaboration",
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
  accredited: "Recognitions and memberships",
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
