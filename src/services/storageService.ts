import { supabase } from "@/integrations/supabase/client";

const BUCKET_NAME = "wedding-photos";
const MAX_WIDTH = 1920;
const QUALITY = 0.85;

// Compress and convert image to WebP
export async function compressImage(
  file: File,
  options: { maxWidth?: number; quality?: number } = {}
): Promise<Blob> {
  const maxWidth = options.maxWidth || MAX_WIDTH;
  const quality = options.quality || QUALITY;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    img.onload = () => {
      let { width, height } = img;

      // Resize if larger than maxWidth
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);

      // Convert to WebP
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Failed to compress image"));
          }
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = URL.createObjectURL(file);
  });
}

// Upload single image to Supabase Storage
export async function uploadImage(
  file: File,
  projectId: string,
  filename: string
): Promise<{ url: string; path: string } | null> {
  try {
    // Compress image first
    const compressedBlob = await compressImage(file);
    const webpFilename = filename.replace(/\.[^/.]+$/, "") + ".webp";

    const path = `projects/${projectId}/${webpFilename}`;
    
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, compressedBlob, {
        contentType: "image/webp",
        upsert: true,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return null;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(path);

    return { url: publicUrl, path };
  } catch (error) {
    console.error("Error uploading image:", error);
    return null;
  }
}

// Upload multiple images
export async function uploadMultipleImages(
  files: File[],
  projectId: string,
  onProgress?: (current: number, total: number) => void
): Promise<Array<{ url: string; path: string; originalName: string }>> {
  const results: Array<{ url: string; path: string; originalName: string }> = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const result = await uploadImage(file, projectId, file.name);

    if (result) {
      results.push({
        url: result.url,
        path: result.path,
        originalName: file.name,
      });
    }

    onProgress?.(i + 1, files.length);
  }

  return results;
}

// Delete image from storage
export async function deleteImage(path: string): Promise<boolean> {
  const { error } = await supabase.storage.from(BUCKET_NAME).remove([path]);

  if (error) {
    console.error("Delete error:", error);
    return false;
  }

  return true;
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