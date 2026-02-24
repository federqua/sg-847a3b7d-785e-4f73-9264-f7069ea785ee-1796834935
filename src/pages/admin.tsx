import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { supabase } from "@/integrations/supabase/client";
import { getAllSettings, updateSetting } from "@/services/siteSettingsService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  FileText, 
  Settings, 
  LogOut,
  Save,
  Check,
  Upload
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Setting {
  id: string;
  key: string;
  value: string;
  type: string;
  label: string;
  description: string;
}

export default function Admin() {
  const [user, setUser] = useState<any>(null);
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("content");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    checkUser();
    loadSettings();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user || null);
    setLoading(false);
  };

  const loadSettings = async () => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .order("label");

    if (!error && data) {
      setSettings(data);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert("Errore login: " + error.message);
    } else {
      checkUser();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const handleSave = async (key: string, value: string) => {
    setSaving(key);
    const success = await updateSetting(key, value);
    setSaving(null);
    
    if (success) {
      setSaved(key);
      setTimeout(() => setSaved(null), 2000);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, settingKey: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    
    // Upload to Supabase Storage
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("site-assets")
      .upload(filePath, file);

    if (uploadError) {
      alert("Errore upload: " + uploadError.message);
      setUploading(false);
      return;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from("site-assets")
      .getPublicUrl(filePath);

    // Update setting with new URL
    await handleSave(settingKey, publicUrl);
    
    // Update local state
    setSettings(prev => prev.map(s => 
      s.key === settingKey ? { ...s, value: publicUrl } : s
    ));
    
    setUploading(false);
  };

  const filteredSettings = settings.filter(s => {
    if (activeTab === "content") return ["site_name", "bio_text", "logos_text"].includes(s.key);
    if (activeTab === "images") return ["hero_image", "logo_anfm", "logo_fearless"].includes(s.key);
    if (activeTab === "contact") return ["contact_email", "contact_phone", "contact_address"].includes(s.key);
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Head>
          <title>Admin Login | Frontpage Studio</title>
        </Head>
        <div className="min-h-screen flex items-center justify-center bg-stone-50">
          <div className="bg-white p-8 md:p-12 shadow-sm max-w-md w-full mx-4">
            <h1 className="font-serif text-2xl text-stone-900 mb-2">Frontpage Studio</h1>
            <p className="text-stone-500 text-sm mb-8">Pannello di Amministrazione</p>
            
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-stone-700">Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  required 
                  className="rounded-none border-stone-200"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-stone-700">Password</Label>
                <Input 
                  id="password" 
                  name="password" 
                  type="password" 
                  required 
                  className="rounded-none border-stone-200"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-stone-900 hover:bg-stone-800 rounded-none"
              >
                Accedi
              </Button>
            </form>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Admin | Frontpage Studio</title>
      </Head>

      <div className="min-h-screen bg-stone-50 flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-stone-200 hidden md:block">
          <div className="p-6 border-b border-stone-100">
            <h1 className="font-serif text-xl text-stone-900">Frontpage Studio</h1>
            <p className="text-stone-400 text-xs">Pannello Admin</p>
          </div>
          
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab("content")}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                activeTab === "content" 
                  ? "bg-stone-100 text-stone-900" 
                  : "text-stone-600 hover:bg-stone-50"
              )}
            >
              <FileText className="w-4 h-4" />
              Contenuti
            </button>
            <button
              onClick={() => setActiveTab("images")}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                activeTab === "images" 
                  ? "bg-stone-100 text-stone-900" 
                  : "text-stone-600 hover:bg-stone-50"
              )}
            >
              <ImageIcon className="w-4 h-4" />
              Immagini
            </button>
            <button
              onClick={() => setActiveTab("contact")}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                activeTab === "contact" 
                  ? "bg-stone-100 text-stone-900" 
                  : "text-stone-600 hover:bg-stone-50"
              )}
            >
              <Settings className="w-4 h-4" />
              Contatti
            </button>
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-stone-100">
            <Button 
              variant="ghost" 
              onClick={handleLogout}
              className="w-full justify-start gap-2 text-stone-600"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </aside>

        {/* Mobile Header */}
        <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-stone-200 z-50">
          <div className="flex items-center justify-between p-4">
            <h1 className="font-serif text-lg">Frontpage Studio</h1>
            <button onClick={handleLogout} className="text-stone-600">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
          <div className="flex border-t border-stone-100">
            {["content", "images", "contact"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "flex-1 py-3 text-xs uppercase tracking-wider",
                  activeTab === tab ? "bg-stone-100 text-stone-900" : "text-stone-500"
                )}
              >
                {tab === "content" && "Contenuti"}
                {tab === "images" && "Immagini"}
                {tab === "contact" && "Contatti"}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-12 md:pt-6 pt-24 overflow-auto">
          <div className="max-w-3xl">
            <div className="mb-8">
              <h2 className="font-serif text-2xl text-stone-900 mb-2">
                {activeTab === "content" && "Gestione Contenuti"}
                {activeTab === "images" && "Gestione Immagini"}
                {activeTab === "contact" && "Informazioni di Contatto"}
              </h2>
              <p className="text-stone-500 text-sm">
                {activeTab === "content" && "Modifica testi e contenuti del sito"}
                {activeTab === "images" && "Carica e gestisci le immagini del sito"}
                {activeTab === "contact" && "Aggiorna i dati di contatto"}
              </p>
            </div>

            <div className="space-y-8">
              {filteredSettings.map((setting) => (
                <div key={setting.key} className="bg-white p-6 shadow-sm">
                  <Label className="text-stone-900 font-medium block mb-2">
                    {setting.label}
                  </Label>
                  <p className="text-stone-500 text-sm mb-4">{setting.description}</p>

                  {setting.type === "textarea" ? (
                    <Textarea
                      value={setting.value}
                      onChange={(e) => setSettings(prev => prev.map(s => 
                        s.key === setting.key ? { ...s, value: e.target.value } : s
                      ))}
                      rows={6}
                      className="rounded-none border-stone-200 mb-4 resize-none"
                    />
                  ) : setting.type === "image" ? (
                    <div className="space-y-4">
                      {setting.value && (
                        <div className="relative aspect-video bg-stone-100 overflow-hidden max-w-md">
                          <img 
                            src={setting.value} 
                            alt={setting.label}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex gap-3">
                        <Input
                          type="text"
                          value={setting.value}
                          onChange={(e) => setSettings(prev => prev.map(s => 
                            s.key === setting.key ? { ...s, value: e.target.value } : s
                          ))}
                          placeholder="URL immagine o carica file..."
                          className="rounded-none border-stone-200 flex-1"
                        />
                        <label className="cursor-pointer">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, setting.key)}
                            className="hidden"
                          />
                          <div className="flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 transition-colors text-stone-700 text-sm">
                            <Upload className="w-4 h-4" />
                            {uploading ? "..." : "Carica"}
                          </div>
                        </label>
                      </div>
                    </div>
                  ) : (
                    <Input
                      type="text"
                      value={setting.value}
                      onChange={(e) => setSettings(prev => prev.map(s => 
                        s.key === setting.key ? { ...s, value: e.target.value } : s
                      ))}
                      className="rounded-none border-stone-200 mb-4"
                    />
                  )}

                  <Button
                    onClick={() => handleSave(setting.key, setting.value)}
                    disabled={saving === setting.key}
                    size="sm"
                    className={cn(
                      "rounded-none text-xs uppercase tracking-wider",
                      saved === setting.key 
                        ? "bg-green-600 hover:bg-green-700" 
                        : "bg-stone-900 hover:bg-stone-800"
                    )}
                  >
                    {saving === setting.key ? (
                      <span className="flex items-center gap-2">
                        <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                        Salvataggio...
                      </span>
                    ) : saved === setting.key ? (
                      <span className="flex items-center gap-2">
                        <Check className="w-3 h-3" />
                        Salvato!
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Save className="w-3 h-3" />
                        Salva
                      </span>
                    )}
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-stone-200">
              <Link 
                href="/" 
                className="text-stone-600 hover:text-stone-900 text-sm flex items-center gap-2"
              >
                ← Torna al sito
              </Link>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}