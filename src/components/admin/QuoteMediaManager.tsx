import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Trash2, Music, Upload } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { uploadImage } from "@/services/storageService";
import {
  addAudio,
  addMedia,
  deleteAudio,
  deleteMedia,
  listAudio,
  listMedia,
  reorderMedia,
  type AudioTrack,
  type MediaSection,
  type QuoteMedia,
} from "@/services/quoteService";

interface Props {
  quoteId: string;
  audioTrackId: string | null;
  onAudioSelect: (id: string | null) => void;
}

const sections: { id: MediaSection; label: string; hint: string }[] = [
  { id: "gallery_1", label: "Galleria I", hint: "La prima foto diventa la copertina della pagina." },
  { id: "gallery_2", label: "Galleria II", hint: "Slider orizzontale." },
];

export function QuoteMediaManager({ quoteId, audioTrackId, onAudioSelect }: Props) {
  const [media, setMedia] = useState<QuoteMedia[]>([]);
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [active, setActive] = useState<MediaSection>("gallery_1");
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const load = useCallback(async () => {
    setMedia(await listMedia(quoteId));
    setTracks(await listAudio());
  }, [quoteId]);

  useEffect(() => {
    load();
  }, [load]);

  const current = media.filter((m) => m.section === active);

  const handleUpload = async (results: { url: string }[]) => {
    if (results.length === 0) return;
    await addMedia(quoteId, active, results.map((r) => r.url), current.length);
    load();
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= current.length) return;
    const next = [...current];
    [next[index], next[target]] = [next[target], next[index]];
    await reorderMedia(next.map((m, i) => ({ id: m.id, sort_order: i })));
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Eliminare questa foto dal preventivo?")) return;
    await deleteMedia(id);
    load();
  };

  const handleAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    const res = await uploadImage(file, "quotes/audio");
    if (res) await addAudio(file.name.replace(/\.[^.]+$/, ""), res.url);
    setUploadingAudio(false);
    e.target.value = "";
    load();
  };

  const removeTrack = async (id: string) => {
    if (!confirm("Eliminare la traccia dalla libreria?")) return;
    await deleteAudio(id);
    if (audioTrackId === id) onAudioSelect(null);
    load();
  };

  return (
    <div className="space-y-14">
      <section>
        <h2 className="font-serif text-2xl mb-6">Gallerie</h2>
        <div className="flex gap-2 mb-6">
          {sections.map((s) => (
            <button key={s.id} onClick={() => setActive(s.id)} className={`h-9 px-4 text-xs uppercase tracking-[0.2em] border ${active === s.id ? "bg-amber-500 text-black border-amber-500" : "border-white/15 text-stone-400"}`}>
              {s.label} ({media.filter((m) => m.section === s.id).length})
            </button>
          ))}
        </div>
        <p className="text-xs text-stone-500 mb-4">{sections.find((s) => s.id === active)?.hint}</p>
        <ImageUploader folder={"quotes/" + quoteId + "/" + active} onUploadComplete={handleUpload} maxWidth={2000} />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-6">
          {current.map((m, i) => (
            <div key={m.id} className="group relative aspect-square overflow-hidden bg-white/5">
              <img src={m.url} alt="" className="w-full h-full object-cover" />
              <span className="absolute top-1.5 left-1.5 bg-black/80 text-[10px] px-1.5 py-0.5">{i + 1}</span>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => move(i, -1)} className="p-2 bg-white/10 hover:bg-white/20"><ArrowLeft className="w-4 h-4" /></button>
                <button onClick={() => move(i, 1)} className="p-2 bg-white/10 hover:bg-white/20"><ArrowLeft className="w-4 h-4 rotate-180" /></button>
                <button onClick={() => remove(m.id)} className="p-2 bg-red-500/30 hover:bg-red-500/50"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl mb-2">Musica di sottofondo</h2>
        <p className="text-xs text-stone-500 mb-6">Libreria condivisa tra tutti i preventivi. Seleziona la traccia per questa coppia.</p>
        <label className="inline-flex h-10 px-4 border border-white/15 text-xs items-center gap-2 cursor-pointer hover:border-amber-500/60">
          <Upload className="w-4 h-4" /> {uploadingAudio ? "Caricamento..." : "Carica traccia audio"}
          <input type="file" accept="audio/*" className="hidden" onChange={handleAudio} disabled={uploadingAudio} />
        </label>
        <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
          <label className="flex items-center gap-3 py-3 text-sm text-stone-400">
            <input type="radio" checked={!audioTrackId} onChange={() => onAudioSelect(null)} /> Nessuna musica
          </label>
          {tracks.map((t) => (
            <div key={t.id} className="flex items-center gap-3 py-3">
              <input type="radio" checked={audioTrackId === t.id} onChange={() => onAudioSelect(t.id)} />
              <Music className="w-4 h-4 text-amber-500" />
              <span className="text-sm flex-1 truncate">{t.title}</span>
              <audio src={t.url} controls preload="none" className="h-8 hidden sm:block" />
              <button onClick={() => removeTrack(t.id)} className="text-red-300"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}