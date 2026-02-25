import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadImage, type UploadResult } from "@/services/storageService";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  folder?: string;
  onUploadComplete: (result: UploadResult[]) => void;
  maxWidth?: number;
  maxFiles?: number;
  accept?: Record<string, string[]>;
}

export function ImageUploader({
  folder = "general",
  onUploadComplete,
  maxWidth = 1200,
  maxFiles = 9999,
  accept = {
    'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif']
  }
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const compressImage = async (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob((blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.webp'), {
                type: 'image/webp'
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          }, 'image/webp', 0.85);
        };
      };
    });
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    setUploading(true);
    setProgress(0);
    
    const results: UploadResult[] = [];
    
    try {
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        setProgress(Math.round((i / acceptedFiles.length) * 50));
        
        // Show preview for first image
        if (i === 0) {
          const reader = new FileReader();
          reader.onloadend = () => setPreview(reader.result as string);
          reader.readAsDataURL(file);
        }
        
        // Compress and upload
        const compressedFile = await compressImage(file);
        setProgress(Math.round(((i + 0.5) / acceptedFiles.length) * 100));
        
        const result = await uploadImage(compressedFile, folder);
        if (result) {
          results.push(result);
        }
        
        setProgress(Math.round(((i + 1) / acceptedFiles.length) * 100));
      }
      
      onUploadComplete(results);
      setPreview(null);
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [folder, maxWidth, onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    maxFiles,
    accept,
    disabled: uploading
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-lg p-8 transition-colors cursor-pointer",
          isDragActive ? "border-stone-900 bg-stone-50" : "border-stone-300 hover:border-stone-400",
          uploading && "pointer-events-none opacity-50"
        )}
      >
        <input {...getInputProps()} />
        
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              <img
                src={preview}
                alt="Preview"
                className="max-h-48 mx-auto rounded-lg object-contain"
              />
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                  <div className="text-center text-white">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p className="text-sm">{progress}%</p>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-stone-100 flex items-center justify-center">
                {uploading ? (
                  <Loader2 className="w-8 h-8 text-stone-600 animate-spin" />
                ) : (
                  <Upload className="w-8 h-8 text-stone-600" />
                )}
              </div>
              
              {isDragActive ? (
                <p className="text-stone-900 font-medium">Rilascia le immagini qui...</p>
              ) : (
                <>
                  <p className="text-stone-900 font-medium mb-1">
                    Trascina le immagini qui
                  </p>
                  <p className="text-stone-500 text-sm">
                    o clicca per selezionare (max {maxFiles} {maxFiles === 1 ? 'file' : 'files'})
                  </p>
                  <p className="text-stone-400 text-xs mt-2">
                    JPEG, PNG, WebP fino a 10MB
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {fileRejections.length > 0 && (
        <div className="mt-2 text-sm text-red-600">
          {fileRejections.map(({ file, errors }) => (
            <div key={file.name}>
              {file.name}: {errors.map(e => e.message).join(', ')}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}