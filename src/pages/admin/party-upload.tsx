import { useState, useEffect, useCallback, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Upload, 
  X, 
  Trash2, 
  ImageIcon, 
  Check,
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

  // Carica le immagini esistenti
  const loadImages = useCallback(async () => {
    addLog("Inizio caricamento immagini...");
    try {
      const { data, error } = await supabase
        .from("site_images")
        .select("*")
        .eq("section", "party_portfolio")
        .order("order_index", { ascending: true });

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
      addLog(`Upload file ${i + 1}/${selectedFiles.length}: ${file.name}`);

      try {
        // 1. Upload su Storage
        const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `party/${selectedCategory}/${fileName}`;

        addLog(`Percorso: ${filePath}`);

        const { error: uploadError } = await supabase.storage
          .from("wedding-photos")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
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
        addLog(`URL: ${publicUrl.substring(0, 50)}...`);

        // 3. Genera una key unica per la tabella site_images
        const uniqueSuffix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const dbKey = `party_${selectedCategory}_${uniqueSuffix}`;

        // 4. Salva nel database
        const { error: dbError } = await supabase.from("site_images").insert({
          key: dbKey,
          image_url: publicUrl,
          section: "party_portfolio",
          order_index: 0,
          title: file.name,
        });

        if (dbError) {
          addLog(`ERRORE DB: ${dbError.message}`);
          // Prova a cancellare il file dallo storage per evitare orfani
          await supabase.storage.from("wedding-photos").remove([filePath]);
          errorCount++;
          continue;
        }

        addLog("Salvataggio DB riuscito");
        successCount++;
      } catch (err) {
        addLog(`ERRORE: ${err instanceof Error ? err.message : "Sconosciuto"}`);
        errorCount++;
      }

      setUploadProgress(((i + 1) / selectedFiles.length) * 100);
    }

    setIsUploading(false);

    // Ricarica le immagini
    await loadImages();

    // Reset
    setSelectedFiles([]);
    setPreviewUrls([]);

    toast({
      title: successCount > 0 ? "Upload completato" : "Upload fallito",
      description: `${successCount} foto caricate con successo${errorCount > 0 ? `, ${errorCount} errori` : ""}`,
      variant: successCount > 0 ? "default" : "destructive",
    });
  };

  // Elimina immagine
  const handleDelete = async (image: PartyImage) => {
    addLog(`Eliminazione immagine ${image.id}...`);
    
    try {
      // Estrai il percorso dall'URL
      const urlParts = image.image_url.split("/");
      const filePath = urlParts.slice(urlParts.indexOf("party")).join("/");
      
      addLog(`Percorso file: ${filePath}`);

      // 1. Elimina da DB
      const { error: dbError } = await supabase
        .from("site_images")
        .delete()
        .eq("id", image.id);

      if (dbError) {
        addLog(`ERRORE DB: ${dbError.message}`);
        throw dbError;
      }

      addLog("Eliminato da DB");

      // 2. Elimina da Storage
      const { error: storageError } = await supabase.storage
        .from("wedding-photos")
        .remove([filePath]);

      if (storageError) {
        addLog(`AVVISO Storage: ${storageError.message}`);
        // Non falliamo se lo storage fallisce
      } else {
        addLog("Eliminato da Storage");
      }

      await loadImages();
      setSelectedImage(null);
      
      toast({
        title: "Eliminato",
        description: "Immagine rimossa con successo",
      });
    } catch (err) {
      addLog(`ERRORE: ${err instanceof Error ? err.message : "Sconosciuto"}`);
      toast({
        title: "Errore",
        description: "Impossibile eliminare l'immagine",
        variant: "destructive",
      });
    }
  };

  const imagesByCategory = (categoryId: string) => 
    images.filter(img => img.key === categoryId);

  return (
    <>
      <Head>
        <title>Party Upload | Admin</title>
      </Head>

      <div className="min-h-screen bg-[#0a0a0a] text-white">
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
                <h1 className="text-xl font-semibold">Party Upload</h1>
                <p className="text-sm text-white/50">Carica le foto del portfolio party</p>
              </div>
            </div>
            <div className="text-sm text-white/50">
              Totale: {images.length} foto
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Debug Panel */}
          <Card className="mb-6 bg-red-950/20 border-red-500/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2 text-red-400">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Debug Console</span>
              </div>
              <div className="text-xs font-mono text-red-300/70 space-y-1 max-h-32 overflow-y-auto">
                {debugLogs.length === 0 ? (
                  <p>Nessun log...</p>
                ) : (
                  debugLogs.map((log, i) => <p key={i}>{log}</p>)
                )}
              </div>
            </CardContent>
          </Card>

          {/* Upload Section */}
          <Card className="mb-8 bg-white/5 border-white/10">
            <CardContent className="p-6">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-amber-400" />
                Carica Nuove Foto
              </h2>

              {/* Category Selection */}
              <div className="mb-6">
                <label className="text-sm text-white/60 mb-2 block">Categoria</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                        selectedCategory === cat.id
                          ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                          : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                      }`}
                    >
                      {cat.icon}
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Drop Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-amber-500/50 hover:bg-amber-500/5 transition-all cursor-pointer"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <ImageIcon className="w-12 h-12 mx-auto text-white/30 mb-4" />
                <p className="text-white/60 mb-2">
                  Trascina le foto qui o clicca per selezionarle
                </p>
                <p className="text-sm text-white/40">
                  JPG, PNG, WebP - Max 10MB per file
                </p>
              </div>

              {/* Preview */}
              {previewUrls.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm text-white/60 mb-3">
                    {previewUrls.length} file selezionati
                  </p>
                  <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                    {previewUrls.map((url, index) => (
                      <div key={index} className="relative aspect-square rounded-lg overflow-hidden group">
                        <Image
                          src={url}
                          alt={`Preview ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(index);
                          }}
                          className="absolute top-1 right-1 p-1 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <Button
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="mt-4 bg-amber-500 hover:bg-amber-600 text-black"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Upload {Math.round(uploadProgress)}%
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Carica {selectedFiles.length} foto
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Gallery Tabs */}
          <Tabs defaultValue="buffet" className="w-full">
            <TabsList className="w-full flex-wrap h-auto bg-white/5 p-1 mb-6">
              {categories.map(cat => (
                <TabsTrigger 
                  key={cat.id} 
                  value={cat.id}
                  className="flex items-center gap-2 data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300"
                >
                  {cat.icon}
                  <span className="hidden sm:inline">{cat.label}</span>
                  <span className="sm:hidden">{cat.label.split(" ")[0]}</span>
                  <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full">
                    {imagesByCategory(cat.id).length}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>

            {categories.map(cat => (
              <TabsContent key={cat.id} value={cat.id} className="mt-0">
                <div className={`rounded-2xl p-6 bg-gradient-to-br ${categoryColors[cat.id]} border`}>
                  <h3 className="text-xl font-medium mb-4 flex items-center gap-2">
                    {cat.icon}
                    {cat.label}
                  </h3>

                  {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
                    </div>
                  ) : imagesByCategory(cat.id).length === 0 ? (
                    <div className="text-center py-12 text-white/40">
                      <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>Nessuna foto in questa categoria</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {imagesByCategory(cat.id).map((image) => (
                        <motion.div
                          key={image.id}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer"
                          onClick={() => setSelectedImage(image)}
                        >
                          <Image
                            src={image.image_url}
                            alt={image.title || cat.label}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedImage(image);
                            }}
                            className="absolute top-2 right-2 p-2 bg-red-500/80 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </main>

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent className="bg-[#1a1a1a] border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>Elimina Immagine</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-white/60 mb-4">
                Sei sicuro di voler eliminare questa immagine? L'azione è irreversibile.
              </p>
              {selectedImage && (
                <div className="relative aspect-video rounded-lg overflow-hidden">
                  <Image
                    src={selectedImage.image_url}
                    alt="Da eliminare"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setSelectedImage(null)}>
                Annulla
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => selectedImage && handleDelete(selectedImage)}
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