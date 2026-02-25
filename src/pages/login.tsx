import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, getCurrentUser } from "@/services/authService";
import { supabase } from "@/integrations/supabase/client";
import { AlertCircle, Shield, UserPlus } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [setupSuccess, setSetupSuccess] = useState("");
  const [debugInfo, setDebugInfo] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const user = await getCurrentUser();
    if (user) {
      router.push("/admin");
    } else {
      setCheckingAuth(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setDebugInfo(null);

    try {
      if (isSetupMode) {
        console.log("🔄 Modalità setup: creazione account...");
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/admin",
          },
        });

        console.log("📊 Risposta signUp:", { data, error: signUpError });

        if (signUpError) {
          console.error("❌ Errore signUp:", signUpError);
          if (signUpError.message.includes("already registered") || signUpError.message.includes("already exists")) {
            setError("Utente già esistente. Torna al login normale.");
          } else {
            setError("Errore nella creazione: " + signUpError.message);
          }
          setLoading(false);
          return;
        }

        if (data.user) {
          console.log("✅ Account creato:", data.user);
          setSetupSuccess("Account admin creato con successo! Ora puoi fare login.");
          setIsSetupMode(false);
          setLoading(false);
          return;
        }
      } else {
        console.log("🔄 Modalità login: accesso in corso...");
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        console.log("📊 Risposta signIn:", { data, error: signInError });

        if (signInError) {
          console.error("❌ Errore signIn:", signInError);
          setDebugInfo({
            code: signInError.code,
            message: signInError.message,
            status: signInError.status
          });
          setError("Email o password non validi");
          setLoading(false);
          return;
        }

        if (data.user) {
          console.log("✅ Login riuscito:", data.user);
          router.push("/admin");
        }
      }
    } catch (err) {
      console.error("❌ Errore generico:", err);
      setError("Errore di connessione. Riprova.");
      setLoading(false);
    }
  }

  if (checkingAuth) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-stone-50 pt-32 pb-20 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-stone-500">Verifica autenticazione...</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{isSetupMode ? "Configurazione Admin" : "Login"} | Frontpage Studio</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-stone-50 pt-32 pb-20 px-6">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-6">
              {isSetupMode ? (
                <UserPlus className="w-8 h-8 text-stone-600" />
              ) : (
                <Shield className="w-8 h-8 text-stone-600" />
              )}
            </div>
            <h1 className="font-serif text-3xl mb-3">
              {isSetupMode ? "Configurazione Iniziale" : "Area Riservata"}
            </h1>
            <p className="text-stone-500">
              {isSetupMode 
                ? "Crea il tuo account amministratore"
                : "Accedi per gestire il portfolio"
              }
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-8 border border-stone-100">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {setupSuccess && (
              <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-lg">
                <p className="text-green-700 text-sm font-medium">{setupSuccess}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="email" className="text-stone-700">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-2"
                  placeholder="federico@frontpagestudio.it"
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-stone-700">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-2"
                  placeholder="••••••••"
                  disabled={loading}
                />
                <p className="text-xs text-stone-400 mt-2">
                  {isSetupMode 
                    ? "Minimo 8 caratteri, usa una password sicura"
                    : "Inserisci la tua password"
                  }
                </p>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-black hover:bg-stone-800 text-white"
              >
                {loading 
                  ? (isSetupMode ? "Creazione in corso..." : "Accesso in corso...") 
                  : (isSetupMode ? "Crea Account Admin" : "Accedi")
                }
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-stone-100 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsSetupMode(!isSetupMode);
                  setError("");
                  setSetupSuccess("");
                }}
                className="text-sm text-stone-500 hover:text-stone-700 transition-colors"
              >
                {isSetupMode 
                  ? "← Torna al login"
                  : "Primo accesso? Configura admin →"
                }
              </button>
            </div>
          </div>

          <p className="text-center mt-8 text-sm text-stone-400">
            {isSetupMode 
              ? "Questa procedura è necessaria solo la prima volta"
              : "Solo personale autorizzato"
            }
          </p>
        </div>
      </main>
    </>
  );
}