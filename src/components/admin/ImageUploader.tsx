import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { X, Upload, Image as ImageIcon, Check } from "lucide-react";
import { uploadMultipleImages } from "@/services/storageService";

interface ImageUploaderProps {
  projectId: string;
  onUploadComplete: (images: Array<{ url: string; path: string; originalName: string }>) => void;
  onCancel?: () => void;
}

export function ImageUploader({ projectId, onUploadComplete, onCancel }: ImageUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState("");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Filter only images
    const imageFiles = acceptedFiles.filter(file => file.type.startsWith("image/"));
    setFiles(prev => [...prev, ...imageFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif']
    },
    disabled: uploading
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setUploading(true);
    setProgress(0);

    const results = await uploadMultipleImages(files, projectId, (current, total) => {
      setProgress((current / total) * 100);
      setCurrentFile(files[current - 1]?.name || "");
    });

    setUploading(false);
    onUploadComplete(results);
    setFiles([]);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive 
            ? "border-black bg-stone-50" 
            : "border-stone-300 hover:border-stone-400"
        } ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <input {...getInputProps()} />
        <Upload className="w-12 h-12 mx-auto mb-4 text-stone-400" />
        <p className="text-stone-600 mb-2">
          {isDragActive 
            ? "Rilascia le foto qui..." 
            : "Trascina le foto qui, o clicca per selezionarle"}
        </p>
        <p className="text-stone-400 text-sm">
          Fino a 100 immagini. Supportati: JPG, PNG, WebP
        </p>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="bg-stone-50 rounded-lg p-4 max-h-64 overflow-y-auto">
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm font-medium text-stone-700">
              {files.length} file selezionati
            </p>
            {!uploading && (
              <button
                onClick={() => setFiles([])}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Svuota tutto
              </button>
            )}
          </div>

          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-white p-3 rounded border"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ImageIcon className="w-5 h-5 text-stone-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm truncate">{file.name}</p>
                    <p className="text-xs text-stone-400">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                {!uploading && (
                  <button
                    onClick={() => removeFile(index)}
                    className="p-1 hover:bg-stone-100 rounded flex-shrink-0"
                  >
                    <X className="w-4 h-4 text-stone-400" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Progress */}
      {uploading && (
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-sm text-stone-500">
            <span>Caricamento in corso...</span>
            <span>{Math.round(progress)}%</span>
          </div>
          {currentFile && (
            <p className="text-xs text-stone-400 truncate">
              Elaborazione: {currentFile}
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        {onCancel && !uploading && (
          <Button variant="outline" onClick={onCancel}>
            Annulla
          </Button>
        )}
        {files.length > 0 && (
          <Button
            onClick={handleUpload}
            disabled={uploading}
            className="bg-black hover:bg-stone-800"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                Caricamento...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Carica {files.length} foto
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}