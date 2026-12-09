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
  ChevronUp,
  ChevronDown,
  Library,
  MessageCircle
} from "lucide-react";
import { 
  getAllPosts, 
  createPost, 
  updatePost, 
  deletePost, 
  generateSlug,
  ensureUniqueSlug,
  normalizeJournalCategory,
  JOURNAL_CATEGORY_LABELS,
  type Post,
  type Block 
} from "@/services/blogService";
import { supabase } from "@/integrations/supabase/client";
import { ImageUploader } from "@/components/admin/ImageUploader";

const categories = [
  { id: "storie", label: "Storie" },
  { id: "guide", label: "Consigli" }
];

const renderMarkdown = (text: string) => {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    if (line.startsWith('## ')) {
      return <h2 key={i} className="font-serif text-3xl text-stone-100 mb-6 mt-8">{line.replace('## ', '')}</h2>;
    } else if (line.startsWith('### ')) {
      return <h3 key={i} className="font-serif text-2xl text-stone-100 mb-4 mt-6">{line.replace('### ', '')}</h3>;
    } else if (line.trim() !== '') {
      return <p key={i} className="text-lg leading-relaxed text-stone-300 font-light mb-8 whitespace-pre-wrap">{line}</p>;
    }
    return null;
  });
};

const renderParagraphPreview = (text: string) => {
  if (!text) return null;

  if (/<\/?[a-z][\s\S]*>/i.test(text)) {
    return <div className="space-y-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, "<br />") }} />;
  }

  return text.split('\n').map((line, i) => {
    if (line.startsWith('## ')) {
      return <h2 key={i} className="font-serif text-3xl text-stone-100 mb-6 mt-8">{line.replace('## ', '')}</h2>;
    } else if (line.startsWith('### ')) {
      return <h3 key={i} className="font-serif text-2xl text-stone-100 mb-4 mt-6">{line.replace('### ', '')}</h3>;
    } else if (line.trim() !== '') {
      return <p key={i} className="text-lg leading-relaxed text-stone-300 font-light mb-8 whitespace-pre-wrap">{line}</p>;
    }
    return null;
  });
};

