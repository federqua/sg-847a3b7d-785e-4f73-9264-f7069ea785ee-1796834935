import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";
import {
  QUOTE_ADMIN_EMAIL,
  confirmedAdminMail,
  confirmedCoupleMail,
  paymentAdminMail,
  paymentCoupleMail,
  sendMail,
  type ConfirmedInfo,
  type PaymentInfo,
} from "@/lib/quoteEmails";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Metodo non consentito" });

  const { type, slug, quoteId } = req.body ?? {};

  try {
    // Pubblico: la coppia ha cliccato "Ho pagato". Il database restituisce i dati una sola
    // volta per ogni segnalazione valida (claim), quindi non e' possibile fare spam.
    if (type === "payment") {
      if (typeof slug !== "string" || !slug) return res.status(400).json({ message: "slug mancante" });
      const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      const { data, error } = await supabase.rpc("claim_quote_payment_email", { p_slug: slug });
      if (error) {
        console.error("claim_quote_payment_email", error);
        return res.status(500).json({ message: "Errore database" });
      }
      if (!data) return res.status(200).json({ success: true, sent: false });

      const info = data as PaymentInfo;
      const couple = paymentCoupleMail(info);
      const results = await Promise.all([sendMail(paymentAdminMail(info)), couple ? sendMail(couple) : Promise.resolve(null)]);
      return res.status(200).json({ success: true, sent: true, admin: results[0].ok, couple: results[1]?.ok ?? null });
    }

    // Solo admin: preventivo confermato manualmente.
    if (type === "confirmed") {
      const token = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
      if (!token || typeof quoteId !== "string") return res.status(401).json({ message: "Non autorizzato" });

      const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: "Bearer " + token } },
        auth: { persistSession: false },
      });
      const { data: userData, error: userErr } = await supabase.auth.getUser(token);
      if (userErr || userData.user?.email?.toLowerCase() !== QUOTE_ADMIN_EMAIL.toLowerCase()) {
        return res.status(403).json({ message: "Non autorizzato" });
      }

      const { data: quote, error } = await supabase
        .from("quotes")
        .select("final_price, client:quote_clients(partner_one, partner_two, email, language, event_date, venue, status)")
        .eq("id", quoteId)
        .maybeSingle();
      const client = (quote as unknown as { client: ConfirmedInfo & { status: string } } | null)?.client;
      if (error || !quote || !client) return res.status(404).json({ message: "Preventivo non trovato" });
      if (client.status !== "confermata" || quote.final_price === null) {
        return res.status(409).json({ message: "Preventivo non confermato" });
      }

      const info: ConfirmedInfo = { ...client, final_price: Number(quote.final_price) };
      const couple = confirmedCoupleMail(info);
      const results = await Promise.all([sendMail(confirmedAdminMail(info)), couple ? sendMail(couple) : Promise.resolve(null)]);
      return res.status(200).json({ success: true, admin: results[0].ok, couple: results[1]?.ok ?? null });
    }

    return res.status(400).json({ message: "Tipo non valido" });
  } catch (err) {
    console.error("quote-notify", err);
    return res.status(500).json({ message: "Errore interno del server" });
  }
}
