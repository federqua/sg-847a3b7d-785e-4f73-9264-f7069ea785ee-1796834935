import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Post = Tables<"posts">;
type PostCreateInput = Omit<Post, "id" | "created_at" | "updated_at" | "views">;
type PostUpdateInput = Partial<Post>;
export type JournalCategory = "storie" | "guide";

export const JOURNAL_CATEGORY_LABELS: Record<JournalCategory, { it: string; en: string }> = {
  storie: { it: "Storie", en: "Stories" },
  guide: { it: "Consigli", en: "Advice" }
};

export const normalizeJournalCategory = (category?: string | null): JournalCategory => {
  if (category === "guide" || category === "consigli" || category === "extra") {
    return "guide";
  }

  return "storie";
};

export interface Block {
  type: "paragraph" | "heading" | "title" | "image" | "quote" | "gallery" | "video" | "cta";
  content?: string;
  level?: number;
  url?: string;
  caption?: string;
  author?: string;
  images?: string[];
  poster?: string;
}

export interface PostContent {
  blocks: Block[];
}

const getMissingColumnFromSchemaCacheError = (message: string): string | null => {
  const match = message.match(/Could not find the '([^']+)' column/);
  return match?.[1] ?? null;
};

const stripMissingColumn = <T extends object>(payload: T, key: string): T => {
  const nextPayload = { ...payload } as T;
  delete (nextPayload as Record<string, unknown>)[key];
  return nextPayload;
};

const insertPostWithSchemaFallback = async (payload: PostCreateInput): Promise<Post | null> => {
  let currentPayload: PostCreateInput = payload;
  let lastErrorMessage = "Errore sconosciuto durante la creazione dell'articolo.";

  for (let attempt = 0; attempt < 4; attempt++) {
    const { data, error } = await supabase
      .from("posts")
      .insert([currentPayload])
      .select()
      .single();

    if (!error) {
      return data;
    }

    console.error("Error creating post:", error);
    lastErrorMessage = error.message;

    const missingColumn = getMissingColumnFromSchemaCacheError(error.message);
    if (!missingColumn) {
      throw new Error(error.message);
    }

    currentPayload = stripMissingColumn(currentPayload, missingColumn);
  }

  throw new Error(lastErrorMessage);
};

const updatePostWithSchemaFallback = async (id: string, payload: PostUpdateInput): Promise<Post | null> => {
  let currentPayload: PostUpdateInput = payload;
  let lastErrorMessage = "Errore sconosciuto durante l'aggiornamento dell'articolo.";

  for (let attempt = 0; attempt < 4; attempt++) {
    const { data, error } = await supabase
      .from("posts")
      .update(currentPayload)
      .eq("id", id)
      .select()
      .single();

    if (!error) {
      return data;
    }

    console.error("Error updating post:", error);
    lastErrorMessage = error.message;

    const missingColumn = getMissingColumnFromSchemaCacheError(error.message);
    if (!missingColumn) {
      throw new Error(error.message);
    }

    currentPayload = stripMissingColumn(currentPayload, missingColumn);
  }

  throw new Error(lastErrorMessage);
};

export const getAllPosts = async (category?: string, includeDrafts: boolean = false): Promise<Post[]> => {
  let query = supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (!includeDrafts) {
    query = query.eq("published", true);
  }

  if (category && category !== "all") {
    query = query.eq("category", normalizeJournalCategory(category));
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching posts:", error);
    return [];
  }

  return data || [];
};

export const getPostBySlug = async (slug: string): Promise<Post | null> => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (error) {
    console.error("Error fetching post:", error);
    return null;
  }

  return data;
};

export const createPost = async (post: PostCreateInput): Promise<Post | null> => {
  return insertPostWithSchemaFallback(post);
};

export const updatePost = async (id: string, post: PostUpdateInput): Promise<Post | null> => {
  return updatePostWithSchemaFallback(id, post);
};

export const deletePost = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting post:", error);
    return false;
  }

  return true;
};

export const incrementPostViews = async (id: string): Promise<void> => {
  const { error } = await supabase.rpc("increment_post_views", { post_id: id });
  
  if (error) {
    console.error("Error incrementing views:", error);
  }
};

export const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export const ensureUniqueSlug = async (titleOrSlug: string, excludeId?: string): Promise<string> => {
  const baseSlug = generateSlug(titleOrSlug) || `articolo-${Date.now()}`;

  for (let index = 0; index < 50; index++) {
    const candidate = index === 0 ? baseSlug : `${baseSlug}-${index + 1}`;

    let query = supabase
      .from("posts")
      .select("id")
      .eq("slug", candidate);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error("Error checking slug uniqueness:", error);
      return `${baseSlug}-${Date.now()}`;
    }

    if (!data) {
      return candidate;
    }
  }

  return `${baseSlug}-${Date.now()}`;
};