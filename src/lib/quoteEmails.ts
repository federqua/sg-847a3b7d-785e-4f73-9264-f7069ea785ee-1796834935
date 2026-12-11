export const QUOTE_ADMIN_EMAIL = process.env.QUOTE_ADMIN_EMAIL || "federico@frontpagestudio.it";
const FROM = process.env.RESEND_FROM || "Frontpage Studio <onboarding@resend.dev>";

export type EmailLang = "it" | "en";

export interface CoupleInfo {
  partner_one: string;
  partner_two: string;
  email: string | null;
  language: EmailLang;
  event_date: string | null;
  venue: string | null;
}

export interface PaymentInfo extends CoupleInfo {
  payment_method: string | null;
  deposit_amount: number;
  enable_deposit: boolean;
  total: number;
}

export interface ConfirmedInfo extends CoupleInfo {
  final_price: number;
}

interface Mail {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

const clean = (v: string) => v.replace(/[\r\n]+/g, " ").trim();
const euro = (v: number, lang: EmailLang) =>
  new Intl.NumberFormat(lang === "en" ? "en-GB" : "it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }).format(v);
const methodLabel = (m: string | null, lang: EmailLang) => {
  const map: Record<string, { it: string; en: string }> = {
    bonifico: { it: "Bonifico bancario", en: "Bank transfer" },
    paypal: { it: "PayPal", en: "PayPal" },
    klarna: { it: "Klarna", en: "Klarna" },
  };
  return m && map[m] ? map[m][lang] : m || "-";
};
const names = (c: CoupleInfo) => clean(c.partner_one) + " & " + clean(c.partner_two);

export function paymentAdminMail(p: PaymentInfo): Mail {
  const it = (l: string, v: string) => l + ": " + v;
  return {
    to: QUOTE_ADMIN_EMAIL,
    subject: "Pagamento segnalato: " + names(p),
    text: [
      "Una coppia ha segnalato un pagamento dal preventivo. Verifica l'incasso e conferma in /admin/preventivi.",
      "",
      it("Coppia", names(p)),
      it("Metodo", methodLabel(p.payment_method, "it")),
      it("Data matrimonio", p.event_date || "-"),
      it("Location", p.venue || "-"),
      it("Email sposi", p.email || "-"),
      it("Totale preventivo", euro(Number(p.total), "it")),
      p.enable_deposit ? it("Caparra", euro(Number(p.deposit_amount), "it")) : "",
    ].filter((l) => l !== "").join("\n"),
    replyTo: p.email || undefined,
  };
}

export function paymentCoupleMail(p: PaymentInfo): Mail | null {
  if (!p.email) return null;
  const lang = p.language;
  const text =
    lang === "en"
      ? [
          "Hello " + clean(p.partner_one) + " and " + clean(p.partner_two) + ",",
          "",
          "we have received your payment notification (" + methodLabel(p.payment_method, "en") + ").",
          "I will check it as soon as possible and write to you with the final confirmation.",
          "",
          "Thank you for your trust,",
          "Federico — Frontpage Studio",
        ]
      : [
          "Ciao " + clean(p.partner_one) + " e " + clean(p.partner_two) + ",",
          "",
          "ho ricevuto la vostra segnalazione di pagamento (" + methodLabel(p.payment_method, "it") + ").",
          "Verifico l'incasso al piu' presto e vi scrivo per la conferma definitiva.",
          "",
          "Grazie per la fiducia,",
          "Federico — Frontpage Studio",
        ];
  return {
    to: p.email,
    subject: lang === "en" ? "We received your payment notification" : "Segnalazione di pagamento ricevuta",
    text: text.join("\n"),
    replyTo: QUOTE_ADMIN_EMAIL,
  };
}

export function confirmedAdminMail(c: ConfirmedInfo): Mail {
  return {
    to: QUOTE_ADMIN_EMAIL,
    subject: "Preventivo confermato: " + names(c),
    text: [
      "Preventivo confermato.",
      "",
      "Coppia: " + names(c),
      "Data matrimonio: " + (c.event_date || "-"),
      "Location: " + (c.venue || "-"),
      "Importo confermato: " + euro(Number(c.final_price), "it"),
    ].join("\n"),
  };
}

export function confirmedCoupleMail(c: ConfirmedInfo): Mail | null {
  if (!c.email) return null;
  const lang = c.language;
  const text =
    lang === "en"
      ? [
          "Hello " + clean(c.partner_one) + " and " + clean(c.partner_two) + ",",
          "",
          "your booking is confirmed. I am so happy to be part of your day!",
          "Confirmed amount: " + euro(Number(c.final_price), "en"),
          "",
          "I will be in touch soon to plan every detail together.",
          "",
          "Federico — Frontpage Studio",
        ]
      : [
          "Ciao " + clean(c.partner_one) + " e " + clean(c.partner_two) + ",",
          "",
          "la vostra prenotazione e' confermata. Sono felicissimo di far parte del vostro giorno!",
          "Importo confermato: " + euro(Number(c.final_price), "it"),
          "",
          "Vi scrivo presto per organizzare insieme ogni dettaglio.",
          "",
          "Federico — Frontpage Studio",
        ];
  return {
    to: c.email,
    subject: lang === "en" ? "Your booking is confirmed" : "Prenotazione confermata",
    text: text.join("\n"),
    replyTo: QUOTE_ADMIN_EMAIL,
  };
}

export async function sendMail(mail: Mail): Promise<{ ok: boolean; simulated?: boolean; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("RESEND_API_KEY mancante, email simulata:", mail.subject, "->", mail.to);
    return { ok: true, simulated: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [mail.to], subject: mail.subject, text: mail.text, reply_to: mail.replyTo }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    console.error("Resend error", mail.to, body);
    return { ok: false, error: (body as { message?: string }).message || "Resend error" };
  }
  return { ok: true };
}
