---
title: Pagina preventivo pubblica
status: todo
priority: high
type: feature
tags: [preventivatore, frontend, mobile]
created_by: agent
created_at: 2026-12-08T21:12:00Z
position: 9
---

## Notes
Route /preventivo/[slug]. Stile del sito: near-black, accenti amber, serif con tracking largo, molto spazio. Mobile-first, una mano.
Sezioni in ordine: header con logo e musica attivabile, lettera personale, galleria I, esigenze emerse in call, galleria II a scorrimento orizzontale, preventivo dinamico, caparra, countdown 72h, checkout.
Selettore lingua IT/EN sulla pagina, default dalla lingua del cliente.

## Checklist
- [ ] Header con logo, switch IT/EN e pulsante musica (play/pausa con fade)
- [ ] Lettera personalizzata con reveal al scroll (solo se modulo attivo)
- [ ] Galleria I editoriale con immagini lazy e lightbox
- [ ] Sezione esigenze emerse in call
- [ ] Galleria II slider orizzontale touch con snap
- [ ] Preventivo: servizi spuntabili se abilitato, prezzo animato al ricalcolo
- [ ] Stato scaduto/confermato con messaggi dedicati

## Acceptance
- Aprendo il link su mobile si scorre tutto il racconto e deselezionando un servizio il totale si aggiorna con animazione.