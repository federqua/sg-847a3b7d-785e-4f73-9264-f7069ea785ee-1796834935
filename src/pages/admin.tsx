import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { getCurrentUser, signOut } from "@/services/authService";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, Upload, Settings, FileText, Image as ImageIcon } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      router.push("/login");
      return;
    }
    setUser(currentUser);
    setLoading(false);
  }

  async function handleLogout() {
    await signOut();
    router.push("/login");
  }

  function handleUploadComplete(images: Array<{ url: string; path: string; originalName: string }>) {
    console.log("Upload completato:", images);
    // Qui poi collegheremo al salvataggio nel database
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Head>
        <title>Admin | Frontpage Studio</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <header className="bg-white border-b border-stone-200">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="font-serif text-xl">Admin</h1>
            {user && <span className="text-sm text-stone-500">{user.email}</span>}
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
            <TabsTrigger value="upload">
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </TabsTrigger>
            <TabsTrigger value="projects">
              <ImageIcon className="w-4 h-4 mr-2" />
              Progetti
            </TabsTrigger>
            <TabsTrigger value="articles">
              <FileText className="w-4 h-4 mr-2" />
              Articoli
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="w-4 h-4 mr-2" />
              Impostazioni
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Carica Nuove Foto</CardTitle>
                <CardDescription>
                  Trascina le foto del matrimonio. Verranno automaticamente compresse in formato WebP 
                  per risparmiare spazio (da 5MB a ~150KB a foto).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ImageUploader 
                  projectId="temp-project" 
                  onUploadComplete={handleUploadComplete}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-base">Informazioni Storage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">Spazio utilizzato:</span>
                  <span className="font-medium">~0 MB / 500 MB</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-2">
                  <div className="bg-stone-900 h-2 rounded-full" style={{ width: "0%" }} />
                </div>
                <p className="text-xs text-stone-500 mt-2">
                  Con la compressione WebP, hai spazio per circa 3.000 foto ad alta qualità.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Gestione Progetti</CardTitle>
                <CardDescription>
                  Crea e modifica le gallerie matrimonio.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-stone-500 text-sm">
                  Sezione in sviluppo. Presto potrai creare nuovi progetti e associare le foto caricate.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="articles">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Importa da WordPress</CardTitle>
                <CardDescription>
                  Importa articoli e contenuti dal tuo sito WordPress esistente.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-stone-100 rounded-lg">
                  <p className="text-sm text-stone-600 mb-2">
                    <strong>federqua.it</strong> - Sincronizzazione articoli
                  </p>
                  <Button size="sm">
                    Avvia Importazione
                  </Button>
                </div>
                <p className="text-xs text-stone-500">
                  Verranno importati: titoli, contenuti, immagini in evidenza e categorie.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Impostazioni</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-stone-500 text-sm">
                  Configurazione account e preferenze.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}