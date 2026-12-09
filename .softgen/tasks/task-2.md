---
title: Journal categories and frontend tabs
status: done
priority: high
type: feature
tags: [journal, frontend, categories]
created_by: agent
created_at: 2026-06-25T23:34:06Z
position: 2
---
## Notes
Riorganizzare il Journal pubblico attorno a due categorie principali: Storie e Guide. La vista iniziale deve mostrare sempre Storie come contenuto editoriale principale, con tab visibili in alto al posto del vecchio filtro. Le card Storie devono avere una gerarchia editoriale prominente; le Guide un layout più compatto e secondario. In homepage eventuali anteprime Journal devono mostrare solo articoli Storia. Gli articoli legacy in categoria "consigli" vanno riallineati a "guide".

## Checklist
- [x] Mappare le categorie legacy del Journal al nuovo sistema Storie/Guide
- [x] Sostituire il filtro frontend di /journal con due tab visibili Storie e Guide
- [x] Rendere Storie la vista di default e nascondere Guide dalla vista iniziale
- [x] Differenziare il layout delle card Storie e Guide nella pagina /journal
- [x] Allineare l'editor admin alla scelta categoria Storia/Guida
- [x] Mostrare in homepage solo articoli Journal di categoria Storia
- [x] Aggiornare eventuali etichette/filter EN del Journal coerenti col nuovo sistema

## Acceptance
Aprendo /journal si vedono subito le tab Storie e Guide e la vista iniziale mostra solo Storie.
Le card Storie e Guide hanno due trattamenti visivi distinti e riconoscibili.
L'admin consente di assegnare solo Storia o Guida e gli articoli legacy "Consigli" risultano riallineati.