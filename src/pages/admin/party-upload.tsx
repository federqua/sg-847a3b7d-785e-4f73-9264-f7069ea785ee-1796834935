import { useState, useEffect, useCallback, useRef } from "react";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Upload, 
  X, 
  Trash2, 
  ImageIcon, 
  AlertCircle,
  Loader2,
  Palette,
  Camera,
  Flame,
  Music,
  Sparkles,
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Tipi
interface PartyImage {
  id: string;
  image_url: string;
  title?: string;
  description?: string;
  key: string;
  order_index: number;
  created_at: string;
  section: string;
}

interface Category {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const categories: Category[] = [
  { id: "buffet", label: "Buffet", icon: <Palette className="w-4 h-4" /> },
  { id: "set", label: "Set fotografico", icon: <Camera className="w-4 h-4" /> },
  { id: "ingresso", label: "Ingresso", icon: <Flame className="w-4 h-4" /> },
  { id: "ballo", label: "Ballo", icon: <Music className="w-4 h-4" /> },
  { id: "polaroid", label: "Polaroid", icon: <Sparkles className="w-4 h-4" /> },
  { id: "album", label: "Album", icon: <BookOpen className="w-4 h-4" /> },
];

// Colori per le categorie
const categoryColors: Record<string, string> = {
  buffet: "from-amber-500/20 to-orange-500/20 border-amber-500/30",
  set: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
  ingresso: "from-red-500/20 to-rose-500/20 border-red-500/30",
  ballo: "from-purple-500/20 to-pink-500/20 border-purple-500/30",
  polaroid: "from-yellow-500/20 to-amber-500/20 border-yellow-500/30",
  album: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30",
};

export default function PartyUpload() {
  const [images, setImages] = useState<PartyImage[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("buffet");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<PartyImage | null>(null);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Logging helper
  const addLog = (message: string) => {
    console.log(message);
    setDebugLogs(prev => [...prev.slice(-9), `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  // Helper: Conversione WebP Client-side
  const convertToWebP = (file: File): Promise<{ blob: Blob; width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          // Max width 1920px per qualità desktop, ma compressa
          const MAX_WIDTH = 1920; 
          let width = img.width;
          let height = img.height;

          if (width > MAX_WIDTH) {
            height = (height * MAX_WIDTH) / width;
            width = MAX_WIDTH;
          }

          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context failure'));
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          
          // Conversione a WebP con qualità 0.8
          canvas.toBlob((blob) => {
            if (blob) {
              resolve({ blob, width, height });
            } else {
              reject(new Error('WebP conversion failed'));
            }
          }, 'image/webp', 0.8);
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Carica le immagini esistenti
  const loadImages = useCallback(async () => {
    addLog("Inizio caricamento immagini...");
    try {
      const { data, error } = await supabase
        .from("site_images")
        .select("*")
        .eq("section", "party_portfolio")
        .order("created_at", { ascending: false }); // Ordine cronologico inverso (più recenti prima)

      if (error) {
        addLog(`ERRORE DB: ${error.message}`);
        throw error;
      }

      addLog(`Caricate ${data?.length || 0} immagini`);
      setImages(data || []);
    } catch (err) {
      addLog(`ERRORE: ${err instanceof Error ? err.message : "Sconosciuto"}`);
      toast({
        title: "Errore",
        description: "Impossibile caricare le immagini",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  // Gestione file selezionati
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    addLog(`Selezionati ${files.length} file`);
    
    if (files.length === 0) return;

    // Filtra solo immagini
    const imageFiles = files.filter(f => f.type.startsWith("image/"));
    addLog(`${imageFiles.length} file sono immagini validhe`);

    setSelectedFiles(prev => [...prev, ...imageFiles]);
    
    // Crea preview
    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrls(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Rimuovi file dalla selezione
  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    addLog(`Rimosso file ${index}`);
  };

  // Upload delle immagini
  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    addLog(`Inizio upload di ${selectedFiles.length} file nella categoria "${selectedCategory}"`);

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      addLog(`Processando ${i + 1}/${selectedFiles.length}: ${file.name}`);

      try {
        // 0. Conversione in WebP
        addLog("Conversione in WebP...");
        const { blob, width, height } = await convertToWebP(file);
        const webpSize = blob.size;
        const originalSize = file.size;
        const savings = Math.round((1 - webpSize / originalSize) * 100);
        
        addLog(`Convertito: ${Math.round(originalSize/1024)}KB -> ${Math.round(webpSize/1024)}KB (-${savings}%)`);

        // 1. Upload su Storage
        // Struttura: party/categoria/timestamp_nomepulito.webp
        const cleanFileName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(7);
        const fileName = `${timestamp}_${cleanFileName}_${randomSuffix}.webp`;
        const filePath = `party/${selectedCategory}/${fileName}`;

        addLog(`Percorso Storage: ${filePath}`);

        const { error: uploadError } = await supabase.storage
          .from("wedding-photos")
          .upload(filePath, blob, {
            cacheControl: "31536000", // 1 anno (file immutabili)
            upsert: false,
            contentType: "image/webp",
          });

        if (uploadError) {
          addLog(`ERRORE UPLOAD: ${uploadError.message}`);
          errorCount++;
          continue;
        }

        addLog("Upload storage riuscito");

        // 2. Ottieni URL pubblico
        const { data: publicData } = supabase.storage
          .from("wedding-photos")
          .getPublicUrl(filePath);

        const publicUrl = publicData.publicUrl;
        
        // 3. Genera key univoca
        // Formato: party_categoria_timestamp_random
        const dbKey = `party_${selectedCategory}_${timestamp}_${randomSuffix}`;
        
        addLog(`Key DB generata: ${dbKey}`);

        // 4. Salva nel database
        const { error: dbError } = await supabase.from("site_images").insert({
          key: dbKey,
          image_url: publicUrl,
          section: "party_portfolio",
          order_index: 0,
          title: file.name, // Nome originale per riferimento
          description: null
        });

        if (dbError) {
          addLog(`ERRORE DB: ${dbError.message}`);
          // Tentativo di pulizia storage se DB fallisce
          await supabase.storage.from("wedding-photos").remove([filePath]);
          errorCount++;
          continue;
        }

        addLog("Salvataggio DB riuscito");
        successCount++;
      } catch (err) {
        addLog(`ERRORE CRITICO: ${err instanceof Error ? err.message : "Sconosciuto"}`);
        errorCount++;
      }

      setUploadProgress(((i + 1) / selectedFiles.length) * 100);
    }

    setIsUploading(false);

    // Ricarica le immagini per vederle subito
    await loadImages();

    // Reset selezione
    setSelectedFiles([]);
    setPreviewUrls([]);

    toast({
      title: successCount > 0 ? "Upload completato" : "Upload fallito",
      description: `${successCount} foto caricate (WebP)${errorCount > 0 ? `, ${errorCount} errori` : ""}`,
      variant: successCount > 0 ? "default" : "destructive",
    });
  };

  // Elimina immagine
  const handleDelete = async (image: PartyImage) => {
    addLog(`Eliminazione immagine ID: ${image.id}`);
    
    try {
      // 1. Elimina da DB
      const { error: dbError } = await supabase
        .from("site_images")
        .delete()
        .eq("id", image.id);

      if (dbError) {
        addLog(`ERRORE DB DELETE: ${dbError.message}`);
        throw dbError;
      }

      addLog("Record eliminato dal DB");

      // 2. Prova a eliminare dallo Storage (best effort)
      try {
        // Tentiamo di estrarre il path dallo URL
        // URL tipico: .../storage/v1/object/public/wedding-photos/party/buffet/filename.jpg
        const urlObj = new URL(image.image_url);
        // Cerchiamo la parte dopo l'ultimo slash del bucket se possibile, 
        // o assumiamo che contenga "party/"
        const pathIndex = image.image_url.indexOf("/party/");
        if (pathIndex !== -1) {
          const storagePath = image.image_url.substring(pathIndex + 1); // "party/..."
          addLog(`Path Storage stimato: ${storagePath}`);
          
          const { error: storageError } = await supabase.storage
            .from("wedding-photos")
            .remove([storagePath]);

          if (storageError) {
            addLog(`Warning Storage: ${storageError.message}`);
          } else {
            addLog("File eliminato dallo Storage");
          }
        }
      } catch (e) {
        addLog(`Impossibile eliminare file storage: ${e}`);
      }

      // Rimuovi localmente per UI reattiva
      setImages(prev => prev.filter(img => img.id !== image.id));
      setSelectedImage(null);
      
      toast({
        title: "Eliminato",
        description: "Immagine rimossa con successo",
      });
    } catch (err) {
      addLog(`ERRORE DELETE: ${err instanceof Error ? err.message : "Sconosciuto"}`);
      toast({
        title: "Errore",
        description: "Impossibile eliminare l'immagine",
        variant: "destructive",
      });
    }
  };

  // Filtra immagini per categoria
  // CORREZIONE IMPORTANTE: Ora controlla se la key *inizia* con il prefisso della categoria
  // invece di cercare una corrispondenza esatta
  const imagesByCategory = (categoryId: string) => {
    const prefix = `party_${categoryId}_`;
    return images.filter(img => 
      // Caso 1: Nuove chiavi uniche (es. party_buffet_12345)
      img.key.startsWith(prefix) || 
      // Caso 2: Vecchie chiavi legacy (es. party_buffet) - backward compatibility
      img.key === `party_${categoryId}` || 
      img.key === categoryId
    );
  };

  return (
    <>
      <Head>
        <title>Galleria Event | Admin</title>
      </Head>

      <div className="min-h-screen bg-[#0a0a0a] text-white font-sans">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-sm border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/admin">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </Button>
              <div>
                <h1 className="text-xl font-semibold">Galleria Event</h1>
                <p className="text-sm text-white/50">Gestione delle foto per le sezioni della pagina Eventi</p>
              </div>
            </div>
            <div className="text-sm text-white/50 bg-white/5 px-3 py-1 rounded-full border border-white/10">
              Totale nel DB: {images.length} foto
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Debug Console */}
          <Card className="mb-6 bg-black border-red-900/30 overflow-hidden">
            <div className="bg-red-950/20 px-4 py-2 border-b border-red-900/30 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span className="text-xs font-mono text-red-400 uppercase tracking-widest">System Log</span>
            </div>
            <CardContent className="p-0">
              <div className="h-32 overflow-y-auto p-4 font-mono text-xs text-red-200/70 space-y-1">
                {debugLogs.length === 0 ? (
                  <p className="opacity-30">In attesa di operazioni...</p>
                ) : (
                  debugLogs.map((log, i) => (
                    <p key={i} className="border-b border-white/5 pb-1 last:border-0">{log}</p>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Upload Column */}
            <div className="lg:col-span-1 space-y-6">
              <Card className="bg-[#111] border-white/10">
                <CardContent className="p-6">
                  <h2 className="text-lg font-medium mb-6 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-amber-400" />
                    Carica Nuove
                  </h2>
                  <p className="mb-6 text-sm leading-relaxed text-white/55">
                    Qui aggiorni le fotografie usate nelle sezioni interne della pagina Eventi. Le immagini della homepage Party si gestiscono invece dal pannello admin principale.
                  </p>

                  {/* Category Selection */}
                  <div className="mb-6">
                    <label className="text-xs uppercase tracking-widest text-white/40 mb-3 block">Seleziona Categoria</label>
                    <div className="grid grid-cols-2 gap-2">
                      {categories.map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`flex items-center gap-2 px-3 py-3 rounded-lg border text-sm transition-all text-left ${
                            selectedCategory === cat.id
                              ? "bg-amber-500/10 border-amber-500/50 text-amber-300"
                              : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                          }`}
                        >
                          <div className={selectedCategory === cat.id ? "text-amber-400" : "opacity-50"}>
                            {cat.icon}
                          </div>
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Drop Zone */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                      selectedFiles.length > 0 
                        ? "border-amber-500/50 bg-amber-500/5" 
                        : "border-white/10 hover:border-white/20 hover:bg-white/5"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                      <ImageIcon className="w-6 h-6 text-white/40" />
                    </div>
                    <p className="text-white/80 font-medium mb-1">
                      Clicca per selezionare
                    </p>
                    <p className="text-xs text-white/40">
                      JPG, PNG fino a 10MB
                    </p>
                  </div>

                  {/* Preview & Action */}
                  {previewUrls.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-6"
                    >
                      <div className="flex justify-between items-center mb-3">
                        <p className="text-xs text-white/50">
                          {previewUrls.length} foto pronte
                        </p>
                        <button 
                          onClick={() => { setSelectedFiles([]); setPreviewUrls([]); }}
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Annulla tutto
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-2 mb-4 max-h-40 overflow-y-auto pr-1">
                        {previewUrls.map((url, index) => (
                          <div key={index} className="relative aspect-square rounded-md overflow-hidden group bg-white/5">
                            <Image
                              src={url}
                              alt="Preview"
                              fill
                              className="object-cover"
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(index);
                              }}
                              className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-4 h-4 text-white" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <Button
                        onClick={handleUpload}
                        disabled={isUploading}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-black font-medium"
                      >
                        {isUploading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Caricamento {Math.round(uploadProgress)}%
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Carica {selectedFiles.length} Foto in {categories.find(c => c.id === selectedCategory)?.label}
                          </>
                        )}
                      </Button>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Gallery Column */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="buffet" className="w-full" onValueChange={setSelectedCategory}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-medium">Galleria Foto Caricate</h2>
                  <TabsList className="bg-white/5 p-1 h-auto flex-wrap justify-end">
                    {categories.map(cat => (
                      <TabsTrigger 
                        key={cat.id} 
                        value={cat.id}
                        className="text-xs data-[state=active]:bg-white/10"
                      >
                        {cat.label} ({imagesByCategory(cat.id).length})
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>

                {categories.map(cat => (
                  <TabsContent key={cat.id} value={cat.id} className="mt-0">
                    <div className={`min-h-[400px] rounded-2xl p-6 bg-gradient-to-br ${categoryColors[cat.id]} border`}>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-white/10 rounded-lg text-white">
                          {cat.icon}
                        </div>
                        <div>
                          <h3 className="text-lg font-medium text-white">{cat.label}</h3>
                          <p className="text-sm text-white/50">{imagesByCategory(cat.id).length} foto presenti</p>
                        </div>
                      </div>

                      {isLoading ? (
                        <div className="flex items-center justify-center h-64">
                          <Loader2 className="w-8 h-8 animate-spin text-white/20" />
                        </div>
                      ) : imagesByCategory(cat.id).length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-white/30 border-2 border-dashed border-white/5 rounded-xl">
                          <ImageIcon className="w-12 h-12 mb-4 opacity-50" />
                          <p>Nessuna foto caricata in questa sezione</p>
                          <p className="text-sm mt-2">Usa il pannello a sinistra per caricare</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                          <AnimatePresence mode="popLayout">
                            {imagesByCategory(cat.id).map((image) => (
                              <motion.div
                                key={image.id}
                                layout
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="relative aspect-square rounded-lg overflow-hidden group cursor-pointer shadow-lg bg-black/20"
                                onClick={() => setSelectedImage(image)}
                              >
                                <Image
                                  src={image.image_url}
                                  alt={image.title || cat.label}
                                  fill
                                  sizes="(max-width: 768px) 33vw, 20vw"
                                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                                  <Trash2 className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transform scale-50 group-hover:scale-100 transition-all duration-300" />
                                </div>
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </div>
        </main>

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent className="bg-[#1a1a1a] border-white/10 text-white sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-400">
                <Trash2 className="w-5 h-5" />
                Elimina Immagine
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-white/70 mb-4 text-sm">
                Sei sicuro di voler eliminare definitivamente questa immagine? 
                Non sarà più visibile nel portfolio.
              </p>
              {selectedImage && (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-black/50 border border-white/10">
                  <Image
                    src={selectedImage.image_url}
                    alt="Preview delete"
                    fill
                    className="object-contain"
                  />
                </div>
              )}
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="ghost" onClick={() => setSelectedImage(null)}>
                Annulla
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => selectedImage && handleDelete(selectedImage)}
              >
                Conferma Eliminazione
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}