import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Post = Tables<"posts">;

export interface Block {
  type: "paragraph" | "heading" | "image" | "quote" | "gallery" | "video";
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

export const getAllPosts = async (category?: string): Promise<Post[]> => {
  let query = supabase
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });

  if (category && category !== "all") {
    query = query.eq("category", category);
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

export const createPost = async (post: Omit<Post, "id" | "created_at" | "updated_at" | "views">): Promise<Post | null> => {
  const { data, error } = await supabase
    .from("posts")
    .insert([post])
    .select()
    .single();

  if (error) {
    console.error("Error creating post:", error);
    return null;
  }

  return data;
};

export const updatePost = async (id: string, post: Partial<Post>): Promise<Post | null> => {
  const { data, error } = await supabase
    .from("posts")
    .update(post)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating post:", error);
    return null;
  }

  return data;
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