export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      posts: {
        Row: {
          id: string; title: string; slug: string; content: Json; excerpt: string | null; cover_image: string | null;
          published: boolean; published_at: string | null; created_at: string; updated_at: string; category: string;
          meta_title: string | null; meta_description: string | null; views: number; status: string | null;
          target_keyword: string | null; title_en: string | null; content_en: Json | null; excerpt_en: string | null;
          meta_title_en: string | null; meta_description_en: string | null; slug_en: string | null; locale: string | null;
        }
        Insert: Partial<Database['public']['Tables']['posts']['Row']>
        Update: Partial<Database['public']['Tables']['posts']['Row']>
        Relationships: []
      }
      site_images: {
        Row: { id: string; title: string | null; image_url: string; key: string; section: string; created_at: string; updated_at: string; order_index: number; description: string | null; }
        Insert: Partial<Database['public']['Tables']['site_images']['Row']>
        Update: Partial<Database['public']['Tables']['site_images']['Row']>
        Relationships: []
      }
      site_settings: {
        Row: { id: string; key: string; value: string; created_at: string; updated_at: string; }
        Insert: Partial<Database['public']['Tables']['site_settings']['Row']>
        Update: Partial<Database['public']['Tables']['site_settings']['Row']>
        Relationships: []
      }
      videos: {
        Row: { id: string; title: string | null; description: string | null; youtube_url: string | null; youtube_id: string | null; category: string | null; is_featured: boolean; order_index: number; created_at: string; updated_at: string; published: boolean; duration: string | null; thumbnail_url: string | null; }
        Insert: Partial<Database['public']['Tables']['videos']['Row']>
        Update: Partial<Database['public']['Tables']['videos']['Row']>
        Relationships: []
      }
      projects: {
        Row: { id: string; title: string; slug: string; couple_names: string | null; location: string | null; date: string | null; story_text: string | null; cover_image: string | null; header_image: string | null; featured: boolean; published: boolean; created_at: string; updated_at: string; }
        Insert: Partial<Database['public']['Tables']['projects']['Row']>
        Update: Partial<Database['public']['Tables']['projects']['Row']>
        Relationships: []
      }
      project_images: {
        Row: { id: string; project_id: string; image_url: string; order_index: number; created_at: string; updated_at: string; }
        Insert: Partial<Database['public']['Tables']['project_images']['Row']>
        Update: Partial<Database['public']['Tables']['project_images']['Row']>
        Relationships: [
          {
            foreignKeyName: "project_images_project_id_fkey",
            columns: ["project_id"],
            isOneToOne: false,
            referencedRelation: "projects",
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      increment_post_views: {
        Args: { post_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}