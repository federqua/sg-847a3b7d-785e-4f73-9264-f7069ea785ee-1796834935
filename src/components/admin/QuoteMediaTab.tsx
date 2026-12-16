import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Music, Trash2, Upload } from "lucide-react";
import { QuotePhotoBrowser } from "@/components/admin/QuotePhotoBrowser";
import {
  addAudio,
  deleteAudio,
  getSettings,
  listAudio,
  saveSettings,
  uploadQuoteMedia,
  type AudioTrack,
  type QuoteSettings,
} from "@/services/quoteService";

export function QuoteMediaTab() {
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [settings, setSettings] = useState<QuoteSettings | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingLogos, setUploadingLogos] = useState(false);
  const [targetGallery, setTargetGallery] = useState<"default_gallery_1" | "default_gallery_2">("default_gallery_1");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const [t, s] = await Promise.all([listAudio(), getSettings()]);
    setTracks(t);
    setSettings(s);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    setMessage(null);
    const res = await uploadQuoteMedia(file, "quotes/audio");
    if (res.url) {
      await addAudio(file.name.replace(/\.[^.]+$/, ""), res.url);
      const dest = res.storage === "hostinger" ? "Hostinger" : "Supabase (configura HOSTINGER_UPLOAD_URL per salvare su Hostinger)";
      setMessage({ ok: true, text: `Traccia caricata (${res.format?.toUpperCase()}) su ${dest}.` });
    } else {
      setMessage({ ok: false, text: res.error ?? "Caricamento non riuscito." });
    }
    setUploadingAudio(false);
    e.target.value = "";
    load();
  };

  const handleLogos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingLogos(true);
    setMessage(null);

    const urls: string[] = [];
    for (const file of files) {
      const res = await uploadQuoteMedia(file, "loghi");
      if (res.url) {
        urls.push(res.url);
      } else {
        setMessage({ ok: false, text: res.error ?? `Errore su ${file.name}` });
      }
    }

    if (urls.length > 0) {
      const current = settings ?? (await getSettings());
      const existing = current?.default_logos ?? [];
      const saved = await saveSettings({ default_logos: [...existing, ...urls.filter((u) => !existing.includes(u))] });
      setMessage(
        saved.ok
          ? { ok: true, text: `${urls.length} logo/loghi caricati in media.frontpagestudio.it/loghi.` }
          : { ok: false, text: saved.error ?? "Errore nel salvataggio dei loghi." }
      );
      load();
    }

    setUploadingLogos(false);
    e.target.value = "";
  };

  const moveLogo = async (index: number, dir: -1 | 1) => {
    const logos = [...(settings?.default_logos ?? [])];
    const target = index + dir;
    if (target < 0 || target >= logos.length) return;
    [logos[index], logos[target]] = [logos[target], logos[index]];
    await saveSettings({ default_logos: logos });
    load();
  };

  const removeLogo = async (index: number) => {
    const logos = (settings?.default_logos ?? []).filter((_, i) => i !== index);
    await saveSettings({ default_logos: logos });
    load();
  };

  const handleNewPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingPhotos(true);
    setMessage(null);

    const urls: string[] = [];
    let lastStorage = "";
    for (const file of files) {
      const res = await uploadQuoteMedia(file, "quotes/photos");
      if (res.url) {
        urls.push(res.url);
        lastStorage = res.storage ?? "";
      } else {
        setMessage({ ok: false, text: res.error ?? `Errore su ${file.name}` });
      }
    }

    if (urls.length > 0) {
      await addToGallery(targetGallery, urls);
      const dest = lastStorage === "hostinger" ? "Hostinger" : "Supabase";
      setMessage({
        ok: true,
        text: `${urls.length} foto convertite in WebP su ${dest} e aggiunte alla ${targetGallery === "default_gallery_1" ? "Galleria I" : "Galleria II"}.`,
      });
    }

    setUploadingPhotos(false);
    e.target.value = "";
  };

  const makeDefault = async (id: string | null) => {
    const res = await saveSettings({ default_audio_track_id: id });
    if (!res.ok) setMessage({ ok: false, text: res.error ?? "Errore nel salvataggio." });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Eliminare la traccia dalla libreria?")) return;
    await deleteAudio(id);
    load();
  };

  // Aggiunge le foto selezionate alla galleria di default scelta, senza duplicati.
  const addToGallery = async (key: "default_gallery_1" | "default_gallery_2", urls: string[]) => {
    const current = settings ?? (await getSettings());
    const existing = current?.[key] ?? [];
    const res = await saveSettings({ [key]: [...existing, ...urls.filter((u) => !existing.includes(u))] });
    setMessage(
      res.ok
        ? { ok: true, text: "Foto aggiunte alla " + (key === "default_gallery_1" ? "Galleria I" : "Galleria II") + "." }
        : { ok: false, text: res.error ?? "Errore nel salvataggio." }
    );
    load();
  };

  const logos = settings?.default_logos ?? [];

  return (
    <div className="space-y-16">
      {message && <p role="status" className={`text-sm ${message.ok ? "text-emerald-300" : "text-red-300"}`}>{message.text}</p>}

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl mb-2">Loghi (media.frontpagestudio.it/loghi)</h2>
            <p className="text-xs text-stone-500">
              Carica i loghi (ANFM, Fearless Photographers, MyWed, ecc.) in PNG/SVG/WebP trasparenti: vengono salvati in{" "}
              <code className="text-stone-300">loghi/</code> e mostrati nella copertina iniziale e in fondo al preventivo.
            </p>
          </div>
          <label className="inline-flex h-10 px-4 border border-white/15 text-xs items-center gap-2 cursor-pointer hover:border-amber-500/60">
            <Upload className="w-4 h-4" /> {uploadingLogos ? "Caricamento loghi..." : "Carica loghi"}
            <input type="file" accept="image/*,.svg,.png,.webp" multiple className="hidden" onChange={handleLogos} disabled={uploadingLogos} />
          </label>
        </div>

        {logos.length === 0 ? (
          <p className="text-sm text-stone-500 py-8 text-center border border-dashed border-white/10">
            Nessun logo caricato. Carica i file per sostituire i badge testuali nella copertina e nel footer.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {logos.map((url, i) => (
              <div key={url + i} className="group relative bg-white p-4 h-24 flex items-center justify-center overflow-hidden">
                <img src={url} alt={`Logo ${i + 1}`} className="max-h-12 max-w-full object-contain" />
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                  <button type="button" aria-label="Sposta prima" onClick={() => moveLogo(i, -1)} className="p-1.5 bg-white/15 text-white hover:bg-white/30">
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" aria-label="Sposta dopo" onClick={() => moveLogo(i, 1)} className="p-1.5 bg-white/15 text-white hover:bg-white/30">
                    <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                  </button>
                  <button type="button" aria-label="Rimuovi logo" onClick={() => removeLogo(i)} className="p-1.5 bg-red-500/60 text-white hover:bg-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-serif text-2xl mb-2">Musica</h2>
        <p className="text-xs text-stone-500 mb-6">
          Libreria condivisa (formato consigliato AAC .m4a per compatibilità iPhone/Safari). La traccia predefinita si sente nei preventivi con la musica attiva.
        </p>
        <label className="inline-flex h-10 px-4 border border-white/15 text-xs items-center gap-2 cursor-pointer hover:border-amber-500/60">
          <Upload className="w-4 h-4" /> {uploadingAudio ? "Caricamento..." : "Carica traccia audio (.m4a / .mp3)"}
          <input type="file" accept="audio/*,.m4a,.aac,.mp3" className="hidden" onChange={handleAudio} disabled={uploadingAudio} />
        </label>
        <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
          <label className="flex items-center gap-3 py-3 text-sm text-stone-400">
            <input type="radio" name="default-track" checked={!settings?.default_audio_track_id} onChange={() => makeDefault(null)} /> Nessuna musica predefinita
          </label>
          {tracks.length === 0 && <p className="py-6 text-sm text-stone-500 text-center">Nessuna traccia caricata</p>}
          {tracks.map((t) => (
            <div key={t.id} className="flex items-center gap-3 py-3">
              <input type="radio" name="default-track" checked={settings?.default_audio_track_id === t.id} onChange={() => makeDefault(t.id)} aria-label={"Predefinita: " + t.title} />
              <Music className="w-4 h-4 text-amber-500" />
              <span className="text-sm flex-1 truncate">{t.title}</span>
              <audio src={t.url} controls preload="none" className="h-8 hidden sm:block" />
              <button onClick={() => remove(t.id)} aria-label={"Elimina " + t.title} className="text-red-300 hover:text-red-200"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl mb-2">Foto</h2>
            <p className="text-xs text-stone-500">
              Seleziona le foto già presenti nel sito (senza duplicarle) oppure caricane di nuove convertite in automatico in WebP (2000px, q80).
              Galleria I: {settings?.default_gallery_1.length ?? 0} foto · Galleria II: {settings?.default_gallery_2.length ?? 0} foto.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Galleria di destinazione"
              value={targetGallery}
              onChange={(e) => setTargetGallery(e.target.value as "default_gallery_1" | "default_gallery_2")}
              className="h-10 bg-white/5 border border-white/15 px-3 text-xs text-white"
            >
              <option value="default_gallery_1">Galleria I</option>
              <option value="default_gallery_2">Galleria II</option>
            </select>
            <label className="inline-flex h-10 px-4 border border-white/15 text-xs items-center gap-2 cursor-pointer hover:border-amber-500/60">
              <Upload className="w-4 h-4" /> {uploadingPhotos ? "Conversione WebP..." : "Carica nuove foto (WebP)"}
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleNewPhotos} disabled={uploadingPhotos} />
            </label>
          </div>
        </div>
        <QuotePhotoBrowser
          actions={[
            { label: "Aggiungi alla Galleria I", onRun: (urls) => addToGallery("default_gallery_1", urls) },
            { label: "Aggiungi alla Galleria II", onRun: (urls) => addToGallery("default_gallery_2", urls) },
          ]}
        />
      </section>
    </div>
  );
}
