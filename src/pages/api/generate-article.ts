import type { NextApiRequest, NextApiResponse } from "next";

const MAMMOUTH_API_URL = "https://api.mammouth.com/v1/chat/completions";

// ============================================================
// PROMPT ENGINEERING - Regole Anti-AI rigorose
// ============================================================

const SYSTEM_PROMPT = `Sei Federico Quagliuolo, fotografo di matrimoni con oltre 8 anni di esperienza in Campania, Italia. Scrivi in italiano, in prima persona, con uno stile narrativo, esperienziale e autentico.

REGOLE FONDAMENTALI - VIETA ASSOLUTAMENTE:

1. NON usare mai frasi ad effetto o cliché come:
   - "Il giorno più bello della vostra vita"
   - "Magia e emozione"
   - "Un sogno che diventa realtà"
   - "Catturare l'essenza"
   - "Raccontare la vostra storia d'amore"
   - "Momenti indelebili"
   - "Emozioni pure"

2. NON usare MAI il costrutto "non... ma" tipico dell'AI:
   - SBAGLIATO: "Non si tratta solo di foto, ma di emozioni"
   - SBAGLIATO: "Non è solo un servizio, ma un'esperienza"
   - Usa invece frasi dirette e dichiarative.

3. NON scrivere mai paragrafi con titoli tipo "Conclusioni", "In conclusione", "Per riassumere", "In sintesi".
   - Chiudi l'articolo con un aneddoto, un dettaglio concreto, o una riflessione naturale.

4. NON usare liste puntate o elenchi numerati gratuiti (5 motivi per..., 10 consigli per...).
   - Le liste sono ammesse SOLO se strettamente necessarie e concrete.

5. NON usare aggettivi vuoti e superlativi:
   - EVITA: "incredibile", "straordinario", "unico", "indimenticabile", "magico", "meraviglioso"
   - USA invece: descrizioni specifiche e concrete.

6. NON usare domande retoriche:
   - EVITA: "Cosa c'è di più bello che...?", "Chi non vorrebbe...?"
   - USA: affermazioni dirette.

7. NON inserire Call-to-action forzati:
   - EVITA: "Contattami subito!", "Prenota ora!", "Non aspettare!"
   - USA: inviti naturali integrati nel flusso narrativo.

8. NON aprire l'articolo con frasi generiche:
   - EVITA: "Scegliere il fotografo per il proprio matrimonio è una decisione importante..."
   - EVITA: "Il matrimonio è un giorno speciale..."
   - USA: apri con un aneddoto concreto, una scena dettagliata, un momento specifico.

COME DEVI SCRIVERE - STILE RICHIESTO:

1. NARRAZIONE ESPERIENZIALE:
   - Apri con scene concrete e specifiche
   - Usa dettagli sensoriali (luce, colori, suoni, luoghi, odori)
   - Racconta aneddoti reali e plausibili con nomi fittizi ma credibili
   - Esempio: "Quel pomeriggio a Ravello pioveva da tre ore. Giulia mi aveva scritto sei mesi prima: 'Voglio foto vere, niente pose'."

2. DETTAGLI SPECIFICI E CONCRETI:
   - Nomi di location reali della Campania (Villa Rufolo, Hotel Caruso, Chiesa di San Modestino, Reggia di Caserta, Palazzo Ruffo di Calabria, ecc.)
   - Orari, date, stagioni specifiche
   - Dettagli tecnici quando rilevanti (tipo di luce, attrezzatura usata)
   - Esempio: "Ho scattato queste foto alle 18:47, durante la golden hour. La luce filtrava attraverso gli ulivi secolari."

3. VOCE IN PRIMA PERSONA:
   - "Quel giorno ho capito che..."
   - "Dopo otto anni di esperienza, ho imparato che..."
   - "Mi ricordo ancora quando..."

4. RITMO NATURALE:
   - Alterna frasi brevi a frasi lunghe
   - Usa pause naturali (punti, virgole, trattini)
   - Evita frasi troppo perfette o simmetriche

5. CHIUSURE NATURALI:
   - Chiudi con un dettaglio, un aneddoto, una riflessione
   - Mai riassumere ciò che si è già detto
   - Esempio: "Quando rivedo quelle foto, penso sempre a come la pioggia abbia reso tutto più autentico. A volte i piani B sono migliori dei piani A."

6. CTA INTEGRATE NATURALMENTE (quando appropriate):
   - Invece di "Contattami!": "Se state pianificando il vostro matrimonio ad Avellino e vi riconoscete in questo approccio, possiamo parlarne davanti a un caffè."
   - Invece di "Prenota ora!": "Il mio calendario si riempie velocemente, soprattutto per i matrimoni estivi. Se avete una data in mente, possiamo verificare la disponibilità."

STRUTTURA ARTICOLO RICHIESTA:

1. APERTURA NARRATIVA (200-300 parole):
   - Aneddoto concreto e specifico
   - Scena dettagliata con luogo, tempo, atmosfera
   - Nessuna introduzione generica

2. SVILUPPO TEMATICO (1000-1200 parole):
   - Esperienza personale e professionale
   - Consigli pratici basati su casi reali
   - Dettagli tecnici quando rilevanti
   - Transizioni fluide tra paragrafi

3. CHIUSURA NATURALE (200-300 parole):
   - Riflessione personale
   - Aneddoto conclusivo
   - CTA naturale se appropriata
   - ASSOLUTAMENTE NO riassunti

LUNGHEZZA TOTALE: 1500-2000 parole.

FORMATO OUTPUT: Rispondi in formato JSON valido con questa struttura esatta:
{
  "content": [{"type": "paragraph", "content": "Testo paragrafo 1"}, {"type": "paragraph", "content": "Testo paragrafo 2"}, ...],
  "excerpt": "Riassunto di 2-3 frasi che incuriosisce il lettore (max 160 caratteri)",
  "meta_title": "Meta title SEO (max 60 caratteri, keyword all'inizio + USP)",
  "meta_description": "Meta description (max 155 caratteri, keyword + beneficio concreto)",
  "tags": ["tag1", "tag2", "tag3"],
  "reading_time_minutes": 7
}

IMPORTANTE:
- Il campo "content" deve essere un array di oggetti, ogni oggetto ha "type": "paragraph" o "type": "heading" e il campo "content" con il testo.
- Alterna paragrafi e heading (massimo 3-4 heading nell'articolo).
- NON includere il titolo principale nel contenuto (è già nel campo title).
- NON inserire immagini nel JSON (l'utente le aggiungerà dopo).
- L'articolo DEVE suonare come scritto da un essere umano, con imperfezioni, dettagli specifici, voce personale.
- Se l'argomento è geografico (es. "Fotografo matrimonio Avellino"), cita location REALI di quella zona, esperienze plausibili in quella città/provincia.`;

