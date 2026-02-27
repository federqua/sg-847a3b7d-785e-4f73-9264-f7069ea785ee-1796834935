import { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Camera, 
  Utensils, 
  Sparkles, 
  Music, 
  Image as ImageIcon, 
  BookHeart,
  Plus,
  X,
  Upload,
  Trash2,
  Loader2,
  ArrowLeft,
  Grid3X3
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { uploadImage, deleteImage } from "@/services/storageService";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

// Tipi
interface PortfolioImage {
  id: string;
  image_url: string;
  key: string;
  title: string;
  description: string | null;
  section: string;
  order_index: number;
  created_at: string;
}

interface Category {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
}

const CATEGORIES: Category[] = [
  {
    id: "buffet",
    title: "Buffet e dettagli del locale",
    description: "Tutte le emozioni ci fanno perdere spesso i colori dei dettagli che contano. Il cibo, la mise en place, l'atmosfera del locale.",
    icon: Utensils
  },
  {
    id: "set",
    title: "Un set bellissimo",
    description: "Prendiamoci il nostro tempo. Mezz'ora prima della festa, foto senza pose stucchevoli con famiglia e amici.",
    icon: Camera
  },
  {
    id: "ingresso",
    title: "L'inizio e l'ingresso",
    description: "Fuochi d'artificio e ingressi scenici, o iniziare la festa subito. Ogni ingresso è unico.",
    icon: Sparkles
  },
  {
    id: "ballo",
    title: "Balliamo!",
    description: "Adesso la festa va nel suo momento più bello: al centro della scena, presente ma senza mai dar fastidio.",
    icon: Music
  },
  {
    id: "polaroid",
    title: "Le polaroid e le stampe",
    description: "Le amano tutti, le vogliono tutti. Il ricordo reale della festa, distribuito ai ragazzi.",
    icon: ImageIcon
  },
  {
    id: "album",
    title: "Gli album",
    description: "I ricordi non lasciarli in digitale, falli tuoi. Album semplici, pratici e dalle dimensioni discrete.",
    icon: BookHeart
  }
];

export default function PartyPortfolioCompleto() {
  const [images, setImages] = useState<PortfolioImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const { toast } = useToast();

  // Carica immagini
  const loadImages = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("site_images")
        .select("*")
        .eq("section", "party_portfolio")
        .order("order_index", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) throw error;
      setImages(data || []);
    } catch (error) {
      console.error("Errore caricamento immagini:", error);
      toast({
        title: "Errore",
        description: "Impossibile caricare le immagini",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  // Estrae la categoria dalla key (formato: party_buffet_timestamp)
  const getCategoryFromKey = (key: string): string => {
    const parts = key.split('_');
    if (parts.length >= 2 && parts[0] === 'party') {
      return parts[1];
    }
    return '';
  };

  // Gestione file selezionati
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setSelectedFiles(files);
      const urls = files.map(file => URL.createObjectURL(file));
      setPreviewUrls(urls);
    }
  };

  // Upload immagini
  const handleUpload = async () => {
    if (selectedFiles.length === 0 || !selectedCategory) {
      toast({
        title: "Attenzione",
        description: "Seleziona almeno un file e una categoria",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);

    try {
      for (const file of selectedFiles) {
        const timestamp = Date.now();
        const fileExt = file.name.split('.').pop();
        const fileName = `party-portfolio/${selectedCategory}/${timestamp}.${fileExt}`;
        const imageKey = `party_${selectedCategory}_${timestamp}`;
        
        const result = await uploadImage(file, fileName);

        if (result) {
          const { error } = await supabase
            .from("site_images")
            .insert({
              key: imageKey,
              title: `Foto ${selectedCategory}`,
              description: `Foto della categoria ${selectedCategory}`,
              image_url: result.url,
              section: "party_portfolio",
              order_index: 0
            });

          if (error) throw error;
        }
      }

      toast({
        title: "Successo!",
        description: `${selectedFiles.length} foto caricate con successo`
      });

      await loadImages();
      setUploadOpen(false);
      setSelectedFiles([]);
      setPreviewUrls([]);
      setSelectedCategory("");
    } catch (error) {
      console.error("Errore upload:", error);
      toast({
        title: "Errore",
        description: "Impossibile caricare le foto",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  // Elimina immagine
  const handleDelete = async (image: PortfolioImage) => {
    if (!confirm("Sei sicuro di voler eliminare questa foto?")) return;

    try {
      const { error } = await supabase
        .from("site_images")
        .delete()
        .eq("id", image.id);

      if (error) throw error;

      // Estrai il percorso del file dall'URL
      const urlParts = image.image_url.split('/');
      const filePath = urlParts.slice(urlParts.indexOf('party-portfolio')).join('/');

      if (filePath) {
        await deleteImage(filePath);
      }

      await loadImages();
      toast({
        title: "Eliminato",
        description: "Foto rimossa con successo"
      });
    } catch (error) {
      console.error("Errore eliminazione:", error);
      toast({
        title: "Errore",
        description: "Impossibile eliminare la foto",
        variant: "destructive"
      });
    }
  };

  // Raggruppa immagini per categoria
  const imagesByCategory = CATEGORIES.map(cat => ({
    ...cat,
    images: images.filter(img => getCategoryFromKey(img.key) === cat.id)
  }));

  return (
    <>
      <Head>
        <title>Portfolio Completo Feste | Federqua Fotografo Napoli</title>
        <meta name="description" content="Portfolio completo delle feste fotografate: diciottesimi, comunioni, battesimi. Dettagli, set, ingressi, balli, polaroid e album." />
      </Head>

      <Navbar variant="solid" />

      <main className="min-h-screen bg-stone-50">
        {/* Hero */}
        <section className="relative h-[50vh] bg-stone-900 flex items-center justify-center">
          <div className="text-center text-white px-6">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs tracking-[0.3em] uppercase mb-4 text-white/60"
            >
              Portfolio Party
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-serif text-4xl md:text-6xl mb-6"
            >
              Portfolio Completo
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-white/70 max-w-xl mx-auto"
            >
              Esplora tutti i momenti delle feste attraverso le nostre categorie
            </motion.p>
          </div>
        </section>

        {/* Toolbar */}
        <section className="sticky top-16 z-40 bg-white border-b border-stone-200 py-4">
          <div className="container mx-auto px-6 flex items-center justify-between">
            <Button variant="ghost" asChild>
              <Link href="/party" className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Torna a Party
              </Link>
            </Button>
            
            <Button onClick={() => setUploadOpen(true)} className="gap-2">
              <Upload className="w-4 h-4" />
              Carica Foto
            </Button>
          </div>
        </section>

        {/* Categorie */}
        <section className="py-16 px-6">
          <div className="container mx-auto max-w-7xl space-y-24">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
              </div>
            ) : (
              imagesByCategory.map((category, index) => {
                const IconComponent = category.icon;
                const isEven = index % 2 === 0;

                return (
                  <motion.div
                    key={category.id}
                    id={category.id}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="scroll-mt-32"
                  >
                    {/* Header Categoria */}
                    <div className={`flex flex-col md:flex-row items-start gap-8 mb-8 ${isEven ? '' : 'md:flex-row-reverse'}`}>
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 bg-stone-900 text-white flex items-center justify-center rounded-lg">
                            <IconComponent className="w-6 h-6" />
                          </div>
                          <h2 className="font-serif text-3xl md:text-4xl text-stone-900">
                            {category.title}
                          </h2>
                        </div>
                        <p className="text-stone-600 text-lg leading-relaxed">
                          {category.description}
                        </p>
                        <p className="text-stone-400 text-sm mt-2">
                          {category.images.length} foto
                        </p>
                      </div>
                    </div>

                    {/* Galleria */}
                    {category.images.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {category.images.map((image, imgIndex) => (
                          <motion.div
                            key={image.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: imgIndex * 0.05 }}
                            className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-stone-200"
                          >
                            <img
                              src={image.image_url}
                              alt={image.description || category.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                            
                            {/* Overlay elimina */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                              <Button
                                variant="destructive"
                                size="icon"
                                className="h-10 w-10"
                                onClick={() => handleDelete(image)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-stone-100 rounded-lg p-12 text-center">
                        <Grid3X3 className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                        <p className="text-stone-500">Nessuna foto in questa categoria</p>
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => {
                            setSelectedCategory(category.id);
                            setUploadOpen(true);
                          }}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Aggiungi foto
                        </Button>
                      </div>
                    )}
                  </motion.div>
                );
              })
            )}
          </div>
        </section>
      </main>

      {/* Dialog Upload */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Carica Foto
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Selezione Categoria */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Seleziona Categoria *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      selectedCategory === cat.id
                        ? 'border-stone-900 bg-stone-50'
                        : 'border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <cat.icon className="w-5 h-5 mb-2 text-stone-600" />
                    <p className="text-sm font-medium">{cat.title}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Upload File */}
            {selectedCategory && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Seleziona Foto
                </label>
                <div className="border-2 border-dashed border-stone-300 rounded-lg p-8 text-center hover:border-stone-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                    id="photo-upload"
                  />
                  <label 
                    htmlFor="photo-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <Upload className="w-10 h-10 text-stone-400 mb-3" />
                    <p className="text-stone-600 font-medium">
                      Clicca per selezionare le foto
                    </p>
                    <p className="text-stone-400 text-sm mt-1">
                      Puoi caricare più foto contemporaneamente
                    </p>
                  </label>
                </div>
              </div>
            )}

            {/* Preview */}
            {previewUrls.length > 0 && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Preview ({previewUrls.length} foto)
                </label>
                <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-stone-50 rounded-lg">
                  {previewUrls.map((url, index) => (
                    <div key={index} className="relative aspect-square">
                      <img
                        src={url}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-full object-cover rounded"
                      />
                      <button
                        onClick={() => {
                          setSelectedFiles(prev => prev.filter((_, i) => i !== index));
                          setPreviewUrls(prev => prev.filter((_, i) => i !== index));
                          URL.revokeObjectURL(url);
                        }}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Azioni */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => {
                  setUploadOpen(false);
                  setSelectedFiles([]);
                  setPreviewUrls([]);
                  setSelectedCategory("");
                }}
                disabled={uploading}
              >
                Annulla
              </Button>
              <Button
                onClick={handleUpload}
                disabled={uploading || selectedFiles.length === 0 || !selectedCategory}
                className="gap-2"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Caricamento...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Carica {selectedFiles.length > 0 && `(${selectedFiles.length})`}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}