import { supabase } from "@/integrations/supabase/client";

// Definiamo i tipi manualmente finché la generazione automatica non è pronta
export interface Project {
  id: string;
  slug: string;
  title: string;
  couple_names: string;
  location: string;
  date: string;
  story_text: string;
  cover_image: string;
  category: string;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  order_index: number;
  caption: string | null;
  alt_text: string | null;
  created_at: string;
}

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

export async function getProjectWithImages(slug: string): Promise<{ project: Project | null; images: ProjectImage[] }> {
  const project = await getProjectBySlug(slug);
  
  if (!project) {
    return { project: null, images: [] };
  }

  const images = await getProjectImages(project.id);
  return { project, images };
}

// Admin functions (require authentication)
export async function createProject(project: Omit<Project, "id" | "created_at" | "updated_at">): Promise<Project | null> {
  const { data, error } = await supabase
    .from("projects")
    .insert([project])
    .select()
    .single();

  if (error) {
    console.error("Error creating project:", error);
    return null;
  }

  return data;
}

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

export async function addProjectImage(image: Omit<ProjectImage, "id" | "created_at">): Promise<ProjectImage | null> {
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