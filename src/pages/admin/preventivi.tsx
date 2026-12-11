import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, Copy, ExternalLink, Plus, BellRing, Trash2 } from "lucide-react";
import { getCurrentUser } from "@/services/authService";
import { QuoteSettingsTab } from "@/components/admin/QuoteSettingsTab";
import { QuoteMediaTab } from "@/components/admin/QuoteMediaTab";
import {
  computeTotal,
  createQuote,
  deleteQuote,
  effectiveStatus,
  initialSelection,
  listQuotes,
  type QuoteLang,
  type QuoteStatus,
  type QuoteWithRelations,
} from "@/services/quoteService";

type Tab = "preventivi" | "configurazione" | "media";

const tabs: { id: Tab; label: string }[] = [
  { id: "preventivi", label: "Preventivi" },
  { id: "configurazione", label: "Configurazione" },
  { id: "media", label: "Media" },
];

const statusLabel: Record<QuoteStatus, string> = { in_corso: "In corso", persa: "Persa", confermata: "Confermata" };
const statusClass: Record<QuoteStatus, string> = {
  in_corso: "border-amber-500/40 text-amber-400",
  persa: "border-red-500/40 text-red-300",
  confermata: "border-emerald-500/40 text-emerald-300",
};
const euro = (v: number) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
const input = "h-11 bg-white/5 border border-white/10 px-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-500/60";

function quoteTotal(q: QuoteWithRelations): number {
  if (q.final_price !== null) return Number(q.final_price);
  return computeTotal(q.services ?? [], initialSelection(q.services ?? [], q.selected_service_ids), q.package_price);
}

