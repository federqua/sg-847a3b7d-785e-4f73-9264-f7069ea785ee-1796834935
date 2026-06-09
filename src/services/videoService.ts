import { supabase } from "@/integrations/supabase/client";

export interface Video {
  id: string;
  youtube_url: string;
  youtube_id: string;
  title: string;
  description?: string;
  category: "Seaside" | "Countryside" | "Urban" | "Mountain";
  is_featured: boolean;
  order_index: number;
  duration?: string;
  thumbnail_url?: string;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export const videoService = {
  async getAll(): Promise<Video[]> {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("order_index", { ascending: true })
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return (data || []) as Video[];
  },

  async getFeatured(): Promise<Video[]> {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .eq("is_featured", true)
      .eq("published", true)
      .order("order_index", { ascending: true })
      .limit(5);
    
    if (error) throw error;
    return (data || []) as Video[];
  },

  async getByCategory(category: string): Promise<Video[]> {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .eq("category", category)
      .eq("published", true)
      .order("order_index", { ascending: true });
    
    if (error) throw error;
    return (data || []) as Video[];
  },

  async create(video: Omit<Video, "id" | "created_at" | "updated_at">): Promise<Video> {
    const { data, error } = await supabase
      .from("videos")
      .insert(video)
      .select()
      .single();
    
    if (error) throw error;
    return data as Video;
  },

  async update(id: string, video: Partial<Video>): Promise<Video> {
    const { data, error } = await supabase
      .from("videos")
      .update({ ...video, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    
    if (error) throw error;
    return data as Video;
  },

  async updateOrder(updates: { id: string; order_index: number }[]): Promise<void> {
    for (const update of updates) {
      const { error } = await supabase
        .from("videos")
        .update({ order_index: update.order_index })
        .eq("id", update.id);
      
      if (error) {
        console.error("Error updating video order:", error);
      }
    }
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("videos")
      .delete()
      .eq("id", id);
    
    if (error) throw error;
  },

  // Estrae l'ID video da URL YouTube
  extractYoutubeId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
      /youtube\.com\/watch\?.*v=([^&\s]+)/,
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  },

  // Genera thumbnail HD da YouTube
  getThumbnailUrl(youtubeId: string, quality: "maxres" | "hq" | "mq" = "maxres"): string {
    const qualities = {
      maxres: `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`,
      hq: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
      mq: `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`,
    };
    return qualities[quality];
  },

  // Genera URL embed
  getEmbedUrl(youtubeId: string): string {
    return `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`;
  },
};