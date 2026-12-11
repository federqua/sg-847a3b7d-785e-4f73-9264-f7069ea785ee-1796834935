import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { 
  LogOut, 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  Image as ImageIcon, 
  Settings, 
  Heart,
  Home,
  Upload,
  Check,
  X,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Save,
  Film,
  Database,
  FileImage,
  Video as VideoIcon,
  BookOpen,
  FileText
} from "lucide-react";
import { getCurrentUser, signOut } from "@/services/authService";
import { 
  getAllProjects, 
  createProject, 
  updateProject, 
  deleteProject,
  type Project
} from "@/services/portfolioService";
import { videoService, type Video } from "@/services/videoService";
import { getSiteImages, upsertSiteImage, deleteSiteImage, updateSiteImageOrder, type SiteImage } from "@/services/siteImagesService";
import { getStorageStats, type UploadResult } from "@/services/storageService";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { getAllSettings, updateSettings } from "@/services/siteSettingsService";

type TabValue = "matrimoni" | "party" | "hero" | "immagini" | "video" | "impostazioni";

interface WeddingFormData {
  couple_names: string;
  location: string;
  story_text: string;
  cover_image: string;
  header_image: string;
  featured: boolean;
  published: boolean;
}

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [activeTab, setActiveTab] = useState<TabValue>("matrimoni");
  const [loading, setLoading] = useState(true);
  
  // Matrimoni
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectForm, setProjectForm] = useState<WeddingFormData>({
    couple_names: "",
    location: "",
    story_text: "",
    cover_image: "",
    header_image: "",
    featured: false,
    published: true,
  });
  
  // Gallery images state
  const [galleryImages, setGalleryImages] = useState<{id: string, image_url: string}[]>([]);

  // Images
  const [heroImages, setHeroImages] = useState<SiteImage[]>([]);
  const [partyImages, setPartyImages] = useState<SiteImage[]>([]);
  const [siteImages, setSiteImages] = useState<SiteImage[]>([]);
  const [showHeroUpload, setShowHeroUpload] = useState(false);
  const [showPartyUpload, setShowPartyUpload] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string>("");

  // Stats
  const [storageStats, setStorageStats] = useState<{
    used: number;
    max: number;
    percentage: number;
  } | null>(null);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [settingsStatus, setSettingsStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Videos
  const [videos, setVideos] = useState<Video[]>([]);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [isReorderingVideos, setIsReorderingVideos] = useState(false);
  const [videoForm, setVideoForm] = useState({
    title: "",
    description: "",
    youtube_url: "",
    thumbnail_url: "",
    published: true,
    category: "Seaside",
    is_featured: false,
    order_index: 0,
  });

  useEffect(() => {
    checkAuth();
    loadData();
  }, []);

  async function checkAuth() {
    const user = await getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    setUser(user);
    setLoading(false);
  }

  async function loadData() {
    const [projectsData, imagesData, stats, videosData, settingsData] = await Promise.all([
      getAllProjects(),
      getSiteImages(),
      getStorageStats(),
      videoService.getAll(),
      getAllSettings(),
    ]);
    setProjects(projectsData);
    setVideos(videosData);
    setSiteSettings(settingsData);
    
    const hero = imagesData.filter(img => img.section === "hero").sort((a, b) => a.order_index - b.order_index);
    const party = imagesData.filter(img => img.section === "party").sort((a, b) => a.order_index - b.order_index);
    const others = imagesData.filter(img => img.section !== "hero" && img.section !== "party");
    
    setHeroImages(hero);
    setPartyImages(party);
    setSiteImages(others);
    setStorageStats(stats);
  }

  async function handleLogout() {
    await signOut();
    router.push("/login");
  }

  // ========== HERO IMAGES ==========
  async function handleUploadHeroImages(results: UploadResult[]) {
    if (results.length === 0) return;
    const nextOrder = heroImages.length;
    for (let i = 0; i < results.length; i++) {
      await upsertSiteImage({
        key: `hero-${Date.now()}-${i}`,
        section: "hero",
        title: `Hero ${nextOrder + i + 1}`,
        image_url: results[i].url,
        description: "Hero image",
        order_index: nextOrder + i,
      });
    }
    setShowHeroUpload(false);
    loadData();
  }

  async function handleDeleteHeroImage(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questa immagine?")) return;
    await deleteSiteImage(id);
    loadData();
  }

  async function handleMoveHeroImage(index: number, direction: "up" | "down") {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === heroImages.length - 1) return;
    const newImages = [...heroImages];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    const updates = newImages.map((img, idx) => ({ id: img.id, order_index: idx }));
    await updateSiteImageOrder(updates);
    setHeroImages(newImages);
  }

  async function handleSaveHeroOrder() {
    const updates = heroImages.map((img, idx) => ({ id: img.id, order_index: idx }));
    await updateSiteImageOrder(updates);
    setIsReordering(false);
    loadData();
  }

  // ========== PARTY IMAGES ==========
  async function handleUploadPartyImages(results: UploadResult[]) {
    if (results.length === 0) return;
    const nextOrder = partyImages.length;
    for (let i = 0; i < results.length; i++) {
      await upsertSiteImage({
        key: `party-${Date.now()}-${i}`,
        section: "party",
        title: `Party ${nextOrder + i + 1}`,
        image_url: results[i].url,
        description: "Party image",
        order_index: nextOrder + i,
      });
    }
    setShowPartyUpload(false);
    loadData();
  }

  async function handleDeletePartyImage(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questa immagine?")) return;
    await deleteSiteImage(id);
    loadData();
  }

  async function handleMovePartyImage(index: number, direction: "up" | "down") {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === partyImages.length - 1) return;
    const newImages = [...partyImages];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    const updates = newImages.map((img, idx) => ({ id: img.id, order_index: idx }));
    await updateSiteImageOrder(updates);
    setPartyImages(newImages);
  }

  async function handleSavePartyOrder() {
    const updates = partyImages.map((img, idx) => ({ id: img.id, order_index: idx }));
    await updateSiteImageOrder(updates);
    setIsReordering(false);
    loadData();
  }

  // ========== SITE IMAGES ==========
  async function handleSaveSiteImage(results: UploadResult[]) {
    if (results.length === 0) return;
    await upsertSiteImage({
      key: selectedSection,
      section: "site",
      title: selectedSection,
      image_url: results[0].url,
      description: `${selectedSection} image`,
      order_index: 0,
    });
    setShowHeroUpload(false);
    loadData();
  }

  async function handleDeleteSiteImage(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questa immagine?")) return;
    await deleteSiteImage(id);
    loadData();
  }

  // ========== WEDDINGS ==========
  async function openProjectForm(project?: Project) {
    if (project) {
      setEditingProject(project);
      setProjectForm({
        couple_names: project.couple_names,
        location: project.location || "",
        story_text: project.story_text || "",
        cover_image: project.cover_image,
        header_image: project.header_image || "",
        featured: project.featured,
        published: project.published || false, // Gestione default false se null
      });
      
      // Carica immagini galleria reali
      const portfolioService = await import("@/services/portfolioService");
      const images = await portfolioService.getProjectImages(project.id);
      setGalleryImages(images.map(img => ({ id: img.id, image_url: img.image_url })));
      
    } else {
      setEditingProject(null);
      setProjectForm({
        couple_names: "",
        location: "",
        story_text: "",
        cover_image: "",
        header_image: "",
        featured: false,
        published: true,
      });
      setGalleryImages([]);
    }
    setShowProjectForm(true);
  }

  async function handleSaveProject() {
    try {
      if (!projectForm.couple_names) {
        alert("Inserisci Nomi Coppia");
        return;
      }

      // Genera slug di base dai nomi
      const baseSlug = projectForm.couple_names
        .toLowerCase()
        .trim()
        .replace(/[àáâãäå]/g,"a")
        .replace(/[èéêë]/g,"e")
        .replace(/[ìíîï]/g,"i")
        .replace(/[òóôõö]/g,"o")
        .replace(/[ùúûü]/g,"u")
        .replace(/[ñ]/g,"n")
        .replace(/[^a-z0-9\s-]/g, "") // Rimuovi caratteri speciali
        .replace(/\s+/g, "-") // Spazi -> trattini
        .replace(/-+/g, "-"); // Rimuovi trattini multipli

      const data = {
        ...projectForm,
        // Uso i nomi coppia come titolo (invisibile all'utente ma richiesto dal DB)
        title: projectForm.couple_names,
        // Uso la data corrente (invisibile all'utente ma richiesta dal DB)
        date: editingProject?.date || new Date().toISOString().split('T')[0],
        slug: editingProject?.slug || baseSlug,
      };
      
      let savedProject;
      if (editingProject) {
        savedProject = await updateProject(editingProject.id, data);
      } else {
        savedProject = await createProject(data);
        
        // Se è un nuovo progetto e ci sono immagini in galleryImages (che sono temporanee)
        // dobbiamo salvarle ora nel DB collegate al nuovo progetto
        if (savedProject && galleryImages.length > 0) {
          const portfolioService = await import("@/services/portfolioService");
          for (const img of galleryImages) {
            await portfolioService.addProjectImage(savedProject.id, img.image_url);
          }
        }
      }
      
      setShowProjectForm(false);
      loadData();
    } catch (error: any) {
      console.error("Errore salvataggio:", error);
      alert(`Errore durante il salvataggio: ${error.message || "Riprova più tardi"}`);
    }
  }

  async function handleDeleteProject(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questo matrimonio?")) return;
    await deleteProject(id);
    loadData();
  }

  // ========== VIDEOS ==========
  async function handleMoveVideo(index: number, direction: "up" | "down") {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === videos.length - 1) return;
    const newVideos = [...videos];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    [newVideos[index], newVideos[targetIndex]] = [newVideos[targetIndex], newVideos[index]];
    
    const updates = newVideos.map((v, idx) => ({ id: v.id, order_index: idx }));
    await videoService.updateOrder(updates);
    setVideos(newVideos);
  }

  async function handleSaveVideoOrder() {
    const updates = videos.map((v, idx) => ({ id: v.id, order_index: idx }));
    await videoService.updateOrder(updates);
    setIsReorderingVideos(false);
    loadData();
  }

  function openVideoForm(video?: Video) {
    if (video) {
      setVideoForm({
        title: video.title,
        description: video.description || "",
        youtube_url: video.youtube_url,
        thumbnail_url: video.thumbnail_url || "",
        published: video.published,
        category: video.category,
        is_featured: video.is_featured,
        order_index: video.order_index,
      });
    } else {
      setVideoForm({
        title: "",
        description: "",
        youtube_url: "",
        thumbnail_url: "",
        published: true,
        category: "Seaside",
        is_featured: false,
        order_index: videos.length,
      });
    }
    setShowVideoForm(true);
  }

  async function handleSaveVideo() {
    const youtubeId = videoService.extractYoutubeId(videoForm.youtube_url);
    if (!youtubeId) {
      alert("URL YouTube non valido");
      return;
    }
    
    const videoData = {
      ...videoForm,
      youtube_id: youtubeId,
    };
    
    if (editingVideo) {
      await videoService.update(editingVideo.id, videoData);
    } else {
      await videoService.create(videoData);
    }
    setShowVideoForm(false);
    setEditingVideo(null);
    loadData();
  }

  async function handleSaveSiteSettings() {
    setSettingsStatus(null);

    const whatsappNumber = (siteSettings.whatsapp_number || "").replace(/[^\d+]/g, "");
    const saved = await updateSettings({
      whatsapp_number: whatsappNumber,
    });

    if (saved) {
      setSiteSettings((prev) => ({
        ...prev,
        whatsapp_number: whatsappNumber,
      }));
      setSettingsStatus({ type: "success", text: "Impostazioni contatto salvate." });
    } else {
      setSettingsStatus({ type: "error", text: "Errore durante il salvataggio delle impostazioni." });
    }
  }

  async function handleDeleteVideo(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questo video?")) return;
    await videoService.delete(id);
    loadData();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-900"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Admin | Federqua Photography</title>
      </Head>

      <div className="min-h-screen bg-stone-50">
        {/* Header */}
        <header className="bg-white border-b sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <h1 className="font-serif text-xl">Federqua Admin</h1>
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={() => router.push("/admin/preventivi")}>
                  <FileText className="w-4 h-4 mr-2" />
                  Preventivi
                </Button>
                <Button variant="outline" size="sm" onClick={() => router.push("/admin/journal")}>
                  <Edit3 className="w-4 h-4 mr-2" />
                  Journal (Blog)
                </Button>
                <Button variant="outline" size="sm" onClick={() => router.push("/admin/party-upload")}>
                  <FileImage className="w-4 h-4 mr-2" />
                  Galleria Event
                </Button>
                <Button variant="outline" size="sm" onClick={() => router.push("/admin/album-upload")}>
                  <BookOpen className="w-4 h-4 mr-2" />
                  Guida Album
                </Button>
                <Button variant="outline" size="sm" onClick={() => router.push("/admin/album-upload-2027")}>
                  <BookOpen className="w-4 h-4 mr-2" />
                  Guida Album 2027
                </Button>
                <span className="text-sm text-stone-500 hidden sm:block">{user?.email}</span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)}>
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 mb-8">
              <TabsTrigger value="matrimoni">
                <Heart className="w-4 h-4 mr-2 hidden sm:block" />
                Matrimoni
              </TabsTrigger>
              <TabsTrigger value="party">
                <Film className="w-4 h-4 mr-2 hidden sm:block" />
                Party
              </TabsTrigger>
              <TabsTrigger value="hero">
                <Home className="w-4 h-4 mr-2 hidden sm:block" />
                Hero
              </TabsTrigger>
              <TabsTrigger value="immagini">
                <ImageIcon className="w-4 h-4 mr-2 hidden sm:block" />
                Immagini
              </TabsTrigger>
              <TabsTrigger value="video">
                <VideoIcon className="w-4 h-4 mr-2 hidden sm:block" />
                Video
              </TabsTrigger>
              <TabsTrigger value="impostazioni">
                <Settings className="w-4 h-4 mr-2 hidden sm:block" />
                Settings
              </TabsTrigger>
            </TabsList>

            {/* MATRIMONI */}
            <TabsContent value="matrimoni" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Portfolio Matrimoni</h2>
                  <p className="text-stone-500 text-sm mt-1">Gestisci i progetti matrimonio</p>
                </div>
                <Button onClick={() => openProjectForm()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nuovo Matrimonio
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <Card key={project.id} className="overflow-hidden">
                    <div className="aspect-[3/4] relative bg-stone-100">
                      <img src={project.cover_image} alt={project.title} className="w-full h-full object-cover" />
                      {project.featured && (
                        <Badge className="absolute top-2 left-2 bg-amber-500">In evidenza</Badge>
                      )}
                      {!project.published && (
                        <Badge variant="secondary" className="absolute top-2 right-2">Bozza</Badge>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-serif text-lg">{project.couple_names}</h3>
                      <p className="text-stone-500 text-sm">{project.location}</p>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => openProjectForm(project)}>
                          <Edit3 className="w-4 h-4 mr-2" />
                          Modifica
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteProject(project.id)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {projects.length === 0 && (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed">
                  <Heart className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 mb-4">Nessun matrimonio caricato</p>
                  <Button onClick={() => openProjectForm()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Carica il primo
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* PARTY */}
            <TabsContent value="party" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Party Homepage</h2>
                  <p className="text-stone-500 text-sm mt-1">Gestisci le immagini della sezione Party in homepage ({partyImages.length})</p>
                </div>
                <div className="flex gap-2">
                  {partyImages.length > 1 && (
                    <Button variant="outline" onClick={() => setIsReordering(!isReordering)}>
                      {isReordering ? <X className="w-4 h-4 mr-2" /> : <GripVertical className="w-4 h-4 mr-2" />}
                      {isReordering ? "Annulla" : "Riordina"}
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => router.push("/admin/party-upload")}>
                    <FileImage className="w-4 h-4 mr-2" />
                    Foto sezioni Event
                  </Button>
                  <Button onClick={() => setShowPartyUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Aggiungi
                  </Button>
                </div>
              </div>

              <Card className="border-stone-200 bg-stone-50">
                <CardContent className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-stone-900">Qui stai modificando solo le immagini della sezione Party in homepage.</p>
                    <p className="text-sm text-stone-500">
                      Le fotografie delle varie sezioni della pagina Eventi — buffet, set fotografico, ingresso, ballo, polaroid e album — si gestiscono nella Galleria Event dedicata.
                    </p>
                  </div>
                  <Button onClick={() => router.push("/admin/party-upload")}>
                    <FileImage className="w-4 h-4 mr-2" />
                    Apri Galleria Event
                  </Button>
                </CardContent>
              </Card>

              {isReordering && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardContent className="py-4 flex items-center justify-between">
                    <p className="text-amber-800 text-sm">Usa le frecce per riordinare</p>
                    <Button onClick={handleSavePartyOrder} size="sm" className="bg-amber-600">
                      <Save className="w-4 h-4 mr-2" />
                      Salva
                    </Button>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {partyImages.map((image, index) => (
                  <Card key={image.id} className="overflow-hidden group">
                    <div className="aspect-video relative bg-stone-100">
                      <img src={image.image_url} alt={image.title} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2">
                        <Badge className="bg-black/70 text-white">{index + 1}</Badge>
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button size="sm" variant="secondary" disabled={index === 0 || !isReordering} onClick={() => handleMovePartyImage(index, "up")}>
                          <ArrowUp className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary" disabled={index === partyImages.length - 1 || !isReordering} onClick={() => handleMovePartyImage(index, "down")}>
                          <ArrowDown className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeletePartyImage(image.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-medium text-sm">{image.title}</h3>
                      <p className="text-stone-400 text-xs mt-1">
                        {format(new Date(image.created_at), "d MMM yyyy", { locale: it })}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {partyImages.length === 0 && (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed">
                  <Film className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 mb-4">Nessuna immagine party</p>
                  <Button onClick={() => setShowPartyUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Carica la prima
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* HERO */}
            <TabsContent value="hero" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Hero Homepage</h2>
                  <p className="text-stone-500 text-sm mt-1">Gestisci lo slider homepage ({heroImages.length})</p>
                </div>
                <div className="flex gap-2">
                  {heroImages.length > 1 && (
                    <Button variant="outline" onClick={() => setIsReordering(!isReordering)}>
                      {isReordering ? <X className="w-4 h-4 mr-2" /> : <GripVertical className="w-4 h-4 mr-2" />}
                      {isReordering ? "Annulla" : "Riordina"}
                    </Button>
                  )}
                  <Button onClick={() => setShowHeroUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Aggiungi
                  </Button>
                </div>
              </div>

              {isReordering && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardContent className="py-4 flex items-center justify-between">
                    <p className="text-amber-800 text-sm">Usa le frecce per riordinare</p>
                    <Button onClick={handleSaveHeroOrder} size="sm" className="bg-amber-600">
                      <Save className="w-4 h-4 mr-2" />
                      Salva
                    </Button>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {heroImages.map((image, index) => (
                  <Card key={image.id} className="overflow-hidden group">
                    <div className="aspect-video relative bg-stone-100">
                      <img src={image.image_url} alt={image.title} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2">
                        <Badge className="bg-black/70 text-white">{index + 1}</Badge>
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button size="sm" variant="secondary" disabled={index === 0 || !isReordering} onClick={() => handleMoveHeroImage(index, "up")}>
                          <ArrowUp className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary" disabled={index === heroImages.length - 1 || !isReordering} onClick={() => handleMoveHeroImage(index, "down")}>
                          <ArrowDown className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteHeroImage(image.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-medium text-sm">{image.title}</h3>
                      <p className="text-stone-400 text-xs mt-1">
                        {format(new Date(image.created_at), "d MMM yyyy", { locale: it })}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {heroImages.length === 0 && (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed">
                  <Home className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 mb-4">Nessuna immagine hero</p>
                  <Button onClick={() => setShowHeroUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Carica la prima
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* IMMAGINI */}
            <TabsContent value="immagini" className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl">Altre Immagini</h2>
                <p className="text-stone-500 text-sm mt-1">Header pagine e altre immagini</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {["chi-sono-header", "film-header", "contatti-header"].map((key) => {
                  const img = siteImages.find(i => i.key === key);
                  return (
                    <Card key={key}>
                      <CardHeader>
                        <CardTitle className="text-base capitalize">{key.replace("-header", "").replace("-", " ")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {img ? (
                          <div className="space-y-4">
                            <div className="aspect-video rounded-lg overflow-hidden bg-stone-100">
                              <img src={img.image_url} alt={key} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" className="flex-1" onClick={() => { setSelectedSection(key); setShowHeroUpload(true); }}>
                                <Upload className="w-4 h-4 mr-2" />
                                Sostituisci
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteSiteImage(img.id)}>
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="aspect-video rounded-lg border-2 border-dashed border-stone-200 flex flex-col items-center justify-center bg-stone-50">
                            <ImageIcon className="w-8 h-8 text-stone-300 mb-2" />
                            <Button size="sm" onClick={() => { setSelectedSection(key); setShowHeroUpload(true); }}>
                              <Plus className="w-4 h-4 mr-2" />
                              Carica
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            {/* VIDEO */}
            <TabsContent value="video" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Video</h2>
                  <p className="text-stone-500 text-sm mt-1">Gestisci i video del portfolio</p>
                </div>
                <div className="flex gap-2">
                  {videos.length > 1 && (
                    <Button variant="outline" onClick={() => setIsReorderingVideos(!isReorderingVideos)}>
                      {isReorderingVideos ? <X className="w-4 h-4 mr-2" /> : <GripVertical className="w-4 h-4 mr-2" />}
                      {isReorderingVideos ? "Annulla" : "Riordina"}
                    </Button>
                  )}
                  <Button onClick={() => openVideoForm()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Nuovo Video
                  </Button>
                </div>
              </div>

              {isReorderingVideos && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardContent className="py-4 flex items-center justify-between">
                    <p className="text-amber-800 text-sm">Usa le frecce per riordinare i video</p>
                    <Button onClick={handleSaveVideoOrder} size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">
                      <Save className="w-4 h-4 mr-2" />
                      Salva Ordine
                    </Button>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {videos.map((video, index) => (
                  <Card key={video.id} className="overflow-hidden group">
                    <div className="aspect-video bg-stone-100 relative">
                      <img src={video.thumbnail_url || `https://img.youtube.com/vi/${video.youtube_id}/maxresdefault.jpg`} alt={video.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
                          <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[20px] border-l-stone-900 border-b-[10px] border-b-transparent ml-1"></div>
                        </div>
                      </div>
                      
                      <div className="absolute top-2 left-2">
                        <Badge className="bg-black/70 text-white">{index + 1}</Badge>
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button size="sm" variant="secondary" disabled={index === 0 || !isReorderingVideos} onClick={() => handleMoveVideo(index, "up")}>
                          <ArrowUp className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary" disabled={index === videos.length - 1 || !isReorderingVideos} onClick={() => handleMoveVideo(index, "down")}>
                          <ArrowDown className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-serif text-lg">{video.title}</h3>
                      <p className="text-stone-500 text-sm line-clamp-2">{video.description}</p>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => openVideoForm(video)}>
                          <Edit3 className="w-4 h-4 mr-2" />
                          Modifica
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteVideo(video.id)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {videos.length === 0 && (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed">
                  <VideoIcon className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 mb-4">Nessun video caricato</p>
                  <Button onClick={() => openVideoForm()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Carica il primo
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* IMPOSTAZIONI */}
            <TabsContent value="impostazioni" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Account</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Email</Label>
                    <Input value={user?.email || ""} disabled />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Impostazioni contatto</CardTitle>
                  <CardDescription>
                    Numero WhatsApp globale usato dalle call to action del Journal e dei blocchi contatto.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp_number">Numero WhatsApp</Label>
                    <Input
                      id="whatsapp_number"
                      value={siteSettings.whatsapp_number || ""}
                      onChange={(e) =>
                        setSiteSettings((prev) => ({
                          ...prev,
                          whatsapp_number: e.target.value,
                        }))
                      }
                      placeholder="393755906426"
                    />
                    <p className="text-sm text-stone-500">
                      Inserisci il numero in formato internazionale, senza spazi o simboli non necessari.
                    </p>
                  </div>

                  {settingsStatus && (
                    <div
                      className={`rounded-lg border px-4 py-3 text-sm ${
                        settingsStatus.type === "success"
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-red-200 bg-red-50 text-red-700"
                      }`}
                    >
                      {settingsStatus.text}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button onClick={handleSaveSiteSettings}>
                      <Save className="w-4 h-4 mr-2" />
                      Salva impostazioni
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Storage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span>Spazio utilizzato</span>
                      <span className="font-medium">
                        {storageStats ? `${(storageStats.used / 1024 / 1024).toFixed(1)} MB` : "..."}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-stone-200 rounded-full">
                      <div 
                        className={`h-full rounded-full transition-all ${storageStats && storageStats.percentage > 80 ? "bg-red-500" : storageStats && storageStats.percentage > 50 ? "bg-yellow-500" : "bg-green-500"}`}
                        style={{ width: `${storageStats?.percentage || 0}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* Dialog: Form Matrimonio */}
      <Dialog open={showProjectForm} onOpenChange={setShowProjectForm}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              {editingProject ? "Modifica Matrimonio" : "Nuovo Matrimonio"}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label>Nomi Coppia *</Label>
                <Input 
                  value={projectForm.couple_names}
                  onChange={(e) => setProjectForm({...projectForm, couple_names: e.target.value})}
                  placeholder="es. Maria & Giuseppe"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Location</Label>
              <Input 
                value={projectForm.location}
                onChange={(e) => setProjectForm({...projectForm, location: e.target.value})}
                placeholder="es. Villa Borghese, Roma"
              />
            </div>

            <Separator />
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Copertina *</Label>
                {projectForm.cover_image ? (
                  <div className="relative aspect-[3/4] rounded-lg overflow-hidden">
                    <img src={projectForm.cover_image} alt="Cover" className="w-full h-full object-cover" />
                    <Button size="sm" variant="destructive" className="absolute top-2 right-2" onClick={() => setProjectForm({...projectForm, cover_image: ""})}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="aspect-[3/4] border-2 border-dashed rounded-lg p-4">
                    <ImageUploader
                      folder="projects/covers"
                      onUploadComplete={(results) => results.length > 0 && setProjectForm({...projectForm, cover_image: results[0].url})}
                      maxWidth={800}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Header</Label>
                {projectForm.header_image ? (
                  <div className="relative aspect-video rounded-lg overflow-hidden">
                    <img src={projectForm.header_image} alt="Header" className="w-full h-full object-cover" />
                    <Button size="sm" variant="destructive" className="absolute top-2 right-2" onClick={() => setProjectForm({...projectForm, header_image: ""})}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="aspect-video border-2 border-dashed rounded-lg p-4">
                    <ImageUploader
                      folder="projects/headers"
                      onUploadComplete={(results) => results.length > 0 && setProjectForm({...projectForm, header_image: results[0].url})}
                      maxWidth={1600}
                    />
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-serif">Galleria Fotografica</Label>
              <div className="border-2 border-dashed rounded-lg p-6 bg-stone-50">
                <ImageUploader
                  folder={`projects/${editingProject?.slug || 'temp'}/gallery`}
                  onUploadComplete={async (results) => {
                    // Se stiamo modificando un progetto esistente, salviamo subito le immagini nel DB
                    if (editingProject) {
                      const newImages = [];
                      for (const result of results) {
                        try {
                          // Usa il servizio per aggiungere l'immagine al database
                          // Nota: addProjectImage deve essere importato/disponibile
                          // Se non è esportato direttamente, dovrò aggiungerlo agli import o usare supabase diretto qui
                          // Per ora uso supabase diretto per brevità o importo addProjectImage
                          const addedImage = await import("@/services/portfolioService").then(m => 
                            m.addProjectImage(editingProject.id, result.url)
                          );
                          
                          if (addedImage) newImages.push(addedImage);
                        } catch (e) {
                          console.error("Errore salvataggio immagine:", e);
                        }
                      }
                      // Aggiorna la vista locale
                      if (newImages.length > 0) {
                        // Ricarica le immagini per essere sicuri dell'ordine e ID
                        import("@/services/portfolioService").then(async m => {
                          const images = await m.getProjectImages(editingProject.id);
                          setGalleryImages(images.map(img => ({ id: img.id, image_url: img.image_url })));
                        });
                      }
                      alert(`${results.length} immagini aggiunte alla galleria!`);
                    } else {
                      // Progetto nuovo: salviamo solo nello stato locale temporaneo
                      // Le collegheremo al progetto dopo il salvataggio del progetto stesso
                      const tempImages = results.map((r, i) => ({
                        id: `temp-${Date.now()}-${i}`,
                        image_url: r.url
                      }));
                      setGalleryImages([...galleryImages, ...tempImages]);
                    }
                  }}
                  maxWidth={1920}
                />
              </div>
              
              {/* Anteprima immagini galleria esistenti */}
              {galleryImages.length > 0 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-4">
                  {galleryImages.map((img) => (
                    <div key={img.id} className="aspect-square relative group bg-stone-100 rounded-md overflow-hidden">
                      <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                      <Button 
                        variant="destructive" 
                        size="icon"
                        className="h-6 w-6 absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={async (e) => {
                          e.preventDefault();
                          if (editingProject && !img.id.startsWith('temp-')) {
                            if (!confirm("Eliminare questa foto?")) return;
                            await import("@/services/portfolioService").then(m => m.deleteProjectImage(img.id));
                            setGalleryImages(galleryImages.filter(i => i.id !== img.id));
                          } else {
                            setGalleryImages(galleryImages.filter(i => i.id !== img.id));
                          }
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch checked={projectForm.featured} onCheckedChange={(checked) => setProjectForm({...projectForm, featured: checked})} />
                <Label>Mostra in Homepage</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch checked={projectForm.published} onCheckedChange={(checked) => setProjectForm({...projectForm, published: checked})} />
                <Label>Pubblicato</Label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowProjectForm(false)}>Annulla</Button>
              <Button onClick={handleSaveProject}>{editingProject ? "Salva" : "Crea"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Upload Hero */}
      <Dialog open={showHeroUpload} onOpenChange={setShowHeroUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Carica Immagini</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <ImageUploader
              folder={`site/${selectedSection || "hero"}`}
              onUploadComplete={selectedSection ? handleSaveSiteImage : handleUploadHeroImages}
              maxWidth={1920}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Upload Party */}
      <Dialog open={showPartyUpload} onOpenChange={setShowPartyUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Carica Immagini Party</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <ImageUploader
              folder="site/party"
              onUploadComplete={handleUploadPartyImages}
              maxWidth={1920}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Video Form */}
      <Dialog open={showVideoForm} onOpenChange={setShowVideoForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Video</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Titolo</Label>
              <Input value={videoForm.title} onChange={(e) => setVideoForm({...videoForm, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>URL YouTube</Label>
              <Input value={videoForm.youtube_url} onChange={(e) => setVideoForm({...videoForm, youtube_url: e.target.value})} placeholder="https://youtube.com/watch?v=..." />
            </div>
            <div className="space-y-2">
              <Label>Descrizione</Label>
              <Textarea value={videoForm.description} onChange={(e) => setVideoForm({...videoForm, description: e.target.value})} />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowVideoForm(false)}>Annulla</Button>
              <Button onClick={handleSaveVideo}>Salva</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}