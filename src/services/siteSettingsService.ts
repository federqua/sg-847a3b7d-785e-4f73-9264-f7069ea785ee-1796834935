import { supabase } from "@/integrations/supabase/client";

export interface SiteSetting {
  id: string;
  key: string;
  value: string;
  type: string;
  label: string;
  description: string;
}

// Get all settings
export async function getAllSettings(): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from("site_settings")
    .select("*");

  if (error) {
    console.error("Error fetching settings:", error);
    return {};
  }

  const settings: Record<string, string> = {};
  data?.forEach((setting) => {
    settings[setting.key] = setting.value || "";
  });

  return settings;
}

// Get single setting
export async function getSetting(key: string): Promise<string> {
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", key)
    .single();

  if (error) {
    console.error(`Error fetching setting ${key}:`, error);
    return "";
  }

  return data?.value || "";
}

export async function getWhatsAppNumber(): Promise<string> {
  const value = await getSetting("whatsapp_number");
  const sanitized = value.replace(/\D/g, "");
  return sanitized || "393755906426";
}

// Update setting
export async function updateSetting(key: string, value: string): Promise<boolean> {
  const { error } = await supabase
    .from("site_settings")
    .update({ value, updated_at: new Date().toISOString() })
    .eq("key", key);

  if (error) {
    console.error(`Error updating setting ${key}:`, error);
    return false;
  }

  return true;
}

// Update multiple settings
export async function updateSettings(settings: Record<string, string>): Promise<boolean> {
  const updates = Object.entries(settings).map(([key, value]) => ({
    key,
    value,
    updated_at: new Date().toISOString()
  }));

  const { error } = await supabase
    .from("site_settings")
    .upsert(updates, { onConflict: "key" });

  if (error) {
    console.error("Error updating settings:", error);
    return false;
  }

  return true;
}