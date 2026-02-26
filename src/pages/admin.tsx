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
type TabValue = "matrimoni" | "party-manager" | "party-portfolio" | "hero" | "immagini-altre" | "archivio" | "impostazioni" | "video";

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

  // Party Portfolio Completo
  const [partyPortfolioImages, setPartyPortfolioImages] = useState<SiteImage[]>([]);
  const [selectedPartySection, setSelectedPartySection] = useState<string>("");
  const [showPartyPortfolioUpload, setShowPartyPortfolioUpload] = useState(false);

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
    
    // Separa hero images, party images, party portfolio e altre immagini
    const hero = imagesData.filter(img => img.section === "hero").sort((a, b) => a.order_index - b.order_index);
    const party = imagesData.filter(img => img.section === "party").sort((a, b) => a.order_index - b.order_index);
    const partyPortfolio = imagesData.filter(img => img.section?.startsWith("party-portfolio-")).sort((a, b) => a.order_index - b.order_index);
    const others = imagesData.filter(img => img.section !== "hero" && img.section !== "party" && !img.section?.startsWith("party-portfolio-"));
    
    setHeroImages(hero);
    setPartyImages(party);
    setPartyPortfolioImages(partyPortfolio);
    setSiteImages(others);
    setStorageStats(stats);
  }

  async function handleLogout() {
    await signOut();
    router.push("/login");
  }

  // ========== MATRIMONI MANAGEMENT ==========
  async function handleSaveProject() {
    if (!projectForm.couple_names || !projectForm.title || !projectForm.cover_image) {
      alert("Compila i campi obbligatori");
      return;
    }

    const slug = projectForm.couple_names.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    if (editingProject) {
      await updateProject(editingProject.id, { ...projectForm, slug });
    } else {
      await createProject({ ...projectForm, slug });
    }

    setShowProjectForm(false);
    setEditingProject(null);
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
    loadData();
  }

  async function handleEditProject(project: Project) {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      couple_names: project.couple_names,
      location: project.location || "",
      date: project.date || "",
      story_text: project.story_text || "",
      cover_image: project.cover_image,
      header_image: project.header_image || "",
      featured: project.featured,
      published: project.published,
    });
    
    const images = await getProjectImages(project.id);
    setGalleryImages(images);
    setShowProjectForm(true);
  }

  async function handleDeleteProject(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questo matrimonio?")) return;
    await deleteProject(id);
    loadData();
  }

  async function handleUploadGallery(results: UploadResult[]) {
    if (!editingProject) return;
    
    for (const result of results) {
      await addProjectImage(editingProject.id, result.url);
    }
    
    const images = await getProjectImages(editingProject.id);
    setGalleryImages(images);
  }

  async function handleDeleteGalleryImage(imageId: string) {
    if (!confirm("Eliminare questa foto?")) return;
    await deleteProjectImage(imageId);
    
    if (editingProject) {
      const images = await getProjectImages(editingProject.id);
      setGalleryImages(images);
    }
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
    
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    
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

  // ========== PARTY PORTFOLIO COMPLETO MANAGEMENT ==========
  async function handleUploadPartyPortfolioImages(results: UploadResult[]) {
    if (results.length === 0 || !selectedPartySection) return;
    
    const sectionImages = partyPortfolioImages.filter(img => img.section === `party-portfolio-${selectedPartySection}`);
    const nextOrderIndex = sectionImages.length;
    
    const toUpload = results.slice(0, 3 - nextOrderIndex);
    if (toUpload.length === 0) {
      alert("Questa sezione ha già 3 immagini. Elimina prima qualche immagine per caricarne di nuove.");
      return;
    }
    
    for (let i = 0; i < toUpload.length; i++) {
      const result = toUpload[i];
      const uniqueKey = `party-portfolio-${selectedPartySection}-${Date.now()}-${i}`;
      
      await upsertSiteImage({
        key: uniqueKey,
        section: `party-portfolio-${selectedPartySection}`,
        title: `${selectedPartySection} - Image ${nextOrderIndex + i + 1}`,
        image_url: result.url,
        description: `Party portfolio complete - ${selectedPartySection}`,
        order_index: nextOrderIndex + i,
      });
    }

    setShowPartyPortfolioUpload(false);
    setSelectedPartySection("");
    loadData();
  }

  async function handleDeletePartyPortfolioImage(id: string) {
    if (!confirm("Sei sicuro di voler eliminare questa immagine?")) return;
    await deleteSiteImage(id);
    loadData();
  }

  // ========== ALTRE IMMAGINI SITO ==========
  function openImageForm(key: string, existing?: SiteImage) {
    setSelectedSection(key);
    setEditingImage(existing || null);
    setShowImageForm(true);
  }

  async function handleSaveSiteImage(results: UploadResult[]) {
    if (results.length === 0) return;
    
    await upsertSiteImage({
      key: selectedSection,
      section: selectedSection,
      title: selectedSection.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase()),
      image_url: results[0].url,
      description: `Header image for ${selectedSection}`,
      order_index: 0,
    });

    setShowImageForm(false);
    setSelectedSection("");
    setEditingImage(null);
    loadData();
  }

  async function handleDeleteSiteImage(id: string) {
    if (!confirm("Eliminare questa immagine?")) return;
    await deleteSiteImage(id);
    loadData();
  }

  // ========== ARCHIVIO FILES ==========
  async function handleDeleteFile(path: string) {
    if (!confirm("Sei sicuro di voler eliminare questo file?")) return;
    
    setIsDeleting(path);
    try {
      await deleteImage(path);
      loadData();
    } catch (error) {
      console.error("Errore eliminazione:", error);
      alert("Errore durante l'eliminazione");
    } finally {
      setIsDeleting(null);
    }
  }

  function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-900 mx-auto mb-4"></div>
          <p className="text-stone-500">Caricamento...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Admin - Fotografia</title>
      </Head>

      <div className="min-h-screen bg-stone-50">
        {/* Header */}
        <header className="bg-white border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="font-serif text-xl">Admin Panel</h1>
              <Badge variant="outline">{user?.email}</Badge>
            </div>
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)}>
            <TabsList className="grid w-full grid-cols-7 mb-8">
              <TabsTrigger value="matrimoni" className="gap-2">
                <Heart className="w-4 h-4" />
                Matrimoni
              </TabsTrigger>
              <TabsTrigger value="party-manager" className="gap-2">
                <Home className="w-4 h-4" />
                Party Manager
              </TabsTrigger>
              <TabsTrigger value="party-portfolio" className="gap-2">
                <FileImage className="w-4 h-4" />
                Party Portfolio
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
                    Gestisci i tuoi progetti matrimoniali ({projects.length} matrimoni)
                  </p>
                </div>
                <Button onClick={() => setShowProjectForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nuovo Matrimonio
                </Button>
              </div>

              {projects.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg border border-dashed">
                  <Heart className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 mb-2">Nessun matrimonio nel portfolio</p>
                  <p className="text-stone-400 text-sm mb-4">Inizia creando il tuo primo progetto</p>
                  <Button onClick={() => setShowProjectForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Crea Primo Matrimonio
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projects.map((project) => (
                    <Card key={project.id} className="overflow-hidden group">
                      <div className="aspect-[3/4] relative overflow-hidden bg-stone-100">
                        <img
                          src={project.cover_image}
                          alt={project.couple_names}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                          <h3 className="font-serif text-lg mb-1">{project.couple_names}</h3>
                          <p className="text-sm text-white/80">{project.location}</p>
                        </div>
                        {project.featured && (
                          <div className="absolute top-3 right-3">
                            <Badge className="bg-amber-500">Featured</Badge>
                          </div>
                        )}
                        {!project.published && (
                          <div className="absolute top-3 left-3">
                            <Badge variant="secondary">Bozza</Badge>
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleEditProject(project)}
                          >
                            <Edit3 className="w-4 h-4 mr-2" />
                            Modifica
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(`/portfolio/${project.slug}`, "_blank")}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteProject(project.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* PARTY MANAGER TAB */}
            <TabsContent value="party-manager" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Party Manager</h2>
                  <p className="text-stone-500 text-sm mt-1">
                    Gestisci le 6 immagini della sezione "Momenti di pura festa" ({partyImages.length}/6 immagini)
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
                  <Button onClick={() => setShowPartyUpload(true)} disabled={partyImages.length >= 6}>
                    <Plus className="w-4 h-4 mr-2" />
                    Aggiungi Immagini
                  </Button>
                </div>
              </div>

              {isReordering && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardContent className="py-4 flex items-center justify-between">
                    <p className="text-amber-800 text-sm">
                      Usa le frecce per riordinare le immagini. L'ordine verrà applicato alla pagina party.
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
                  <p className="text-stone-400 text-sm mb-4">Carica 6 immagini per la sezione "Momenti di pura festa"</p>
                  <Button onClick={() => setShowPartyUpload(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Carica Immagini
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

            {/* PARTY PORTFOLIO COMPLETO TAB */}
            <TabsContent value="party-portfolio" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl">Party Portfolio Completo</h2>
                  <p className="text-stone-500 text-sm mt-1">
                    Gestisci le immagini per ogni categoria (massimo 3 foto per categoria)
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                {partySections.map((section) => {
                  const sectionImages = partyPortfolioImages.filter(img => img.section === `party-portfolio-${section.id}`);
                  
                  return (
                    <Card key={section.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">{section.title}</CardTitle>
                            <CardDescription>{section.description}</CardDescription>
                          </div>
                          <Badge variant={sectionImages.length === 3 ? "default" : "secondary"}>
                            {sectionImages.length}/3 foto
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {sectionImages.length > 0 ? (
                          <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                              {sectionImages.map((img, idx) => (
                                <div key={img.id} className="relative aspect-[4/5] rounded-lg overflow-hidden bg-stone-100 group">
                                  <img src={img.image_url} alt={`${section.title} - foto ${idx + 1}`} className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Button 
                                      size="sm" 
                                      variant="destructive"
                                      onClick={() => handleDeletePartyPortfolioImage(img.id)}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                  <div className="absolute top-2 left-2">
                                    <Badge className="bg-black/70 text-white">
                                      {idx + 1}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                            {sectionImages.length < 3 && (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => {
                                  setSelectedPartySection(section.id);
                                  setShowPartyPortfolioUpload(true);
                                }}
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                Aggiungi foto ({3 - sectionImages.length} rimanenti)
                              </Button>
                            )}
                          </div>
                        ) : (
                          <div className="aspect-video rounded-lg border-2 border-dashed border-stone-200 flex flex-col items-center justify-center bg-stone-50">
                            <ImageIcon className="w-8 h-8 text-stone-300 mb-2" />
                            <p className="text-stone-400 text-sm mb-3">Nessuna immagine caricata</p>
                            <Button 
                              size="sm" 
                              onClick={() => {
                                setSelectedPartySection(section.id);
                                setShowPartyPortfolioUpload(true);
                              }}
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Carica 3 foto
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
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
              Carica le immagini per la sezione "Momenti di pura festa" (massimo 6)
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

      {/* Dialog: Upload Party Portfolio Images */}
      <Dialog open={showPartyPortfolioUpload} onOpenChange={setShowPartyPortfolioUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Aggiungi Immagini - {partySections.find(s => s.id === selectedPartySection)?.title}
            </DialogTitle>
            <DialogDescription>
              Carica massimo 3 immagini per questa categoria del portfolio party
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <ImageUploader
              folder={`site/party-portfolio/${selectedPartySection}`}
              onUploadComplete={handleUploadPartyPortfolioImages}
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