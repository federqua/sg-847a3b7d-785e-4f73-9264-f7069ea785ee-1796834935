import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { QUOTE_PRESETS } from "@/lib/quotePresets";

const db = supabase as unknown as SupabaseClient;

export type QuoteStatus = "in_corso" | "persa" | "confermata";
export type QuoteLang = "it" | "en";
export type ReminderChannel = "email" | "whatsapp" | "both";
export type MediaSection = "gallery_1" | "gallery_2";

export interface QuoteServiceItem {
  id: string;
  quote_id: string;
  name_it: string;
  name_en: string;
  description_it: string | null;
  description_en: string | null;
  price: number;
  included: boolean;
  optional: boolean;
  sort_order: number;
  preset_key: string | null;
}

export interface QuoteClient {
  id: string;
  partner_one: string;
  partner_two: string;
  email: string | null;
  phone: string | null;
  language: QuoteLang;
  event_date: string | null;
  venue: string | null;
  status: QuoteStatus;
  status_override: boolean;
  created_at: string;
}

export interface Quote {
  id: string;
  client_id: string;
  slug: string;
  letter: string | null;
  needs: string | null;
  enable_music: boolean;
  enable_letter: boolean;
  enable_deposit: boolean;
  enable_customization: boolean;
  audio_track_id: string | null;
  deposit_amount: number;
  expires_at: string;
  iban: string | null;
  iban_holder: string | null;
  paypal_url: string | null;
  klarna_url: string | null;
  reminder_channel: ReminderChannel;
  bonus_gift: string | null;
  selected_service_ids: string[] | null;
  payment_method: string | null;
  payment_notified_at: string | null;
  payment_email_sent_at: string | null;
  reminder_sent_at: string | null;
  confirmed_at: string | null;
  final_price: number | null;
  package_price: number;
  created_at: string;
}

export interface QuoteSettings {
  iban: string | null;
  iban_holder: string | null;
  paypal_url: string | null;
  klarna_url: string | null;
  default_deposit: number;
  default_gallery_1: string[];
  default_gallery_2: string[];
  default_logos: string[];
  default_audio_track_id: string | null;
}

export interface QuoteMedia {
  id: string;
  quote_id: string;
  section: MediaSection;
  url: string;
  sort_order: number;
}

export interface QuoteCollaborator {
  id: string;
  quote_id: string;
  role: string;
  name: string | null;
  budget: number;
}

export interface AudioTrack {
  id: string;
  title: string;
  url: string;
  created_at: string;
}

export interface PublicQuote extends Quote {
  client: Pick<QuoteClient, "partner_one" | "partner_two" | "language" | "event_date" | "venue" | "status">;
  services: QuoteServiceItem[];
  gallery_1: string[];
  gallery_2: string[];
  logos: string[];
  audio_url: string | null;
}

export interface QuoteWithRelations extends Quote {
  client: QuoteClient;
  services: QuoteServiceItem[];
  collaborators: QuoteCollaborator[];
}

export function initialSelection(services: QuoteServiceItem[], saved: string[] | null): string[] {
  if (saved) return saved;
  return services.filter((s) => s.optional && s.included).map((s) => s.id);
}

// base = prezzo finale del preventivo (package_price); si somma agli add-on scelti.
export function computeTotal(services: QuoteServiceItem[], selected: string[], base = 0): number {
  return (
    Number(base) +
    services
      .filter((s) => (s.optional ? selected.includes(s.id) : s.included))
      .reduce((sum, s) => sum + Number(s.price), 0)
  );
}

export function effectiveStatus(quote: Quote, client: QuoteClient): QuoteStatus {
  if (client.status === "in_corso" && !client.status_override && new Date(quote.expires_at).getTime() < Date.now()) {
    return "persa";
  }
  return client.status;
}

function makeSlug(a: string, b: string): string {
  const base = (a + "-" + b)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base + "-" + Math.random().toString(36).slice(2, 8);
}

