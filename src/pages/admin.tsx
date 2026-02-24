import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, RefreshCw, Upload, CheckCircle, AlertCircle, ExternalLink, FileText, Image, Settings, Mail, Phone, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface SiteSettings {
  [key: string]: string;
}

interface SyncResult {
  success: boolean;
  message: string;
  results?: Array<{
    id: number;
    status: string;
    title?: string;
    error?: string;
  }>;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [activeTab, setActiveTab] = useState("contenuti");
  const [uploadingFile, setUploadingFile] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettings>({
    site_name: "Frontpage Studio",
    bio_text: "Mia madre mi voleva giornalista, mio padre avvocato. Dopo la laurea, ho capito che la mia strada non era fra i codici e nemmeno nelle redazioni: il mio sogno era assistere ai giorni più belli delle vite altrui.\n\nHo viaggiato in tutto il mondo, con più di 2000 eventi documentati in ogni ambito, fotografando anche il Presidente della Repubblica.\n\nRaccontare storie è anche la mia passione culturale: sono il fondatore del fenomeno social \"Storie di Napoli\", con più di 400.000 follower.\n\nAi miei sposi non \"vendo\" un servizio fotografico: scrivo la prima pagina della memoria di una famiglia. E, come ogni storia che merita di essere tramandata, la tratterò con il massimo rispetto.",
    accreditations_text: "Scegliendomi, farete parte di una community di sposi che vogliono solo il meglio: sono accreditato dalle associazioni di categoria più autorevoli in Italia e nel mondo",
    hero_image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop",
    logo_anfm: "",
    logo_fearless: "",
    contact_email: "info@frontpagestudio.it",
    contact_phone: "+39 123 456 7890",
    contact_address: "Napoli, Italia",
    wordpress_url: "https://www.federqua.it",
    last_sync: ""
  });