export default function JournalAdmin() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [isTranslating, setIsTranslating] = useState(false);

  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [libraryImages, setLibraryImages] = useState<string[]>([]);
  const [activeImageSelector, setActiveImageSelector] = useState<"cover" | number | null>(null);
  
  const [statusMessage, setStatusMessage] = useState<{type: "success" | "error", text: string} | null>(null);
  const [globalMessage, setGlobalMessage] = useState<{type: "success" | "error", text: string} | null>(null);
  const [textToolbar, setTextToolbar] = useState<{ visible: boolean; x: number; y: number; blockIndex: number | null }>({
    visible: false,
    x: 0,
    y: 0,
    blockIndex: null
  });
  const paragraphRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const [formData, setFormData] = useState({
    title: "",
    title_en: "",
    slug: "",
    excerpt: "",
    cover_image: "",
    category: "storie",
    meta_title: "",
    meta_description: "",
    published: false,
    blocks: [] as Block[],
    blocks_en: [] as Block[]
  });

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) {
        setTextToolbar((prev) => (prev.visible ? { ...prev, visible: false, blockIndex: null } : prev));
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    return () => document.removeEventListener("selectionchange", handleSelectionChange);
  }, []);

  const handleParagraphSelection = (index: number) => {
    const selection = window.getSelection();
    const element = paragraphRefs.current[index];

    if (!selection || !element || selection.rangeCount === 0 || selection.isCollapsed) {
      setTextToolbar((prev) => ({ ...prev, visible: false, blockIndex: null }));
      return;
    }

    if (!element.contains(selection.anchorNode) || !element.contains(selection.focusNode)) {
      setTextToolbar((prev) => ({ ...prev, visible: false, blockIndex: null }));
      return;
    }

    const rect = selection.getRangeAt(0).getBoundingClientRect();
    setTextToolbar({
      visible: true,
      x: rect.left + rect.width / 2,
      y: Math.max(24, rect.top - 14),
      blockIndex: index
    });
  };

  const applyInlineFormat = (command: "bold" | "italic" | "removeFormat") => {
    if (textToolbar.blockIndex === null) return;

    document.execCommand(command);
    const element = paragraphRefs.current[textToolbar.blockIndex];

    if (element) {
      updateBlock(textToolbar.blockIndex, { content: element.innerHTML });
      requestAnimationFrame(() => handleParagraphSelection(textToolbar.blockIndex as number));
    }
  };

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
    const data = await getAllPosts(undefined, true);
    setPosts(data);
    setLoading(false);
  };

  const handleCreateNew = () => {
    setEditingPost(null);
    setStatusMessage(null);
    setFormData({
      title: "",
      title_en: "",
      slug: "",
      excerpt: "",
      cover_image: "",
      category: "storie",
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
    setStatusMessage(null);
    const content = typeof post.content === "string" ? JSON.parse(post.content) : post.content;
    const contentEn = typeof post.content_en === "string" ? JSON.parse(post.content_en) : post.content_en;
    const normalizedCategory = normalizeJournalCategory(post.category);
    setFormData({
      title: post.title,
      title_en: post.title_en || "",
      slug: post.slug,
      excerpt: post.excerpt || "",
      cover_image: post.cover_image || "",
      category: normalizedCategory,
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
      const firstImageBlock = formData.blocks.find(b => b.type === "image" && b.url);
      if (firstImageBlock) coverImage = firstImageBlock.url;
    }
    return coverImage;
  };

  const buildPostPayload = async (published: boolean) => {
    const baseSlug = formData.slug || generateSlug(formData.title || "articolo");
    const uniqueSlug = await ensureUniqueSlug(baseSlug, editingPost?.id);

    return {
      title: formData.title,
      title_en: formData.title_en,
      slug: uniqueSlug,
      excerpt: formData.excerpt,
      cover_image: getAutoCoverImage(),
      category: normalizeJournalCategory(formData.category),
      meta_title: formData.meta_title,
      meta_description: formData.meta_description,
      published,
      content: { blocks: formData.blocks } as any,
      content_en: formData.blocks_en.length > 0 ? ({ blocks: formData.blocks_en } as any) : null,
      published_at: published ? (editingPost?.published_at || new Date().toISOString()) : editingPost?.published_at || null
    };
  };

  const handleSaveDraft = async () => {
    setStatusMessage(null);

    try {
      const postData = await buildPostPayload(false);
      const result = editingPost
        ? await updatePost(editingPost.id, postData)
        : await createPost(postData as any);

      if (!result) {
        throw new Error("Salvataggio bozza fallito.");
      }

      setEditingPost(result);
      setFormData((prev) => ({
        ...prev,
        slug: result.slug,
        published: false
      }));
      setStatusMessage({ type: "success", text: "Bozza salvata con successo." });
      loadPosts();
    } catch (error: any) {
      console.error("Error saving draft:", error);
      setStatusMessage({ type: "error", text: "Errore durante il salvataggio della bozza: " + (error.message || "Errore sconosciuto") });
    }
  };

  const handlePublish = async () => {
    setStatusMessage(null);
    if (!formData.title) {
      setStatusMessage({ type: "error", text: "Inserisci almeno un titolo per l'articolo." });
      return;
    }

    try {
      const postData = await buildPostPayload(true);
      const result = editingPost
        ? await updatePost(editingPost.id, postData)
        : await createPost(postData as any);

      if (!result) {
        throw new Error("Salvataggio fallito: il server non ha restituito dati.");
      }

      setEditingPost(result);
      setFormData((prev) => ({
        ...prev,
        slug: result.slug,
        published: true
      }));
      setStatusMessage({
        type: "success",
        text: editingPost
          ? "Articolo aggiornato con successo."
          : "Articolo pubblicato con successo. Ora puoi generare la versione EN separatamente."
      });
      loadPosts();
    } catch (error: any) {
      console.error("Error publishing:", error);
      setStatusMessage({ type: "error", text: "Errore durante la pubblicazione: " + (error.message || "Errore sconosciuto") });
    }
  };

  const handleGenerateEnglish = async (post: Post) => {
    setGlobalMessage(null);
    setStatusMessage(null);
    setIsTranslating(true);

    try {
      const content = typeof post.content === "string" ? JSON.parse(post.content) : post.content;
      const payload = {
        title: post.title,
        excerpt: post.excerpt,
        blocks: content?.blocks || []
      };

      const res = await fetch("/api/translate-article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "API Traduzione fallita");
      }

      const trans = await res.json();

      const updatedPost = await updatePost(post.id, {
        title_en: trans.title_en,
        content_en: { blocks: trans.blocks_en } as any
      } as any);

      if (!updatedPost) {
        throw new Error("Aggiornamento contenuti EN fallito.");
      }

      if (editingPost?.id === post.id) {
        setEditingPost(updatedPost);
        setFormData((prev) => ({
          ...prev,
          title_en: trans.title_en,
          blocks_en: trans.blocks_en || []
        }));
        setStatusMessage({ type: "success", text: "Versione EN generata e salvata nello stesso articolo." });
      } else {
        setGlobalMessage({ type: "success", text: "Versione EN generata con successo per: " + post.title });
        setTimeout(() => setGlobalMessage(null), 5000);
      }

      loadPosts();
    } catch (err: any) {
      console.error(err);
      const message = "Errore generazione EN: " + (err.message || "Errore sconosciuto");
      if (editingPost?.id === post.id) {
        setStatusMessage({ type: "error", text: message });
      } else {
        setGlobalMessage({ type: "error", text: message });
      }
    } finally {
      setIsTranslating(false);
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
    if (type === "paragraph" || type === "title") newBlock.content = "";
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

  const filteredPosts = posts.filter(post => {
    const matchesSearch = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.category || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = 
      statusFilter === "all" ? true :
      statusFilter === "published" ? post.published :
      !post.published;
    return matchesSearch && matchesStatus;
  });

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
              <p className="text-stone-400">Storie e consigli</p>
            </div>
            <Button 
              onClick={handleCreateNew}
              className="bg-amber-600 hover:bg-amber-700 h-12 px-6 rounded-full"
            >
              <Plus className="w-5 h-5 mr-2" />
              Scrivi un nuovo articolo
            </Button>
          </div>

          {globalMessage && (
            <div className={`mb-8 px-6 py-4 rounded-xl border animate-in fade-in slide-in-from-top-4 ${
              globalMessage.type === 'success' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
            }`}>
              <div className="flex items-center justify-between">
                <span>{globalMessage.text}</span>
                <button onClick={() => setGlobalMessage(null)} className="opacity-50 hover:opacity-100"><X className="w-4 h-4" /></button>
              </div>
            </div>
          )}

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-12 items-start sm:items-center justify-between">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <Input
                placeholder="Cerca articoli..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-white/5 border-white/10 h-12 rounded-full"
              />
            </div>
            <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
              {[
                { id: "all", label: "Tutti" },
                { id: "published", label: "Pubblicati" },
                { id: "draft", label: "Bozze" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id as any)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    statusFilter === tab.id ? "bg-amber-600 text-white" : "text-stone-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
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
                      {JOURNAL_CATEGORY_LABELS[normalizeJournalCategory(post.category)].it}
                    </div>
                    <h3 className="font-serif text-xl mb-3 line-clamp-2 leading-tight">{post.title}</h3>
                    <p className="text-stone-400 text-sm line-clamp-2 mb-6 flex-grow">
                      {post.excerpt || "Nessun riassunto inserito."}
                    </p>
                    
                    <div className="flex flex-col gap-2">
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
                      
                      {/* Retrofit button for IT articles */}
                      {post.published && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleGenerateEnglish(post)}
                          disabled={isTranslating}
                          className="w-full text-amber-500 border-amber-500/30 hover:bg-amber-500/10 mt-2 text-xs"
                        >
                          {post.title_en ? "Rigenera versione EN" : "Genera versione EN"}
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Fullscreen Editor Modal */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 bg-[#0a0a0a] z-50 overflow-y-auto"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 min-h-screen relative pb-32">
              
              {isTranslating && (
                <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center backdrop-blur-sm">
                  <div className="text-center">
                    <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-xl font-serif text-white">Sto traducendo l'articolo in inglese...</p>
                  </div>
                </div>
              )}

              {textToolbar.visible && (
                <div
                  className="fixed z-[120] flex items-center gap-1 rounded-full border border-white/10 bg-black/90 px-2 py-1 shadow-2xl backdrop-blur"
                  style={{ left: textToolbar.x, top: textToolbar.y, transform: "translate(-50%, -100%)" }}
                >
                  <button
                    onMouseDown={(event) => {
                      event.preventDefault();
                      applyInlineFormat("bold");
                    }}
                    className="h-9 w-9 rounded-full text-sm font-bold text-white transition-colors hover:bg-white/10"
                    aria-label="Grassetto"
                  >
                    B
                  </button>
                  <button
                    onMouseDown={(event) => {
                      event.preventDefault();
                      applyInlineFormat("italic");
                    }}
                    className="h-9 w-9 rounded-full text-sm italic text-white transition-colors hover:bg-white/10"
                    aria-label="Corsivo"
                  >
                    I
                  </button>
                  <button
                    onMouseDown={(event) => {
                      event.preventDefault();
                      applyInlineFormat("removeFormat");
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
                    aria-label="Rimuovi formattazione"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Sticky Header Actions */}
              <div className="sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md py-4 z-20 flex items-center justify-between mb-12 border-b border-white/5">
                <div className="flex items-center gap-4">
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowEditor(false)}
                    className="text-stone-400 hover:text-white"
                  >
                    <X className="w-5 h-5 mr-2" /> Chiudi
                  </Button>
                  
                  {statusMessage && (
                    <div className={`px-4 py-2 rounded-full text-sm font-medium animate-in fade-in slide-in-from-left-4 ${
                      statusMessage.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {statusMessage.text}
                    </div>
                  )}
                </div>
                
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
                    onClick={handlePublish}
                    className="bg-amber-600 hover:bg-amber-700 text-white rounded-full px-6 shadow-lg shadow-amber-900/20"
                  >
                    {formData.published ? "Aggiorna Articolo" : "Pubblica Articolo"}
                  </Button>

                  {editingPost?.published && (
                    <Button
                      variant="outline"
                      onClick={() => handleGenerateEnglish(editingPost)}
                      disabled={isTranslating}
                      className="border-amber-600/30 text-amber-500 hover:bg-amber-600/10 rounded-full px-6"
                    >
                      {editingPost.title_en ? "Rigenera EN" : "Genera EN"}
                    </Button>
                  )}
                </div>
              </div>

              {/* Content Area */}
              <div className="space-y-8">

                {/* Copertina */}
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

                {/* Excerpt */}
                <div className="mb-8">
                  <label className="block text-sm font-semibold text-stone-400 mb-2">Riassunto SEO (max 160 caratteri)</label>
                  <textarea
                    value={formData.excerpt}
                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value.substring(0, 160) })}
                    placeholder="Scrivi un breve riassunto per i motori di ricerca e i social..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-4 text-stone-300 focus:outline-none focus:border-amber-500 resize-none h-24"
                  />
                  <div className="flex justify-between items-center mt-2 text-xs">
                    <span className={formData.excerpt.length === 0 ? "text-amber-500" : "text-stone-500"}>
                      {formData.excerpt.length === 0 ? "⚠️ Aggiungi un riassunto per migliorare il SEO" : ""}
                    </span>
                    <span className={`${formData.excerpt.length >= 150 ? "text-amber-500" : "text-stone-500"}`}>
                      {formData.excerpt.length}/160
                    </span>
                  </div>
                </div>

                {/* Blocks */}
                <div className="space-y-6 pt-4">
                  {formData.blocks.map((block, index) => (
                    <div key={index} className="relative group">
                      <div className="absolute -left-12 top-0 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                        <button onClick={() => moveBlock(index, "up")} className="p-1 text-stone-500 hover:text-white"><ChevronUp className="w-4 h-4" /></button>
                        <button onClick={() => removeBlock(index)} className="p-1 text-stone-500 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                        <button onClick={() => moveBlock(index, "down")} className="p-1 text-stone-500 hover:text-white"><ChevronDown className="w-4 h-4" /></button>
                      </div>

                      {block.type === "paragraph" && (
                        <div>
                          <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                            {!((block.content || "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim()) && (
                              <span className="pointer-events-none absolute left-5 top-5 text-xl font-light text-stone-700">
                                Seleziona una parte del testo per formattarla in grassetto o corsivo...
                              </span>
                            )}
                            <div
                              ref={(element) => {
                                paragraphRefs.current[index] = element;
                              }}
                              contentEditable
                              suppressContentEditableWarning
                              onInput={(event) => updateBlock(index, { content: event.currentTarget.innerHTML })}
                              onMouseUp={() => handleParagraphSelection(index)}
                              onKeyUp={() => handleParagraphSelection(index)}
                              onBlur={(event) => updateBlock(index, { content: event.currentTarget.innerHTML })}
                              className="min-h-[160px] whitespace-pre-wrap text-xl leading-relaxed text-stone-300 font-light outline-none"
                              dangerouslySetInnerHTML={{ __html: block.content || "" }}
                            />
                          </div>
                          {block.content && (
                            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-6">
                              <div className="mb-4 flex items-center gap-2 text-[10px] uppercase tracking-widest text-stone-500">
                                <Eye className="w-3 h-3" /> Anteprima HTML
                              </div>
                              <div className="prose prose-invert max-w-none">
                                {renderParagraphPreview(block.content)}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {block.type === "title" && (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                          <input
                            type="text"
                            value={block.content || ""}
                            onChange={(event) => updateBlock(index, { content: event.target.value })}
                            placeholder="Titolo di sezione..."
                            className="w-full bg-transparent font-serif text-[2rem] leading-tight text-white outline-none placeholder:text-stone-700"
                          />
                        </div>
                      )}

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

                      {block.type === "gallery" && (
                        <div className="my-8 p-6 rounded-xl bg-white/5 border border-white/10 border-dashed">
                          <p className="text-stone-400 mb-4 flex items-center gap-2">
                            <LayoutGrid className="w-4 h-4" /> Galleria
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

                      {block.type === "cta" && (
                        <div className="my-8 p-8 bg-[#1a1a1a] border border-[#4a4a4a] text-center rounded-lg">
                          <p className="text-stone-400 mb-4 flex justify-center items-center gap-2 text-sm uppercase tracking-widest">
                            <MessageCircle className="w-4 h-4" /> Blocco CTA WhatsApp (Fisso)
                          </p>
                          <h2 className="font-serif text-3xl text-white mb-6">Vuoi sapere se sono disponibile per la tua data?</h2>
                          <div className="inline-block bg-white text-black px-6 py-3 rounded-full font-medium">Scrivimi su WhatsApp</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add Block Actions */}
                <div className="pt-12 flex items-center gap-4 border-t border-white/5 flex-wrap">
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
                    onClick={() => addBlock("title")}
                  >
                    <Type className="w-4 h-4 mr-2" />
                    Titolo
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
                  <Button
                    variant="outline"
                    className="border-white/10 hover:bg-white/5 rounded-full"
                    onClick={() => addBlock("cta")}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    CTA Contatto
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

      <Footer />
    </div>
  );
}