export async function getPublicQuote(slug: string): Promise<PublicQuote | null> {
  const { data, error } = await db.rpc("get_quote_by_slug", { p_slug: slug });
  if (error) {
    console.error("get_quote_by_slug", error);
    return null;
  }
  return (data as PublicQuote) ?? null;
}

export async function submitSelection(slug: string, ids: string[]): Promise<void> {
  const { error } = await db.rpc("submit_quote_selection", { p_slug: slug, p_ids: ids });
  if (error) console.error("submit_quote_selection", error);
}

export async function notifyPayment(slug: string, method: string): Promise<boolean> {
  const { data, error } = await db.rpc("notify_quote_payment", { p_slug: slug, p_method: method });
  if (error) {
    console.error("notify_quote_payment", error);
    return false;
  }
  const ok = Boolean(data);
  if (ok) {
    // Email di notifica (admin + sposi): non blocca il flusso se fallisce.
    fetch("/api/quote-notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "payment", slug }),
    }).catch((e) => console.error("quote-notify payment", e));
  }
  return ok;
}

export async function sendConfirmationEmails(quoteId: string): Promise<void> {
  const { data } = await db.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return;
  try {
    const res = await fetch("/api/quote-notify", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ type: "confirmed", quoteId }),
    });
    if (!res.ok) console.error("quote-notify confirmed", await res.text());
  } catch (e) {
    console.error("quote-notify confirmed", e);
  }
}

export async function listQuotes(): Promise<QuoteWithRelations[]> {
  const { data, error } = await db
    .from("quotes")
    .select("*, client:quote_clients(*), services:quote_services(*), collaborators:quote_collaborators(*)")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("listQuotes", error);
    return [];
  }
  return (data ?? []) as QuoteWithRelations[];
}

export async function getQuote(id: string): Promise<QuoteWithRelations | null> {
  const { data, error } = await db
    .from("quotes")
    .select("*, client:quote_clients(*), services:quote_services(*), collaborators:quote_collaborators(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) console.error("getQuote", error);
  if (!data) return null;
  const q = data as QuoteWithRelations;
  q.services = [...(q.services ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  return q;
}

function dbErrorMessage(err: { code?: string; message?: string } | null): string {
  if (err?.code === "42501" || err?.code === "PGRST301") {
    return "Permesso negato: accedi con l'account admin (federico@frontpagestudio.it).";
  }
  if (err?.code === "42P01" || err?.code === "PGRST205") {
    return "Tabelle del preventivatore non trovate sul database.";
  }
  return err?.message || "Errore sconosciuto";
}

export async function createQuote(input: {
  partner_one: string;
  partner_two: string;
  language: QuoteLang;
}): Promise<{ id: string | null; error: string | null }> {
  const { data: sessionData } = await db.auth.getSession();
  if (!sessionData.session) {
    return { id: null, error: "Sessione scaduta: effettua di nuovo il login." };
  }

  const { data: client, error: cErr } = await db.from("quote_clients").insert(input).select().single();
  if (cErr || !client) {
    console.error("createQuote client", cErr);
    return { id: null, error: dbErrorMessage(cErr) };
  }

  // Lo slug e' univoco: in caso di collisione (rarissima) si riprova con un nuovo suffisso.
  const settings = await getSettings();
  let lastError: { code?: string; message?: string } | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: quote, error: qErr } = await db
      .from("quotes")
      .insert({
        client_id: client.id,
        slug: makeSlug(input.partner_one, input.partner_two),
        enable_music: false,
        enable_letter: false,
        enable_deposit: false,
        enable_customization: false,
        deposit_amount: settings?.default_deposit ?? 1000,
      })
      .select()
      .single();
    if (quote) return { id: quote.id as string, error: null };
    lastError = qErr;
    if (qErr?.code !== "23505") break;
  }

  console.error("createQuote quote", lastError);
  // Evita di lasciare un cliente orfano senza preventivo.
  await db.from("quote_clients").delete().eq("id", client.id);
  return { id: null, error: dbErrorMessage(lastError) };
}

export async function deleteQuote(quote: Quote): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await db.from("quote_clients").delete().eq("id", quote.client_id);
  if (error) {
    console.error("deleteQuote", error);
    return { ok: false, error: error.message };
  }
  return { ok: true, error: null };
}

