import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { QuotePhotoPicker } from "@/components/admin/QuotePhotoPicker";
import { getSettings, saveSettings, type QuoteSettings } from "@/services/quoteService";

const input = "h-11 bg-white/5 border border-white/10 px-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-500/60 w-full";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-2">{label}</span>
      {children}
    </label>
  );
}

type GalleryKey = "default_gallery_1" | "default_gallery_2";

function GalleryEditor({
  title,
  hint,
  urls,
  onChange,
}: {
  title: string;
  hint: string;
  urls: string[];
  onChange: (urls: string[]) => void;
}) {
  const [picking, setPicking] = useState(false);

  const move = (i: number, dir: -1 | 1) => {
    const t = i + dir;
    if (t < 0 || t >= urls.length) return;
    const next = [...urls];
    [next[i], next[t]] = [next[t], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl">{title}</h3>
          <p className="text-xs text-stone-500 mt-1">{hint}</p>
        </div>
        <button type="button" onClick={() => setPicking(true)} className="h-10 px-4 border border-white/15 text-xs flex items-center gap-2 hover:border-amber-500/60">
          <Plus className="w-4 h-4" /> Scegli foto
        </button>
      </div>
      {urls.length === 0 ? (
        <p className="text-sm text-stone-500 py-8 text-center border border-dashed border-white/10">Nessuna foto selezionata</p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2">
          {urls.map((u, i) => (
            <div key={u + i} className="group relative aspect-square overflow-hidden bg-white/5">
              <img src={u} alt="" loading="lazy" className="w-full h-full object-cover" />
              <span className="absolute top-1 left-1 bg-black/80 text-[10px] px-1.5 py-0.5">{i + 1}</span>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center gap-1">
                <button type="button" aria-label="Sposta prima" onClick={() => move(i, -1)} className="p-1.5 bg-white/10 hover:bg-white/20"><ArrowLeft className="w-3.5 h-3.5" /></button>
                <button type="button" aria-label="Sposta dopo" onClick={() => move(i, 1)} className="p-1.5 bg-white/10 hover:bg-white/20"><ArrowLeft className="w-3.5 h-3.5 rotate-180" /></button>
                <button type="button" aria-label="Rimuovi" onClick={() => onChange(urls.filter((_, idx) => idx !== i))} className="p-1.5 bg-red-500/30 hover:bg-red-500/50"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <QuotePhotoPicker
        open={picking}
        title={title}
        confirmLabel="Aggiungi alla galleria"
        onClose={() => setPicking(false)}
        onConfirm={(picked) => onChange([...urls, ...picked.filter((p) => !urls.includes(p))])}
      />
    </div>
  );
}

export function QuoteSettingsTab() {
  const [settings, setSettings] = useState<QuoteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    getSettings().then((s) => {
      setSettings(
        s ?? {
          iban: "",
          iban_holder: "",
          paypal_url: "",
          klarna_url: "",
          default_deposit: 1000,
          default_gallery_1: [],
          default_gallery_2: [],
          default_logos: [],
          default_audio_track_id: null,
        }
      );
      setLoading(false);
    });
  }, []);

  if (loading || !settings) {
    return <div className="h-px w-24 bg-amber-500/60 animate-pulse mx-auto my-20" />;
  }

  const set = (p: Partial<QuoteSettings>) => setSettings({ ...settings, ...p });
  const clean = (v: string | null) => (v && v.trim() ? v.trim() : null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await saveSettings({
      iban: clean(settings.iban)?.replace(/\s+/g, "").toUpperCase() ?? null,
      iban_holder: clean(settings.iban_holder),
      paypal_url: clean(settings.paypal_url),
      klarna_url: clean(settings.klarna_url),
      default_deposit: Math.max(0, Number(settings.default_deposit) || 0),
      default_gallery_1: settings.default_gallery_1,
      default_gallery_2: settings.default_gallery_2,
    });
    setSaving(false);
    setMessage(res.ok ? { ok: true, text: "Configurazione salvata." } : { ok: false, text: res.error ?? "Errore nel salvataggio." });
  };

  const gallery = (key: GalleryKey, title: string, hint: string) => (
    <GalleryEditor title={title} hint={hint} urls={settings[key]} onChange={(urls) => set({ [key]: urls } as Partial<QuoteSettings>)} />
  );

  return (
    <form onSubmit={save} className="space-y-14">
      <section className="space-y-5">
        <div>
          <h2 className="font-serif text-2xl">Pagamenti</h2>
          <p className="text-xs text-stone-500 mt-1">Valgono per tutti i preventivi: non vanno più inseriti uno per uno.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="IBAN"><input className={input} value={settings.iban ?? ""} onChange={(e) => set({ iban: e.target.value })} /></Field>
          <Field label="Intestatario"><input className={input} value={settings.iban_holder ?? ""} onChange={(e) => set({ iban_holder: e.target.value })} /></Field>
          <Field label="Link PayPal"><input className={input} placeholder="https://paypal.me/..." value={settings.paypal_url ?? ""} onChange={(e) => set({ paypal_url: e.target.value })} /></Field>
          <Field label="Link Klarna"><input className={input} placeholder="https://..." value={settings.klarna_url ?? ""} onChange={(e) => set({ klarna_url: e.target.value })} /></Field>
          <Field label="Caparra predefinita (€)"><input className={input} type="number" min={0} value={settings.default_deposit} onChange={(e) => set({ default_deposit: Number(e.target.value) })} /></Field>
        </div>
      </section>

      <section className="space-y-10">
        <div>
          <h2 className="font-serif text-2xl">Gallerie di default</h2>
          <p className="text-xs text-stone-500 mt-1">Valide per tutti i preventivi. La prima foto della Galleria I è la copertina.</p>
        </div>
        {gallery("default_gallery_1", "Galleria I", "Editoriale, a griglia.")}
        {gallery("default_gallery_2", "Galleria II", "Slider orizzontale.")}
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button disabled={saving} className="h-11 px-6 bg-amber-500 text-black text-sm uppercase tracking-[0.15em] flex items-center gap-2 hover:bg-amber-400 disabled:opacity-50">
          <Save className="w-4 h-4" /> {saving ? "Salvataggio..." : "Salva configurazione"}
        </button>
        {message && (
          <span role="status" className={`text-sm ${message.ok ? "text-emerald-300" : "text-red-300"}`}>{message.text}</span>
        )}
      </div>
    </form>
  );
}
