import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  Search, 
  Type,
  Image as ImageIcon,
  LayoutGrid,
  X,
  Sparkles,
  Loader2,
  MoreVertical,
  ChevronUp,
  ChevronDown,
  Languages,
  Library
} from "lucide-react";
import { 
  getAllPosts, 
  createPost, 
  updatePost, 
  deletePost, 
  generateSlug,
  type Post,
  type Block 
} from "@/services/blogService";
import { useRouter } from "next/router";
import { supabase } from "@/integrations/supabase/client";
import { ImageUploader } from "@/components/admin/ImageUploader";

const categories = [
  { id: "reportage", label: "Reportage" },
  { id: "consigli", label: "Consigli" },
  { id: "experience", label: "Experience" },
  { id: "extra", label: "Extra (Invisibile SEO)" }
];

export default function BlogAdmin() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isGeneratingSEO, setIsGeneratingSEO] = useState(false);
  const [isGeneratingArticle, setIsGeneratingArticle] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [generationKeyword, setGenerationKeyword] = useState("");

  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [libraryImages, setLibraryImages] = useState<string[]>([]);
  const [activeImageSelector, setActiveImageSelector] = useState<"cover" | number | null>(null);

  // Form state semplificato al massimo
  const [formData, setFormData] = useState({
    title: "",
    title_en: "",
    slug: "",
    excerpt: "",
    cover_image: "",
    category: "consigli",
    meta_title: "",
    meta_description: "",
    published: false,
    blocks: [] as Block[],
    blocks_en: [] as Block[]
  });

  useEffect(() => {
    loadPosts();
  }, []);

  const loadMediaLibrary = async (target: "cover" | number) => {
    setActiveImageSelector(target);
    const { data: siteImgs } = await supabase.from("site_images").select("image_url");
    const { data: projImgs } = await supabase.from("project_images").select("image_url");
    
    const urls = [
      ...(siteImgs?.map(i => i.image_url) || []),
      ...(projImgs?.map(i => i.image_url) || [])
    ].filter(url => url && typeof url === 'string');
    
    setLibraryImages(Array.from(new Set(urls)));
    setShowMediaLibrary(true);
  };

  const selectLibraryImage = (url: string) => {
    if (activeImageSelector === "cover") {
      setFormData({ ...formData, cover_image: url });
    } else if (typeof activeImageSelector === "number") {
      updateBlock(activeImageSelector, { url });
    }
    setShowMediaLibrary(false);
  };

  const loadPosts = async () => {
    const data = await getAllPosts();
    setPosts(data);
    setLoading(false);
  };

  const handleCreateNew = () => {
    setEditingPost(null);
    setGenerationKeyword("");
    setFormData({
      title: "",
      title_en: "",
      slug: "",
      excerpt: "",
      cover_image: "",
      category: "consigli",
      meta_title: "",
      meta_description: "",
      published: false,
      blocks: [{ type: "paragraph", content: "" }],
      blocks_en: []
    });
    setShowEditor(true);
  };

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    setGenerationKeyword("");
    const content = typeof post.content === "string" ? JSON.parse(post.content) : post.content;
    const contentEn = typeof post.content_en === "string" ? JSON.parse(post.content_en) : post.content_en;
    setFormData({
      title: post.title,
      title_en: post.title_en || "",
      slug: post.slug,
      excerpt: post.excerpt || "",
      cover_image: post.cover_image || "",
      category: post.category,
      meta_title: post.meta_title || "",
      meta_description: post.meta_description || "",
      published: post.published,
      blocks: content?.blocks || [{ type: "paragraph", content: "" }],
      blocks_en: contentEn?.blocks || []
    });
    setShowEditor(true);
  };

  const getAutoCoverImage = () => {
    let coverImage = formData.cover_image;
    if (!coverImage) {
      // Cerca la prima immagine nei blocchi
      const firstImageBlock = formData.blocks.find(b => b.type === "image" && b.url);
      if (firstImageBlock) coverImage = firstImageBlock.url;
    }
    return coverImage;
  };

  const handleSaveDraft = async () => {
    const postData = {
      ...formData,
      cover_image: getAutoCoverImage(),
      slug: formData.slug || generateSlug(formData.title || "bozza"),
      content: { blocks: formData.blocks } as any,
      content_en: formData.blocks_en.length > 0 ? { blocks: formData.blocks_en } as any : null,
      published: false
    };

    if (editingPost) {
      await updatePost(editingPost.id, postData);
    } else {
      await createPost(postData as any);
    }

    setShowEditor(false);
    loadPosts();
  };

  const handleGenerateArticleAI = async () => {
    if (!formData.title) {
      alert("Inserisci almeno un titolo per generare l'articolo.");
      return;
    }

    setIsGeneratingArticle(true);
    try {
      const res = await fetch("/api/generate-article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          keyword: generationKeyword
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore nella generazione");

      // Trasforma il testo generato in singoli blocchi "Paragrafo" indipendenti
      const newBlocks: Block[] = data.paragraphs.map((p: string) => ({
        type: "paragraph",
        content: p
      }));

      setFormData({
        ...formData,
        blocks: newBlocks
      });
      
    } catch (error: any) {
      console.error(error);
      alert("Errore durante la generazione AI: " + error.message);
    } finally {
      setIsGeneratingArticle(false);
    }
  };

  const handleTranslateAI = async () => {
    if (!formData.title || formData.blocks.length === 0) {
      alert("Genera o scrivi l'articolo in italiano prima di tradurlo.");
      return;
    }

    setIsTranslating(true);
    try {
      const res = await fetch("/api/translate-article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          blocks: formData.blocks
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore nella traduzione");

      setFormData({
        ...formData,
        title_en: data.title_en,
        blocks_en: data.blocks_en
      });
      
      alert("Traduzione in inglese completata con successo!");
    } catch (error: any) {
      console.error(error);
      alert("Errore durante la traduzione AI: " + error.message);
    } finally {
      setIsTranslating(false);
    }
  };

  const handlePublishWithAI = async () => {
    if (!formData.title) {
      alert("Inserisci almeno un titolo per l'articolo.");
      return;
    }

    const textContent = formData.blocks
      .filter(b => b.type === "paragraph")
      .map(b => b.content)
      .join(" ")
      .trim();

    if (!textContent) {
      alert("Aggiungi almeno un po' di testo al tuo articolo prima di pubblicare.");
      return;
    }

    setIsGeneratingSEO(true);
    try {
      // 1. TRADUZIONE AUTOMATICA SE MANCANTE
      let finalTitleEn = formData.title_en;
      let finalBlocksEn = formData.blocks_en;

      if (!finalTitleEn || finalBlocksEn.length === 0) {
        console.log("Esecuzione traduzione automatica pre-pubblicazione...");
        const res = await fetch("/api/translate-article", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: formData.title,
            blocks: formData.blocks
          })
        });
        const data = await res.json();
        if (res.ok) {
          finalTitleEn = data.title_en;
          finalBlocksEn = data.blocks_en;
        }
      }

      // 2. GENERAZIONE SEO AI
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await supabase.functions.invoke("generate-post-seo", {
        body: {
          title: formData.title,
          blocks: formData.blocks
        }
      });

      if (response.error) throw new Error(response.error.message);

      const generated = response.data;
      
      // 3. SALVATAGGIO FINALE E PUBBLICAZIONE
      const postData = {
        ...formData,
        title_en: finalTitleEn,
        cover_image: getAutoCoverImage(),
        meta_title: generated?.meta_title || formData.meta_title,
        meta_description: generated?.meta_description || formData.meta_description,
        excerpt: generated?.excerpt || formData.excerpt,
        slug: generated?.slug || formData.slug || generateSlug(formData.title),
        published: true,
        content: { blocks: formData.blocks } as any,
        content_en: finalBlocksEn.length > 0 ? { blocks: finalBlocksEn } as any : null,
        published_at: new Date().toISOString()
      };

      if (editingPost) {
        await updatePost(editingPost.id, postData);
      } else {
        await createPost(postData as any);
      }

      setShowEditor(false);
      loadPosts();
    } catch (error) {
      console.error("Error generating SEO:", error);
      alert("Si è verificato un errore durante l'ottimizzazione AI o la traduzione. L'articolo è stato salvato come bozza in italiano.");
      await handleSaveDraft();
    } finally {
      setIsGeneratingSEO(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Sei sicuro di voler eliminare questo articolo?")) {
      await deletePost(id);
      loadPosts();
    }
  };

  const addBlock = (type: Block["type"]) => {
    const newBlock: Block = { type };
    if (type === "paragraph") newBlock.content = "";
    if (type === "image") { newBlock.url = ""; newBlock.caption = ""; }
    if (type === "gallery") newBlock.images = [];
    
    setFormData({ ...formData, blocks: [...formData.blocks, newBlock] });
  };

  const updateBlock = (index: number, updates: Partial<Block>) => {
    const newBlocks = [...formData.blocks];
    newBlocks[index] = { ...newBlocks[index], ...updates };
    setFormData({ ...formData, blocks: newBlocks });
  };

  const removeBlock = (index: number) => {
    setFormData({ ...formData, blocks: formData.blocks.filter((_, i) => i !== index) });
  };

  const moveBlock = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === formData.blocks.length - 1) return;
    
    const newBlocks = [...formData.blocks];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
    setFormData({ ...formData, blocks: newBlocks });
  };

  const filteredPosts = posts.filter(post => 
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Head>
        <title>Gestione Journal | Admin</title>
      </Head>

      <Navbar />

      <main className="pt-24 pb-16 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-serif text-4xl mb-2">Journal</h1>
              <p className="text-stone-400">Racconta le tue storie e i tuoi consigli</p>
            </div>
            <Button 
              onClick={handleCreateNew}
              className="bg-amber-600 hover:bg-amber-700 h-12 px-6 rounded-full"
            >
              <Plus className="w-5 h-5 mr-2" />
              Scrivi un nuovo articolo
            </Button>
          </div>

          {/* Search */}
          <div className="relative mb-12 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <Input
              placeholder="Cerca articoli..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 bg-white/5 border-white/10 h-12 rounded-full"
            />
          </div>

          {/* Posts Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white/5 rounded-xl overflow-hidden border border-white/10 group flex flex-col"
                >
                  <div className="aspect-[4/3] bg-stone-800 relative overflow-hidden">
                    {post.cover_image ? (
                      <img 
                        src={post.cover_image} 
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-stone-600 font-serif text-2xl px-8 text-center bg-stone-900">
                        {post.title}
                      </div>
                    )}
                    <div className="absolute top-3 right-3 flex gap-2">
                      <span className={`px-3 py-1 text-xs rounded-full shadow-lg font-medium tracking-wide ${
                        post.published ? "bg-amber-500 text-black" : "bg-white text-black"
                      }`}>
                        {post.published ? "Pubblicato" : "Bozza"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="text-xs text-amber-500 uppercase tracking-wider mb-3 font-semibold">
                      {categories.find(c => c.id === post.category)?.label}
                    </div>
                    <h3 className="font-serif text-xl mb-3 line-clamp-2 leading-tight">{post.title}</h3>
                    <p className="text-stone-400 text-sm line-clamp-2 mb-6 flex-grow">
                      {post.excerpt || "Nessun riassunto. Verrà generato dall'AI al momento della pubblicazione."}
                    </p>
                    
                    <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                      <Button
                        variant="secondary"
                        className="flex-1 bg-white/10 hover:bg-white/20 text-white"
                        onClick={() => handleEdit(post)}
                      >
                        <Edit2 className="w-4 h-4 mr-2" />
                        Modifica
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="bg-white/5 hover:bg-white/10"
                        onClick={() => window.open(`/journal/${post.slug}`, "_blank")}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(post.id)}
                        className="bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Fullscreen Editor Modal (Distraction Free) */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 bg-[#0a0a0a] z-50 overflow-y-auto"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 min-h-screen relative pb-32">
              
              {/* Sticky Header Actions */}
              <div className="sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md py-4 z-20 flex items-center justify-between mb-12 border-b border-white/5">
                <Button 
                  variant="ghost" 
                  onClick={() => setShowEditor(false)}
                  className="text-stone-400 hover:text-white"
                >
                  <X className="w-5 h-5 mr-2" /> Chiudi
                </Button>
                
                <div className="flex items-center gap-3">
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="bg-transparent border border-white/20 rounded-full px-4 py-2 text-sm text-stone-300 focus:outline-none focus:border-amber-500 cursor-pointer hidden sm:block"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id} className="bg-stone-900">{cat.label}</option>
                    ))}
                  </select>

                  <Button
                    variant="outline"
                    onClick={handleSaveDraft}
                    className="border-white/20 hover:bg-white/5"
                  >
                    Salva Bozza
                  </Button>
                  
                  <Button
                    onClick={handlePublishWithAI}
                    disabled={isGeneratingSEO}
                    className="bg-amber-600 hover:bg-amber-700 text-white rounded-full px-6 shadow-lg shadow-amber-900/20"
                  >
                    {isGeneratingSEO ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-2" />
                    )}
                    {isGeneratingSEO ? "Pubblicazione (Traduzione & SEO in corso)..." : (formData.published ? "Aggiorna & SEO" : "Pubblica con AI")}
                  </Button>
                </div>
              </div>

              {/* Distraction Free Content Area */}
              <div className="space-y-8">

                {/* Copertina Articolo */}
                <div className="bg-stone-900/40 p-6 rounded-2xl border border-white/5">
                  <h3 className="text-sm font-semibold text-stone-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" /> Copertina Articolo
                  </h3>
                  {formData.cover_image ? (
                    <div className="relative rounded-xl overflow-hidden aspect-video max-w-2xl group">
                      <img src={formData.cover_image} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setFormData({ ...formData, cover_image: "" })} 
                        className="absolute top-4 right-4 bg-black/50 backdrop-blur p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-4 items-center">
                      <div className="flex-1 max-w-sm">
                        <ImageUploader 
                          folder="blog" 
                          onUploadComplete={(results) => {
                            if (results && results.length > 0) {
                              setFormData({ ...formData, cover_image: results[0].url });
                            }
                          }} 
                        />
                      </div>
                      <span className="text-stone-500">oppure</span>
                      <Button variant="outline" onClick={() => loadMediaLibrary("cover")} className="border-amber-600/30 text-amber-500 hover:bg-amber-600/10">
                        <Library className="w-4 h-4 mr-2" /> Scegli dal Database
                      </Button>
                    </div>
                  )}
                </div>

                {/* Title */}
                <textarea
                  value={formData.title}
                  onChange={(e) => {
                    e.target.style.height = 'auto';
                    e.target.style.height = e.target.scrollHeight + 'px';
                    setFormData({ ...formData, title: e.target.value });
                  }}
                  placeholder="Titolo dell'articolo..."
                  className="w-full text-5xl md:text-6xl font-serif bg-transparent border-none outline-none resize-none placeholder:text-stone-700 leading-tight mb-8"
                  rows={1}
                />

                {/* AI Generator Controls */}
                <div className="bg-stone-900/40 p-6 rounded-2xl border border-amber-900/20 flex flex-col md:flex-row gap-4 items-center">
                  <div className="flex-1 w-full relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                    <Input 
                      placeholder="Keyword SEO (es. fotografo costiera amalfitana)..."
                      value={generationKeyword}
                      onChange={(e) => setGenerationKeyword(e.target.value)}
                      className="pl-11 bg-black/50 border-white/10 h-12 rounded-xl text-stone-300 placeholder:text-stone-600 focus:border-amber-500/50"
                    />
                  </div>
                  <Button 
                    onClick={handleGenerateArticleAI}
                    disabled={isGeneratingArticle || !formData.title}
                    className="w-full md:w-auto h-12 px-8 bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-lg shadow-amber-900/20 whitespace-nowrap transition-all"
                  >
                    {isGeneratingArticle ? (
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5 mr-2" />
                    )}
                    {isGeneratingArticle ? "Scrittura in corso..." : "Genera Bozza con AI"}
                  </Button>
                  <Button 
                    onClick={handleTranslateAI}
                    disabled={isTranslating || formData.blocks.length === 0}
                    variant="outline"
                    className="w-full md:w-auto h-12 px-6 border-white/20 hover:bg-white/10 rounded-xl whitespace-nowrap"
                  >
                    {isTranslating ? (
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    ) : (
                      <Languages className="w-5 h-5 mr-2" />
                    )}
                    Traduci in EN
                  </Button>
                </div>

                {/* Blocks */}
                <div className="space-y-6 pt-4">
                  {formData.blocks.map((block, index) => (
                    <div key={index} className="relative group">
                      {/* Block Controls (Hover) */}
                      <div className="absolute -left-12 top-0 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                        <button onClick={() => moveBlock(index, "up")} className="p-1 text-stone-500 hover:text-white"><ChevronUp className="w-4 h-4" /></button>
                        <button onClick={() => removeBlock(index)} className="p-1 text-stone-500 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                        <button onClick={() => moveBlock(index, "down")} className="p-1 text-stone-500 hover:text-white"><ChevronDown className="w-4 h-4" /></button>
                      </div>

                      {/* Paragraph Block */}
                      {block.type === "paragraph" && (
                        <textarea
                          value={block.content || ""}
                          onChange={(e) => {
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                            updateBlock(index, { content: e.target.value });
                          }}
                          placeholder="Inizia a scrivere o incolla il tuo testo qui..."
                          className="w-full bg-transparent border-none outline-none resize-none text-xl leading-relaxed text-stone-300 font-light placeholder:text-stone-700 min-h-[100px]"
                        />
                      )}

                      {/* Image Block */}
                      {block.type === "image" && (
                        <div className="my-8 relative rounded-xl overflow-hidden bg-white/5 border border-white/10 group/img">
                          {block.url ? (
                            <div className="relative">
                              <img src={block.url} alt="Post media" className="w-full h-auto" />
                              <button 
                                onClick={() => updateBlock(index, { url: "" })} 
                                className="absolute top-4 right-4 bg-black/50 backdrop-blur p-2 rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-red-500"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>
                          ) : (
                            <div className="p-8 flex flex-col md:flex-row gap-6 items-center">
                              <div className="flex-1 w-full max-w-sm">
                                <ImageUploader 
                                  folder="blog" 
                                  onUploadComplete={(results) => {
                                    if (results && results.length > 0) {
                                      updateBlock(index, { url: results[0].url });
                                    }
                                  }} 
                                />
                              </div>
                              <span className="text-stone-500">oppure</span>
                              <Button variant="outline" onClick={() => loadMediaLibrary(index)} className="border-amber-600/30 text-amber-500 hover:bg-amber-600/10">
                                <Library className="w-4 h-4 mr-2" /> Scegli dal Database
                              </Button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Gallery Block (Simplistic implementation: Multiple Images) */}
                      {block.type === "gallery" && (
                        <div className="my-8 p-6 rounded-xl bg-white/5 border border-white/10 border-dashed">
                          <p className="text-stone-400 mb-4 flex items-center gap-2">
                            <LayoutGrid className="w-4 h-4" /> Aggiungi immagini alla galleria
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                            {block.images?.map((imgUrl, imgIndex) => (
                              <div key={imgIndex} className="relative aspect-square rounded-lg overflow-hidden group/thumb">
                                <img src={imgUrl} className="w-full h-full object-cover" />
                                <button 
                                  onClick={() => {
                                    const newImages = [...(block.images || [])];
                                    newImages.splice(imgIndex, 1);
                                    updateBlock(index, { images: newImages });
                                  }}
                                  className="absolute top-2 right-2 bg-red-500 p-1.5 rounded-full opacity-0 group-hover/thumb:opacity-100 transition-opacity"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <ImageUploader 
                            folder="blog" 
                            onUploadComplete={(results) => {
                              if (results && results.length > 0) {
                                const newUrls = results.map(r => r.url);
                                const newImages = [...(block.images || []), ...newUrls];
                                updateBlock(index, { images: newImages });
                              }
                            }} 
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add Block Floating Actions */}
                <div className="pt-12 flex items-center gap-4 border-t border-white/5">
                  <span className="text-stone-500 text-sm">Aggiungi:</span>
                  <Button
                    variant="outline"
                    className="border-white/10 hover:bg-white/5 rounded-full"
                    onClick={() => addBlock("paragraph")}
                  >
                    <Type className="w-4 h-4 mr-2" />
                    Testo
                  </Button>
                  <Button
                    variant="outline"
                    className="border-white/10 hover:bg-white/5 rounded-full"
                    onClick={() => addBlock("image")}
                  >
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Foto Singola
                  </Button>
                  <Button
                    variant="outline"
                    className="border-white/10 hover:bg-white/5 rounded-full"
                    onClick={() => addBlock("gallery")}
                  >
                    <LayoutGrid className="w-4 h-4 mr-2" />
                    Galleria
                  </Button>
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Library Modal */}
      <AnimatePresence>
        {showMediaLibrary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <div className="bg-stone-900 border border-white/10 rounded-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/20">
                <h3 className="text-xl font-serif text-white flex items-center gap-2">
                  <Library className="w-5 h-5 text-amber-500" /> Il tuo Database Immagini
                </h3>
                <Button variant="ghost" size="icon" onClick={() => setShowMediaLibrary(false)}>
                  <X className="w-5 h-5 text-stone-400" />
                </Button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                {libraryImages.length === 0 ? (
                  <div className="text-center text-stone-500 py-12">
                    Nessuna immagine trovata nel database.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {libraryImages.map((url, i) => (
                      <div 
                        key={i} 
                        onClick={() => selectLibraryImage(url)}
                        className="aspect-square bg-black rounded-xl overflow-hidden cursor-pointer border-2 border-transparent hover:border-amber-500 transition-all group relative"
                      >
                        <img src={url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-amber-500/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                          <span className="bg-amber-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">Seleziona</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}