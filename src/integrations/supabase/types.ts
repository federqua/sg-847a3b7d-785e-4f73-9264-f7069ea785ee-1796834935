export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string
          slug: string
          title: string
          couple_names: string
          location: string
          date: string
          story_text: string
          cover_image: string
          category: string
          published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          couple_names: string
          location: string
          date: string
          story_text: string
          cover_image: string
          category: string
          published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          couple_names?: string
          location?: string
          date?: string
          story_text?: string
          cover_image?: string
          category?: string
          published?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_images: {
        Row: {
          id: string
          project_id: string
          image_url: string
          order_index: number
          caption: string | null
          alt_text: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          image_url: string
          order_index: number
          caption?: string | null
          alt_text?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          image_url?: string
          order_index?: number
          caption?: string | null
          alt_text?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_images_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      wordpress_articles: {
        Row: {
          id: string
          wp_id: number
          slug: string
          title: string
          content: string
          excerpt: string | null
          featured_image: string | null
          categories: string[] | null
          tags: string[] | null
          author_name: string | null
          published_date: string | null
          imported_at: string
          last_synced: string
          sync_status: string
        }
        Insert: {
          id?: string
          wp_id: number
          slug: string
          title: string
          content: string
          excerpt?: string | null
          featured_image?: string | null
          categories?: string[] | null
          tags?: string[] | null
          author_name?: string | null
          published_date?: string | null
          imported_at?: string
          last_synced?: string
          sync_status?: string
        }
        Update: {
          id?: string
          wp_id?: number
          slug?: string
          title?: string
          content?: string
          excerpt?: string | null
          featured_image?: string | null
          categories?: string[] | null
          tags?: string[] | null
          author_name?: string | null
          published_date?: string | null
          imported_at?: string
          last_synced?: string
          sync_status?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          id: string
          title: string
          description: string | null
          youtube_url: string
          youtube_id: string
          thumbnail_url: string | null
          category: string
          duration: string | null
          is_featured: boolean
          order_index: number
          published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          youtube_url: string
          youtube_id: string
          thumbnail_url?: string | null
          category?: string
          duration?: string | null
          is_featured?: boolean
          order_index?: number
          published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          youtube_url?: string
          youtube_id?: string
          thumbnail_url?: string | null
          category?: string
          duration?: string | null
          is_featured?: boolean
          order_index?: number
          published?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: string
          key: string
          value: string
          type: string
          label: string
          description: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value?: string
          type?: string
          label?: string
          description?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value?: string
          type?: string
          label?: string
          description?: string
          updated_at?: string
        }
        Relationships: []
      }
      uploads: {
        Row: {
          id: string
          filename: string
          url: string
          file_type: string | null
          size: number | null
          folder: string
          uploaded_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          filename: string
          url: string
          file_type?: string | null
          size?: number | null
          folder?: string
          uploaded_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          filename?: string
          url?: string
          file_type?: string | null
          size?: number | null
          folder?: string
          uploaded_by?: string | null
          created_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"]
export type Insertable<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"]
export type Updatable<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"]