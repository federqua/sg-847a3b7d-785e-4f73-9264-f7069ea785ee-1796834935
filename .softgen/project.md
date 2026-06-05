---
title: Federico Quagliuolo - Wedding Photographer Portfolio
created_at: 2026-06-05T14:18:00Z
---

## Vision

Portfolio elegante e professionale per Federico Quagliuolo, fotografo di matrimoni specializzato in reportage spontaneo e storytelling emozionale. Il sito deve trasmettere lusso, autenticità e competenza, posizionandosi come punto di riferimento per coppie in Campania (Avellino, Napoli, Caserta, Salerno, Benevento) e location premium (Amalfi, Capri).

**Target audience:** Sposi 25-40 anni, budget medio-alto, cercano qualità artistica e approccio non convenzionale.

## Design

**Art Direction:** "Invisibile & Lussuoso" - Design minimalista che mette le immagini al centro. Tipografia elegante, spazi bianchi generosi, transizioni fluide.

**Palette colori:**
- --primary: 28 95% 44% (amber/gold - accenti premium)
- --background: 0 0% 4% (near-black #0a0a0a - eleganza cinematografica)
- --foreground: 0 0% 100% (white - contrasto massimo)
- --accent: 28 95% 44% (amber hover/CTA)
- --muted: 30 10% 25% (stone - testi secondari)

**Tipografia:**
- Heading: Font serif elegante (attuale: font-serif di Tailwind)
- Body: Sans-serif moderno e leggibile
- Tracking: Largo per heading (tracking-[0.3em]), normale per body

**Stile:**
- Near-black background per impatto cinematografico
- Amber accents per CTA e highlights
- Generous whitespace per respiro visivo
- Subtle animations (fade-in, scale-on-hover)
- Mobile-first responsive

## Features

### Core Pages
- **Homepage**: Hero impattante con video/immagine full-screen, portfolio highlights, CTA contatti
- **Chi sono**: Storytelling personale, filosofia professionale, awards/recensioni
- **Portfolio**: Gallerie masonry eleganti, filtri per categoria (matrimoni, eventi, proposal)
- **Film**: Video showcase con player custom, trailer matrimoni
- **Event**: Sezione eventi privati (18 anni, feste, corporate)
- **Contatti**: Form minimal, info contatto, mappa, WhatsApp CTA
- **Prenotazione**: Form dettagliato per conferma matrimonio con box pagamenti (PayPal, Revolut, IBAN)
- **Journal**: Blog SEO con articoli multilingua (IT/EN)
- **Guida Album**: Pagina dedicata showcase prodotti album

### Blog SEO & AI Automation
- **Semi-automazione AI (Mammouth)**: Utente inserisce titolo → AI genera articolo completo + traduzione EN
- **Prompt engineering anti-AI**: Regole rigorose per evitare artefatti AI (frasi ad effetto, "non...ma", conclusioni, liste eccessive)
- **Stile narrativo ed esperienziale**: Aperture con aneddoti concreti, dettagli specifici, voce in prima persona
- **SEO avanzato**: Sitemap dinamica, Schema.org markup, hreflang tags, meta ottimizzati
- **Multilingua**: Sistema completo IT/EN con switch lingua e URL localizzati
- **Piano editoriale**: 15+ articoli strategici per keyword target (geografiche + tematiche)
- **Analytics**: Dashboard visualizzazioni, engagement, keyword ranking

### Admin Area
- **Gestione Portfolio**: Upload foto, creazione gallerie, organizzazione per categorie
- **Gestione Blog**: Editor minimal con AI automation, preview side-by-side IT/EN
- **Media Library**: Upload e gestione immagini/video con Supabase Storage
- **Analytics**: Visualizzazioni articoli, performance SEO

### Technical Stack
- Next.js 15 (Pages Router)
- TypeScript
- Tailwind CSS
- Framer Motion (animazioni)
- Supabase (database, auth, storage, edge functions)
- Mammouth API (generazione contenuti AI con prompt engineering anti-AI)
- Resend (email notifications)

### SEO Strategy
**Keyword target:**
- Geografiche: fotografo matrimonio [avellino|napoli|caserta|salerno|benevento]
- Stile: fotografo matrimonio [spontaneo|reportage], consegna veloce
- Servizi: polaroid stampa matrimonio, servizio stampa foto matrimonio
- Eventi: fotografo 18 anni caserta, eventi privati napoli
- Premium: fotografo proposal [amalfi|capri|napoli]
- Guida: migliori fotografi matrimonio, quale fotografo scegliere

**Implementation:**
- Sitemap.xml automatica
- Schema.org Article/Organization/LocalBusiness
- Hreflang tags IT/EN
- Canonical URLs
- Open Graph + Twitter Cards
- Internal linking strategico