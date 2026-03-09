import { useState, useEffect } from "react";
import Head from "next/head";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  Search, 
  GripVertical,
  Type,
  Image as ImageIcon,
  Quote,
  Video,
  LayoutGrid,
  Heading,
  Save,
  X,
  Check,
  Wand2,
  Loader2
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

const categories = [
  { id: "consigli", label: "Consigli del Professionista" },
  { id: "esperienze", label: "Esperienze e Awards" },
  { id: "recensioni", label: "Recensioni" }
];

export default function BlogAdmin() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isGeneratingSEO, setIsGeneratingSEO] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    cover_image: "",
    category: "consigli",
    meta_title: "",
    meta_description: "",
    published: false,
    blocks: [] as Block[]
  });

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    const data = await getAllPosts();
    setPosts(data);
    setLoading(false);
  };

  const handleCreateNew = () => {
    setEditingPost(null);
    setFormData({
      title: "",
      slug: "",
      excerpt: "",
      cover_image: "",
      category: "consigli",
      meta_title: "",
      meta_description: "",
      published: false,
      blocks: [{ type: "paragraph", content: "" }]
    });
    setShowEditor(true);
  };

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    const content = typeof post.content === "string" ? JSON.parse(post.content) : post.content;
    setFormData({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || "",
      cover_image: post.cover_image || "",
      category: post.category,
      meta_title: post.meta_title || "",
      meta_description: post.meta_description || "",
      published: post.published,
      blocks: content.blocks || [{ type: "paragraph", content: "" }]
    });
    setShowEditor(true);
  };

  const handleSave = async () => {
    const postData = {
      ...formData,
      content: { blocks: formData.blocks } as any,
      published_at: formData.published ? new Date().toISOString() : null
    };

    if (editingPost) {
      await updatePost(editingPost.id, postData);
    } else {
      await createPost(postData as any);
    }

    setShowEditor(false);
    loadPosts();
  };

  const generateSEO = async () => {
    if (!formData.title && (!formData.blocks || formData.blocks.length === 0)) {
      alert("Inserisci un titolo e del contenuto prima di generare la SEO.");
      return;
    }

    setIsGeneratingSEO(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await supabase.functions.invoke("generate-post-seo", {
        body: {
          title: formData.title,
          blocks: formData.blocks
        }
      });

      if (response.error) throw new Error(response.error.message);

      const generated = response.data;
      setFormData(prev => ({
        ...prev,
        meta_title: generated?.meta_title || prev.meta_title,
        meta_description: generated?.meta_description || prev.meta_description,
        excerpt: generated?.excerpt || prev.excerpt,
        slug: generated?.slug || prev.slug
      }));

    } catch (error) {
      console.error("Error generating SEO:", error);
      alert("Si è verificato un errore durante la generazione SEO.");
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
    switch (type) {
      case "paragraph":
        newBlock.content = "";
        break;
      case "heading":
        newBlock.content = "";
        newBlock.level = 2;
        break;
      case "image":
        newBlock.url = "";
        newBlock.caption = "";
        break;
      case "quote":
        newBlock.content = "";
        newBlock.author = "";
        break;
      case "gallery":
        newBlock.images = [];
        break;
      case "video":
        newBlock.url = "";
        newBlock.poster = "";
        break;
    }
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
        <title>Gestione Blog | Admin</title>
      </Head>

      <Navbar />

      <main className="pt-24 pb-16 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-serif text-4xl mb-2">Gestione Blog</h1>
              <p className="text-stone-400">Crea e gestisci gli articoli del Journal</p>
            </div>
            <Button 
              onClick={handleCreateNew}
              className="bg-amber-600 hover:bg-amber-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nuovo Articolo
            </Button>
          </div>

          {/* Search */}
          <div className="relative mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <Input
              placeholder="Cerca articoli..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/5 border-white/10"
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
                  className="bg-white/5 rounded-lg overflow-hidden border border-white/10 group"
                >
                  <div className="aspect-video bg-stone-800 relative">
                    {post.cover_image ? (
                      <img 
                        src={post.cover_image} 
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-stone-500">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <span className={`px-2 py-1 text-xs rounded ${
                        post.published ? "bg-green-600" : "bg-stone-600"
                      }`}>
                        {post.published ? "Pubblicato" : "Bozza"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="text-xs text-amber-500 uppercase tracking-wider mb-2">
                      {categories.find(c => c.id === post.category)?.label}
                    </div>
                    <h3 className="font-serif text-lg mb-2 line-clamp-2">{post.title}</h3>
                    <p className="text-stone-400 text-sm line-clamp-2 mb-4">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(post)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(`/journal/${post.slug}`, "_blank")}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(post.id)}
                        className="text-red-500 hover:text-red-400"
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

      {/* Editor Modal */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 overflow-y-auto"
          >
            <div className="min-h-screen px-4 py-8">
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                className="max-w-4xl mx-auto bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden"
              >
                {/* Editor Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10">
                  <h2 className="font-serif text-2xl">
                    {editingPost ? "Modifica Articolo" : "Nuovo Articolo"}
                  </h2>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setShowEditor(false)}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Annulla
                    </Button>
                    <Button
                      onClick={handleSave}
                      className="bg-amber-600 hover:bg-amber-700"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Salva
                    </Button>
                  </div>
                </div>

                {/* Editor Content */}
                <div className="p-6 space-y-6">
                  {/* Basic Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Titolo</Label>
                      <Input
                        value={formData.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          setFormData({
                            ...formData,
                            title,
                            slug: editingPost ? formData.slug : generateSlug(title),
                            meta_title: editingPost ? formData.meta_title : title
                          });
                        }}
                        className="bg-white/5 border-white/10"
                        placeholder="Titolo dell'articolo"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Slug</Label>
                      <Input
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        className="bg-white/5 border-white/10"
                        placeholder="url-dell-articolo"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2"
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label>URL Immagine di Copertina</Label>
                    <Input
                      value={formData.cover_image}
                      onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                      className="bg-white/5 border-white/10"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Estratto</Label>
                    <Textarea
                      value={formData.excerpt}
                      onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                      className="bg-white/5 border-white/10 min-h-[80px]"
                      placeholder="Breve descrizione dell'articolo..."
                    />
                  </div>

                  {/* SEO Section */}
                  <div className="border border-amber-500/30 bg-amber-500/5 rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-amber-500 flex items-center gap-2">
                        <Wand2 className="w-4 h-4" />
                        Generazione AI / SEO
                      </h3>
                      <Button
                        type="button"
                        onClick={generateSEO}
                        disabled={isGeneratingSEO}
                        variant="outline"
                        size="sm"
                        className="border-amber-500/50 text-amber-500 hover:bg-amber-500/10"
                      >
                        {isGeneratingSEO ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Wand2 className="w-4 h-4 mr-2" />
                        )}
                        {isGeneratingSEO ? "Generazione..." : "Auto-compila con AI"}
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Meta Title (max 60 caratteri)</Label>
                      <Input
                        value={formData.meta_title}
                        onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                        className="bg-white/5 border-white/10"
                        placeholder="Titolo per i motori di ricerca"
                      />
                      <p className="text-xs text-stone-500">
                        {formData.meta_title.length}/60 caratteri
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>Meta Description (max 160 caratteri)</Label>
                      <Textarea
                        value={formData.meta_description}
                        onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                        className="bg-white/5 border-white/10 min-h-[80px]"
                        placeholder="Descrizione per i motori di ricerca..."
                      />
                      <p className="text-xs text-stone-500">
                        {formData.meta_description.length}/160 caratteri
                      </p>
                    </div>
                  </div>

                  {/* Content Blocks */}
                  <div className="border border-white/10 rounded-lg p-4">
                    <h3 className="font-medium mb-4 flex items-center gap-2">
                      <LayoutGrid className="w-4 h-4" />
                      Contenuto
                    </h3>

                    <div className="space-y-4">
                      {formData.blocks.map((block, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="bg-white/5 rounded-lg p-4 border border-white/10"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <GripVertical className="w-4 h-4 text-stone-500" />
                              <span className="text-sm text-stone-400 capitalize">
                                {block.type === "paragraph" && <Type className="w-4 h-4 inline mr-1" />}
                                {block.type === "heading" && <Heading className="w-4 h-4 inline mr-1" />}
                                {block.type === "image" && <ImageIcon className="w-4 h-4 inline mr-1" />}
                                {block.type === "quote" && <Quote className="w-4 h-4 inline mr-1" />}
                                {block.type === "gallery" && <LayoutGrid className="w-4 h-4 inline mr-1" />}
                                {block.type === "video" && <Video className="w-4 h-4 inline mr-1" />}
                                {block.type}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => moveBlock(index, "up")}
                                disabled={index === 0}
                              >
                                ↑
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => moveBlock(index, "down")}
                                disabled={index === formData.blocks.length - 1}
                              >
                                ↓
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeBlock(index)}
                                className="text-red-500"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Block Content */}
                          {block.type === "paragraph" && (
                            <Textarea
                              value={block.content || ""}
                              onChange={(e) => updateBlock(index, { content: e.target.value })}
                              className="bg-white/5 border-white/10 min-h-[100px]"
                              placeholder="Scrivi il paragrafo..."
                            />
                          )}

                          {block.type === "heading" && (
                            <div className="space-y-2">
                              <select
                                value={block.level || 2}
                                onChange={(e) => updateBlock(index, { level: parseInt(e.target.value) })}
                                className="bg-white/5 border border-white/10 rounded px-2 py-1"
                              >
                                <option value={2}>H2 - Titolo sezione</option>
                                <option value={3}>H3 - Sottotitolo</option>
                                <option value={4}>H4 - Titolo piccolo</option>
                              </select>
                              <Input
                                value={block.content || ""}
                                onChange={(e) => updateBlock(index, { content: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="Titolo..."
                              />
                            </div>
                          )}

                          {block.type === "image" && (
                            <div className="space-y-2">
                              <Input
                                value={block.url || ""}
                                onChange={(e) => updateBlock(index, { url: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="URL immagine..."
                              />
                              <Input
                                value={block.caption || ""}
                                onChange={(e) => updateBlock(index, { caption: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="Didascalia (opzionale)..."
                              />
                            </div>
                          )}

                          {block.type === "quote" && (
                            <div className="space-y-2">
                              <Textarea
                                value={block.content || ""}
                                onChange={(e) => updateBlock(index, { content: e.target.value })}
                                className="bg-white/5 border-white/10 min-h-[80px]"
                                placeholder="Citazione..."
                              />
                              <Input
                                value={block.author || ""}
                                onChange={(e) => updateBlock(index, { author: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="Autore (opzionale)..."
                              />
                            </div>
                          )}

                          {block.type === "gallery" && (
                            <div className="space-y-2">
                              <Textarea
                                value={block.images?.join("\n") || ""}
                                onChange={(e) => updateBlock(index, { images: e.target.value.split("\n").filter(Boolean) })}
                                className="bg-white/5 border-white/10 min-h-[100px]"
                                placeholder="URL immagini (una per riga)..."
                              />
                              <p className="text-xs text-stone-500">
                                {block.images?.length || 0} immagini
                              </p>
                            </div>
                          )}

                          {block.type === "video" && (
                            <div className="space-y-2">
                              <Input
                                value={block.url || ""}
                                onChange={(e) => updateBlock(index, { url: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="URL video..."
                              />
                              <Input
                                value={block.poster || ""}
                                onChange={(e) => updateBlock(index, { poster: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="URL thumbnail (opzionale)..."
                              />
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>

                    {/* Add Block Buttons */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addBlock("paragraph")}
                      >
                        <Type className="w-4 h-4 mr-1" />
                        Paragrafo
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addBlock("heading")}
                      >
                        <Heading className="w-4 h-4 mr-1" />
                        Titolo
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addBlock("image")}
                      >
                        <ImageIcon className="w-4 h-4 mr-1" />
                        Immagine
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addBlock("quote")}
                      >
                        <Quote className="w-4 h-4 mr-1" />
                        Citazione
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addBlock("gallery")}
                      >
                        <LayoutGrid className="w-4 h-4 mr-1" />
                        Galleria
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addBlock("video")}
                      >
                        <Video className="w-4 h-4 mr-1" />
                        Video
                      </Button>
                    </div>
                  </div>

                  {/* Publish Toggle */}
                  <div className="flex items-center gap-4">
                    <Switch
                      checked={formData.published}
                      onCheckedChange={(checked) => setFormData({ ...formData, published: checked })}
                    />
                    <Label>Pubblica articolo</Label>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}