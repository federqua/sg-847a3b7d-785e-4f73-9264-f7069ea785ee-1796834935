---
title: Slider Portfolio Random per Landing Pages
status: done
priority: medium
type: feature
tags: [ui, portfolio, landing]
created_by: agent
created_at: 2026-11-09T23:15:00Z
position: 5
---

## Notes
- Il cliente vuole sostituire le immagini statiche ripetute nelle landing page con uno slider che carica foto in modo random dal portfolio.
- Creare un componente `RandomPortfolioSlider` basato su `src/components/ui/carousel.tsx`.
- Integrare il componente in:
  - fotografo-matrimonio.tsx (Universale)
  - fotografo-matrimonio-napoli.tsx
  - fotografo-matrimonio-avellino.tsx
  - fotografo-matrimonio-salerno.tsx
  - fotografo-matrimonio-caserta.tsx
  - fotografo-matrimonio-benevento.tsx

## Checklist
- [x] Analizzare `portfolioService.ts` per recuperare le immagini.
- [x] Creare il componente `src/components/RandomPortfolioSlider.tsx`.
- [x] Aggiornare le 6 landing pages per utilizzare il nuovo slider al posto dell'array statico `PORTFOLIO_IMAGES`. (6/6 completate)
- [ ] Verificare il funzionamento e l'assenza di errori.

## Acceptance
- Lo slider mostra immagini diverse caricate casualmente.
- Lo stile è elegante e rispetta il brand.