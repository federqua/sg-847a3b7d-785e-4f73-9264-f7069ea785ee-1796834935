---
title: Blog SEO Avanzato
status: todo
priority: high
type: feature
tags: [blog, seo, sitemap, schema]
created_by: agent
created_at: 2026-06-05T14:16:00Z
position: 2
---

## Notes

**Obiettivo:** Implementare ottimizzazioni SEO avanzate per massimizzare il posizionamento su Google delle keyword target.

**Componenti da implementare:**

1. **Sitemap dinamica automatica**
   - Generazione automatica sitemap.xml con tutti gli articoli pubblicati
   - Aggiornamento in tempo reale ad ogni pubblicazione/modifica
   - Supporto multilingua (URL IT e EN separati)
   - Includere anche pagine statiche (portfolio, film, contatti, ecc.)

2. **Schema.org markup (Dati strutturati)**
   - Article schema per ogni post blog
   - Organization schema per il sito
   - BreadcrumbList schema per navigazione
   - FAQ schema per articoli tipo "Quale fotografo scegliere"
   - LocalBusiness schema per posizionamento locale (Avellino, Napoli, ecc.)

3. **Ottimizzazioni on-page**
   - Meta robots dynamic (noindex per bozze, index per pubblicati)
   - Canonical URL corretti
   - Open Graph tags completi (Facebook, LinkedIn)
   - Twitter Card tags
   - Structured data testing validation

4. **Internal linking strategico**
   - Widget "Articoli correlati" basato su categorie/tags
   - Link automatici a pagine portfolio da articoli con keyword specifiche
   - Breadcrumb navigation

5. **Performance SEO**
   - Lazy loading immagini
   - WebP format con fallback
   - Image optimization (next/image)
   - Core Web Vitals optimization

**Keyword targeting strategico:**
- Creare category pages ottimizzate per keyword geografiche
- Tag pages per keyword tematiche (reportage, spontaneo, consegna veloce)
- Landing pages dedicate per servizi specifici (proposal, 18 anni, eventi privati)

## Checklist

- [ ] Creare API route per sitemap.xml dinamica (/api/sitemap)
- [ ] Implementare generazione automatica sitemap con tutti gli URL pubblicati (IT + EN)
- [ ] Aggiungere Schema.org Article markup in tutte le pagine articolo
- [ ] Aggiungere Schema.org Organization markup nel layout principale
- [ ] Implementare BreadcrumbList schema per navigazione
- [ ] Aggiungere FAQ schema per articoli tipo guida
- [ ] Aggiungere LocalBusiness schema con dati Federico Quagliuolo
- [ ] Implementare widget "Articoli correlati" basato su categorie/tags
- [ ] Creare sistema di tag per articoli e pagine tag ottimizzate
- [ ] Aggiungere meta robots dynamic (noindex per bozze)
- [ ] Implementare Open Graph e Twitter Card tags completi
- [ ] Ottimizzare immagini con next/image e WebP
- [ ] Creare pagine category dedicate per keyword geografiche (Avellino, Napoli, ecc.)
- [ ] Testare structured data con Google Rich Results Test
- [ ] Validare sitemap con Google Search Console

## Acceptance

1. ✅ Sitemap.xml si aggiorna automaticamente ad ogni pubblicazione
2. ✅ Tutti gli articoli hanno Schema.org markup validato
3. ✅ Google Search Console mostra zero errori structured data
4. ✅ Pagine category esistono per tutte le province della Campania
5. ✅ Core Web Vitals >90 su mobile e desktop