export async function updateQuote(id: string, patch: Partial<Quote>): Promise<boolean> {
  const { error } = await db.from("quotes").update(patch).eq("id", id);
  if (error) console.error("updateQuote", error);
  return !error;
}

export async function updateClient(id: string, patch: Partial<QuoteClient>): Promise<boolean> {
  const { error } = await db.from("quote_clients").update(patch).eq("id", id);
  if (error) console.error("updateClient", error);
  return !error;
}

// Confermando salva final_price (totale al momento della conferma) cosi' la revenue storica
// non cambia se i listini vengono modificati dopo. Uscendo da "confermata" lo azzera.
export async function setDealStatus(quote: QuoteWithRelations, status: QuoteStatus): Promise<boolean> {
  const okClient = await updateClient(quote.client_id, { status, status_override: status !== "persa" });
  if (!okClient) return false;
  if (status === "confermata") {
    const services = quote.services ?? [];
    const total = computeTotal(services, initialSelection(services, quote.selected_service_ids), quote.package_price);
    return updateQuote(quote.id, { confirmed_at: new Date().toISOString(), final_price: total });
  }
  if (quote.confirmed_at || quote.final_price !== null) {
    return updateQuote(quote.id, { confirmed_at: null, final_price: null });
  }
  return true;
}

export async function upsertService(service: Partial<QuoteServiceItem> & { quote_id: string }): Promise<void> {
  const { error } = await db.from("quote_services").upsert(service);
  if (error) console.error("upsertService", error);
}

export async function deleteService(id: string): Promise<void> {
  await db.from("quote_services").delete().eq("id", id);
}

export async function upsertCollaborator(c: Partial<QuoteCollaborator> & { quote_id: string }): Promise<void> {
  const { error } = await db.from("quote_collaborators").upsert(c);
  if (error) console.error("upsertCollaborator", error);
}

export async function deleteCollaborator(id: string): Promise<void> {
  await db.from("quote_collaborators").delete().eq("id", id);
}

export async function listMedia(quoteId: string): Promise<QuoteMedia[]> {
  const { data } = await db.from("quote_media").select("*").eq("quote_id", quoteId).order("sort_order");
  return (data ?? []) as QuoteMedia[];
}

export async function addMedia(quoteId: string, section: MediaSection, urls: string[], startOrder: number): Promise<void> {
  const rows = urls.map((url, i) => ({ quote_id: quoteId, section, url, sort_order: startOrder + i }));
  const { error } = await db.from("quote_media").insert(rows);
  if (error) console.error("addMedia", error);
}

export async function deleteMedia(id: string): Promise<void> {
  await db.from("quote_media").delete().eq("id", id);
}

export async function reorderMedia(items: { id: string; sort_order: number }[]): Promise<void> {
  await Promise.all(items.map((i) => db.from("quote_media").update({ sort_order: i.sort_order }).eq("id", i.id)));
}

export async function listAudio(): Promise<AudioTrack[]> {
  const { data } = await db.from("quote_audio_tracks").select("*").order("created_at", { ascending: false });
  return (data ?? []) as AudioTrack[];
}

export async function addAudio(title: string, url: string): Promise<AudioTrack | null> {
  const { data, error } = await db.from("quote_audio_tracks").insert({ title, url }).select().single();
  if (error) {
    console.error("addAudio", error);
    return null;
  }
  return (data as AudioTrack) ?? null;
}

export async function deleteAudio(id: string): Promise<void> {
  await db.from("quote_audio_tracks").delete().eq("id", id);
}


// ---------- Configurazione globale (riga singleton quote_settings) ----------

export async function getSettings(): Promise<QuoteSettings | null> {
  const { data, error } = await db.from("quote_settings").select("*").eq("id", true).maybeSingle();
  if (error) {
    console.error("getSettings", error);
    return null;
  }
  return (data as QuoteSettings) ?? null;
}

