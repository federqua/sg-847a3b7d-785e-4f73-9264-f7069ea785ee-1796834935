---
title: Journal rich text editor
status: done
priority: high
type: feature
tags: [journal, admin, editor]
created_by: agent
created_at: 2026-06-25T23:34:06Z
position: 3
---
## Notes
Espandere l'editor Journal con formattazione inline nel blocco Testo e con nuovi blocchi strutturali. La toolbar floating deve comparire solo su selezione testo e applicare strong/em o rimuovere la formattazione senza librerie esterne. Il contenuto va salvato come HTML e renderizzato correttamente nel frontend, preservando il valore SEO dei titoli.

## Checklist
- [x] Sostituire il parser markdown del blocco Testo con rendering HTML sicuro per grassetto e corsivo
- [x] Aggiungere toolbar floating sopra la selezione con azioni grassetto, corsivo e rimozione formattazione
- [x] Salvare il contenuto del blocco Testo come HTML nel payload dell'articolo
- [x] Aggiungere il blocco Titolo con campo singola riga e rendering H2 editoriale
- [x] Aggiornare il frontend Journal per renderizzare correttamente i nuovi blocchi Testo e Titolo
- [x] Mantenere preview chiara nell'editor senza popup di sistema

## Acceptance
Selezionando testo nel blocco Testo appare una toolbar floating con grassetto, corsivo e reset.
Il contenuto formattato viene salvato e riaperto mantenendo la formattazione inline.
Il nuovo blocco Titolo compare correttamente nel frontend come vero H2.