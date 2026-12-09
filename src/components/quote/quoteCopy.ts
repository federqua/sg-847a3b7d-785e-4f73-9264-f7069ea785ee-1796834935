import type { QuoteLang } from "@/services/quoteService";

const it = {
  musicOn: "Musica",
  musicOff: "Silenzio",
  forYou: "Una proposta pensata per",
  letterTitle: "Una lettera per voi",
  galleryTitle: "Il modo in cui guardo",
  needsTitle: "Ciò che ci avete raccontato",
  gallery2Title: "Frammenti di altre storie",
  swipe: "Scorri",
  proposalTitle: "La vostra proposta",
  customizeHint: "Potete modellare la proposta: il totale si aggiorna mentre scegliete.",
  included: "Incluso",
  optional: "Facoltativo",
  total: "Totale",
  depositTitle: "Caparra per riservare la data",
  balance: "Saldo residuo",
  countdownTitle: "La vostra data resta riservata per",
  days: "giorni",
  hours: "ore",
  minutes: "min",
  seconds: "sec",
  expiredTitle: "La riserva della data è scaduta",
  expiredBody: "Scrivetemi pure: verificheremo insieme se la data è ancora libera.",
  confirmedTitle: "La vostra data è confermata",
  confirmedBody: "Grazie per la fiducia. Ci sentiamo presto per iniziare a raccontare la vostra storia.",
  checkoutTitle: "Bloccate la data",
  bankTransfer: "Bonifico bancario",
  holder: "Intestatario",
  reason: "Causale",
  reasonText: "Caparra matrimonio",
  copy: "Copia",
  copied: "Copiato",
  paypal: "Paga con PayPal",
  klarna: "Paga con Klarna",
  notify: "Ho effettuato il pagamento",
  notified: "Grazie. Verificherò l'accredito e vi scriverò a breve.",
  eventDate: "Matrimonio",
  notFound: "Questa proposta non è disponibile.",
};

export type QuoteCopy = typeof it;

const en: QuoteCopy = {
  musicOn: "Music",
  musicOff: "Silence",
  forYou: "A proposal crafted for",
  letterTitle: "A letter for you",
  galleryTitle: "The way I see",
  needsTitle: "What you told us",
  gallery2Title: "Fragments of other stories",
  swipe: "Swipe",
  proposalTitle: "Your proposal",
  customizeHint: "You can shape this proposal: the total updates as you choose.",
  included: "Included",
  optional: "Optional",
  total: "Total",
  depositTitle: "Deposit to reserve your date",
  balance: "Remaining balance",
  countdownTitle: "Your date stays reserved for",
  days: "days",
  hours: "hrs",
  minutes: "min",
  seconds: "sec",
  expiredTitle: "The date reservation has expired",
  expiredBody: "Write to me: we will check together whether the date is still free.",
  confirmedTitle: "Your date is confirmed",
  confirmedBody: "Thank you for your trust. We will talk soon to start telling your story.",
  checkoutTitle: "Secure your date",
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