export async function saveSettings(patch: Partial<QuoteSettings>): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await db
    .from("quote_settings")
    .upsert({ id: true, ...patch, updated_at: new Date().toISOString() });
  if (error) {
    console.error("saveSettings", error);
    return { ok: false, error: error.message };
  }
  return { ok: true, error: null };
}

// ---------- Servizi rapidi ----------

export interface AddonDraft {
  id?: string;
  name_it: string;
  name_en: string;
  price: number;
}

// Allinea i servizi del preventivo allo stato dell'editor rapido:
// - un servizio predefinito esiste solo se spuntato (incluso, senza prezzo proprio);
// - gli add-on sono facoltativi (la coppia puo' aggiungerli) con prezzo singolo.
export async function syncQuickServices(
  quoteId: string,
  existing: QuoteServiceItem[],
  presetKeys: string[],
  addons: AddonDraft[]
): Promise<boolean> {
  let ok = true;
  const fail = (label: string, err: unknown) => {
    if (err) {
      console.error(label, err);
      ok = false;
    }
  };

  const existingPresets = existing.filter((s) => s.preset_key);
  const existingAddons = existing.filter((s) => !s.preset_key);

  const toRemove = [
    ...existingPresets.filter((s) => !presetKeys.includes(s.preset_key as string)).map((s) => s.id),
    ...existingAddons.filter((s) => !addons.some((a) => a.id === s.id)).map((s) => s.id),
  ];
  if (toRemove.length) {
    const { error } = await db.from("quote_services").delete().in("id", toRemove);
    fail("remove services", error);
  }

  const rows: Record<string, unknown>[] = [];
  QUOTE_PRESETS.forEach((p, i) => {
    if (!presetKeys.includes(p.key)) return;
    const current = existingPresets.find((s) => s.preset_key === p.key);
    rows.push({
      ...(current ? { id: current.id } : {}),
      quote_id: quoteId,
      preset_key: p.key,
      name_it: p.name_it,
      name_en: p.name_en,
      description_it: p.description_it,
      description_en: p.description_en,
      price: 0,
      included: true,
      optional: false,
      sort_order: i,
    });
  });
  addons
    .filter((a) => a.name_it.trim())
    .forEach((a, i) => {
      rows.push({
        ...(a.id ? { id: a.id } : {}),
        quote_id: quoteId,
        preset_key: null,
        name_it: a.name_it.trim(),
        name_en: a.name_en.trim() || a.name_it.trim(),
        price: Math.max(0, Number(a.price) || 0),
        included: false,
        optional: true,
        sort_order: 100 + i,
      });
    });

  // upsert separati: righe con id (update) e senza id (insert)
  const withId = rows.filter((r) => r.id);
  const withoutId = rows.filter((r) => !r.id);
  if (withId.length) fail("upsert services", (await db.from("quote_services").upsert(withId)).error);
  if (withoutId.length) fail("insert services", (await db.from("quote_services").insert(withoutId)).error);
  return ok;
}


// ---------- Upload media (WebP / AAC .m4a verso Hostinger o fallback Supabase) ----------

export async function uploadQuoteMedia(
  file: File,
  folder: string
): Promise<{ url: string | null; format?: string; storage?: string; error: string | null }> {
  const { data } = await db.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { url: null, error: "Sessione scaduta: effettua di nuovo il login." };

  try {
    const res = await fetch("/api/quote-upload", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": file.type || "application/octet-stream",
        "X-File-Name": encodeURIComponent(file.name),
        "X-Folder": folder,
      },
      body: file,
    });
    const json = (await res.json().catch(() => ({}))) as {
      url?: string;
      format?: string;
      storage?: string;
      error?: string;
    };
    if (!res.ok || !json.url) {
      return { url: null, error: json.error || `Errore upload (${res.status})` };
    }
    return { url: json.url, format: json.format, storage: json.storage, error: null };
  } catch (err) {
    console.error("uploadQuoteMedia", err);
    return { url: null, error: "Errore di rete durante il caricamento." };
  }
}
