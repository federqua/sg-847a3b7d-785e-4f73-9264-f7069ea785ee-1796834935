---
title: Preventivatore - Database e CRM Admin
status: in_progress
priority: urgent
type: feature
tags: [preventivatore, crm, supabase, admin]
created_by: agent
created_at: 2026-12-08T21:12:00Z
position: 8
---

## Notes
Preventivatore con link unico per coppia, creato post-call dall'admin. Nessun contenuto hardcodato: immagini, testi, audio, servizi e prezzi vivono su Supabase.
Tabelle: quote_clients (sposi, lingua it/en, data evento, stato trattativa in_corso/persa/confermata, override manuale), quotes (slug univoco, moduli on/off, caparra default 1000, scadenza 72h, servizi personalizzabili, budget collaboratori), quote_services (nome IT/EN, prezzo, incluso, opzionale/fisso, ordine), quote_media (foto gallery_1/gallery_2, ordine), quote_audio_library (tracce condivise).
Accesso pubblico in lettura tramite slug; scrittura solo admin autenticato. Le scelte servizi del cliente vengono salvate via API route.
Stato "persa" calcolato alla scadenza del timer, con override manuale da admin.

## Checklist
- [ ] Migrazione SQL: tabelle clienti, preventivi, servizi, media, libreria audio con RLS
- [ ] Bucket storage per foto e audio preventivi
- [ ] Service layer quoteService.ts (CRUD, upload, riordino, calcolo stato)
- [ ] Pagina /admin/preventivi: lista trattative con stato, filtri e KPI (conversione, revenue, budget)
- [ ] Editor preventivo: dati sposi, lettera, esigenze, moduli on/off, caparra, servizi con prezzi IT/EN
- [ ] Gestione gallerie I e II: upload, sostituzione, riordino per singolo preventivo
- [ ] Libreria audio: upload tracce e selezione per preventivo
- [ ] Budget interni collaboratori (videomaker, secondo scatto) con margine
- [ ] Copia link unico e cambio stato manuale

## Acceptance
- L'admin crea un preventivo, carica foto e audio, e ottiene un link copiabile.
- La dashboard mostra stato, tasso di conversione e revenue confermata.