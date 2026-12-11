import { PRESET_KEYS, QUOTE_PRESETS } from "@/lib/quotePresets";
import { Check, Plus, Trash2 } from "lucide-react";
import type { AddonDraft } from "@/services/quoteService";

const input = "h-11 bg-white/5 border border-white/10 px-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-500/60 w-full";
const euro = (v: number) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

interface Props {
  presetKeys: string[];
  onPresetKeys: (keys: string[]) => void;
  packagePrice: number;
  onPackagePrice: (v: number) => void;
  addons: AddonDraft[];
  onAddons: (a: AddonDraft[]) => void;
}

export function QuoteQuickServices({ presetKeys, onPresetKeys, packagePrice, onPackagePrice, addons, onAddons }: Props) {
  const toggle = (key: string) =>
    onPresetKeys(presetKeys.includes(key) ? presetKeys.filter((k) => k !== key) : PRESET_KEYS.filter((k) => k === key || presetKeys.includes(k)));

  const patch = (i: number, p: Partial<AddonDraft>) => onAddons(addons.map((a, idx) => (idx === i ? { ...a, ...p } : a)));

  return (
    <div className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_280px] items-start">
        <fieldset>
          <legend className="text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-3">Cosa include la proposta</legend>
          <div className="grid sm:grid-cols-2 gap-px bg-white/10 border border-white/10">
            {QUOTE_PRESETS.map((p) => {
              const on = presetKeys.includes(p.key);
              return (
                <label key={p.key} className={`bg-[#0a0a0a] p-4 flex items-start gap-3 cursor-pointer transition-colors ${on ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"}`}>
                  <input type="checkbox" className="sr-only peer" checked={on} onChange={() => toggle(p.key)} />
                  <span className={`mt-0.5 h-5 w-5 shrink-0 border flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-amber-500 ${on ? "bg-amber-500 border-amber-500" : "border-white/30"}`}>
                    {on && <Check className="w-3.5 h-3.5 text-black" strokeWidth={3} />}
                  </span>
                  <span className="text-sm leading-snug">{p.name_it}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <label className="block">
          <span className="block text-[10px] uppercase tracking-[0.25em] text-stone-500 mb-3">Prezzo finale (€)</span>
          <input
            className={input + " !h-16 text-2xl font-serif tabular-nums"}
            type="number"
            min={0}
            inputMode="decimal"
            value={packagePrice || ""}
            placeholder="0"
            onChange={(e) => onPackagePrice(Number(e.target.value))}
          />
          <span className="block text-xs text-stone-500 mt-2">Totale proposto alla coppia: {euro(packagePrice || 0)} (+ eventuali add-on scelti).</span>
        </label>
      </div>

      <div>
        <h3 className="font-serif text-xl mb-1">Add-on facoltativi</h3>
        <p className="text-xs text-stone-500 mb-4">Opzionali: la coppia può aggiungerli (se "Servizi modificabili" è attivo) e il prezzo si somma al finale.</p>
        <div className="space-y-3">
          {addons.map((a, i) => (
            <div key={a.id ?? "new-" + i} className="grid gap-3 grid-cols-12 items-center">
              <input className={input + " col-span-12 sm:col-span-5"} placeholder="Nome (IT)" aria-label="Nome add-on IT" value={a.name_it} onChange={(e) => patch(i, { name_it: e.target.value })} />
              <input className={input + " col-span-12 sm:col-span-4"} placeholder="Name (EN, opzionale)" aria-label="Nome add-on EN" value={a.name_en} onChange={(e) => patch(i, { name_en: e.target.value })} />
              <input className={input + " col-span-9 sm:col-span-2"} type="number" min={0} placeholder="Prezzo" aria-label="Prezzo add-on" value={a.price || ""} onChange={(e) => patch(i, { price: Number(e.target.value) })} />
              <button type="button" onClick={() => onAddons(addons.filter((_, idx) => idx !== i))} aria-label="Rimuovi add-on" className="col-span-3 sm:col-span-1 text-red-300 hover:text-red-200 flex justify-center">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => onAddons([...addons, { name_it: "", name_en: "", price: 0 }])} className="mt-4 h-10 px-4 border border-white/15 text-xs flex items-center gap-2 hover:border-amber-500/60">
          <Plus className="w-4 h-4" /> Aggiungi add-on
        </button>
      </div>
    </div>
  );
}
