import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

// Esporto il tipo Project
export type Project = Database["public"]["Tables"]["projects"]["Row"];
type ProjectImage = Database["public"]["Tables"]["project_images"]["Row"];

// ============ PROJECTS (MATRIMONI) ============

// Get all published projects for portfolio page
export async function getAllProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching projects:", error);
    return [];
  }

  return data || [];
}

// Get featured projects for homepage
export async function getFeaturedProjects(limit: number = 3): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching featured projects:", error);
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
    .eq("published", true)
    .single();

  if (error) {
    console.error("Error fetching project:", error);
    return null;
  }

  return data;
}

// Get project with all images
export async function getProjectWithImages(slug: string): Promise<{ 
  project: Project | null; 
  images: ProjectImage[] 
}> {
  const project = await getProjectBySlug(slug);
  
  if (!project) {
    return { project: null, images: [] };
  }

  const images = await getProjectImages(project.id);
  return { project, images };
}

// Get images for a project
export async function getProjectImages(projectId: string): Promise<ProjectImage[]> {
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

// ============ ADMIN FUNCTIONS ============

// Create new project
export async function createProject(project: {
  slug: string;
  title: string;
  couple_names: string;
  location: string;
  date: string;
  description: string;
  cover_image: string;
  header_image: string;
  featured: boolean;
  published?: boolean;
}): Promise<Project | null> {
  const { data, error } = await supabase
    .from("projects")
    .insert([{ ...project, published: project.published ?? true }])
    .select()
    .single();

  if (error) {
    console.error("Error creating project:", error);
    return null;
  }

  return data;
}

// Update project
export async function updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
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

// Delete project and all its images
export async function deleteProject(id: string): Promise<boolean> {
  // First delete all images
  const { error: imagesError } = await supabase
    .from("project_images")
    .delete()
    .eq("project_id", id);

  if (imagesError) {
    console.error("Error deleting project images:", imagesError);
  }

  // Then delete project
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

// Add image to project
export async function addProjectImage(image: {
  project_id: string;
  image_url: string;
  order_index: number;
  caption?: string;
  alt_text?: string;
}): Promise<ProjectImage | null> {
  const { data, error } = await supabase
    .from("project_images")
    .insert([image])
    .select()
    .single();

  if (error) {
    console.error("Error adding project image:", error);
    return null;
  }

  return data;
}

// Delete single image
export async function deleteProjectImage(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("project_images")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting image:", error);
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

// Get all projects for admin (including unpublished)
export async function getAllProjectsAdmin(): Promise<Project[]> {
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