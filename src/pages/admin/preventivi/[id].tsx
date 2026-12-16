import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, Copy, ExternalLink, MessageCircle, Music, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getCurrentUser } from "@/services/authService";
import { QuoteQuickServices } from "@/components/admin/QuoteQuickServices";
import { QuoteTeamBudget } from "@/components/admin/QuoteTeamBudget";
import { whatsappUrl } from "@/lib/quoteReminder";
import {
  addAudio,
  deleteQuote,
  effectiveStatus,
  getQuote,
  getSettings,
  listAudio,
  sendConfirmationEmails,
  setDealStatus,
  syncQuickServices,
  updateClient,
  updateQuote,
  uploadQuoteMedia,
  type AddonDraft,
  type AudioTrack,
  type QuoteClient,
  type QuoteStatus,
  type QuoteWithRelations,
} from "@/services/quoteService";

const input = "h-11 bg-white/5 border border-white/10 px-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-500/60 w-full";
const area = "bg-white/5 border border-white/10 p-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-500/60 w-full min-h-[160px]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-2">{label}</span>
      {children}
    </label>
  );
}

export default function QuoteEditor() {
  const router = useRouter();
  const id = typeof router.query.id === "string" ? router.query.id : "";
  const [quote, setQuote] = useState<QuoteWithRelations | null>(null);
  const [client, setClient] = useState<QuoteClient | null>(null);
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [defaultTrackId, setDefaultTrackId] = useState<string | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [presetKeys, setPresetKeys] = useState<string[]>([]);
  const [addons, setAddons] = useState<AddonDraft[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    const [q, audioList, settings] = await Promise.all([getQuote(id), listAudio(), getSettings()]);
    setQuote(q);
    setClient(q?.client ?? null);
    setTracks(audioList);
    setDefaultTrackId(settings?.default_audio_track_id ?? null);
    const services = q?.services ?? [];
    setPresetKeys(services.filter((s) => s.preset_key).map((s) => s.preset_key as string));
    setAddons(
      services
        .filter((s) => !s.preset_key)
        .map((s) => ({ id: s.id, name_it: s.name_it, name_en: s.name_en, price: Number(s.price) }))
    );
    setLoaded(true);
    setVersion((v) => v + 1);
  }, [id]);

  useEffect(() => {
    getCurrentUser().then((u) => {
      if (u) {
        load();
      } else {
        router.push("/login");
      }
    });
  }, [load, router]);

  if (loaded && (!quote || !client)) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-serif text-2xl">Preventivo non trovato o accesso negato</p>
        <p className="text-sm text-stone-400">Verifica di essere loggato come federico@frontpagestudio.it.</p>
        <Link href="/admin/preventivi" className="h-10 px-5 border border-white/20 text-sm flex items-center">Torna ai preventivi</Link>
      </div>
    );
  }

  if (!quote || !client) {
    return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center"><div className="h-px w-24 bg-amber-500/60 animate-pulse" /></div>;
  }

  const q = (p: Partial<QuoteWithRelations>) => setQuote({ ...quote, ...p });
  const c = (p: Partial<QuoteClient>) => setClient({ ...client, ...p });
  const status = effectiveStatus(quote, client);
  const link = typeof window !== "undefined" ? window.location.origin + "/preventivo/" + quote.slug : "/preventivo/" + quote.slug;

  const handleToggle = (key: "enable_music" | "enable_letter" | "enable_deposit" | "enable_customization", v: boolean) => {
    if (key === "enable_music" && v && !quote.audio_track_id) {
      const fallback = defaultTrackId ?? tracks[0]?.id ?? null;
      q({ enable_music: true, audio_track_id: fallback });
      return;
    }
    q({ [key]: v });
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    setSaveError(null);
    const res = await uploadQuoteMedia(file, "quotes/audio");
    if (res.url) {
      const created = await addAudio(file.name.replace(/\.[^.]+$/, ""), res.url);
      const refreshed = await listAudio();
      setTracks(refreshed);
      const pickedId = created?.id ?? refreshed[0]?.id ?? null;
      if (pickedId) q({ audio_track_id: pickedId, enable_music: true });
    } else {
      setSaveError(res.error ?? "Caricamento traccia audio non riuscito.");
    }
    setUploadingAudio(false);
    e.target.value = "";
  };

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    const { id: _cid, created_at: _cc, status: _s, status_override: _o, ...clientPatch } = client;
    const results = await Promise.all([
      updateClient(client.id, { ...clientPatch, event_date: client.event_date || null }),
      updateQuote(quote.id, {
        letter: quote.letter,
        enable_music: quote.enable_music,
        audio_track_id: quote.audio_track_id,
        enable_letter: quote.enable_letter,
        enable_deposit: quote.enable_deposit,
        enable_customization: quote.enable_customization,
        deposit_amount: Number(quote.deposit_amount),
        reminder_channel: quote.reminder_channel,
        bonus_gift: quote.bonus_gift,
        package_price: Math.max(0, Number(quote.package_price) || 0),
      }),
      syncQuickServices(quote.id, quote.services ?? [], presetKeys, addons),
    ]);
    setSaving(false);
    if (results.every(Boolean)) {
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
      load();
    } else {
      setSaveError("Alcune modifiche non sono state salvate. Riprova.");
    }
  };

  const changeStatus = async (s: QuoteStatus) => {
    const wasConfirmed = status === "confermata";
    const ok = await setDealStatus(quote, s);
    if (ok && s === "confermata" && !wasConfirmed) {
      sendConfirmationEmails(quote.id);
    }
    load();
  };

  const restartTimer = async () => {
    await updateQuote(quote.id, { expires_at: new Date(Date.now() + 72 * 3600000).toISOString(), reminder_sent_at: null });
    await updateClient(client.id, { status: "in_corso", status_override: false });
    load();
  };

  const remove = async () => {
    if (!confirm("Eliminare definitivamente questo preventivo?")) return;
    const res = await deleteQuote(quote);
    if (res.ok) router.push("/admin/preventivi");
    else setSaveError(res.error ?? "Eliminazione non riuscita.");
  };

  const sendWhatsapp = () => {
    const url = whatsappUrl(client.phone, {
      partner_one: client.partner_one,
      partner_two: client.partner_two,
      language: client.language,
      expires_at: quote.expires_at,
      bonus_gift: quote.bonus_gift,
      link,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const toggles: { key: "enable_music" | "enable_letter" | "enable_deposit" | "enable_customization"; label: string }[] = [
    { key: "enable_music", label: "Musica di sottofondo" },
    { key: "enable_letter", label: "Lettera personale" },
    { key: "enable_deposit", label: "Box caparra" },
    { key: "enable_customization", label: "Servizi modificabili dalla coppia" },
  ];

  const total = Number(quote.package_price || 0);
  const effectiveTrackId = quote.audio_track_id ?? defaultTrackId ?? null;
  const activeTrack = tracks.find((tr) => tr.id === effectiveTrackId) ?? null;

  return (
    <>
      <Head><title>{client.partner_one} & {client.partner_two} | Preventivo</title></Head>
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <header className="border-b border-white/10 sticky top-0 z-40 bg-black/70 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center gap-3">
            <Link href="/admin/preventivi" aria-label="Torna ai preventivi" className="p-2 hover:bg-white/10"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="font-serif text-xl flex-1 min-w-0 truncate">{client.partner_one} & {client.partner_two}</h1>
            <button onClick={() => navigator.clipboard.writeText(link)} className="h-9 px-3 border border-white/15 text-xs flex items-center gap-1.5"><Copy className="w-3.5 h-3.5" /> Copia link</button>
            <a href={"/preventivo/" + quote.slug} target="_blank" rel="noopener noreferrer" className="h-9 px-3 border border-white/15 text-xs flex items-center gap-1.5"><ExternalLink className="w-3.5 h-3.5" /> Anteprima</a>
            <button onClick={save} disabled={saving} className="h-9 px-4 bg-amber-500 text-black text-xs uppercase tracking-[0.15em] flex items-center gap-1.5 disabled:opacity-50"><Save className="w-3.5 h-3.5" /> {saved ? "Salvato" : saving ? "Salvo..." : "Salva"}</button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-5 py-10 space-y-14">
          {saveError && <p role="alert" className="text-sm text-red-300 border border-red-500/30 bg-red-500/10 px-4 py-3">{saveError}</p>}

          <section className="border border-white/10 p-5 flex flex-wrap items-center gap-3">
            <span className="text-[10px] uppercase tracking-[0.25em] text-stone-500 mr-2">Stato trattativa</span>
            {(["in_corso", "confermata", "persa"] as QuoteStatus[]).map((s) => (
              <button key={s} onClick={() => changeStatus(s)} className={`h-9 px-4 text-xs uppercase tracking-[0.15em] border ${status === s ? "bg-white text-black border-white" : "border-white/15 text-stone-400 hover:text-white"}`}>
                {s === "in_corso" ? "In corso" : s === "confermata" ? "Confermata" : "Persa"}
              </button>
            ))}
            <button onClick={restartTimer} className="h-9 px-4 text-xs border border-white/15 flex items-center gap-1.5 hover:border-amber-500/60"><RotateCcw className="w-3.5 h-3.5" /> Riavvia 72h</button>
            <span className="text-xs text-stone-500 ml-auto">Scadenza: {new Date(quote.expires_at).toLocaleString("it-IT", { timeZone: "Europe/Rome" })}</span>
            {quote.payment_notified_at && <span className="w-full text-xs text-amber-400">La coppia ha segnalato un pagamento via {quote.payment_method}. Verifica e conferma.</span>}
          </section>

          <section className="grid gap-5 sm:grid-cols-2">
            <h2 className="font-serif text-2xl sm:col-span-2">Coppia</h2>
            <Field label="Sposa/o 1"><input className={input} value={client.partner_one} onChange={(e) => c({ partner_one: e.target.value })} /></Field>
            <Field label="Sposa/o 2"><input className={input} value={client.partner_two} onChange={(e) => c({ partner_two: e.target.value })} /></Field>
            <Field label="Email"><input className={input} type="email" value={client.email ?? ""} onChange={(e) => c({ email: e.target.value })} /></Field>
            <Field label="Telefono / WhatsApp"><input className={input} value={client.phone ?? ""} onChange={(e) => c({ phone: e.target.value })} /></Field>
            <Field label="Data matrimonio"><input className={input} type="date" value={client.event_date ?? ""} onChange={(e) => c({ event_date: e.target.value })} /></Field>
            <Field label="Location"><input className={input} value={client.venue ?? ""} onChange={(e) => c({ venue: e.target.value })} /></Field>
            <Field label="Lingua pagina">
              <select className={input} value={client.language} onChange={(e) => c({ language: e.target.value as "it" | "en" })}>
                <option value="it">Italiano</option><option value="en">English</option>
              </select>
            </Field>
          </section>

          <section className="space-y-6">
            <h2 className="font-serif text-2xl">Proposta</h2>
            <QuoteQuickServices
              presetKeys={presetKeys}
              onPresetKeys={setPresetKeys}
              packagePrice={Number(quote.package_price) || 0}
              onPackagePrice={(v) => q({ package_price: v })}
              addons={addons}
              onAddons={setAddons}
            />
          </section>

          <section className="space-y-5">
            <h2 className="font-serif text-2xl">Moduli</h2>
            <div className="grid sm:grid-cols-2 gap-px bg-white/10 border border-white/10">
              {toggles.map((t) => (
                <div key={t.key} className="bg-[#0a0a0a] p-4 flex items-center justify-between">
                  <span className="text-sm" id={"tg-" + t.key}>{t.label}</span>
                  <Switch aria-labelledby={"tg-" + t.key} checked={quote[t.key]} onCheckedChange={(v) => handleToggle(t.key, v)} />
                </div>
              ))}
            </div>

            {quote.enable_music && (
              <div className="border border-white/10 p-5 space-y-4 bg-white/[0.02]">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex-1 min-w-[240px]">
                    <Field label="Traccia musicale di sottofondo">
                      <select
                        className={input}
                        value={quote.audio_track_id ?? ""}
                        onChange={(e) => q({ audio_track_id: e.target.value || null })}
                      >
                        <option value="">
                          {defaultTrackId
                            ? `Traccia predefinita (${tracks.find((tr) => tr.id === defaultTrackId)?.title ?? "Media"})`
                            : tracks.length === 0
                            ? "Nessuna traccia in libreria — caricane una qui a fianco"
                            : "Seleziona una traccia..."}
                        </option>
                        {tracks.map((tr) => (
                          <option key={tr.id} value={tr.id}>
                            {tr.title}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  <label className="inline-flex h-11 px-4 border border-white/15 text-xs items-center gap-2 cursor-pointer hover:border-amber-500/60">
                    <Upload className="w-4 h-4" /> {uploadingAudio ? "Caricamento..." : "Carica nuova traccia (.m4a / .mp3)"}
                    <input
                      type="file"
                      accept="audio/*,.m4a,.aac,.mp3"
                      className="hidden"
                      onChange={handleAudioUpload}
                      disabled={uploadingAudio}
                    />
                  </label>
                </div>

                {activeTrack && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Music className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-xs text-stone-300 truncate">{activeTrack.title}</span>
                    <audio key={activeTrack.url} src={activeTrack.url} controls preload="none" className="h-8 ml-auto max-w-full" />
                  </div>
                )}

                <p className="text-xs text-stone-500">
                  La traccia partirà in sottofondo nel preventivo pubblico, con pulsante volume/mute in basso per la coppia.
                </p>
              </div>
            )}

            {quote.enable_letter && (
              <Field label="Lettera per la coppia"><textarea className={area} value={quote.letter ?? ""} onChange={(e) => q({ letter: e.target.value })} /></Field>
            )}
            {quote.enable_deposit && (
              <div className="max-w-xs">
                <Field label="Caparra (€)"><input className={input} type="number" min={0} value={quote.deposit_amount} onChange={(e) => q({ deposit_amount: Number(e.target.value) })} /></Field>
              </div>
            )}
            <p className="text-xs text-stone-500">IBAN, PayPal, Klarna e gallerie vengono letti dalla Configurazione globale.</p>
          </section>

          <section className="grid gap-5 sm:grid-cols-2">
            <h2 className="font-serif text-2xl sm:col-span-2">Promemoria 24h</h2>
            <Field label="Canale">
              <select className={input} value={quote.reminder_channel} onChange={(e) => q({ reminder_channel: e.target.value as "email" | "whatsapp" | "both" })}>
                <option value="email">Email</option><option value="whatsapp">WhatsApp</option><option value="both">Entrambi</option>
              </select>
            </Field>
            <Field label="Regalo bonus nel promemoria"><input className={input} placeholder="es. Album genitori" value={quote.bonus_gift ?? ""} onChange={(e) => q({ bonus_gift: e.target.value })} /></Field>
            {(quote.reminder_channel === "whatsapp" || quote.reminder_channel === "both") && (
              <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                <button onClick={sendWhatsapp} className="h-10 px-4 border border-emerald-500/40 text-emerald-300 text-xs uppercase tracking-[0.15em] flex items-center gap-2 hover:bg-emerald-500/10">
                  <MessageCircle className="w-4 h-4" /> Invia promemoria WhatsApp
                </button>
                <span className="text-xs text-stone-500">
                  {client.phone ? "Messaggio in " + (client.language === "en" ? "inglese" : "italiano") + " con link, scadenza ed eventuale bonus." : "Nessun telefono salvato: WhatsApp si aprirà senza destinatario."}
                </span>
              </div>
            )}
          </section>

          <details className="border border-white/10 p-5">
            <summary className="cursor-pointer font-serif text-xl">Budget interno collaboratori</summary>
            <div className="mt-6">
              <QuoteTeamBudget key={"team-" + version} quoteId={quote.id} collaborators={quote.collaborators ?? []} revenue={total} onChange={load} />
            </div>
          </details>

          <button onClick={remove} className="h-10 px-4 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 hover:bg-red-500/10"><Trash2 className="w-4 h-4" /> Elimina preventivo</button>
        </main>
      </div>
    </>
  );
}
