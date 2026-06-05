---
title: Blog AI Semi-Automazione
status: in_progress
priority: high
type: feature
tags: [blog, ai, automation, seo, mammouth]
created_by: agent
created_at: 2026-06-05T14:15:00Z
position: 1
---

## Notes

**Obiettivo:** Creare un sistema di semi-automazione per il blog dove l'utente inserisce solo il titolo e l'AI (Mammouth API) genera automaticamente:
- Contenuto completo dell'articolo (bozza in italiano)
- Slug ottimizzato
- Meta title e description
- Excerpt/riassunto
- Traduzione completa in inglese
- Keyword correlate

**Workflow utente:**
1. Utente inserisce il **titolo** (es. "Fotografo matrimonio Avellino")
2. Utente clicca "Genera con AI"
3. Sistema genera automaticamente:
   - Articolo completo in italiano (1500-2000 parole)
   - Slug SEO-friendly
   - Meta tags
   - Excerpt
   - Traduzione inglese completa
4. Utente **revisiona e corregge** il testo generato
5. Utente pubblica (tutto rimane in bozza fino all'approvazione manuale)

**Integrazione Mammouth API:**
- Endpoint: https://api.mammouth.ai/v1/chat/completions (o equivalente)
- Modello consigliato: GPT-4 o Claude 3.5 Sonnet (verificare disponibilità)
- API Key: `MAMMOUTH_API_KEY` in Environment Variables
- Edge Function Supabase per chiamate sicure (non esporre key nel frontend)

---

## 🎯 PROMPT ENGINEERING - Regole Anti-AI

Il sistema di generazione deve produrre contenuti **indistinguibili da testi scritti da un umano**. Per ottenere questo risultato, il prompt di sistema deve imporre regole rigorose.

### ❌ COSA EVITARE (Artefatti AI riconoscibili)

**1. Frasi ad effetto e cliché:**
- "Il giorno più bello della vostra vita"
- "Magia e emozione"
- "Un sogno che diventa realtà"
- "Catturare l'essenza"
- "Raccontare la vostra storia d'amore"

**2. Costrutto "non... ma" (tipico AI):**
- ❌ "Non si tratta solo di foto, ma di emozioni"
- ❌ "Non è solo un servizio fotografico, ma un'esperienza"
- ✅ Alternativa: Frasi dirette senza opposizione forzata

**3. Paragrafi "Conclusioni" o riassuntivi:**
- ❌ "In conclusione, scegliere il fotografo giusto è fondamentale..."
- ❌ "Per riassumere, ecco i punti chiave..."
- ✅ Alternativa: Chiudere con un aneddoto, una domanda aperta, o un dettaglio concreto

**4. Liste puntate eccessive:**
- ❌ Elenchi numerati gratuiti (5 motivi per..., 10 consigli per...)
- ✅ Alternativa: Narrativa fluida, liste solo quando strettamente necessarie

**5. Aggettivi vuoti e superlativi:**
- ❌ "Incredibile", "straordinario", "unico", "indimenticabile", "magico"
- ✅ Alternativa: Descrizioni specifiche e concrete

**6. Domande retoriche:**
- ❌ "Cosa c'è di più bello che..."
- ❌ "Chi non vorrebbe..."
- ✅ Alternativa: Affermazioni dirette o narrazione

**7. Call-to-action forzati:**
- ❌ "Contattami subito per un preventivo gratuito!"
- ❌ "Non aspettare, prenota ora!"
- ✅ Alternativa: CTA naturali integrate nel flusso narrativo

**8. Aperture generiche:**
- ❌ "Scegliere il fotografo per il proprio matrimonio è una decisione importante..."
- ❌ "Il matrimonio è un giorno speciale..."
- ✅ Alternativa: Aprire con un aneddoto concreto, un dettaglio specifico, una scena

---

### ✅ COSA PRODURRE (Stile richiesto)

**1. Narrazione esperienziale:**
- Aprire con scene concrete e specifiche
- Usare dettagli sensoriali (luce, colori, suoni, luoghi)
- Raccontare aneddoti reali (anche inventati ma plausibili)
- Esempio: "Quel pomeriggio a Ravello pioveva da tre ore. Gli sposi avevano pianificato la cerimonia in giardino, ma alle 16:30 il cielo si è aperto..."

**2. Dettagli specifici e concreti:**
- Nomi di location reali (Villa Rufolo, Hotel Caruso, ecc.)
- Orari, date, stagioni
- Dettagli tecnici quando rilevanti (tipo di luce, attrezzatura)
- Esempio: "Ho scattato queste foto alle 18:47, durante la golden hour. La luce filtrava attraverso gli ulivi..."

**3. Voce in prima persona (quando appropriato):**
- "Quel giorno ho capito che..."
- "Dopo 8 anni di esperienza, ho imparato che..."
- "Mi ricordo ancora quando..."

**4. Ritmo naturale:**
- Frasi brevi alternate a frasi lunghe
- Pause naturali (punti, virgole, trattini)
- Evitare frasi troppo perfette o simmetriche

**5. Paragrafi conclusivi naturali:**
- Chiudere con un dettaglio, un aneddoto, una riflessione
- Mai riassumere ciò che si è già detto
- Mai usare "In conclusione" o "Per finire"
- Esempio: "Quando rivedo quelle foto, penso sempre a come la pioggia abbia reso tutto più autentico. A volte i piani B sono migliori dei piani A."

**6. CTA integrate naturalmente:**
- Invece di "Contattami!", scrivere: "Se state pianificando il vostro matrimonio ad Avellino e vi riconoscete in questo approccio, possiamo parlarne davanti a un caffè."
- Invece di "Prenota ora!", scrivere: "Il mio calendario si riempie velocemente, soprattutto per i matrimoni estivi. Se avete una data in mente, possiamo verificare la disponibilità."

---

## 📝 STRUTTURA ARTICOLO TIPO

**1. Apertura narrativa (200-300 parole)**
- Aneddoto concreto e specifico
- Scena dettagliata (luogo, tempo, atmosfera)
- Nessun introduzione generica

**2. Sviluppo tematico (1000-1200 parole)**
- Esperienza personale e professionale
- Consigli pratici basati su casi reali
- Dettagli tecnici quando rilevanti
- Transizioni fluide tra paragrafi

**3. Chiusura naturale (200-300 parole)**
- Riflessione personale
- Aneddoto conclusivo
- CTA naturale (se appropriata)
- NO riassunti, NO "conclusioni"

---

## 🎨 ESEMPI PRATICI

**Esempio 1: Articolo "Fotografo matrimonio Avellino"**

❌ **Apertura AI tipica (DA EVITARE):**
"Scegliere il fotografo per il proprio matrimonio ad Avellino è una decisione importante. Il giorno delle nozze è un momento unico che merita di essere immortalato da un professionista esperto..."

✅ **Apertura narrativa (CORRETTA):**
"L'ultima volta che ho fotografato un matrimonio ad Avellino, era un sabato di fine settembre. La cerimonia si teneva nella chiesa di San Modestino, quella con le vetrate colorate che filtrano la luce del pomeriggio in modo incredibile. La sposa, Giulia, mi aveva scritto sei mesi prima: 'Voglio foto vere, niente pose'. Quel giorno ho capito cosa intendeva."

---

**Esempio 2: Articolo "Fotografo matrimonio spontaneo"**

❌ **Costrutto "non... ma" (DA EVITARE):**
"La fotografia spontanea non è solo un modo di scattare, ma un approccio che permette di catturare le emozioni autentiche del vostro giorno speciale."

✅ **Narrazione diretta (CORRETTA):**
"La fotografia spontanea significa arrivare al matrimonio e osservare. Osservare come lo sposo si sistema la cravatta mentre aspetta. Osservare la madre della sposa che le accarezza i capelli prima di entrare in chiesa. Osservare gli amici che ridono durante l'aperitivo. Questi momenti accadono che tu lo voglia o no. Il mio lavoro è essere lì quando succedono."

---

**Esempio 3: Chiusura articolo**

❌ **Paragrafo "Conclusioni" (DA EVITARE):**
"In conclusione, scegliere un fotografo professionista per il matrimonio è fondamentale per preservare i ricordi del vostro giorno speciale. Ricordate di considerare l'esperienza, lo stile e la professionalità quando fate la vostra scelta."

✅ **Chiusura naturale (CORRETTA):**
"Dopo otto anni di matrimoni fotografati, ho imparato una cosa: le foto migliori sono quelle che non ho pianificato. Quelle che succedono quando gli sposi si dimenticano della mia presenza. È lì che la magia accade. Non quella finta da film, ma quella vera, imperfetta, umana."

---

## 🔧 IMPLEMENTAZIONE TECNICA

**Prompt di sistema per Mammouth API:**

Il prompt deve includere:
1. Identità: "Sei Federico Quagliuolo, fotografo di matrimoni con 8+ anni di esperienza in Campania"
2. Stile: "Scrivi in italiano, stile narrativo ed esperienziale, voce in prima persona"
3. Regole anti-AI: Lista completa di cosa evitare (vedi sopra)
4. Struttura: Apertura narrativa → Sviluppo tematico → Chiusura naturale
5. Lunghezza: 1500-2000 parole
6. Tone: Professionale ma autentico, mai promozionale
7. Esempi: Includere 2-3 esempi di aperture/chiusure corrette nel prompt

**Generazione slug e meta:**
- Slug: SEO-friendly, max 60 caratteri, keyword target all'inizio
- Meta title: Max 60 caratteri, keyword + USP (es. "Fotografo Matrimonio Avellino | Reportage Spontaneo")
- Meta description: Max 155 caratteri, keyword + beneficio concreto + CTA naturale

**Traduzione automatica:**
- Traduzione completa in inglese britannico (non americano)
- Mantenere lo stesso stile narrativo (no traduzioni letterali)
- Adattare riferimenti culturali quando necessario
- Preservare nomi propri e location italiane

---

## ✅ CHECKLIST IMPLEMENTAZIONE

- [ ] Configurare account Mammouth e ottenere API key
- [ ] Aggiornare schema database posts con campi multilingua (title_en, content_en, excerpt_en, meta_title_en, meta_description_en, locale)
- [ ] Creare Edge Function Supabase per generazione AI articoli (generate-ai-article) con prompt engineering anti-AI
- [ ] Creare Edge Function Supabase per traduzione automatica (translate-article) con stile narrativo
- [ ] Aggiornare interfaccia admin blog con pulsante "Genera con AI" dopo inserimento titolo
- [ ] Implementare preview side-by-side italiano/inglese nell'editor
- [ ] Aggiornare blogService con funzioni per gestione versioni tradotte
- [ ] Creare sistema di switch lingua nelle pagine journal (IT/EN)
- [ ] Aggiungere hreflang tags nelle pagine articolo per SEO multilingua
- [ ] Implementare redirect automatici per URL tradotti (/journal/slug → /en/journal/slug)
- [ ] Testare generazione articolo completo su keyword target (es. "Fotografo matrimonio Avellino")
- [ ] Validare che gli articoli generati passino i test anti-AI (no frasi ad effetto, no "non...ma", no conclusioni)

## Acceptance

1. ✅ Utente può generare un articolo completo inserendo solo il titolo
2. ✅ L'AI produce un testo di 1500+ parole con stile narrativo ed esperienziale (indistinguibile da umano)
3. ✅ Gli articoli generati NON contengono artefatti AI (frasi ad effetto, "non...ma", conclusioni, liste eccessive)
4. ✅ Viene generata automaticamente la versione inglese completa con stesso stile narrativo
5. ✅ Tutto rimane in bozza fino all'approvazione manuale dell'utente
6. ✅ Le pagine pubblicate hanno hreflang tags corretti per Google