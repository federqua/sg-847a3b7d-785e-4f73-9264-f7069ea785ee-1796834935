---
title: Journal publishing rewrite
status: in_progress
priority: urgent
type: bug
tags: [journal, admin, supabase, translation]
created_by: agent
created_at: 2026-06-25T23:08:18Z
position: 1
---
## Notes
Riscrittura strutturale del flusso di pubblicazione Journal per eliminare i doppi record IT/EN, i conflitti di slug e la fragilità del publish automatico. Il nuovo modello salva un solo articolo per record: il publish crea/aggiorna solo la versione italiana, mentre la traduzione inglese viene salvata nello stesso record nei campi EN già presenti. Obiettivo immediato: sbloccare la pubblicazione senza popup e con messaggi chiari in UI.

## Checklist
- [x] Definire il nuovo modello single-record per il Journal admin
- [x] Separare pubblicazione IT e generazione EN nel pannello admin
- [x] Evitare la creazione automatica di un secondo record EN durante il publish
- [x] Aggiungere gestione slug univoci prima di create/update
- [x] Convertire il bottone retrofit EN per aggiornare lo stesso record
- [x] Adeguare le pagine pubbliche Journal EN al nuovo modello single-record
- [x] Adeguare eventuali query SEO/sitemap ancora basate su linked_article_id
- [ ] Validare end-to-end il nuovo flusso publish + traduzione EN

## Acceptance
La pubblicazione di un articolo non crea più un secondo record e non fallisce per slug duplicati.
La traduzione inglese può essere generata con un’azione separata e aggiorna lo stesso articolo.
L’admin mostra solo messaggi inline di successo o errore, senza popup di sistema.