  useEffect(() => {
    checkAuth();
    loadSettings();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setIsAuthenticated(!!session);
    setIsLoading(false);
  };

  const loadSettings = async () => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value");

    if (data && !error) {
      const loadedSettings: SiteSettings = { ...settings };
      data.forEach((item: { key: string; value: string }) => {
        loadedSettings[item.key] = item.value;
      });
      setSettings(loadedSettings);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error) {
      setIsAuthenticated(true);
    } else {
      alert("Credenziali non valide");
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    const updates = Object.entries(settings).map(([key, value]) => ({
      key,
      value,
      type: "string",
      label: key,
      description: "",
      updated_at: new Date().toISOString()
    }));

    const { error } = await supabase
      .from("site_settings")
      .upsert(updates, { onConflict: "key" });

    if (error) {
      console.error("Error saving:", error);
      alert("Errore nel salvataggio");
    } else {
      alert("Salvato con successo!");
    }
    
    setIsSaving(false);
  };

  const handleSyncWordPress = async () => {
    if (!settings.wordpress_url) {
      alert("Inserisci prima l'URL del tuo blog WordPress nella tab 'WordPress'");
      setActiveTab("wordpress");
      return;
    }

    setIsSyncing(true);
    setSyncResult(null);

    try {
      const wpApiUrl = `${settings.wordpress_url}/wp-json/wp/v2/posts?per_page=20&_embed=true`;
      
      const response = await fetch(wpApiUrl);
      
      if (!response.ok) {
        throw new Error(`Errore WordPress: ${response.status}`);
      }
      
      const posts = await response.json();

      const articlesToSync = posts.map((post: any) => {
        const categories = post._embedded?.["wp:term"]?.[0]?.map((cat: any) => cat.name) || [];
        const tags = post._embedded?.["wp:term"]?.[1]?.map((tag: any) => tag.name) || [];
        const featuredImage = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
        const authorName = post._embedded?.["author"]?.[0]?.name || null;

        return {
          wp_id: post.id,
          slug: post.slug,
          title: post.title.rendered,
          content: post.content.rendered,
          excerpt: post.excerpt.rendered.replace(/<[^>]*>/g, ""),
          featured_image: featuredImage,
          categories: categories,
          tags: tags,
          author_name: authorName,
          published_date: post.date,
          last_synced: new Date().toISOString(),
          sync_status: "active"
        };
      });

      const { error } = await supabase
        .from("wordpress_articles")
        .upsert(articlesToSync, { onConflict: "wp_id" });

      if (error) throw error;

      setSettings(prev => ({
        ...prev,
        last_sync: new Date().toLocaleString("it-IT")
      }));

      await supabase
        .from("site_settings")
        .upsert({
          key: "last_sync",
          value: new Date().toISOString(),
          type: "string",
          label: "last_sync",
          description: "",
          updated_at: new Date().toISOString()
        });

      setSyncResult({
        success: true,
        message: `Sincronizzati ${posts.length} articoli con successo!`,
        results: posts.map((p: any) => ({ id: p.id, status: "success", title: p.title.rendered }))
      });

    } catch (error: any) {
      setSyncResult({
        success: false,
        message: error.message || "Errore durante la sincronizzazione"
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(key);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${key}-${Date.now()}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from("uploads")
        .upload(fileName, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from("uploads")
        .getPublicUrl(fileName);

      setSettings(prev => ({ ...prev, [key]: publicUrl }));
      alert("Immagine caricata con successo!");
    } catch (error) {
      console.error("Upload error:", error);
      alert("Errore nel caricamento. Verifica che lo storage sia configurato.");
    } finally {
      setUploadingFile(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Head>
          <title>Login Admin | Frontpage Studio</title>
        </Head>
        <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="font-serif text-2xl">Accesso Admin</CardTitle>
              <CardDescription>Accedi per gestire il tuo sito</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" name="password" type="password" required />
                </div>
                <Button type="submit" className="w-full">Accedi</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Admin | Frontpage Studio</title>
      </Head>

      <Navbar variant="solid" />

      <div className="min-h-screen bg-stone-50 pt-24 pb-16">
        <main className="container mx-auto px-6">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="font-serif text-3xl mb-2">Pannello Admin</h1>
              <p className="text-stone-500">Gestisci contenuti e immagini del tuo sito</p>
            </div>
            <Button onClick={handleSave} disabled={isSaving} className="bg-stone-900">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Salva Tutto
            </Button>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="contenuti"><FileText className="w-4 h-4 mr-2" /> Contenuti</TabsTrigger>
              <TabsTrigger value="immagini"><Image className="w-4 h-4 mr-2" /> Immagini</TabsTrigger>
              <TabsTrigger value="contatti"><Settings className="w-4 h-4 mr-2" /> Contatti</TabsTrigger>
              <TabsTrigger value="wordpress"><ExternalLink className="w-4 h-4 mr-2" /> WordPress</TabsTrigger>
            </TabsList>

            <TabsContent value="contenuti" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Informazioni Generali</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="site_name">Nome dello Studio</Label>
                    <Input
                      id="site_name"
                      value={settings.site_name}
                      onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="bio_text">La Tua Storia (pagina Chi Sono)</Label>
                    <Textarea
                      id="bio_text"
                      value={settings.bio_text}
                      onChange={(e) => setSettings({ ...settings, bio_text: e.target.value })}
                      rows={10}
                    />
                  </div>

                  <div>
                    <Label htmlFor="accreditations_text">Testo Accreditamenti</Label>
                    <Textarea
                      id="accreditations_text"
                      value={settings.accreditations_text}
                      onChange={(e) => setSettings({ ...settings, accreditations_text: e.target.value })}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="immagini" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Immagini del Sito</CardTitle>
                  <CardDescription>Carica immagini o incolla URL diretto</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {[
                    { key: "hero_image", label: "Immagine Homepage (Hero)", description: "Consigliato: 1920x1080px o superiore" },
                    { key: "logo_anfm", label: "Logo ANFM", description: "Formato: PNG con sfondo trasparente" },
                    { key: "logo_fearless", label: "Logo FEARLESS", description: "Formato: PNG con sfondo trasparente" }
                  ].map((item) => (
                    <div key={item.key} className="border-b border-stone-100 pb-6 last:border-0">
                      <Label className="text-base font-medium">{item.label}</Label>
                      <p className="text-sm text-stone-500 mb-3">{item.description}</p>
                      
                      {settings[item.key] && (
                        <div className="mb-3">
                          <img 
                            src={settings[item.key]} 
                            alt={item.label}
                            className={cn(
                              "object-cover rounded",
                              item.key === "hero_image" ? "w-full h-48" : "h-16 w-auto"
                            )}
                          />
                        </div>
                      )}

                      <div className="flex gap-3">
                        <Input
                          placeholder="https://..."
                          value={settings[item.key]}
                          onChange={(e) => setSettings({ ...settings, [item.key]: e.target.value })}
                          className="flex-1"
                        />
                        <div className="relative">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, item.key)}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <Button variant="outline" disabled={uploadingFile === item.key}>
                            {uploadingFile === item.key ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Upload className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contatti" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Informazioni di Contatto</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="contact_email"><Mail className="w-4 h-4 inline mr-2" />Email</Label>
                    <Input
                      id="contact_email"
                      value={settings.contact_email}
                      onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="contact_phone"><Phone className="w-4 h-4 inline mr-2" />Telefono</Label>
                    <Input
                      id="contact_phone"
                      value={settings.contact_phone}
                      onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="contact_address"><MapPin className="w-4 h-4 inline mr-2" />Indirizzo</Label>
                    <Input
                      id="contact_address"
                      value={settings.contact_address}
                      onChange={(e) => setSettings({ ...settings, contact_address: e.target.value })}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="wordpress" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Sincronizzazione WordPress</CardTitle>
                  <CardDescription>Collega il tuo blog WordPress al sito</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="wordpress_url">URL del tuo blog WordPress</Label>
                    <Input
                      id="wordpress_url"
                      value={settings.wordpress_url}
                      onChange={(e) => setSettings({ ...settings, wordpress_url: e.target.value })}
                      placeholder="https://www.tuoblog.it"
                    />
                    <p className="text-sm text-stone-500 mt-1">
                      Inserisci l'URL completo del tuo sito WordPress
                    </p>
                  </div>

                  {settings.last_sync && (
                    <p className="text-sm text-stone-500">
                      Ultima sincronizzazione: {new Date(settings.last_sync).toLocaleString("it-IT")}
                    </p>
                  )}

                  <Button 
                    onClick={handleSyncWordPress} 
                    disabled={isSyncing || !settings.wordpress_url}
                    className="w-full"
                  >
                    {isSyncing ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-2" />
                    )}
                    {isSyncing ? "Sincronizzazione in corso..." : "Sincronizza ora"}
                  </Button>

                  {syncResult && (
                    <div className={cn(
                      "p-4 rounded-lg flex items-start gap-3",
                      syncResult.success ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                    )}>
                      {syncResult.success ? (
                        <CheckCircle className="w-5 h-5 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 mt-0.5" />
                      )}
                      <div>
                        <p className="font-medium">{syncResult.message}</p>
                        {syncResult.results && syncResult.results.length > 0 && (
                          <div className="mt-2 text-sm">
                            <p>Articoli sincronizzati:</p>
                            <ul className="list-disc list-inside mt-1">
                              {syncResult.results.slice(0, 5).map((r, i) => (
                                <li key={i}>{r.title}</li>
                              ))}
                              {syncResult.results.length > 5 && (
                                <li>...e altri {syncResult.results.length - 5}</li>
                              )}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="bg-stone-100 p-4 rounded-lg">
                    <p className="text-sm text-stone-600">
                      <strong>Come funziona:</strong> Cliccando "Sincronizza ora", il sistema recupererà automaticamente gli ultimi 20 articoli dal tuo blog WordPress e li aggiungerà alla sezione Journal del tuo sito. Gli articoli già sincronizzati verranno aggiornati.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="mt-8 text-center">
            <Link href="/" className="text-stone-500 hover:text-stone-900 text-sm">
              ← Torna al sito
            </Link>
          </div>
        </main>
      </div>
    </>
  );
}