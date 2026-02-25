import { supabase } from "@/integrations/supabase/client";

const BUCKET_NAME = "wedding-photos";

export interface UploadResult {
  url: string;
  path: string;
  originalName: string;
}

// Get storage stats
export async function getStorageStats(): Promise<{ used: number; limit: number }> {
  try {
    const { data, error } = await supabase.storage.from(BUCKET_NAME).list();
    if (error) throw error;
    
    const used = data?.reduce((acc, file) => acc + (file.metadata?.size || 0), 0) || 0;
    return { used, limit: 500 * 1024 * 1024 };
  } catch {
    return { used: 0, limit: 500 * 1024 * 1024 };
  }
}

// Upload single image to Supabase Storage
export async function uploadImage(
  file: File,
  folder: string = "general"
): Promise<UploadResult | null> {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return null;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return {
      url: publicUrl,
      path: filePath,
      originalName: file.name,
    };
  } catch (error) {
    console.error("Error uploading image:", error);
    return null;
  }
}

// Delete image from storage
export async function deleteImage(path: string): Promise<boolean> {
  try {
    const { error } = await supabase.storage.from(BUCKET_NAME).remove([path]);
    if (error) {
      console.error("Delete error:", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error deleting image:", error);
    return false;
  }
}

// Get storage bucket info
export async function getStorageInfo(): Promise<{ used: number; limit: number }> {
  try {
    // Get bucket size info
    const { data, error } = await supabase.storage.from(BUCKET_NAME).list("");
    
    if (error) throw error;

    // Calculate total size (approximate)
    let used = 0;
    if (data) {
      for (const item of data) {
        if (item.metadata?.size) {
          used += item.metadata.size;
        }
      }
    }

    return { used, limit: 500 * 1024 * 1024 }; // 500MB limit
  } catch {
    return { used: 0, limit: 500 * 1024 * 1024 };
  }
}

export async function listImages(folder: string = "general"): Promise<string[]> {
  try {
    const { data, error } = await supabase.storage.from(BUCKET_NAME).list(folder);
    if (error) {
      console.error("List error:", error);
      return [];
    }
    return data?.map(file => {
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(`${folder}/${file.name}`);
      return publicUrl;
    }) || [];
  } catch (error) {
    console.error("Error listing images:", error);
    return [];
  }
}