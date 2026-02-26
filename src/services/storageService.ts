import { supabase } from "@/integrations/supabase/client";

const BUCKET_NAME = "wedding-photos";

// Initialize bucket on first use
async function ensureBucket() {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const exists = buckets?.some(b => b.name === BUCKET_NAME);
    
    if (!exists) {
      const { error } = await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: 52428800, // 50MB per file
      });
      if (error) console.error("Error creating bucket:", error);
    }
  } catch (err) {
    console.error("Bucket check error:", err);
  }
}

export interface UploadResult {
  url: string;
  path: string;
  name: string;
  size: number;
}

// Helper: Sanitizza il nome della cartella per Supabase Storage
function sanitizeFolderName(name: string): string {
  return name
    .normalize("NFD") // Decompone i caratteri accentati (è → e + ̀)
    .replace(/[̀-ͯ]/g, "") // Rimuove i diacritici
    .toLowerCase() // Minuscole
    .replace(/[^a-z0-9-]/g, "-") // Sostituisce caratteri non alfanumerici con -
    .replace(/-+/g, "-") // Rimuove trattini multipli
    .replace(/^-|-$/g, ""); // Rimuove trattini iniziali/finali
}

export async function uploadImage(
  file: File,
  folder: string = "general",
  maxWidth?: number
): Promise<UploadResult | null> {
  await ensureBucket();
  
  try {
    // Sanitizza il nome della cartella
    const sanitizedFolder = sanitizeFolderName(folder);
    
    // Compressione lato client se necessario
    let processedFile = file;
    if (maxWidth && file.type.startsWith("image/")) {
      processedFile = await compressImage(file, maxWidth);
    }

    const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${sanitizedFolder}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, processedFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return {
      url: publicUrl,
      path: filePath,
      name: file.name,
      size: processedFile.size,
    };
  } catch (err) {
    console.error("Error uploading:", err);
    return null;
  }
}

export async function uploadMultipleImages(
  files: File[],
  folder: string = "general",
  maxWidth?: number,
  onProgress?: (current: number, total: number) => void
): Promise<UploadResult[]> {
  const results: UploadResult[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const result = await uploadImage(files[i], folder, maxWidth);
    if (result) {
      results.push(result);
    }
    onProgress?.(i + 1, files.length);
  }
  
  return results;
}

export async function deleteImage(path: string): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([path]);
    
    if (error) {
      console.error("Delete error:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Error deleting:", err);
    return false;
  }
}

// Get real storage stats from Supabase
export async function getStorageStats() {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list("", { limit: 1000 });

    if (error) throw error;

    let totalSize = 0;
    let fileCount = 0;

    // Recursively count all files
    async function countFiles(prefix: string = "") {
      const { data: items, error: listError } = await supabase.storage
        .from(BUCKET_NAME)
        .list(prefix);
      
      if (listError || !items) return;

      for (const item of items) {
        if (!item.id) {
          // It's a folder
          await countFiles(prefix ? `${prefix}/${item.name}` : item.name);
        } else {
          fileCount++;
          totalSize += item.metadata?.size || 0;
        }
      }
    }

    await countFiles();

    // Supabase free tier has 1GB limit
    const maxStorage = 1024 * 1024 * 1024; // 1GB in bytes
    
    return {
      used: totalSize,
      max: maxStorage,
      usedFormatted: formatBytes(totalSize),
      maxFormatted: "1 GB",
      percentage: Math.round((totalSize / maxStorage) * 100),
      files: fileCount,
    };
  } catch (error) {
    console.error("Error getting storage stats:", error);
    return {
      used: 0,
      max: 1024 * 1024 * 1024,
      usedFormatted: "0 MB",
      maxFormatted: "1 GB",
      percentage: 0,
      files: 0,
    };
  }
}

// List all images in a folder
export async function listImagesInFolder(folder: string): Promise<string[]> {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list(folder);

    if (error) {
      console.error("Error listing images:", error);
      return [];
    }

    return data
      ?.filter(item => item.id) // Only files, not folders
      ?.map(item => {
        const { data: { publicUrl } } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(`${folder}/${item.name}`);
        return publicUrl;
      }) || [];
  } catch (error) {
    console.error("Error listing images:", error);
    return [];
  }
}

// Helper: Compress image before upload
function compressImage(file: File, maxWidth: number): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;
      
      let width = img.width;
      let height = img.height;
      
      if (width > maxWidth) {
        height = (maxWidth / width) * height;
        width = maxWidth;
      }
      
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(new File([blob], file.name, { type: file.type }));
        } else {
          resolve(file);
        }
      }, file.type, 0.85);
    };
    img.onerror = () => resolve(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export interface StorageFile {
  name: string;
  path: string;
  url: string;
  size: number;
  createdAt: string;
}

export async function listAllFiles(): Promise<StorageFile[]> {
  try {
    const allFiles: StorageFile[] = [];
    
    async function listFolder(prefix: string = ""): Promise<void> {
      const { data: items, error } = await supabase.storage
        .from(BUCKET_NAME)
        .list(prefix);
      
      if (error || !items) return;

      for (const item of items) {
        const itemPath = prefix ? `${prefix}/${item.name}` : item.name;
        
        if (!item.id) {
          // It's a folder - recurse
          await listFolder(itemPath);
        } else {
          // It's a file
          const { data: { publicUrl } } = supabase.storage
            .from(BUCKET_NAME)
            .getPublicUrl(itemPath);
            
          allFiles.push({
            name: item.name,
            path: itemPath,
            url: publicUrl,
            size: item.metadata?.size || 0,
            createdAt: item.created_at || new Date().toISOString(),
          });
        }
      }
    }

    await listFolder();
    return allFiles;
  } catch (error) {
    console.error("Error listing all files:", error);
    return [];
  }
}