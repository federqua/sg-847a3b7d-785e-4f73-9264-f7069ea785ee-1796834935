import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { motion, AnimatePresence, Reorder } from "framer-motion";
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
  ChevronLeft,
  ChevronRight,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Save,
  Play,
  Film,
  Database,
  FileImage
} from "lucide-react";
import { getCurrentUser, signOut } from "@/services/authService";
import { 
  getAllProjects, 
  createProject, 
  updateProject, 
  deleteProject,
  getProjectImages,
  addProjectImage,
  deleteProjectImage,
  type Project,
  type ProjectGalleryImage
} from "@/services/portfolioService";
import { videoService, type Video } from "@/services/videoService";
import { getSiteImages, upsertSiteImage, deleteSiteImage, updateSiteImageOrder, type SiteImage } from "@/services/siteImagesService";
import { getStorageStats, type UploadResult, deleteImage, type StorageFile, listAllFiles } from "@/services/storageService";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { it } from "date-fns/locale";

// Types
type TabValue = "matrimoni" | "party-manager" | "hero" | "immagini-altre" | "archivio" | "impostazioni" | "video";

interface WeddingFormData {
  title: string;
  couple_names: string;
  location: string;
  date: string;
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
    title: "",
    couple_names: "",
    location: "",
    date: "",
    story_text: "",
    cover_image: "",
    header_image: "",
    featured: false,
    published: true,
  });

  // Party Sections
  const [partySections] = useState([
    { id: "buffet", title: "Buffet e dettagli del locale", description: "Immagini del buffet e dettagli del locale" },
    { id: "set", title: "Un set bellissimo", description: "Foto del set prima della festa" },
    { id: "ingresso", title: "L'inizio e l'ingresso", description: "Ingresso scenico e inizio festa" },
    { id: "ballo", title: "Balliamo!", description: "Balli e momenti di divertimento" },
    { id: "polaroid", title: "Le polaroid e le stampe", description: "Polaroid e stampe per gli ospiti" },
    { id: "album", title: "Gli album", description: "Album fotografici e ricordi" }
  ]);
  const [partyImages, setPartyImages] = useState<SiteImage[]>([]);
  const [showPartyUpload, setShowPartyUpload] = useState(false);

  // Hero Images
  const [heroImages, setHeroImages] = useState<SiteImage[]>([]);
  const [showHeroUpload, setShowHeroUpload] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  // Altre Immagini Sito
  const [siteImages, setSiteImages] = useState<SiteImage[]>([]);
  const [editingImage, setEditingImage] = useState<SiteImage | null>(null);
  const [showImageForm, setShowImageForm] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string>("");

  // Galleria Matrimonio
  const [galleryImages, setGalleryImages] = useState<ProjectGalleryImage[]>([]);

  // Stats
  const [storageStats, setStorageStats] = useState<{
    used: number;
    max: number;
    usedFormatted: string;
    maxFormatted: string;
    percentage: number;
    files: number;
  } | null>(null);

  // Archivio Files
  const [allFiles, setAllFiles] = useState<StorageFile[]>([]);
  const [usedFiles, setUsedFiles] = useState<StorageFile[]>([]);
  const [unusedFiles, setUnusedFiles] = useState<StorageFile[]>([]);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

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
    const [projectsData, imagesData, stats] = await Promise.all([
      getAllProjects(),
      getSiteImages(),
      getStorageStats(),
    ]);
    setProjects(projectsData);
    
    // Separa hero images, party images e altre immagini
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

  // ========== HERO IMAGES MANAGEMENT ==========
  async function handleUploadHeroImages(results: UploadResult[]) {
    if (results.length === 0) return;
    
    const nextOrderIndex = heroImages.length;
    
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      const uniqueKey = `hero-${Date.now()}-${i}`;
      
      await upsertSiteImage({
        key: uniqueKey,
        section: "hero",
        title: `Hero Image ${nextOrderIndex + i + 1}`,
        image_url: result.url,
        description: "Homepage hero slider image",
        order_index: nextOrderIndex + i,
      });
    }

    setShowHeroUpload(false);
    loadData();
  }

  // ========== PARTY IMAGES MANAGEMENT ==========
  async function handleUploadPartyImages(results: UploadResult[]) {
    if (results.length === 0) return;
    
    const nextOrderIndex = partyImages.length;
    
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      const uniqueKey = `party-${Date.now()}-${i}`;
      
      await upsertSiteImage({
        key: uniqueKey,
        section: "party",
        title: `Party Image ${nextOrderIndex + i + 1}`,
        image_url: result.url,
        description: "Party page gallery image",
        order_index: nextOrderIndex + i,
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
    
    // Scambia le immagini
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    
    // Aggiorna order_index
    const updates = newImages.map((img, idx) => ({
      id: img.id,
      order_index: idx
    }));

    await updateSiteImageOrder(updates);
    setPartyImages(newImages);
  }

  async function handleSavePartyOrder() {
    const updates = partyImages.map((img, idx) => ({
      id: img.id,
      order_index: idx
    }));
    
    await updateSiteImageOrder(updates);
    setIsReordering(false);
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
    
    // Scambia le immagini
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    
    // Aggiorna order_index
    const updates = newImages.map((img, idx) => ({
      id: img.id,
      order_index: idx
    }));

    await updateSiteImageOrder(updates);
    setHeroImages(newImages);
  }

  async function handleSaveOrder() {
    const updates = heroImages.map((img, idx) => ({
      id: img.id,
      order_index: idx
    }));
    
    await updateSiteImageOrder(updates);
    setIsReordering(false);
    loadData();
  }

  // ========== MATRIMONI ==========
  function openProjectForm(project?: Project) {
    if (project) {
      setEditingProject(project);
      setProjectForm({
        title: project.title,
        couple_names: project.couple_names,
        location: project.location,
        date: project.date,
        story_text: project.story_text,
        cover_image: project.cover_image,
        header_image: project.header_image || "",
        featured: project.featured,
        published: project.published,
      });
      // Carica le immagini della galleria
      loadGalleryImages(project.id);
    } else {
      setEditingProject(null);
      setGalleryImages([]);
      setProjectForm({
        title: "",
        couple_names: "",
        location: "",
        date: "",
        story_text: "",
        cover_image: "",
        header_image: "",
        featured: false,
        published: true,
      });
    }
    setShowProjectForm(true);
  }

  async function handleSaveProject() {
    if (!projectForm.title || !projectForm.couple_names || !projectForm.cover_image) {
      alert("Compila tutti i campi obbligatori");
      return;
    }

    const slug = editingProject?.slug || projectForm.couple_names.toLowerCase().replace(/\s+/g, "-");

    if (editingProject) {
      await updateProject(editingProject.id, {
        title: projectForm.title,
        couple_names: projectForm.couple_names,
        location: projectForm.location,
        date: projectForm.date,
        story_text: projectForm.story_text,
        cover_image: projectForm.cover_image,
        header_image: projectForm.header_image,
        featured: projectForm.featured,
        published: projectForm.published,
        slug,
      });
    } else {
      await createProject({
        slug,
        title: projectForm.title,
        couple_names: projectForm.couple_names,
        location: projectForm.location,
        date: projectForm.date,
        story_text: projectForm.story_text,
        cover_image: projectForm.cover_image,
        header_image: projectForm.header_image,
        featured: projectForm.featured,
        published: projectForm.published,
      });
    }

    setShowProjectForm(false);
    loadData();
  }

  async function handleDeleteProject(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questo matrimonio?")) return;
    await deleteProject(id);
    loadData();
  }

  // ========== ALtre IMMAGINI SITO ==========
  function openImageForm(sectionKey: string, existingImage?: SiteImage) {
    setSelectedSection(sectionKey);
    if (existingImage) {
      setEditingImage(existingImage);
    } else {
      setEditingImage(null);
    }
    setShowImageForm(true);
  }

  async function handleSaveSiteImage(results: UploadResult[]) {
    if (results.length === 0) return;
    
    const section = siteImages.find(img => img.section === selectedSection);
    
    await upsertSiteImage({
      key: selectedSection,
      section: selectedSection,
      title: section?.title || selectedSection,
      image_url: results[0].url,
      description: section?.description || "",
      order_index: 0,
    });

    setShowImageForm(false);
    loadData();
  }

  async function handleDeleteSiteImage(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questa immagine?")) return;
    await deleteSiteImage(id);
    loadData();
  }

  // ========== GALLERIA MATRIMONIO ==========
  async function loadGalleryImages(projectId: string) {
    const images = await getProjectImages(projectId);
    setGalleryImages(images);
  }

  async function handleUploadGallery(results: UploadResult[]) {
    if (!editingProject) return;
    
    for (const result of results) {
      await addProjectImage(editingProject.id, result.url);
    }
    
    loadGalleryImages(editingProject.id);
  }

  async function handleDeleteGalleryImage(imageId: string) {
    if (!confirm("Sei sicuro di voler eliminare questa foto?")) return;
    await deleteProjectImage(imageId);
    if (editingProject) {
      loadGalleryImages(editingProject.id);
    }
  }

  const handleDeleteFile = async (path: string) => {
    if (!confirm("Sei sicuro di voler eliminare questo file? L'azione è irreversibile.")) return;
    
    setIsDeleting(path);
    try {
      const success = await deleteImage(path);
      if (success) {
        setAllFiles(prev => prev.filter(f => f.path !== path));
        setUnusedFiles(prev => prev.filter(f => f.path !== path));
        setUsedFiles(prev => prev.filter(f => f.path !== path));
        alert("File eliminato con successo");
      } else {
        alert("Errore durante l'eliminazione del file");
      }
    } catch (err) {
      console.error("Error deleting file:", err);
      alert("Errore durante l'eliminazione");
    } finally {
      setIsDeleting(null);
    }
  };

  // Helper: Formatta bytes in formato leggibile
  function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="animate-spin w-8 h-8 border-2 border-stone-900 border-t-transparent rounded-full" />
      </div>
    );
  }

  const storageUsedMB = storageStats ? (storageStats.used / 1024 / 1024).toFixed(1) : "0";
  const storageLimitMB = storageStats ? (storageStats.max / 1024 / 1024).toFixed(0) : "1024";
  const storagePercent = storageStats ? (storageStats.used / storageStats.max) * 100 : 0;

  return (
    <>
      <Head>
        <title>Admin | Frontpage Studio</title>
      </Head>

      <div className="min-h-screen bg-stone-50">
        {/* Header */}
        <header className="bg-white border-b sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="font-serif text-xl">Admin Panel</h1>
              <Badge variant="secondary" className="text-xs">
                {user?.email}
              </Badge>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs text-stone-500">Storage</p>
                <p className="text-sm font-medium">
                  {storageStats ? `${(storageStats.used / 1024 / 1024).toFixed(1)} / ${(storageStats.max / 1024 / 1024).toFixed(0)} MB` : "Caricamento..."}
                </p>
                <div className="w-24 h-1 bg-stone-200 rounded-full mt-1">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all",
                      storageStats 
                        ? (storageStats.used / storageStats.max) > 0.8 
                          ? "bg-red-500" 
                          : (storageStats.used / storageStats.max) > 0.5 
                            ? "bg-yellow-500" 
                            : "bg-green-500"
                        : "bg-stone-300"
                    )}
                    style={{ width: storageStats ? `${Math.min((storageStats.used / storageStats.max) * 100, 100)}%` : "0%" }}
                  />
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-6 py-8">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)}>
            <TabsList className="mb-8">
              <TabsTrigger value="matrimoni" className="gap-2">
                <Heart className="w-4 h-4" />
                Matrimoni
              </TabsTrigger>
              <TabsTrigger value="party-manager" className="gap-2">
                <Home className="w-4 h-4" />
                Party Manager
              </TabsTrigger>
              <TabsTrigger value="hero" className="gap-2">
                <Home className="w-4 h-4" />
                Hero Homepage
              </TabsTrigger>
              <TabsTrigger value="immagini-altre" className="gap-2">
                <ImageIcon className="w-4 h-4" />
                Altre Immagini
              </TabsTrigger>
              <TabsTrigger value="archivio" className="gap-2">
                <Database className="w-4 h-4" />
                Archivio
              </TabsTrigger>
              <TabsTrigger value="impostazioni" className="gap-2">
                <Settings className="w-4 h-4" />
                Impostazioni
              </TabsTrigger>
            </TabsList>

            {/* MATRIMONI TAB */}
            <TabsContent value="matrimoni" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Portfolio Matrimoni</h2>
                  <p className="text-stone-500 text-sm mt-1">
                    Gestisci i matrimoni pubblicati sul sito
                  </p>
                </div>
                <Button onClick={() => openProjectForm()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nuovo Matrimonio
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <Card key={project.id} className="overflow-hidden group">
                    <div className="aspect-[3/4] relative overflow-hidden bg-stone-100">
                      <img
                        src={project.cover_image}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      {project.featured && (
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-amber-500 text-white">
                            <Home className="w-3 h-3 mr-1" />
                            In Homepage
                          </Badge>
                        </div>
                      )}
                      {!project.published && (
                        <div className="absolute top-3 right-3">
                          <Badge variant="secondary">Bozza</Badge>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button size="sm" variant="secondary" onClick={() => openProjectForm(project)}>
                          <Edit3 className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteProject(project.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => router.push(`/portfolio/${project.slug}`)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-serif text-lg">{project.couple_names}</h3>
                      <p className="text-stone-500 text-sm">{project.location}</p>
                      <p className="text-stone-400 text-xs mt-1">
                        {format(new Date(project.date), "d MMMM yyyy", { locale: it })}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {projects.length === 0 && (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed">
                  <Heart className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500">Nessun matrimonio ancora creato</p>
                  <Button variant="outline" className="mt-4" onClick={() => openProjectForm()}>
                    Crea il primo matrimonio
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* PARTY HOMEPAGE TAB */}
            <TabsContent value="party-manager" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Party Homepage</h2>
                  <p className="text-stone-500 text-sm mt-1">
                    Gestisci le immagini delle sezioni party ({partyImages.length} immagini)
                  </p>
                </div>
                <div className="flex gap-2">
                  {partyImages.length > 1 && (
                    <Button 
                      variant="outline" 
                      onClick={() => setIsReordering(!isReordering)}
                    >
                      {isReordering ? (
                        <>
                          <X className="w-4 h-4 mr-2" />
                          Annulla
                        </>
                      ) : (
                        <>
                          <GripVertical className="w-4 h-4 mr-2" />
                          Riordina
                        </>
                      )}
                    </Button>
                  )}
                  <Button onClick={() => setShowPartyUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Aggiungi Immagini
                  </Button>
                </div>
              </div>

              {isReordering && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardContent className="py-4 flex items-center justify-between">
                    <p className="text-amber-800 text-sm">
                      Usa le frecce per riordinare le immagini. L'ordine verrà applicato alle sezioni party.
                    </p>
                    <Button onClick={handleSavePartyOrder} size="sm" className="bg-amber-600 hover:bg-amber-700">
                      <Save className="w-4 h-4 mr-2" />
                      Salva Ordine
                    </Button>
                  </CardContent>
                </Card>
              )}

              {partyImages.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed">
                  <Home className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 mb-2">Nessuna immagine party caricata</p>
                  <p className="text-stone-400 text-sm mb-4">Carica almeno una immagine per le sezioni party</p>
                  <Button onClick={() => setShowPartyUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Carica Prima Immagine
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {partyImages.map((image, index) => (
                    <Card key={image.id} className="overflow-hidden group">
                      <div className="aspect-video relative overflow-hidden bg-stone-100">
                        <img
                          src={image.image_url}
                          alt={image.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-black/70 text-white">
                            {index + 1}
                          </Badge>
                        </div>
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <Button 
                            size="sm" 
                            variant="secondary"
                            disabled={index === 0 || !isReordering}
                            onClick={() => handleMovePartyImage(index, "up")}
                          >
                            <ArrowUp className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            disabled={index === partyImages.length - 1 || !isReordering}
                            onClick={() => handleMovePartyImage(index, "down")}
                          >
                            <ArrowDown className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleDeletePartyImage(image.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-medium text-sm">{image.title}</h3>
                        <p className="text-stone-400 text-xs mt-1">
                          Aggiunta il {format(new Date(image.created_at), "d MMM yyyy", { locale: it })}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* HERO HOMEPAGE TAB */}
            <TabsContent value="hero" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Hero Homepage</h2>
                  <p className="text-stone-500 text-sm mt-1">
                    Gestisci le immagini dello slider in homepage ({heroImages.length} immagini)
                  </p>
                </div>
                <div className="flex gap-2">
                  {heroImages.length > 1 && (
                    <Button 
                      variant="outline" 
                      onClick={() => setIsReordering(!isReordering)}
                    >
                      {isReordering ? (
                        <>
                          <X className="w-4 h-4 mr-2" />
                          Annulla
                        </>
                      ) : (
                        <>
                          <GripVertical className="w-4 h-4 mr-2" />
                          Riordina
                        </>
                      )}
                    </Button>
                  )}
                  <Button onClick={() => setShowHeroUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Aggiungi Immagini
                  </Button>
                </div>
              </div>

              {isReordering && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardContent className="py-4 flex items-center justify-between">
                    <p className="text-amber-800 text-sm">
                      Usa le frecce per riordinare le immagini. L'ordine verrà applicato allo slider.
                    </p>
                    <Button onClick={handleSaveOrder} size="sm" className="bg-amber-600 hover:bg-amber-700">
                      <Save className="w-4 h-4 mr-2" />
                      Salva Ordine
                    </Button>
                  </CardContent>
                </Card>
              )}

              {heroImages.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed">
                  <Home className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 mb-2">Nessuna immagine hero caricata</p>
                  <p className="text-stone-400 text-sm mb-4">Carica almeno una immagine per lo slider</p>
                  <Button onClick={() => setShowHeroUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Carica Prima Immagine
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {heroImages.map((image, index) => (
                    <Card key={image.id} className="overflow-hidden group">
                      <div className="aspect-video relative overflow-hidden bg-stone-100">
                        <img
                          src={image.image_url}
                          alt={image.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-black/70 text-white">
                            {index + 1}
                          </Badge>
                        </div>
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <Button 
                            size="sm" 
                            variant="secondary"
                            disabled={index === 0 || !isReordering}
                            onClick={() => handleMoveHeroImage(index, "up")}
                          >
                            <ArrowUp className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            disabled={index === heroImages.length - 1 || !isReordering}
                            onClick={() => handleMoveHeroImage(index, "down")}
                          >
                            <ArrowDown className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleDeleteHeroImage(image.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-medium text-sm">{image.title}</h3>
                        <p className="text-stone-400 text-xs mt-1">
                          Aggiunta il {format(new Date(image.created_at), "d MMM yyyy", { locale: it })}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ALTRE IMMAGINI TAB */}
            <TabsContent value="immagini-altre" className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl">Altre Immagini del Sito</h2>
                <p className="text-stone-500 text-sm mt-1">
                  Gestisci le immagini delle altre sezioni
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Chi Sono */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Chi Sono - Header</CardTitle>
                    <CardDescription>Immagine nell'header della pagina Chi Sono</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const img = siteImages.find(i => i.key === "chi-sono-header");
                      return img ? (
                        <div className="space-y-4">
                          <div className="aspect-video rounded-lg overflow-hidden bg-stone-100">
                            <img src={img.image_url} alt="Chi Sono" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="flex-1" onClick={() => openImageForm("chi-sono-header", img)}>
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
                          <p className="text-stone-400 text-sm mb-3">Nessuna immagine</p>
                          <Button size="sm" onClick={() => openImageForm("chi-sono-header")}>
                            <Plus className="w-4 h-4 mr-2" />
                            Carica
                          </Button>
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>

                {/* Film */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Film - Header</CardTitle>
                    <CardDescription>Immagine nell'header della pagina Film</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const img = siteImages.find(i => i.key === "film-header");
                      return img ? (
                        <div className="space-y-4">
                          <div className="aspect-video rounded-lg overflow-hidden bg-stone-100">
                            <img src={img.image_url} alt="Film" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="flex-1" onClick={() => openImageForm("film-header", img)}>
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
                          <p className="text-stone-400 text-sm mb-3">Nessuna immagine</p>
                          <Button size="sm" onClick={() => openImageForm("film-header")}>
                            <Plus className="w-4 h-4 mr-2" />
                            Carica
                          </Button>
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>

                {/* Eventi */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Eventi - Header</CardTitle>
                    <CardDescription>Immagine nell'header della pagina Eventi</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const img = siteImages.find(i => i.key === "eventi-header");
                      return img ? (
                        <div className="space-y-4">
                          <div className="aspect-video rounded-lg overflow-hidden bg-stone-100">
                            <img src={img.image_url} alt="Eventi" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="flex-1" onClick={() => openImageForm("eventi-header", img)}>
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
                          <p className="text-stone-400 text-sm mb-3">Nessuna immagine</p>
                          <Button size="sm" onClick={() => openImageForm("eventi-header")}>
                            <Plus className="w-4 h-4 mr-2" />
                            Carica
                          </Button>
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>

                {/* Contatti */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Contatti - Header</CardTitle>
                    <CardDescription>Immagine nell'header della pagina Contatti</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const img = siteImages.find(i => i.key === "contatti-header");
                      return img ? (
                        <div className="space-y-4">
                          <div className="aspect-video rounded-lg overflow-hidden bg-stone-100">
                            <img src={img.image_url} alt="Contatti" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="flex-1" onClick={() => openImageForm("contatti-header", img)}>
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
                          <p className="text-stone-400 text-sm mb-3">Nessuna immagine</p>
                          <Button size="sm" onClick={() => openImageForm("contatti-header")}>
                            <Plus className="w-4 h-4 mr-2" />
                            Carica
                          </Button>
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* IMPOSTAZIONI TAB */}
            <TabsContent value="impostazioni" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informazioni Account</CardTitle>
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
                  <CardTitle>Storage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span>Spazio utilizzato</span>
                      <span className="font-medium">
                        {storageStats 
                          ? `${(storageStats.used / 1024 / 1024).toFixed(1)} MB / ${(storageStats.max / 1024 / 1024).toFixed(0)} MB` 
                          : "Caricamento..."}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-stone-200 rounded-full">
                      <div 
                        className={cn(
                          "h-full rounded-full transition-all",
                          storageStats 
                            ? (storageStats.used / storageStats.max) > 0.8 
                              ? "bg-red-500" 
                              : (storageStats.used / storageStats.max) > 0.5
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            : "bg-stone-300"
                        )}
                        style={{ width: storageStats ? `${Math.min((storageStats.used / storageStats.max) * 100, 100)}%` : "0%" }}
                      />
                    </div>
                    <p className="text-stone-500 text-sm">
                      {storageStats 
                        ? (storageStats.used / storageStats.max) > 0.8 
                          ? "⚠️ Stai per esaurire lo spazio. Contatta il supporto per espandere il piano."
                          : (storageStats.used / storageStats.max) > 0.5
                            ? "📊 Hai utilizzato più della metà dello spazio disponibile."
                            : "✅ Hai ampio spazio disponibile per nuovi matrimoni."
                        : "Calcolo in corso..."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ARCHIVIO TAB */}
            <TabsContent value="archivio" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Archivio File</h2>
                  <p className="text-stone-500 text-sm mt-1">
                    Gestisci i file caricati e verifica quali sono in uso
                  </p>
                </div>
              </div>

              {/* File Utilizzati */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-500" />
                    File Utilizzati
                  </CardTitle>
                  <CardDescription>
                    File attualmente utilizzati nel sito con la loro posizione
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Hero Images */}
                    {heroImages.length > 0 && (
                      <div>
                        <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                          <Home className="w-4 h-4" />
                          Homepage - Hero Slider
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {heroImages.map((img) => (
                            <div key={img.id} className="relative aspect-video rounded-lg overflow-hidden bg-stone-100 group">
                              <img src={img.image_url} alt={img.title} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-white text-xs text-center px-2">Hero #{img.order_index + 1}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Matrimoni - Cover */}
                    {projects.length > 0 && (
                      <div>
                        <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                          <Heart className="w-4 h-4" />
                          Portfolio Matrimoni - Copertine
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {projects.map((project) => (
                            <div key={project.id} className="relative aspect-[3/4] rounded-lg overflow-hidden bg-stone-100 group">
                              <img src={project.cover_image} alt={project.title} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-white text-xs text-center px-2">{project.couple_names}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Altri Header */}
                    {siteImages.length > 0 && (
                      <div>
                        <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                          <ImageIcon className="w-4 h-4" />
                          Header Pagine
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {siteImages.map((img) => (
                            <div key={img.id} className="relative aspect-video rounded-lg overflow-hidden bg-stone-100 group">
                              <img src={img.image_url} alt={img.title} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-white text-xs text-center px-2 capitalize">{img.key?.replace("-header", "")}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {heroImages.length === 0 && projects.length === 0 && siteImages.length === 0 && (
                      <div className="text-center py-8 text-stone-400">
                        Nessun file utilizzato trovato
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* File Non Utilizzati */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <X className="w-5 h-5 text-red-500" />
                    File Non Utilizzati
                  </CardTitle>
                  <CardDescription>
                    File caricati ma non collegati a nessuna sezione del sito. Puoi eliminarli per liberare spazio.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-stone-400">
                    <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Funzionalità in sviluppo</p>
                    <p className="text-sm mt-1">Il tracciamento dei file non utilizzati richiede l'integrazione con lo storage</p>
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
            {/* Info Base */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nomi Coppia *</Label>
                <Input 
                  value={projectForm.couple_names}
                  onChange={(e) => setProjectForm({...projectForm, couple_names: e.target.value})}
                  placeholder="es. Maria & Giuseppe"
                />
              </div>
              <div className="space-y-2">
                <Label>Titolo *</Label>
                <Input 
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({...projectForm, title: e.target.value})}
                  placeholder="es. Un matrimonio da favola"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Location</Label>
                <Input 
                  value={projectForm.location}
                  onChange={(e) => setProjectForm({...projectForm, location: e.target.value})}
                  placeholder="es. Villa Borghese, Roma"
                />
              </div>
              <div className="space-y-2">
                <Label>Data Matrimonio</Label>
                <Input 
                  type="date"
                  value={projectForm.date}
                  onChange={(e) => setProjectForm({...projectForm, date: e.target.value})}
                />
              </div>
            </div>

            {/* Immagini */}
            <Separator />
            
            <div className="space-y-4">
              <h3 className="font-medium">Immagini</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Immagine Copertina (Verticale) *</Label>
                  {projectForm.cover_image ? (
                    <div className="relative aspect-[3/4] rounded-lg overflow-hidden">
                      <img src={projectForm.cover_image} alt="Cover" className="w-full h-full object-cover" />
                      <Button 
                        size="sm" 
                        variant="destructive" 
                        className="absolute top-2 right-2"
                        onClick={() => setProjectForm({...projectForm, cover_image: ""})}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="aspect-[3/4] border-2 border-dashed rounded-lg">
                      <ImageUploader
                        folder="projects/covers"
                        onUploadComplete={(results) => {
                          if (results.length > 0) {
                            setProjectForm({...projectForm, cover_image: results[0].url});
                          }
                        }}
                        maxWidth={800}
                      />
                    </div>
                  )}
                  <p className="text-xs text-stone-500">Usata per le card e la homepage</p>
                </div>

                <div className="space-y-2">
                  <Label>Immagine Header</Label>
                  {projectForm.header_image ? (
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                      <img src={projectForm.header_image} alt="Header" className="w-full h-full object-cover" />
                      <Button 
                        size="sm" 
                        variant="destructive" 
                        className="absolute top-2 right-2"
                        onClick={() => setProjectForm({...projectForm, header_image: ""})}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="aspect-video border-2 border-dashed rounded-lg">
                      <ImageUploader
                        folder="projects/headers"
                        onUploadComplete={(results) => {
                          if (results.length > 0) {
                            setProjectForm({...projectForm, header_image: results[0].url});
                          }
                        }}
                        maxWidth={1600}
                      />
                    </div>
                  )}
                  <p className="text-xs text-stone-500">Usata come header nella pagina portfolio</p>
                </div>
              </div>
            </div>

            {/* Descrizione */}
            <Separator />
            
            <div className="space-y-2">
              <Label>Descrizione Matrimonio</Label>
              <Textarea 
                value={projectForm.story_text}
                onChange={(e) => setProjectForm({...projectForm, story_text: e.target.value})}
                placeholder="Racconta la storia di questo matrimonio..."
                rows={4}
              />
            </div>

            {/* Opzioni */}
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={projectForm.featured}
                  onCheckedChange={(checked) => setProjectForm({...projectForm, featured: checked})}
                />
                <Label>Mostra in Homepage</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={projectForm.published}
                  onCheckedChange={(checked) => setProjectForm({...projectForm, published: checked})}
                />
                <Label>Pubblicato</Label>
              </div>
            </div>

            {/* Galleria Fotografica */}
            <Separator />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Galleria Fotografica</h3>
                {editingProject && (
                  <span className="text-sm text-stone-500">
                    {galleryImages.length} foto caricate
                  </span>
                )}
              </div>
              
              {editingProject ? (
                <>
                  {/* Upload nuove foto */}
                  <div className="border-2 border-dashed rounded-lg p-8">
                    <ImageUploader
                      folder={`projects/${editingProject.slug}/gallery`}
                      onUploadComplete={handleUploadGallery}
                      maxWidth={1920}
                      accept={{'image/*': ['.jpg', '.jpeg', '.png', '.webp']}}
                    />
                  </div>
                  
                  {/* Preview foto esistenti */}
                  {galleryImages.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                      {galleryImages.map((img, idx) => (
                        <div key={img.id} className="relative aspect-square group">
                          <img 
                            src={img.image_url} 
                            alt={`Foto ${idx + 1}`}
                            className="w-full h-full object-cover rounded-lg"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-lg">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-white h-8 w-8 p-0"
                              onClick={() => handleDeleteGalleryImage(img.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="absolute top-1 left-1 text-xs text-white bg-black/50 px-1.5 py-0.5 rounded">
                            {idx + 1}
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteFile(img.image_url)}
                              disabled={isDeleting === img.image_url}
                              className="h-7 px-2 text-xs"
                            >
                              {isDeleting === img.image_url ? (
                                <span className="animate-spin">⏳</span>
                              ) : (
                                <>
                                  <Trash2 className="w-3 h-3 mr-1" />
                                  Elimina
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-stone-50 border rounded-lg p-6 text-center">
                  <p className="text-stone-500 text-sm">
                    Salva prima il matrimonio per caricare le foto della galleria
                  </p>
                </div>
              )}
            </div>

            {/* Azioni */}
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowProjectForm(false)}>
                Annulla
              </Button>
              <Button onClick={handleSaveProject}>
                {editingProject ? "Salva Modifiche" : "Crea Matrimonio"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Upload Hero Images */}
      <Dialog open={showHeroUpload} onOpenChange={setShowHeroUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Aggiungi Immagini Hero
            </DialogTitle>
            <DialogDescription>
              Carica una o più immagini per lo slider della homepage
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <ImageUploader
              folder="site/hero"
              onUploadComplete={handleUploadHeroImages}
              maxWidth={1920}
              accept={{'image/*': ['.jpg', '.jpeg', '.png', '.webp']}}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Upload Party Images */}
      <Dialog open={showPartyUpload} onOpenChange={setShowPartyUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Aggiungi Immagini Party
            </DialogTitle>
            <DialogDescription>
              Carica le immagini per la sezione "Momenti di pura festa"
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <ImageUploader
              folder="site/party"
              onUploadComplete={handleUploadPartyImages}
              maxWidth={1920}
              accept={{'image/*': ['.jpg', '.jpeg', '.png', '.webp']}}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog: Carica Immagine Sito */}
      <Dialog open={showImageForm} onOpenChange={setShowImageForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Carica Immagine
            </DialogTitle>
            <DialogDescription>
              {selectedSection === "chi-sono-header" && "Immagine header pagina Chi Sono"}
              {selectedSection === "film-header" && "Immagine header pagina Film"}
              {selectedSection === "eventi-header" && "Immagine header pagina Eventi"}
              {selectedSection === "contatti-header" && "Immagine header pagina Contatti"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <ImageUploader
              folder={`site/${selectedSection}`}
              onUploadComplete={handleSaveSiteImage}
              maxWidth={1600}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}