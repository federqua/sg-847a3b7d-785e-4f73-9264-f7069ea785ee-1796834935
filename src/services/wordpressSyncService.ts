import { supabase } from "@/integrations/supabase/client";

// Definiamo i tipi manualmente
export interface WordPressArticle {
  id: string;
  wp_id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string | null;
  featured_image: string | null;
  categories: string[] | null;
  tags: string[] | null;
  author_name: string | null;
  published_date: string | null;
  imported_at: string;
  last_synced: string;
  sync_status: string;
}

// Fetch all synced WordPress articles
export async function getAllWordPressArticles(): Promise<WordPressArticle[]> {
  const { data, error } = await supabase
    .from("wordpress_articles")
    .select("*")
    .eq("sync_status", "active")
    .order("published_date", { ascending: false });

  if (error) {
    console.error("Error fetching WordPress articles:", error);
    return [];
  }

  return data || [];
}

// Get a single article by slug
export async function getWordPressArticleBySlug(slug: string): Promise<WordPressArticle | null> {
  const { data, error } = await supabase
    .from("wordpress_articles")
    .select("*")
    .eq("slug", slug)
    .eq("sync_status", "active")
    .single();

  if (error) {
    console.error("Error fetching WordPress article:", error);
    return null;
  }

  return data;
}

// Sync a WordPress article to Supabase
export async function syncWordPressArticle(article: {
  wp_id: number;
  slug: string;
  title: string;
  content: string;
  excerpt?: string;
  featured_image?: string;
  categories?: string[];
  tags?: string[];
  author_name?: string;
  published_date?: string;
}): Promise<WordPressArticle | null> {
  const { data, error } = await supabase
    .from("wordpress_articles")
    .upsert([{
      ...article,
      imported_at: new Date().toISOString(),
      last_synced: new Date().toISOString(),
      sync_status: "active"
    }], { onConflict: "wp_id" })
    .select()
    .single();

  if (error) {
    console.error("Error syncing WordPress article:", error);
    return null;
  }

  return data;
}

// Mark article as deleted/inactive
export async function markArticleAsDeleted(wp_id: number): Promise<boolean> {
  const { error } = await supabase
    .from("wordpress_articles")
    .update({ sync_status: "deleted", last_synced: new Date().toISOString() })
    .eq("wp_id", wp_id);

  if (error) {
    console.error("Error marking article as deleted:", error);
    return false;
  }

  return true;
}

// Import multiple articles (batch import)
export async function batchSyncArticles(articles: Array<{
  wp_id: number;
  slug: string;
  title: string;
  content: string;
  excerpt?: string;
  featured_image?: string;
  categories?: string[];
  tags?: string[];
  author_name?: string;
  published_date?: string;
}>): Promise<boolean> {
  const articlesWithTimestamps = articles.map(article => ({
    ...article,
    imported_at: new Date().toISOString(),
    last_synced: new Date().toISOString(),
    sync_status: "active" as const
  }));

  const { error } = await supabase
    .from("wordpress_articles")
    .upsert(articlesWithTimestamps, { onConflict: "wp_id" });

  if (error) {
    console.error("Error batch syncing articles:", error);
    return false;
  }

  return true;
}

// Get articles by category
export async function getArticlesByCategory(category: string): Promise<WordPressArticle[]> {
  const { data, error } = await supabase
    .from("wordpress_articles")
    .select("*")
    .contains("categories", [category])
    .eq("sync_status", "active")
    .order("published_date", { ascending: false });

  if (error) {
    console.error("Error fetching articles by category:", error);
    return [];
  }

  return data || [];
}

// Search articles
export async function searchArticles(query: string): Promise<WordPressArticle[]> {
  const { data, error } = await supabase
    .from("wordpress_articles")
    .select("*")
    .or(`title.ilike.%${query}%,content.ilike.%${query}%,excerpt.ilike.%${query}%`)
    .eq("sync_status", "active")
    .order("published_date", { ascending: false });

  if (error) {
    console.error("Error searching articles:", error);
    return [];
  }

  return data || [];
}