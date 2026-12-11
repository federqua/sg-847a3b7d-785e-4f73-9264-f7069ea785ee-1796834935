import { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { deleteCollaborator, upsertCollaborator, type QuoteCollaborator } from "@/services/quoteService";

const input = "h-10 bg-white/5 border border-white/10 px-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-500/60 w-full";
const euro = (v: number) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

interface Props {
  quoteId: string;
  collaborators: QuoteCollaborator[];
  revenue: number;
  onChange: () => void;
}

export function QuoteTeamBudget({ quoteId, collaborators, revenue, onChange }: Props) {
  const [team, setTeam] = useState<Partial<QuoteCollaborator>[]>(collaborators);
  const patchTeam = (i: number, p: Partial<QuoteCollaborator>) => setTeam(team.map((it, idx) => (idx === i ? { ...it, ...p } : it)));

  const save = async () => {
    await Promise.all(team.filter((c) => c.role).map((c) => upsertCollaborator({ ...c, quote_id: quoteId })));
    onChange();
  };

  const remove = async (i: number) => {
    const id = team[i].id;
    if (id) await deleteCollaborator(id);
    setTeam(team.filter((_, idx) => idx !== i));
  };

  const totalBudget = team.reduce((a, c) => a + Number(c.budget ?? 0), 0);

  return (
    <div className="space-y-5">
      <p className="text-xs text-stone-500">Non visibile alla coppia. Serve a calcolare il margine nella dashboard.</p>
      <div className="space-y-3">
        {team.map((c, i) => (
          <div key={c.id ?? "c-" + i} className="grid gap-3 grid-cols-12 items-center">
            <input className={input + " col-span-12 sm:col-span-4"} placeholder="Ruolo (es. Videomaker)" value={c.role ?? ""} onChange={(e) => patchTeam(i, { role: e.target.value })} />
            <input className={input + " col-span-7 sm:col-span-4"} placeholder="Nome" value={c.name ?? ""} onChange={(e) => patchTeam(i, { name: e.target.value })} />
            <input className={input + " col-span-4 sm:col-span-3"} type="number" placeholder="Budget" value={c.budget ?? 0} onChange={(e) => patchTeam(i, { budget: Number(e.target.value) })} />
            <button onClick={() => remove(i)} aria-label="Rimuovi collaboratore" className="col-span-1 text-red-300 hover:text-red-200"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => setTeam([...team, { role: "", name: "", budget: 0 }])} className="h-10 px-4 border border-white/15 text-xs flex items-center gap-2 hover:border-amber-500/60">
          <Plus className="w-4 h-4" /> Aggiungi collaboratore
        </button>
        <button onClick={save} className="h-10 px-4 bg-white/10 text-xs flex items-center gap-2 hover:bg-white/20">
          <Save className="w-4 h-4" /> Salva budget
        </button>
      </div>
      <div className="grid grid-cols-3 gap-px bg-white/10 border border-white/10 text-sm">
        <div className="bg-[#0a0a0a] p-4"><div className="text-[10px] uppercase tracking-[0.2em] text-stone-500">Prezzo finale</div><div className="tabular-nums mt-1">{euro(revenue)}</div></div>
        <div className="bg-[#0a0a0a] p-4"><div className="text-[10px] uppercase tracking-[0.2em] text-stone-500">Budget team</div><div className="tabular-nums mt-1">{euro(totalBudget)}</div></div>
        <div className="bg-[#0a0a0a] p-4"><div className="text-[10px] uppercase tracking-[0.2em] text-stone-500">Margine</div><div className="tabular-nums mt-1 text-amber-400">{euro(revenue - totalBudget)}</div></div>
      </div>
    </div>
  );
}
