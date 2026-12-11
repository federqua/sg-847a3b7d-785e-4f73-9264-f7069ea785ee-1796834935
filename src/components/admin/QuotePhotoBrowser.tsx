import { useEffect, useMemo, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import {
  listPhotoProjects,
  listProjectPhotos,
  listSitePhotos,
  type PhotoProject,
  type SitePhoto,
} from "@/services/quotePhotoService";

export interface BrowserAction {
  label: string;
  onRun: (urls: string[]) => void | Promise<void>;
}

interface Props {
  actions: BrowserAction[];
  // se true, dopo l'azione la selezione viene svuotata
  clearAfter?: boolean;
}

const SITE = "__site__";
const select = "h-11 bg-white/5 border border-white/10 px-3 text-sm text-white focus:outline-none focus:border-amber-500/60 min-w-[240px]";

// Sfoglia le foto gia' presenti nel sito (portfolio e immagini del sito, su Supabase Storage)
// e permette di selezionarle senza ricaricarle.
export function QuotePhotoBrowser({ actions, clearAfter = true }: Props) {
  const [projects, setProjects] = useState<PhotoProject[]>([]);
  const [source, setSource] = useState<string>(SITE);
  const [photos, setPhotos] = useState<SitePhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listPhotoProjects().then(setProjects);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const req = source === SITE ? listSitePhotos() : listProjectPhotos(source);
    req.then((p) => {
      if (cancelled) return;
      setPhotos(p);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [source]);

  const order = useMemo(() => new Map(selected.map((u, i) => [u, i + 1])), [selected]);

  const toggle = (url: string) =>
    setSelected((cur) => (cur.includes(url) ? cur.filter((u) => u !== url) : [...cur, url]));

  const run = async (a: BrowserAction) => {
    if (selected.length === 0) return;
    setBusy(true);
    try {
      await a.onRun(selected);
      if (clearAfter) setSelected([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-[10px] uppercase tracking-[0.25em] text-stone-500">Origine</label>
        <select className={select} value={source} onChange={(e) => setSource(e.target.value)}>
          <option value={SITE}>Immagini del sito</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.couple_names || p.title}
            </option>
          ))}
        </select>
        <span className="text-xs text-stone-500">{loading ? "Caricamento..." : photos.length + " foto"}</span>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
        </div>
      ) : photos.length === 0 ? (
        <p className="text-sm text-stone-500 py-10 text-center border border-dashed border-white/10">Nessuna foto in questa origine</p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-2 max-h-[55vh] overflow-y-auto pr-1">
          {photos.map((p) => {
            const n = order.get(p.url);
            return (
              <button
                key={p.url}
                type="button"
                onClick={() => toggle(p.url)}
                aria-pressed={Boolean(n)}
                title={p.label}
                className={`relative aspect-square overflow-hidden bg-white/5 border-2 transition-colors ${n ? "border-amber-500" : "border-transparent hover:border-white/30"}`}
              >
                <img src={p.url} alt={p.label} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                {n && (
                  <span className="absolute top-1 right-1 h-5 min-w-5 px-1 rounded-full bg-amber-500 text-black text-[10px] font-semibold flex items-center justify-center">
                    {n}
                  </span>
                )}
                {n && <Check className="absolute bottom-1 left-1 w-4 h-4 text-amber-400 drop-shadow" />}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
        <span className="text-xs text-stone-400 mr-auto">{selected.length} selezionate</span>
        {selected.length > 0 && (
          <button type="button" onClick={() => setSelected([])} className="h-10 px-3 text-xs text-stone-400 hover:text-white">
            Azzera
          </button>
        )}
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            disabled={selected.length === 0 || busy}
            onClick={() => run(a)}
            className="h-10 px-4 bg-amber-500 text-black text-xs uppercase tracking-[0.15em] hover:bg-amber-400 disabled:opacity-40"
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}
