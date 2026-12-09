import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import {
  deleteCollaborator,
  deleteService,
  upsertCollaborator,
  upsertService,
  type QuoteCollaborator,
  type QuoteServiceItem,
} from "@/services/quoteService";

const input = "h-10 bg-white/5 border border-white/10 px-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-500/60 w-full";
const euro = (v: number) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

interface Props {
  quoteId: string;
  services: QuoteServiceItem[];
  collaborators: QuoteCollaborator[];
  onChange: () => void;
}

export function QuoteLineItems({ quoteId, services, collaborators, onChange }: Props) {
  const [items, setItems] = useState<Partial<QuoteServiceItem>[]>(services);
  const [team, setTeam] = useState<Partial<QuoteCollaborator>[]>(collaborators);

  const patchItem = (i: number, p: Partial<QuoteServiceItem>) => setItems(items.map((it, idx) => (idx === i ? { ...it, ...p } : it)));
  const patchTeam = (i: number, p: Partial<QuoteCollaborator>) => setTeam(team.map((it, idx) => (idx === i ? { ...it, ...p } : it)));

  const saveAll = async () => {
    await Promise.all(items.filter((s) => s.name_it).map((s, i) => upsertService({ ...s, quote_id: quoteId, sort_order: i })));
    await Promise.all(team.filter((c) => c.role).map((c) => upsertCollaborator({ ...c, quote_id: quoteId })));
    onChange();
  };

  const removeItem = async (i: number) => {
    const id = items[i].id;
    if (id) await deleteService(id);
    setItems(items.filter((_, idx) => idx !== i));
  };

  const removeTeam = async (i: number) => {
    const id = team[i].id;
    if (id) await deleteCollaborator(id);
    setTeam(team.filter((_, idx) => idx !== i));
  };

  const totalServices = items.filter((s) => s.included).reduce((a, s) => a + Number(s.price ?? 0), 0);
  const totalBudget = team.reduce((a, c) => a + Number(c.budget ?? 0), 0);

  return (
    <div className="space-y-12">
      <section>
        <h2 className="font-serif text-2xl mb-2">Servizi e prezzi</h2>
        <p className="text-xs text-stone-500 mb-6">"Facoltativo" = la coppia può spuntarlo (se la personalizzazione è attiva). "Incluso" = selezionato di default.</p>
        <div className="space-y-4">
          {items.map((s, i) => (
            <div key={s.id ?? "new-" + i} className="border border-white/10 p-4 grid gap-3 md:grid-cols-12">
              <input className={input + " md:col-span-4"} placeholder="Nome IT" value={s.name_it ?? ""} onChange={(e) => patchItem(i, { name_it: e.target.value })} />
              <input className={input + " md:col-span-4"} placeholder="Name EN" value={s.name_en ?? ""} onChange={(e) => patchItem(i, { name_en: e.target.value })} />
              <input className={input + " md:col-span-2"} type="number" placeholder="Prezzo" value={s.price ?? 0} onChange={(e) => patchItem(i, { price: Number(e.target.value) })} />
              <div className="md:col-span-2 flex items-center justify-end gap-3 text-xs text-stone-300">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={Boolean(s.included)} onChange={(e) => patchItem(i, { included: e.target.checked })} /> Incluso</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={Boolean(s.optional)} onChange={(e) => patchItem(i, { optional: e.target.checked })} /> Facolt.</label>
                <button onClick={() => removeItem(i)} className="text-red-300 hover:text-red-200"><Trash2 className="w-4 h-4" /></button>
              </div>
              <input className={input + " md:col-span-6"} placeholder="Descrizione IT" value={s.description_it ?? ""} onChange={(e) => patchItem(i, { description_it: e.target.value })} />
              <input className={input + " md:col-span-6"} placeholder="Description EN" value={s.description_en ?? ""} onChange={(e) => patchItem(i, { description_en: e.target.value })} />
            </div>
          ))}
        </div>
        <button onClick={() => setItems([...items, { name_it: "", name_en: "", price: 0, included: true, optional: false }])} className="mt-4 h-10 px-4 border border-white/15 text-xs flex items-center gap-2 hover:border-amber-500/60">
          <Plus className="w-4 h-4" /> Aggiungi servizio
        </button>
      </section>

      <section>
        <h2 className="font-serif text-2xl mb-2">Budget interni collaboratori</h2>
        <p className="text-xs text-stone-500 mb-6">Non visibile alla coppia.</p>
        <div className="space-y-3">
          {team.map((c, i) => (
            <div key={c.id ?? "c-" + i} className="grid gap-3 grid-cols-12 items-center">
              <input className={input + " col-span-12 sm:col-span-4"} placeholder="Ruolo (es. Videomaker)" value={c.role ?? ""} onChange={(e) => patchTeam(i, { role: e.target.value })} />
              <input className={input + " col-span-7 sm:col-span-4"} placeholder="Nome" value={c.name ?? ""} onChange={(e) => patchTeam(i, { name: e.target.value })} />
              <input className={input + " col-span-4 sm:col-span-3"} type="number" placeholder="Budget" value={c.budget ?? 0} onChange={(e) => patchTeam(i, { budget: Number(e.target.value) })} />
              <button onClick={() => removeTeam(i)} className="col-span-1 text-red-300 hover:text-red-200"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <button onClick={() => setTeam([...team, { role: "", name: "", budget: 0 }])} className="mt-4 h-10 px-4 border border-white/15 text-xs flex items-center gap-2 hover:border-amber-500/60">
          <Plus className="w-4 h-4" /> Aggiungi collaboratore
        </button>
        <div className="mt-6 grid grid-cols-3 gap-px bg-white/10 border border-white/10 text-sm">
          <div className="bg-[#0a0a0a] p-4"><div className="text-[10px] uppercase tracking-[0.2em] text-stone-500">Servizi inclusi</div><div className="tabular-nums mt-1">{euro(totalServices)}</div></div>
          <div className="bg-[#0a0a0a] p-4"><div className="text-[10px] uppercase tracking-[0.2em] text-stone-500">Budget team</div><div className="tabular-nums mt-1">{euro(totalBudget)}</div></div>
          <div className="bg-[#0a0a0a] p-4"><div className="text-[10px] uppercase tracking-[0.2em] text-stone-500">Margine</div><div className="tabular-nums mt-1 text-amber-400">{euro(totalServices - totalBudget)}</div></div>
        </div>
      </section>

      <button onClick={saveAll} className="h-11 px-6 bg-amber-500 text-black text-sm uppercase tracking-[0.15em] flex items-center gap-2 hover:bg-amber-400">
        <Save className="w-4 h-4" /> Salva servizi e budget
      </button>
    </div>
  );
}