import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Upload, Trash2, ExternalLink, Save, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageUploader } from "@/components/admin/ImageUploader";
import {
  getSiteImagesBySection,
  insertSiteImage,
  deleteSiteImage,
  updateSiteImageOrder,
  type SiteImage,
} from "@/services/siteImagesService";
import { getSetting, updateSetting } from "@/services/siteSettingsService";
import { getCurrentUser } from "@/services/authService";
import { useRouter } from "next/router";

const SECTION = "album2027_portfolio";
const VIDEO_SETTING_KEY = "album_2027_video_url";

const categories = [
  { id: "grafica", label: "Copertina Grafica", key: "album2027_grafica" },
  { id: "premium", label: "Copertina Premium", key: "album2027_premium" },
  { id: "plexiglass", label: "Copertina Plexiglass", key: "album2027_plexiglass" },
];

export default function AlbumUpload2027() {
  const router = useRouter();
  const [images, setImages] = useState<SiteImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("grafica");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoInput, setVideoInput] = useState("");
  const [savingVideo, setSavingVideo] = useState(false);

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  async function checkAuthAndLoad() {
    const user = await getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    loadImages();
    loadVideo();
  }

  async function loadImages() {
    setLoading(true);
    const data = await getSiteImagesBySection(SECTION);
    setImages(data.sort((a, b) => a.order_index - b.order_index));
    setLoading(false);
  }

  async function loadVideo() {
    const value = await getSetting(VIDEO_SETTING_KEY);
    setVideoUrl(value || "");
    setVideoInput(value || "");
  }

  async function handleSaveVideo() {
    setSavingVideo(true);
    const success = await updateSetting(VIDEO_SETTING_KEY, videoInput.trim());
    if (success) {
      setVideoUrl(videoInput.trim());
    }
    setSavingVideo(false);
  }

  const currentCategoryKey = categories.find((c) => c.id === activeTab)?.key || categories[0].key;
  const displayedImages = images.filter((img) => img.key === currentCategoryKey);

  async function handleUploadImages(results: any[]) {
    if (results.length === 0) return;
    setLoading(true);
    const nextOrder = displayedImages.length;
    for (let i = 0; i < results.length; i++) {
      await insertSiteImage({
        key: currentCategoryKey,
        section: SECTION,
        title: `Album 2027 ${currentCategoryKey}`,
        image_url: results[i].url,
        description: `Album 2027 ${currentCategoryKey} image`,
        order_index: nextOrder + i,
      });
    }
    loadImages();
  }

  async function handleDelete(id: string) {
    if (!confirm("Sicuro di voler eliminare questa fotografia?")) return;
    setLoading(true);
    await deleteSiteImage(id);
    loadImages();
  }

  async function handleMove(index: number, direction: "up" | "down") {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === displayedImages.length - 1) return;
    setLoading(true);
    const newImages = [...displayedImages];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    const updates = newImages.map((img, idx) => ({ id: img.id, order_index: idx }));
    await updateSiteImageOrder(updates);
    loadImages();
  }

  if (loading && images.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Galleria Guida Album 2027 | Admin</title>
      </Head>

      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <header className="border-b border-white/10 bg-black/50 sticky top-0 z-50 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" asChild className="hover:bg-white/10 text-white">
                <Link href="/admin">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </Button>
              <div>
                <h1 className="text-xl font-semibold">Galleria Guida Album 2027</h1>
                <p className="text-sm text-stone-400">Gestione foto e video della nuova guida album</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" asChild className="border-white/20 text-white hover:bg-white/10 bg-transparent hidden sm:flex">
                <Link href="/guida-album-2027" target="_blank">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Vedi Pagina
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={() => { loadImages(); loadVideo(); }} className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                Aggiorna Dati
              </Button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
          <Card className="bg-white/5 border-white/10 text-white">
            <CardContent className="p-8">
              <h2 className="text-xl font-medium mb-4 flex items-center gap-3 text-amber-500">
                <PlayCircle className="w-5 h-5" />
                Video Dimostrativo
              </h2>
              <p className="mb-6 text-sm text-stone-400">
                Incolla il link di un video YouTube oppure l'URL diretto di un file video (mp4). Lo slot comparirà sulla pagina pubblica solo se compilato.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  value={videoInput}
                  onChange={(e) => setVideoInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... oppure link.mp4"
                  className="bg-white/5 border-white/10 text-white placeholder:text-stone-600"
                />
                <Button onClick={handleSaveVideo} disabled={savingVideo} className="bg-amber-500 hover:bg-amber-600 text-black shrink-0">
                  <Save className="w-4 h-4 mr-2" />
                  Salva Video
                </Button>
              </div>
              {videoUrl && (
                <p className="text-xs text-stone-500 mt-3">Video attuale salvato: {videoUrl}</p>
              )}
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-12 bg-white/5 border border-white/10 p-1 w-full justify-start h-auto flex-wrap">
              {categories.map((cat) => (
                <TabsTrigger
                  key={cat.id}
                  value={cat.id}
                  className="data-[state=active]:bg-amber-500 data-[state=active]:text-black text-stone-400 px-6 py-3"
                >
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {categories.map((category) => (
              <TabsContent key={category.id} value={category.id} className="space-y-12">
                <Card className="bg-white/5 border-white/10 text-white">
                  <CardContent className="p-8">
                    <h2 className="text-xl font-medium mb-6 flex items-center gap-3 text-amber-500">
                      <Upload className="w-5 h-5" />
                      Aggiungi Nuove Foto
                    </h2>
                    <p className="mb-6 text-sm text-stone-400">
                      Carica nuove immagini per la sezione {category.label}. Verranno mostrate nella pagina Guida Album 2027.
                    </p>
                    <ImageUploader
                      folder={`site/album2027/${category.id}`}
                      onUploadComplete={handleUploadImages}
                      maxWidth={1920}
                    />
                  </CardContent>
                </Card>

                <div>
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-serif text-white">Foto Attuali</h2>
                    <span className="text-sm bg-white/10 px-3 py-1 rounded-full text-stone-300">
                      {displayedImages.length} immagini
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {displayedImages.map((image, index) => (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={image.id}
                        className="group relative aspect-square rounded-xl overflow-hidden bg-white/5 border border-white/10"
                      >
                        <img src={image.image_url} alt="" className="w-full h-full object-cover" />

                        <div className="absolute top-2 left-2 bg-black/80 px-2 py-1 rounded text-xs font-mono text-white/70">
                          {index + 1}
                        </div>

                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-3 backdrop-blur-sm">
                          <div className="flex gap-2">
                            <Button
                              size="icon"
                              variant="secondary"
                              className="h-8 w-8 bg-white/10 hover:bg-white/20 text-white border-none"
                              disabled={index === 0}
                              onClick={() => handleMove(index, "up")}
                            >
                              <ArrowLeft className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="secondary"
                              className="h-8 w-8 bg-white/10 hover:bg-white/20 text-white border-none"
                              disabled={index === displayedImages.length - 1}
                              onClick={() => handleMove(index, "down")}
                            >
                              <ArrowLeft className="w-4 h-4 rotate-180" />
                            </Button>
                          </div>

                          <Button
                            size="sm"
                            variant="destructive"
                            className="bg-red-500/20 hover:bg-red-500/40 text-red-300 border-none w-20"
                            onClick={() => handleDelete(image.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Elimina
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {displayedImages.length === 0 && !loading && (
                    <div className="text-center py-24 bg-white/5 rounded-2xl border border-white/10 border-dashed">
                      <p className="text-stone-500">Nessuna foto in questa sezione</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </main>
      </div>
    </>
  );
}