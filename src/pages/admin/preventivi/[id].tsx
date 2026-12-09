import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, Copy, ExternalLink, RotateCcw, Save, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getCurrentUser } from "@/services/authService";
import { QuoteLineItems } from "@/components/admin/QuoteLineItems";
import { QuoteMediaManager } from "@/components/admin/QuoteMediaManager";
import {
  deleteQuote,
  effectiveStatus,
  getQuote,
  setDealStatus,
  updateClient,
  updateQuote,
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
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [version, setVersion] = useState(0);

  const load = useCallback(async () => {
    if (!id) return;
    const q = await getQuote(id);
    setQuote(q);
    setClient(q?.client ?? null);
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

  if (!quote || !client) {
    return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center"><div className="h-px w-24 bg-amber-500/60 animate-pulse" /></div>;
  }

  const q = (p: Partial<QuoteWithRelations>) => setQuote({ ...quote, ...p });
  const c = (p: Partial<QuoteClient>) => setClient({ ...client, ...p });
  const status = effectiveStatus(quote, client);
  const link = typeof window !== "undefined" ? window.location.origin + "/preventivo/" + quote.slug : "/preventivo/" + quote.slug;

  const save = async () => {
    setSaving(true);
    const { id: _cid, created_at: _cc, status: _s, status_override: _o, ...clientPatch } = client;
    await updateClient(client.id, { ...clientPatch, event_date: client.event_date || null });
    await updateQuote(quote.id, {
      letter: quote.letter, needs: quote.needs, enable_music: quote.enable_music, enable_letter: quote.enable_letter,
      enable_deposit: quote.enable_deposit, enable_customization: quote.enable_customization, audio_track_id: quote.audio_track_id,
      deposit_amount: Number(quote.deposit_amount), iban: quote.iban, iban_holder: quote.iban_holder, paypal_url: quote.paypal_url,
      klarna_url: quote.klarna_url, reminder_channel: quote.reminder_channel, bonus_gift: quote.bonus_gift,
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const changeStatus = async (s: QuoteStatus) => {
    await setDealStatus(quote, s);
    load();
  };

  const restartTimer = async () => {
    await updateQuote(quote.id, { expires_at: new Date(Date.now() + 72 * 3600000).toISOString() });
    await updateClient(client.id, { status: "in_corso", status_override: false });
    load();
  };

  const remove = async () => {
    if (!confirm("Eliminare definitivamente questo preventivo?")) return;
    await deleteQuote(quote);
    router.push("/admin/preventivi");
  };

  const toggles: { key: "enable_music" | "enable_letter" | "enable_deposit" | "enable_customization"; label: string }[] = [
    { key: "enable_music", label: "Musica di sottofondo" },
    { key: "enable_letter", label: "Lettera personale" },
    { key: "enable_deposit", label: "Box caparra" },
    { key: "enable_customization", label: "Servizi modificabili dalla coppia" },
  ];

  return (
    <>
      <Head><title>{client.partner_one} & {client.partner_two} | Preventivo</title></Head>
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <header className="border-b border-white/10 sticky top-0 z-40 bg-black/70 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center gap-3">
            <Link href="/admin/preventivi" className="p-2 hover:bg-white/10"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="font-serif text-xl flex-1 min-w-0 truncate">{client.partner_one} & {client.partner_two}</h1>
            <button onClick={() => navigator.clipboard.writeText(link)} className="h-9 px-3 border border-white/15 text-xs flex items-center gap-1.5"><Copy className="w-3.5 h-3.5" /> Copia link</button>
            <a href={"/preventivo/" + quote.slug} target="_blank" rel="noopener noreferrer" className="h-9 px-3 border border-white/15 text-xs flex items-center gap-1.5"><ExternalLink className="w-3.5 h-3.5" /> Anteprima</a>
            <button onClick={save} disabled={saving} className="h-9 px-4 bg-amber-500 text-black text-xs uppercase tracking-[0.15em] flex items-center gap-1.5 disabled:opacity-50"><Save className="w-3.5 h-3.5" /> {saved ? "Salvato" : "Salva"}</button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-5 py-10 space-y-16">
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

          <section className="space-y-5">
            <h2 className="font-serif text-2xl">Moduli e contenuti</h2>
            <div className="grid sm:grid-cols-2 gap-px bg-white/10 border border-white/10">
              {toggles.map((t) => (
                <div key={t.key} className="bg-[#0a0a0a] p-4 flex items-center justify-between">
                  <span className="text-sm">{t.label}</span>
                  <Switch checked={quote[t.key]} onCheckedChange={(v) => q({ [t.key]: v })} />
                </div>
              ))}
            </div>
            <Field label="Lettera per la coppia"><textarea className={area} value={quote.letter ?? ""} onChange={(e) => q({ letter: e.target.value })} /></Field>
            <Field label="Esigenze emerse in call"><textarea className={area} value={quote.needs ?? ""} onChange={(e) => q({ needs: e.target.value })} /></Field>
          </section>

          <section className="grid gap-5 sm:grid-cols-2">
            <h2 className="font-serif text-2xl sm:col-span-2">Caparra, pagamenti e promemoria</h2>
            <Field label="Caparra (€)"><input className={input} type="number" value={quote.deposit_amount} onChange={(e) => q({ deposit_amount: Number(e.target.value) })} /></Field>
            <Field label="IBAN"><input className={input} value={quote.iban ?? ""} onChange={(e) => q({ iban: e.target.value })} /></Field>
            <Field label="Intestatario"><input className={input} value={quote.iban_holder ?? ""} onChange={(e) => q({ iban_holder: e.target.value })} /></Field>
            <Field label="Link PayPal"><input className={input} placeholder="https://paypal.me/..." value={quote.paypal_url ?? ""} onChange={(e) => q({ paypal_url: e.target.value })} /></Field>
            <Field label="Link Klarna"><input className={input} placeholder="https://..." value={quote.klarna_url ?? ""} onChange={(e) => q({ klarna_url: e.target.value })} /></Field>
            <Field label="Canale promemoria 24h">
              <select className={input} value={quote.reminder_channel} onChange={(e) => q({ reminder_channel: e.target.value as "email" | "whatsapp" | "both" })}>
                <option value="email">Email</option><option value="whatsapp">WhatsApp</option><option value="both">Entrambi</option>
              </select>
            </Field>
            <Field label="Regalo bonus nel promemoria"><input className={input} placeholder="es. Album genitori" value={quote.bonus_gift ?? ""} onChange={(e) => q({ bonus_gift: e.target.value })} /></Field>
          </section>

          <QuoteLineItems key={"li-" + version} quoteId={quote.id} services={quote.services ?? []} collaborators={quote.collaborators ?? []} onChange={load} />

          <QuoteMediaManager quoteId={quote.id} audioTrackId={quote.audio_track_id} onAudioSelect={(aid) => { q({ audio_track_id: aid }); updateQuote(quote.id, { audio_track_id: aid }); }} />

          <button onClick={remove} className="h-10 px-4 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 hover:bg-red-500/10"><Trash2 className="w-4 h-4" /> Elimina preventivo</button>
        </main>
      </div>
    </>
  );
}