function DeleteDialog({ target, busy, onCancel, onConfirm }: { target: QuoteWithRelations | null; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!target) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, busy, onCancel]);

  if (!target) return null;
  return (
    <div className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-5" onClick={() => !busy && onCancel()}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="w-full max-w-md bg-[#0f0f0f] border border-red-500/30 p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="delete-title" className="font-serif text-2xl mb-3">Sei sicuro di voler eliminare definitivamente questo preventivo?</h3>
        <p className="text-sm text-stone-400 mb-1">
          {target.client.partner_one} & {target.client.partner_two}
        </p>
        <p className="text-xs text-stone-500 mb-7">L'azione non può essere annullata: scompaiono anche il link, i servizi e i dati della coppia.</p>
        <div className="flex justify-end gap-3">
          <button ref={cancelRef} onClick={onCancel} disabled={busy} className="h-10 px-5 border border-white/20 text-sm hover:border-white/50 disabled:opacity-50">
            Annulla
          </button>
          <button onClick={onConfirm} disabled={busy} className="h-10 px-5 bg-red-500/90 text-white text-sm hover:bg-red-500 disabled:opacity-50">
            {busy ? "Eliminazione..." : "Elimina definitivamente"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function QuotesAdmin() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("preventivi");
  const [quotes, setQuotes] = useState<QuoteWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<QuoteStatus | "all">("all");
  const [form, setForm] = useState({ partner_one: "", partner_two: "", language: "it" as QuoteLang });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<QuoteWithRelations | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setQuotes(await listQuotes());
    setLoading(false);
  }, []);

  useEffect(() => {
    getCurrentUser().then((u) => {
      if (!u) {
        router.push("/login");
        return;
      }
      reload();
    });
  }, [router, reload]);

  const rows = useMemo(() => quotes.map((q) => ({ q, status: effectiveStatus(q, q.client), total: quoteTotal(q) })), [quotes]);
  const kpi = useMemo(() => {
    const confirmed = rows.filter((r) => r.status === "confermata");
    const lost = rows.filter((r) => r.status === "persa");
    const revenue = confirmed.reduce((s, r) => s + r.total, 0);
    const budget = confirmed.reduce((s, r) => s + (r.q.collaborators ?? []).reduce((b, c) => b + Number(c.budget), 0), 0);
    const closed = confirmed.length + lost.length;
    return {
      total: rows.length,
      open: rows.filter((r) => r.status === "in_corso").length,
      conversion: closed ? Math.round((confirmed.length / closed) * 100) : 0,
      revenue,
      margin: revenue - budget,
    };
  }, [rows]);

  const visible = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    const partner_one = form.partner_one.trim();
    const partner_two = form.partner_two.trim();
    if (!partner_one || !partner_two) {
      setCreateError("Inserisci i nomi di entrambi gli sposi.");
      return;
    }
    setCreating(true);
    try {
      const { id, error } = await createQuote({ partner_one, partner_two, language: form.language });
      if (id) {
        await router.push("/admin/preventivi/" + id);
      } else {
        setCreateError(error ?? "Impossibile creare il preventivo.");
      }
    } catch (err) {
      console.error("handleCreate", err);
      setCreateError("Errore imprevisto durante la creazione.");
    } finally {
      setCreating(false);
    }
  };

  const copyLink = (slug: string) => {
    navigator.clipboard.writeText(window.location.origin + "/preventivo/" + slug);
    setCopied(slug);
    setTimeout(() => setCopied(null), 1500);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const res = await deleteQuote(toDelete);
    setDeleting(false);
    setToDelete(null);
    if (res.ok) {
      await reload();
    } else {
      setDeleteError(res.error ?? "Eliminazione non riuscita.");
    }
  };

  return (
    <>
      <Head>
        <title>Preventivi | Admin</title>
      </Head>
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <header className="border-b border-white/10 sticky top-0 z-40 bg-black/60 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-5 py-4 flex items-center gap-4">
            <Link href="/admin" aria-label="Torna all'admin" className="p-2 hover:bg-white/10"><ArrowLeft className="w-5 h-5" /></Link>
            <div>
              <h1 className="text-xl font-serif">Preventivi & Trattative</h1>
              <p className="text-xs text-stone-400">Link unici post-call, stato e conversioni</p>
            </div>
          </div>
          <nav className="max-w-7xl mx-auto px-5 flex gap-1" role="tablist" aria-label="Sezioni preventivi">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`h-11 px-5 text-xs uppercase tracking-[0.2em] border-b-2 transition-colors ${tab === t.id ? "border-amber-500 text-white" : "border-transparent text-stone-500 hover:text-white"}`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="max-w-7xl mx-auto px-5 py-10">
          {tab === "configurazione" && <QuoteSettingsTab />}
          {tab === "media" && <QuoteMediaTab />}
          {tab === "preventivi" && (
            <div className="space-y-10">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-white/10 border border-white/10">
                {[
                  { l: "Trattative", v: String(kpi.total) },
                  { l: "In corso", v: String(kpi.open) },
                  { l: "Conversione", v: kpi.conversion + "%" },
                  { l: "Revenue confermata", v: euro(kpi.revenue) },
                  { l: "Margine dopo collaboratori", v: euro(kpi.margin) },
                ].map((k) => (
                  <div key={k.l} className="bg-[#0a0a0a] p-5">
                    <div className="text-[10px] uppercase tracking-[0.25em] text-stone-500">{k.l}</div>
                    <div className="font-serif text-2xl sm:text-3xl mt-2 tabular-nums">{k.v}</div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCreate} noValidate className="flex flex-col sm:flex-row gap-3 border border-white/10 p-5">
                <input className={input + " flex-1"} placeholder="Sposa/o 1" aria-label="Sposa/o 1" value={form.partner_one} onChange={(e) => setForm({ ...form, partner_one: e.target.value })} />
                <input className={input + " flex-1"} placeholder="Sposa/o 2" aria-label="Sposa/o 2" value={form.partner_two} onChange={(e) => setForm({ ...form, partner_two: e.target.value })} />
                <select className={input} aria-label="Lingua" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as QuoteLang })}>
                  <option value="it">Italiano</option>
                  <option value="en">English</option>
                </select>
                <button type="submit" disabled={creating} className="h-11 px-6 bg-amber-500 text-black text-sm uppercase tracking-[0.15em] flex items-center justify-center gap-2 hover:bg-amber-400 disabled:opacity-50">
                  <Plus className="w-4 h-4" /> {creating ? "Creazione..." : "Nuovo preventivo"}
                </button>
              </form>
              {createError && <p role="alert" className="text-sm text-red-300 border border-red-500/30 bg-red-500/10 px-4 py-3">{createError}</p>}
              {deleteError && <p role="alert" className="text-sm text-red-300 border border-red-500/30 bg-red-500/10 px-4 py-3">{deleteError}</p>}

              <div className="flex gap-2 flex-wrap">
                {(["all", "in_corso", "confermata", "persa"] as const).map((f) => (
                  <button key={f} onClick={() => setFilter(f)} className={`px-4 h-9 text-xs uppercase tracking-[0.2em] border ${filter === f ? "bg-white text-black border-white" : "border-white/15 text-stone-400 hover:text-white"}`}>
                    {f === "all" ? "Tutte" : statusLabel[f]}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="h-px w-24 bg-amber-500/60 animate-pulse mx-auto my-20" />
              ) : visible.length === 0 ? (
                <p className="text-stone-500 text-center py-20 border border-dashed border-white/10">Nessuna trattativa</p>
              ) : (
                <div className="divide-y divide-white/10 border-y border-white/10">
                  {visible.map(({ q, status, total }) => (
                    <div key={q.id} className="py-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
                      <div className="flex-1 min-w-0">
                        <div className="font-serif text-lg">{q.client.partner_one} & {q.client.partner_two}</div>
                        <div className="text-xs text-stone-500 mt-1">
                          {q.client.event_date ?? "Data da definire"} · {q.client.venue ?? "Location da definire"} · {q.client.language.toUpperCase()}
                        </div>
                      </div>
                      {q.payment_notified_at && status !== "confermata" && (
                        <span className="flex items-center gap-1.5 text-xs text-amber-400"><BellRing className="w-4 h-4" /> Pagamento segnalato ({q.payment_method})</span>
                      )}
                      <span className={`text-[10px] uppercase tracking-[0.2em] border px-3 py-1 w-fit ${statusClass[status]}`}>{statusLabel[status]}</span>
                      <span className="tabular-nums text-stone-300 w-28">{euro(total)}</span>
                      <div className="flex gap-2">
                        <button onClick={() => copyLink(q.slug)} className="h-9 px-3 border border-white/15 text-xs flex items-center gap-1.5 hover:border-amber-500/60">
                          <Copy className="w-3.5 h-3.5" /> {copied === q.slug ? "Copiato" : "Link"}
                        </button>
                        <a href={"/preventivo/" + q.slug} target="_blank" rel="noopener noreferrer" aria-label="Anteprima" className="h-9 px-3 border border-white/15 flex items-center hover:border-white/40"><ExternalLink className="w-3.5 h-3.5" /></a>
                        <Link href={"/admin/preventivi/" + q.id} className="h-9 px-4 bg-white/10 text-xs uppercase tracking-[0.15em] flex items-center hover:bg-white/20">Apri</Link>
                        <button onClick={() => setToDelete(q)} aria-label={"Elimina " + q.client.partner_one + " e " + q.client.partner_two} className="h-9 px-3 border border-red-500/30 text-red-300 flex items-center hover:bg-red-500/10">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <DeleteDialog target={toDelete} busy={deleting} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
