import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, RefreshCw, Upload, CheckCircle, AlertCircle, ExternalLink, FileText, Image, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { signIn, getCurrentUser, signOut } from "@/services/authService";

interface SiteSettings {
  [key: string]: string;
}

export default function AdminPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const user = await getCurrentUser();
    setIsAuthenticated(!!user);
    setIsLoading(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError("");

    const { user, error } = await signIn(loginEmail, loginPassword);

    if (error) {
      setLoginError("Email o password non valide");
      setIsLoggingIn(false);
      return;
    }

    if (user) {
      setIsAuthenticated(true);
    }
    setIsLoggingIn(false);
  };

  const handleLogout = async () => {
    await signOut();
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Head>
          <title>Login Admin | Frontpage Studio</title>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="font-serif text-2xl">Area Riservata</CardTitle>
              <CardDescription>Accedi per gestire il tuo sito</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="federico@frontpagestudio.it"
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required 
                  />
                </div>
                {loginError && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm">
                    {loginError}
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={isLoggingIn}>
                  {isLoggingIn ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Accedi
                </Button>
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
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navbar variant="solid" />

      <div className="min-h-screen bg-stone-50 pt-24 pb-16">
        <main className="container mx-auto px-6">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="font-serif text-3xl mb-2">Pannello Admin</h1>
              <p className="text-stone-500">Gestisci contenuti e immagini del tuo sito</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleLogout} variant="outline">
                Logout
              </Button>
            </div>
          </div>

          <Tabs defaultValue="contenuti">
            <TabsList className="mb-6">
              <TabsTrigger value="contenuti"><FileText className="w-4 h-4 mr-2" /> Contenuti</TabsTrigger>
              <TabsTrigger value="immagini"><Image className="w-4 h-4 mr-2" /> Immagini</TabsTrigger>
              <TabsTrigger value="impostazioni"><Settings className="w-4 h-4 mr-2" /> Impostazioni</TabsTrigger>
            </TabsList>

            <TabsContent value="contenuti" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Progetti Portfolio</CardTitle>
                  <CardDescription>Gestisci i tuoi matrimoni e servizi fotografici</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-stone-500 text-sm">
                    Funzionalità in arrivo: aggiungi, modifica e ordina i progetti del portfolio.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="immagini" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Galleria Immagini</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-stone-500 text-sm">
                    Carica e organizza le immagini dei progetti.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="impostazioni" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Impostazioni Sito</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-stone-500 text-sm">
                    Modifica testi, colori e informazioni di contatto.
                  </p>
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