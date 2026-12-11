import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";
import { timingSafeEqual } from "crypto";
import { sendMail } from "@/lib/quoteEmails";
import { QUOTE_ADMIN_EMAIL } from "@/lib/quoteEmails";
import { reminderBody, reminderSubject, type ReminderLang } from "@/lib/quoteReminder";

interface DueQuote {
  id: string;
  slug: string;
  expires_at: string;
  bonus_gift: string | null;
  client: { partner_one: string; partner_two: string; email: string | null; language: ReminderLang };
}

function authorized(req: NextApiRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // fail closed
  const given = Buffer.from((req.headers.authorization ?? "").replace(/^Bearer\s+/i, ""));
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// Vercel Cron chiama in GET con "Authorization: Bearer $CRON_SECRET".
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "POST") return res.status(405).json({ message: "Metodo non consentito" });
  if (!authorized(req)) return res.status(401).json({ message: "Non autorizzato" });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return res.status(500).json({ message: "SUPABASE_SERVICE_ROLE_KEY mancante" });

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

  const now = new Date();
  const limit = new Date(now.getTime() + 24 * 3600 * 1000);

  // Scadenza entro 24h, promemoria non ancora inviato, canale email o entrambi, nessun pagamento gia' segnalato.
  const { data, error } = await supabase
    .from("quotes")
    .select("id, slug, expires_at, bonus_gift, client:quote_clients!inner(partner_one, partner_two, email, language, status, status_override)")
    .is("reminder_sent_at", null)
    .is("payment_notified_at", null)
    .in("reminder_channel", ["email", "both"])
    .gt("expires_at", now.toISOString())
    .lte("expires_at", limit.toISOString())
    .eq("client.status", "in_corso");

  if (error) {
    console.error("quote-reminders query", error);
    return res.status(500).json({ message: "Errore database" });
  }

  const due = (data ?? []) as unknown as DueQuote[];
  const result = { checked: due.length, sent: 0, skippedNoEmail: 0, failed: 0 };

  for (const q of due) {
    if (!q.client.email) {
      result.skippedNoEmail++;
      continue;
    }

    // Claim atomico: solo chi riesce a impostare reminder_sent_at invia (niente doppi invii).
    const { data: claimed } = await supabase
      .from("quotes")
      .update({ reminder_sent_at: new Date().toISOString() })
      .eq("id", q.id)
      .is("reminder_sent_at", null)
      .select("id");
    if (!claimed || claimed.length === 0) continue;

    const lang: ReminderLang = q.client.language === "en" ? "en" : "it";
    const mail = await sendMail({
      to: q.client.email,
      subject: reminderSubject(lang),
      text: reminderBody({
        partner_one: q.client.partner_one,
        partner_two: q.client.partner_two,
        language: lang,
        expires_at: q.expires_at,
        bonus_gift: q.bonus_gift,
        link: siteUrl + "/preventivo/" + q.slug,
      }),
      replyTo: QUOTE_ADMIN_EMAIL,
    });

    if (mail.ok) {
      result.sent++;
    } else {
      result.failed++;
      // Rilascia il claim: verra' ritentato alla prossima esecuzione.
      await supabase.from("quotes").update({ reminder_sent_at: null }).eq("id", q.id);
    }
  }

  return res.status(200).json({ success: true, ...result });
}
