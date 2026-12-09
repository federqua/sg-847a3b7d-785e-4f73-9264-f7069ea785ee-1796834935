import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, Copy, ExternalLink, Plus, BellRing } from "lucide-react";
import { getCurrentUser } from "@/services/authService";
import {
  computeTotal,
  createQuote,
  effectiveStatus,
  initialSelection,
  listQuotes,
  type QuoteLang,
  type QuoteStatus,
  type QuoteWithRelations,
} from "@/services/quoteService";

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
  return computeTotal(q.services ?? [], initialSelection(q.services ?? [], q.selected_service_ids));
}

export default function QuotesAdmin() {
  const router = useRouter();
  const [quotes, setQuotes] = useState<QuoteWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<QuoteStatus | "all">("all");
  const [form, setForm] = useState({ partner_one: "", partner_two: "", language: "it" as QuoteLang });
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    getCurrentUser().then((u) => {
      if (!u) {
        router.push("/login");
        return;
      }
      listQuotes().then((q) => {
        setQuotes(q);
        setLoading(false);
      });
    });
  }, [router]);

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
    if (!form.partner_one || !form.partner_two) return;
    setCreating(true);
    const id = await createQuote(form);
    setCreating(false);
    if (id) router.push("/admin/preventivi/" + id);
  };

  const copyLink = (slug: string) => {
    navigator.clipboard.writeText(window.location.origin + "/preventivo/" + slug);
    setCopied(slug);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <>
      <Head>
        <title>Preventivi | Admin</title>
      </Head>
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <header className="border-b border-white/10 sticky top-0 z-40 bg-black/60 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-5 py-4 flex items-center gap-4">
            <Link href="/admin" className="p-2 hover:bg-white/10"><ArrowLeft className="w-5 h-5" /></Link>
            <div>
              <h1 className="text-xl font-serif">Preventivi & Trattative</h1>
              <p className="text-xs text-stone-400">Link unici post-call, stato e conversioni</p>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-5 py-10 space-y-10">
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

          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3 border border-white/10 p-5">
            <input className={input + " flex-1"} placeholder="Sposa/o 1" value={form.partner_one} onChange={(e) => setForm({ ...form, partner_one: e.target.value })} />
            <input className={input + " flex-1"} placeholder="Sposa/o 2" value={form.partner_two} onChange={(e) => setForm({ ...form, partner_two: e.target.value })} />
            <select className={input} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as QuoteLang })}>
              <option value="it">Italiano</option>
              <option value="en">English</option>
            </select>
            <button disabled={creating} className="h-11 px-6 bg-amber-500 text-black text-sm uppercase tracking-[0.15em] flex items-center justify-center gap-2 hover:bg-amber-400 disabled:opacity-50">
              <Plus className="w-4 h-4" /> Nuovo preventivo
            </button>
          </form>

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
                    <a href={"/preventivo/" + q.slug} target="_blank" rel="noopener noreferrer" className="h-9 px-3 border border-white/15 flex items-center hover:border-white/40"><ExternalLink className="w-3.5 h-3.5" /></a>
                    <Link href={"/admin/preventivi/" + q.id} className="h-9 px-4 bg-white/10 text-xs uppercase tracking-[0.15em] flex items-center hover:bg-white/20">Apri</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}