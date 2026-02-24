import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Video = Database["public"]["Tables"]["videos"]["Row"];

// Extract YouTube ID from various URL formats
export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
    /youtube\.com\/watch\?.*v=([^&\s]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

// Get thumbnail URL from YouTube ID
export function getYouTubeThumbnail(videoId: string, quality: "default" | "medium" | "high" | "max" = "high"): string {
  const qualityMap = {
    default: "default.jpg",
    medium: "mqdefault.jpg",
    high: "hqdefault.jpg",
    max: "maxresdefault.jpg"
  };
  return `https://img.youtube.com/vi/${videoId}/${qualityMap[quality]}`;
}

// Fetch all videos grouped by category
export async function getAllVideos(): Promise<Video[]> {
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("published", true)
    .order("order_index", { ascending: true });

  if (error) {
    console.error("Error fetching videos:", error);
    return [];
  }

  return data || [];
}

// Fetch videos by category
export async function getVideosByCategory(category: string): Promise<Video[]> {
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("category", category)
    .eq("published", true)
    .order("order_index", { ascending: true });

  if (error) {
    console.error("Error fetching videos by category:", error);
    return [];
  }

  return data || [];
}

// Fetch featured videos
export async function getFeaturedVideos(): Promise<Video[]> {
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .eq("is_featured", true)
    .eq("published", true)
    .order("order_index", { ascending: true })
    .limit(5);

  if (error) {
    console.error("Error fetching featured videos:", error);
    return [];
  }

  return data || [];
}

// Get unique categories
export async function getVideoCategories(): Promise<string[]> {
  const { data, error } = await supabase
    .from("videos")
    .select("category")
    .eq("published", true);

  if (error) {
    console.error("Error fetching categories:", error);
    return [];
  }

  const categories = [...new Set(data?.map(v => v.category) || [])];
  return categories;
}

// Admin: Create video
export async function createVideo(video: Omit<Video, "id" | "created_at" | "updated_at">): Promise<Video | null> {
  const youtubeId = extractYouTubeId(video.youtube_url);
  if (!youtubeId) {
    console.error("Invalid YouTube URL");
    return null;
  }

  const thumbnail_url = video.thumbnail_url || getYouTubeThumbnail(youtubeId, "high");

  const { data, error } = await supabase
    .from("videos")
    .insert([{ ...video, youtube_id: youtubeId, thumbnail_url }])
    .select()
    .single();

  if (error) {
    console.error("Error creating video:", error);
    return null;
  }

  return data;
}

// Admin: Update video
export async function updateVideo(id: string, updates: Partial<Video>): Promise<Video | null> {
  if (updates.youtube_url) {
    const youtubeId = extractYouTubeId(updates.youtube_url);
    if (youtubeId) {
      updates.youtube_id = youtubeId;
      updates.thumbnail_url = updates.thumbnail_url || getYouTubeThumbnail(youtubeId, "high");
    }
  }

  const { data, error } = await supabase
    .from("videos")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating video:", error);
    return null;
  }

  return data;
}

// Admin: Delete video
export async function deleteVideo(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("videos")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting video:", error);
    return false;
  }

  return true;
}