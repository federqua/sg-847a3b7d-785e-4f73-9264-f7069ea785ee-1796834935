import { useState, useEffect, useCallback, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Upload, 
  Trash2, 
  ImageIcon, 
  Loader2, 
  CheckCircle2,
  Palette,
  Camera,
  Flame,
  Music,
  Sparkles,
  BookOpen,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { uploadImage, deleteImage } from "@/services/storageService";
import { useToast } from "@/hooks/use-toast";

interface PartyImage {
  id: string;
  image_url: string;
  title?: string;
  description?: string;
  key: string;
  order_index: number;
}

interface Category {
  id: string;
  key: string;
  title: string;
  icon: React.ReactNode;
  color: string;
}

const categories: Category[] = [
  { id: "buffet", key: "party_buffet", title: "Buffet e dettagli", icon: <Palette className="w-5 h-5" />, color: "from-orange-500 to-amber-500" },
  { id: "set", key: "party_set", title: "Set fotografico", icon: <Camera className="w-5 h-5" />, color: "from-blue-500 to-cyan-500" },
  { id: "ingresso", key: "party_ingresso", title: "Ingresso", icon: <Flame className="w-5 h-5" />, color: "from-red-500 to-orange-500" },
  { id: "ballo", key: "party_ballo", title: "Ballo", icon: <Music className="w-5 h-5" />, color: "from-purple-500 to-pink-500" },
  { id: "polaroid", key: "party_polaroid", title: "Polaroid", icon: <Sparkles className="w-5 h-5" />, color: "from-emerald-500 to-teal-500" },
  { id: "album", key: "party_album", title: "Album", icon: <BookOpen className="w-5 h-5" />, color: "from-indigo-500 to-violet-500" },
];

export default function PartyUpload() {
  const [images, setImages] = useState<PartyImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("buffet");
  const [previewFiles, setPreviewFiles] = useState<File[]>([]);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; image: PartyImage | null }>({ open: false, image: null });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Carica le immagini dal database
  const loadImages = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("site_images")
        .select("*")
        .eq("section", "party_portfolio")
        .order("order_index", { ascending: true });

      if (error) throw error;
      setImages(data || []);
    } catch (error) {
      console.error("Errore caricamento:", error);
      toast({
        title: "Errore",
        description: "Impossibile caricare le immagini",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  // Filtra immagini per categoria
  const getImagesForCategory = (key: string) => {
    return images.filter(img => img.key === key);
  };

  // Gestione selezione file
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setPreviewFiles(files);
    }
  };

  // Upload
  const handleUpload = async () => {
    if (previewFiles.length === 0) return;
    
    setUploading(true);
    const categoryKey = categories.find(c => c.id === selectedCategory)?.key;
    if (!categoryKey) return;

    try {
      for (const file of previewFiles) {
        const result = await uploadImage(file, categoryKey);
        
        if (result) {
          const { error } = await supabase
            .from("site_images")
            .insert({
              image_url: result.url,
              section: "party_portfolio",
              key: categoryKey,
              title: file.name,
              order_index: 0
            });

          if (error) throw error;
        }
      }

      toast({
        title: "Upload completato!",
        description: `${previewFiles.length} foto caricate con successo`,
      });
      
      setPreviewFiles([]);
      await loadImages();
    } catch (error) {
      console.error("Errore upload:", error);
      toast({
        title: "Errore upload",
        description: "Si è verificato un problema durante il caricamento",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Elimina
  const handleDelete = async () => {
    if (!deleteDialog.image) return;
    
    try {
      const filePath = deleteDialog.image.image_url.split('/').pop();
      if (filePath) {
        await deleteImage(`${deleteDialog.image.key}/${filePath}`);
      }

      const { error } = await supabase
        .from("site_images")
        .delete()
        .eq("id", deleteDialog.image.id);

      if (error) throw error;

      toast({
        title: "Eliminata!",
        description: "Foto rimossa con successo",
      });
      
      await loadImages();
    } catch (error) {
      console.error("Errore eliminazione:", error);
      toast({
        title: "Errore",
        description: "Impossibile eliminare la foto",
        variant: "destructive",
      });
    } finally {
      setDeleteDialog({ open: false, image: null });
    }
  };

  // Rimuovi dalla preview
  const removePreview = (index: number) => {
    setPreviewFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <>
      <Head>
        <title>Uploader Party | Admin</title>
      </Head>

      <div className="min-h-screen bg-neutral-950 text-white">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-neutral-950/80 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Admin
                </Link>
              </Button>
              <div className="h-6 w-px bg-white/20" />
              <h1 className="font-semibold text-lg">Party Uploader</h1>
            </div>
            <div className="flex items-center gap-2 text-sm text-white/50">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {images.length} foto totali
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Upload Section */}
          <Card className="bg-neutral-900 border-white/10 mb-8">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Selezione Categoria */}
                <div>
                  <label className="text-sm font-medium text-white/70 mb-3 block">
                    Seleziona Categoria
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${
                          selectedCategory === cat.id
                            ? "border-white/30 bg-white/10"
                            : "border-white/5 bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        <div className={`p-2 rounded-lg bg-gradient-to-br ${cat.color}`}>
                          {cat.icon}
                        </div>
                        <span className="text-xs text-center">{cat.title}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Upload Area */}
                <div>
                  <label className="text-sm font-medium text-white/70 mb-3 block">
                    Carica Foto
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-white/40 transition-colors cursor-pointer bg-white/5"
                  >
                    <Upload className="w-8 h-8 mx-auto mb-3 text-white/40" />
                    <p className="text-sm text-white/60">
                      Clicca per selezionare o trascina qui
                    </p>
                    <p className="text-xs text-white/40 mt-1">
                      JPG, PNG, WebP fino a 10MB
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Preview Files */}
              <AnimatePresence>
                {previewFiles.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 pt-6 border-t border-white/10"
                  >
                    <p className="text-sm text-white/70 mb-3">
                      {previewFiles.length} file selezionati
                    </p>
                    <div className="flex flex-wrap gap-3 mb-4">
                      {previewFiles.map((file, idx) => (
                        <div key={idx} className="relative group">
                          <div className="w-20 h-20 rounded-lg bg-neutral-800 flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-white/30" />
                          </div>
                          <button
                            onClick={() => removePreview(idx)}
                            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          <p className="text-[10px] text-white/40 mt-1 truncate w-20">
                            {file.name}
                          </p>
                        </div>
                      ))}
                    </div>
                    <Button
                      onClick={handleUpload}
                      disabled={uploading}
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Caricamento...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Carica {previewFiles.length} foto
                        </>
                      )}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Gallery Tabs */}
          <Tabs defaultValue="buffet" className="w-full">
            <TabsList className="bg-neutral-900 border border-white/10 mb-6 flex flex-wrap h-auto gap-2 p-2">
              {categories.map((cat) => (
                <TabsTrigger
                  key={cat.id}
                  value={cat.id}
                  className="data-[state=active]:bg-white/10 data-[state=active]:text-white"
                >
                  <span className="hidden sm:inline mr-2">{cat.icon}</span>
                  {cat.title}
                  <span className="ml-2 text-xs text-white/40">
                    ({getImagesForCategory(cat.key).length})
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>

            {categories.map((cat) => {
              const catImages = getImagesForCategory(cat.key);
              
              return (
                <TabsContent key={cat.id} value={cat.id}>
                  {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="aspect-square bg-neutral-800 rounded-lg animate-pulse" />
                      ))}
                    </div>
                  ) : catImages.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {catImages.map((image) => (
                        <motion.div
                          key={image.id}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="group relative aspect-square rounded-xl overflow-hidden bg-neutral-800"
                        >
                          <Image
                            src={image.image_url}
                            alt={image.title || ""}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors" />
                          <button
                            onClick={() => setDeleteDialog({ open: true, image })}
                            className="absolute top-2 right-2 p-2 rounded-full bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {image.title && (
                            <p className="absolute bottom-0 left-0 right-0 p-2 text-xs text-white/80 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity truncate">
                              {image.title}
                            </p>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 bg-neutral-900/50 rounded-xl border border-white/5 border-dashed">
                      <ImageIcon className="w-12 h-12 mx-auto text-white/20 mb-4" />
                      <p className="text-white/40">Nessuna foto in questa categoria</p>
                      <p className="text-white/30 text-sm mt-1">
                        Seleziona questa categoria e carica le foto sopra
                      </p>
                    </div>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        </main>

        {/* Delete Dialog */}
        <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, image: null })}>
          <DialogContent className="bg-neutral-900 border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>Elimina Foto</DialogTitle>
              <DialogDescription className="text-white/60">
                Sei sicuro di voler eliminare questa foto? L&apos;azione è irreversibile.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-3 mt-4">
              <Button
                variant="ghost"
                onClick={() => setDeleteDialog({ open: false, image: null })}
              >
                Annulla
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Elimina
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}