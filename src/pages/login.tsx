import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, getCurrentUser } from "@/services/authService";
import { AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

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

    const { user, error: signInError } = await signIn(email, password);

    if (signInError) {
      setError("Email o password non validi");
      setLoading(false);
      return;
    }

    if (user) {
      router.push("/admin");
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
        <title>Login | Frontpage Studio</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-stone-50 pt-32 pb-20 px-6">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-12">
            <h1 className="font-serif text-3xl mb-3">Area Riservata</h1>
            <p className="text-stone-500">
              Accedi per gestire il tuo portfolio
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-8 border border-stone-100">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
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
                  placeholder="admin@frontpagestudio.it"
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
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-black hover:bg-stone-800 text-white"
              >
                {loading ? "Accesso in corso..." : "Accedi"}
              </Button>
            </form>
          </div>

          <p className="text-center mt-8 text-sm text-stone-400">
            Solo personale autorizzato
          </p>
        </div>
      </main>
    </>
  );
}