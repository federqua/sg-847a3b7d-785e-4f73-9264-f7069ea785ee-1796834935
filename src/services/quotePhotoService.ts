import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase as typedClient } from "@/integrations/supabase/client";

// I tipi generati non sono allineati allo schema reale (es. project_images.alt_text).
const supabase = typedClient as unknown as SupabaseClient;

export interface PhotoProject {
  id: string;
  title: string;
  couple_names: string | null;
  cover_image: string | null;
}

export interface SitePhoto {
  url: string;
  label: string;
}

// Le foto del sito vivono su Supabase Storage (bucket wedding-photos) e sono referenziate
// dalle tabelle projects/project_images (portfolio) e site_images. Qui le si legge senza ricaricarle.
export async function listPhotoProjects(): Promise<PhotoProject[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("id, title, couple_names, cover_image")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("listPhotoProjects", error);
    return [];
  }
  return (data ?? []) as PhotoProject[];
}

export async function listProjectPhotos(projectId: string): Promise<SitePhoto[]> {
  const { data, error } = await supabase
    .from("project_images")
    .select("image_url, alt_text, caption")
    .eq("project_id", projectId)
    .order("order_index", { ascending: true });
  if (error) {
    console.error("listProjectPhotos", error);
    return [];
  }
  return ((data ?? []) as { image_url: string | null; alt_text: string | null; caption: string | null }[])
    .filter((r) => r.image_url)
    .map((r) => ({ url: r.image_url as string, label: r.alt_text || r.caption || "" }));
}

export async function listSitePhotos(): Promise<SitePhoto[]> {
  const { data, error } = await supabase
    .from("site_images")
    .select("image_url, title, key")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("listSitePhotos", error);
    return [];
  }
  return ((data ?? []) as { image_url: string | null; title: string | null; key: string | null }[])
    .filter((r) => r.image_url)
    .map((r) => ({ url: r.image_url as string, label: r.title || r.key || "" }));
}
