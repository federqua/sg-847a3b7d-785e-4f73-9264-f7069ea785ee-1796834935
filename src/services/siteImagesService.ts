import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

// Esporto il tipo SiteImage
export type SiteImage = Database["public"]["Tables"]["site_images"]["Row"];

// Get all site images grouped by section
export async function getSiteImages(): Promise<SiteImage[]> {
  const { data, error } = await supabase
    .from("site_images")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching site images:", error);
    return [];
  }

  return data || [];
}

// Get images for a specific section
export async function getSiteImagesBySection(section: string): Promise<SiteImage[]> {
  const { data, error } = await supabase
    .from("site_images")
    .select("*")
    .eq("section", section)
    .order("order_index", { ascending: true });

  if (error) {
    console.error("Error fetching site images by section:", error);
    return [];
  }

  return data || [];
}

// Get single image by key
export async function getSiteImageByKey(key: string): Promise<SiteImage | null> {
  const { data, error } = await supabase
    .from("site_images")
    .select("*")
    .eq("key", key)
    .maybeSingle();

  if (error) {
    console.error("Error fetching site image:", error);
    return null;
  }

  return data;
}

// Create or update site image
export async function upsertSiteImage(image: {
  key: string;
  section: string;
  title: string;
  image_url: string;
  description?: string;
  order_index?: number;
}): Promise<SiteImage | null> {
  const { data, error } = await supabase
    .from("site_images")
    .upsert({
      key: image.key,
      section: image.section,
      title: image.title,
      image_url: image.image_url,
      description: image.description || null,
      order_index: image.order_index || 0,
      updated_at: new Date().toISOString()
    }, { onConflict: "key" })
    .select()
    .single();

  if (error) {
    console.error("Error upserting site image:", error);
    return null;
  }

  return data;
}

// Insert new site image (for galleries where multiple images share the same key)
export async function insertSiteImage(image: {
  key: string;
  section: string;
  title: string;
  image_url: string;
  description?: string;
  order_index?: number;
}): Promise<SiteImage | null> {
  const { data, error } = await supabase
    .from("site_images")
    .insert([{
      key: image.key,
      section: image.section,
      title: image.title,
      image_url: image.image_url,
      description: image.description || null,
      order_index: image.order_index || 0,
    }])
    .select()
    .single();

  if (error) {
    console.error("Error inserting site image:", error);
    return null;
  }

  return data;
}

// Delete site image
export async function deleteSiteImage(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("site_images")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting site image:", error);
    return false;
  }

  return true;
}

// Update order of multiple images
export async function updateSiteImageOrder(updates: { id: string; order_index: number }[]): Promise<boolean> {
  try {
    for (const update of updates) {
      const { error } = await supabase
        .from("site_images")
        .update({ order_index: update.order_index, updated_at: new Date().toISOString() })
        .eq("id", update.id);
      
      if (error) {
        console.error("Error updating order for image", update.id, ":", error);
        return false;
      }
    }
    return true;
  } catch (err) {
    console.error("Error updating site image order:", err);
    return false;
  }
}

// Available sections for site images
export const SITE_IMAGE_SECTIONS = [
  { key: "hero", label: "Homepage - Hero", description: "Immagine principale della homepage" },
  { key: "about", label: "Chi Sono", description: "Immagine nella pagina Chi Sono" },
  { key: "party", label: "Party - Hero", description: "Immagine header della pagina Eventi" },
  { key: "party-gallery", label: "Party - Galleria", description: "Immagini nella galleria Party" },
  { key: "film", label: "Film - Hero", description: "Immagine header della pagina Film" },
  { key: "contact", label: "Contatti", description: "Immagine nella pagina Contatti" },
  { key: "footer", label: "Footer", description: "Immagine nel footer" },
] as const;