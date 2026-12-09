import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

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
  confirmed_at: string | null;
  final_price: number | null;
  created_at: string;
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

export function computeTotal(services: QuoteServiceItem[], selected: string[]): number {
  return services
    .filter((s) => (s.optional ? selected.includes(s.id) : s.included))
    .reduce((sum, s) => sum + Number(s.price), 0);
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
  return Boolean(data);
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

export async function createQuote(input: { partner_one: string; partner_two: string; language: QuoteLang }): Promise<string | null> {
  const { data: client, error: cErr } = await db.from("quote_clients").insert(input).select().single();
  if (cErr || !client) {
    console.error("createQuote client", cErr);
    return null;
  }
  const { data: quote, error: qErr } = await db
    .from("quotes")
    .insert({ client_id: client.id, slug: makeSlug(input.partner_one, input.partner_two) })
    .select()
    .single();
  if (qErr || !quote) {
    console.error("createQuote quote", qErr);
    return null;
  }
  return quote.id as string;
}

export async function deleteQuote(quote: Quote): Promise<void> {
  await db.from("quote_clients").delete().eq("id", quote.client_id);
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

export async function setDealStatus(quote: Quote, status: QuoteStatus): Promise<void> {
  await updateClient(quote.client_id, { status, status_override: status !== "persa" });
  if (status === "confermata") {
    await updateQuote(quote.id, { confirmed_at: new Date().toISOString() });
  }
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

export async function addAudio(title: string, url: string): Promise<void> {
  const { error } = await db.from("quote_audio_tracks").insert({ title, url });
  if (error) console.error("addAudio", error);
}

export async function deleteAudio(id: string): Promise<void> {
  await db.from("quote_audio_tracks").delete().eq("id", id);
}