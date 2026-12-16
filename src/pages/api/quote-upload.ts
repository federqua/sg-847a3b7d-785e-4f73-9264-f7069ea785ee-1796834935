import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { execFile } from "child_process";
import { promisify } from "util";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { QUOTE_ADMIN_EMAIL } from "@/lib/quoteEmails";

const execFileAsync = promisify(execFile);

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_BYTES = 25 * 1024 * 1024; // 25 MB
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

async function readRawBody(req: NextApiRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BYTES) throw new Error("FILE_TOO_LARGE");
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

function sanitizeFolder(raw: string): string {
  return (
    raw
      .replace(/[^a-zA-Z0-9/_-]/g, "")
      .replace(/\.{2,}/g, "")
      .replace(/^\/+|\/+$/g, "") || "quotes"
  );
}

async function tryTranscodeToM4a(input: Buffer, ext: string): Promise<Buffer | null> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inPath = path.join(os.tmpdir(), `in-${id}.${ext}`);
  const outPath = path.join(os.tmpdir(), `out-${id}.m4a`);
  try {
    await fs.writeFile(inPath, input);
    await execFileAsync("ffmpeg", [
      "-y",
      "-i",
      inPath,
      "-vn",
      "-c:a",
      "aac",
      "-b:a",
      "96k",
      "-movflags",
      "+faststart",
      outPath,
    ]);
    return await fs.readFile(outPath);
  } catch {
    return null;
  } finally {
    await fs.unlink(inPath).catch(() => {});
    await fs.unlink(outPath).catch(() => {});
  }
}

async function processMedia(
  buffer: Buffer,
  contentType: string,
  fileName: string,
  folder: string
): Promise<{ data: Buffer; ext: string; mime: string }> {
  const ext = (fileName.split(".").pop() || "").toLowerCase();
  const isImage =
    contentType.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "heic", "avif", "gif", "svg"].includes(ext);

  if (isImage) {
    const isLogo = folder === "loghi" || folder.startsWith("loghi/");
    const webp = await sharp(buffer)
      .rotate()
      .resize(isLogo ? 800 : 2000, isLogo ? 800 : 2000, { fit: "inside", withoutEnlargement: true })
      .webp(isLogo ? { quality: 92, alphaQuality: 100 } : { quality: 80 })
      .toBuffer();
    return { data: webp, ext: "webp", mime: "image/webp" };
  }

  const isAudio =
    contentType.startsWith("audio/") || ["m4a", "aac", "mp3", "mp4", "wav", "ogg", "flac", "webm"].includes(ext);

  if (!isAudio) {
    throw new Error("UNSUPPORTED_TYPE");
  }

  const transcoded = await tryTranscodeToM4a(buffer, ext || "audio");
  if (transcoded) {
    return { data: transcoded, ext: "m4a", mime: "audio/mp4" };
  }

  // Fallback se ffmpeg non e' presente sul server: accetta m4a/aac/mp3 nativi (compatibili Safari/iOS).
  if (["m4a", "aac", "mp4"].includes(ext) || contentType === "audio/mp4" || contentType === "audio/aac") {
    return { data: buffer, ext: "m4a", mime: "audio/mp4" };
  }
  if (ext === "mp3" || contentType === "audio/mpeg") {
    return { data: buffer, ext: "mp3", mime: "audio/mpeg" };
  }

  throw new Error("FFMPEG_REQUIRED");
}

async function uploadToHostinger(
  file: Buffer,
  ext: string,
  mime: string,
  folder: string
): Promise<string> {
  const url = process.env.HOSTINGER_UPLOAD_URL!;
  const token = process.env.HOSTINGER_UPLOAD_TOKEN!;

  const form = new FormData();
  form.append("folder", folder);
  form.append("file", new Blob([new Uint8Array(file)], { type: mime }), `media.${ext}`);

  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !json.url) {
    throw new Error(json.error || `Hostinger HTTP ${res.status}`);
  }
  return json.url;
}

async function uploadToSupabaseFallback(
  file: Buffer,
  ext: string,
  mime: string,
  folder: string,
  adminToken: string
): Promise<string> {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const client = serviceKey
    ? createClient(SUPABASE_URL, serviceKey, { auth: { persistSession: false } })
    : createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: `Bearer ${adminToken}` } },
        auth: { persistSession: false },
      });

  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await client.storage.from("wedding-photos").upload(filePath, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: mime,
  });
  if (error) throw new Error(error.message);
  return client.storage.from("wedding-photos").getPublicUrl(filePath).data.publicUrl;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Metodo non consentito" });

  const token = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Non autorizzato" });

  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: userData, error: userErr } = await authClient.auth.getUser(token);
  if (userErr || userData.user?.email?.toLowerCase() !== QUOTE_ADMIN_EMAIL.toLowerCase()) {
    return res.status(403).json({ error: "Accesso negato" });
  }

  try {
    const raw = await readRawBody(req);
    if (!raw.length) return res.status(400).json({ error: "File vuoto" });

    const fileName = decodeURIComponent(String(req.headers["x-file-name"] || "upload"));
    const contentType = String(req.headers["content-type"] || "application/octet-stream");
    const folder = sanitizeFolder(String(req.headers["x-folder"] || "quotes"));

    const processed = await processMedia(raw, contentType, fileName, folder);

    const useHostinger = Boolean(process.env.HOSTINGER_UPLOAD_URL && process.env.HOSTINGER_UPLOAD_TOKEN);
    const url = useHostinger
      ? await uploadToHostinger(processed.data, processed.ext, processed.mime, folder)
      : await uploadToSupabaseFallback(processed.data, processed.ext, processed.mime, folder, token);

    return res.status(200).json({
      url,
      format: processed.ext,
      size: processed.data.length,
      storage: useHostinger ? "hostinger" : "supabase",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Errore upload";
    if (msg === "FILE_TOO_LARGE") return res.status(413).json({ error: "File troppo grande (max 25 MB)" });
    if (msg === "UNSUPPORTED_TYPE") return res.status(415).json({ error: "Formato file non supportato" });
    if (msg === "FFMPEG_REQUIRED") {
      return res.status(422).json({
        error: "Carica un file .m4a (AAC) o .mp3 per massima compatibilità iPhone/Safari (ffmpeg non presente sul server).",
      });
    }
    console.error("quote-upload", err);
    return res.status(500).json({ error: msg });
  }
}
