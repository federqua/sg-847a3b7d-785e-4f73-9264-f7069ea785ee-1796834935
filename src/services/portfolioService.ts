import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

// Esporto il tipo Project
export type Project = Database["public"]["Tables"]["projects"]["Row"];

// Esporto il tipo ProjectGalleryImage
export type ProjectGalleryImage = Database["public"]["Tables"]["project_images"]["Row"];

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

// Get all projects (admin)
export async function getAllProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching all projects:", error);
    return [];
  }

  return data || [];
}

// Get featured projects for homepage
export async function getFeaturedProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("featured", true)
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(6);

  if (error) {
    console.error("Error fetching featured projects:", error);
    return [];
  }

  return data || [];
}

// Get published projects for portfolio
export async function getPublishedProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching published projects:", error);
    return [];
  }

  return data || [];
}

// Get single project by slug
export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) {
    console.error("Error fetching project:", error);
    return null;
  }

  return data;
}

// Helper per generare uno slug unico
async function generateUniqueSlug(baseSlug: string): Promise<string> {
  let slug = baseSlug;
  let counter = 1;
  
  while (true) {
    const { data } = await supabase
      .from("projects")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
      
    if (!data) return slug;
    
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

// Create new project
export async function createProject(project: {
  slug: string;
  title: string;
  couple_names: string;
  location: string;
  date: string;
  story_text: string;
  cover_image: string;
  header_image?: string;
  featured: boolean;
  published?: boolean;
}): Promise<Project | null> {
  // Genera uno slug unico se necessario
  const uniqueSlug = await generateUniqueSlug(project.slug);
  
  const { data, error } = await supabase
    .from("projects")
    .insert([{ ...project, slug: uniqueSlug }])
    .select()
    .single();

  if (error) {
    console.error("Error creating project:", error);
    throw error; // Rilancia l'errore per gestirlo nel frontend
  }

  return data;
}

// Update project
export async function updateProject(
  id: string,
  updates: Partial<{
    title: string;
    couple_names: string;
    location: string;
    date: string;
    story_text: string;
    cover_image: string;
    header_image: string;
    featured: boolean;
    published: boolean;
    slug: string;
  }>
): Promise<Project | null> {
  const { data, error } = await supabase
    .from("projects")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating project:", error);
    return null;
  }

  return data;
}

// Delete project
export async function deleteProject(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting project:", error);
    return false;
  }

  return true;
}

// Get project images
export async function getProjectImages(projectId: string): Promise<ProjectGalleryImage[]> {
  const { data, error } = await supabase
    .from("project_images")
    .select("*")
    .eq("project_id", projectId)
    .order("order_index", { ascending: true });

  if (error) {
    console.error("Error fetching project images:", error);
    return [];
  }

  return data || [];
}

// Add image to project - simplified version with just URL
export async function addProjectImage(
  projectId: string, 
  imageUrl: string
): Promise<ProjectGalleryImage | null> {
  // Get current count for order_index
  const { count } = await supabase
    .from("project_images")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId);
  
  const { data, error } = await supabase
    .from("project_images")
    .insert([{
      project_id: projectId,
      image_url: imageUrl,
      order_index: count || 0,
    }])
    .select()
    .single();

  if (error) {
    console.error("Error adding project image:", error);
    return null;
  }

  return data;
}

// Delete project image
export async function deleteProjectImage(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("project_images")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting project image:", error);
    return false;
  }

  return true;
}

// Reorder images - update each image individually
export async function reorderImages(updates: { id: string; order_index: number }[]): Promise<boolean> {
  for (const update of updates) {
    const { error } = await supabase
      .from("project_images")
      .update({ order_index: update.order_index })
      .eq("id", update.id);
    
    if (error) {
      console.error("Error reordering image:", error);
      return false;
    }
  }
  return true;
}