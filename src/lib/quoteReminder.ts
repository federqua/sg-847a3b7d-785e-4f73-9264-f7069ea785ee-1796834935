// Testi dei promemoria, condivisi tra email (server) e WhatsApp (client). Nessuna dipendenza da env.

export type ReminderLang = "it" | "en";

export interface ReminderData {
  partner_one: string;
  partner_two: string;
  language: ReminderLang;
  expires_at: string;
  bonus_gift: string | null;
  link: string;
}

const clean = (v: string) => v.replace(/[\r\n]+/g, " ").trim();

export function formatExpiry(iso: string, lang: ReminderLang): string {
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "it-IT", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Rome",
  }).format(new Date(iso));
}

export function reminderSubject(lang: ReminderLang): string {
  return lang === "en" ? "Your quote expires in 24 hours" : "Il vostro preventivo scade tra 24 ore";
}

export function reminderBody(d: ReminderData): string {
  const a = clean(d.partner_one);
  const b = clean(d.partner_two);
  const when = formatExpiry(d.expires_at, d.language);
  const bonus = d.bonus_gift ? clean(d.bonus_gift) : "";
  if (d.language === "en") {
    return [
      "Hello " + a + " and " + b + ",",
      "",
      "a quick reminder: your quote expires on " + when + " (Italian time).",
      bonus ? "Confirm before then and you will receive a gift: " + bonus + "." : "",
      "",
      "You can review it and confirm here: " + d.link,
      "",
      "Federico — Frontpage Studio",
    ].filter((l, i, arr) => l !== "" || (arr[i - 1] !== "" && i !== arr.length - 1)).join("\n");
  }
  return [
    "Ciao " + a + " e " + b + ",",
    "",
    "un piccolo promemoria: il vostro preventivo scade il " + when + ".",
    bonus ? "Se confermate entro la scadenza, per voi in regalo: " + bonus + "." : "",
    "",
    "Potete rivederlo e confermare qui: " + d.link,
    "",
    "Federico — Frontpage Studio",
  ].filter((l, i, arr) => l !== "" || (arr[i - 1] !== "" && i !== arr.length - 1)).join("\n");
}

// Numero per wa.me: solo cifre, con prefisso internazionale. Numeri italiani senza prefisso => 39.
export function normalizePhone(raw: string | null): string {
  if (!raw) return "";
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits.slice(1).replace(/\D/g, "");
  digits = digits.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("3") && digits.length >= 9 && digits.length <= 10) return "39" + digits;
  return digits;
}

export function whatsappUrl(phone: string | null, d: ReminderData): string {
  const number = normalizePhone(phone);
  return "https://wa.me/" + number + "?text=" + encodeURIComponent(reminderBody(d));
}