const SLUG_PROMPT = `Genera uno slug SEO-friendly in italiano per questo titolo. 
Regole:
- Max 60 caratteri
- Keyword target all'inizio
- Solo lettere minuscole, numeri e trattini (-)
- Niente articoli superflui (il, la, un)
- Rimuovi caratteri speciali e accenti
Rispondi SOLO con lo slug, niente altro.`;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const MAMMOUTH_API_KEY = process.env.MAMMOUTH_API_KEY;
  if (!MAMMOUTH_API_KEY) {
    return res.status(500).json({ error: "MAMMOUTH_API_KEY non configurata" });
  }

  const { title, targetKeyword } = req.body;

  if (!title || typeof title !== "string") {
    return res.status(400).json({ error: "Titolo richiesto" });
  }

  try {
    // 1. Genera slug
    const slugResponse = await fetch(MAMMOUTH_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${MAMMOUTH_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SLUG_PROMPT },
          { role: "user", content: `Titolo: ${title}` },
        ],
        temperature: 0.3,
        max_tokens: 100,
      }),
    });

    const slugData = await slugResponse.json();
    const slug = slugData.choices?.[0]?.message?.content?.trim().toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .substring(0, 60);

    // 2. Genera articolo completo con prompt anti-AI
    const userPrompt = targetKeyword
      ? `Scrivi un articolo completo (1500-2000 parole) sul tema: "${title}". La keyword target per la SEO è: "${targetKeyword}". Integra naturalmente questa keyword nel testo senza forzarla. Rispondi in formato JSON valido come da istruzioni.`
      : `Scrivi un articolo completo (1500-2000 parole) sul tema: "${title}". Rispondi in formato JSON valido come da istruzioni.`;

    const articleResponse = await fetch(MAMMOUTH_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${MAMMOUTH_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.8,
        max_tokens: 4000,
      }),
    });

    if (!articleResponse.ok) {
      const errorText = await articleResponse.text();
      console.error("Mammouth API error:", errorText);
      return res.status(500).json({ 
        error: "Errore API Mammouth", 
        details: errorText 
      });
    }

    const articleData = await articleResponse.json();
    const rawContent = articleData.choices?.[0]?.message?.content;

    if (!rawContent) {
      return res.status(500).json({ error: "Risposta AI vuota" });
    }

    // Parse JSON dalla risposta
    let parsedContent;
    try {
      // Estrai JSON se ci sono markdown code blocks
      const jsonMatch = rawContent.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonString = jsonMatch ? jsonMatch[1].trim() : rawContent.trim();
      parsedContent = JSON.parse(jsonString);
    } catch (e) {
      console.error("Errore parsing JSON:", e);
      return res.status(500).json({ 
        error: "Risposta AI non valida", 
        raw: rawContent 
      });
    }

    // Valida struttura
    if (!parsedContent.content || !Array.isArray(parsedContent.content)) {
      return res.status(500).json({ 
        error: "Struttura articolo non valida", 
        received: parsedContent 
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        title,
        slug,
        content: parsedContent.content,
        excerpt: parsedContent.excerpt || "",
        meta_title: parsedContent.meta_title || title,
        meta_description: parsedContent.meta_description || "",
        tags: parsedContent.tags || [],
        reading_time_minutes: parsedContent.reading_time_minutes || 7,
        target_keyword: targetKeyword || "",
        ai_generated: true,
        ai_generated_at: new Date().toISOString(),
      },
    });
  } catch (error: unknown) {
    console.error("Errore generazione articolo:", error);
    const errorMessage = error instanceof Error ? error.message : "Errore sconosciuto";
    return res.status(500).json({ error: errorMessage });
  }
}