import { supabase } from "@/integrations/supabase/client";

export interface User {
  id: string;
  email: string;
}

export async function signIn(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { user: null, error: error.message };
    }

    if (data.user) {
      return {
        user: {
          id: data.user.id,
          email: data.user.email || "",
        },
        error: null,
      };
    }

    return { user: null, error: "Login fallito" };
  } catch (err) {
    return { user: null, error: "Errore di connessione" };
  }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (user) {
    return {
      id: user.id,
      email: user.email || "",
    };
  }
  
  return null;
}

export async function isAuthenticated(): Promise<boolean> {
  const user = await getCurrentUser();
  return user !== null;
}