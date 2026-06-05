import type { NextApiRequest, NextApiResponse } from "next";

const MAMMOUTH_API_URL = "https://api.mammouth.com/v1/chat/completions";

const TRANSLATION_SYSTEM_PROMPT = `Sei un traduttore professionista specializzato in contenuti editoriali di alta qualità. Il tuo compito è tradurre articoli di blog dall'italiano all'inglese britannico (UK), mantenendo lo stile narrativo ed esperienziale dell'autore.

REGOLE DI TRADUZIONE FONDAMENTALI:

1. STILE NARRATIVO: Mantieni la voce in prima persona e il tono esperienziale dell'originale. NON fare traduzioni letterali rigide.

2. ADATTAMENTO CULTURALE:
   - Preserva i nomi propri italiani (persone, location)
   - Mantieni i nomi di città e regioni italiane (Avellino, Napoli, Campania, Amalfi, Capri)
   - Adatta espressioni idiomatiche italiane con equivalenti inglesi naturali
   - Per termini specifici del settore (es. "golden hour", "reportage") usa i termini internazionali standard

3. QUALITÀ: Il testo inglese deve suonare NATURALE, come se fosse stato scritto direttamente in inglese da un madrelingua britannico con esperienza nella fotografia di matrimoni.

4. EVITA:
   - Traduzioni letterali che suonano robotiche
   - Americanismi (usa "colour" non "color", "realise" non "realize", "organisation" non "organization")
   - Frasi troppo lunghe o complesse tipiche dell'italiano

5. FORMATO OUTPUT: Rispondi in formato JSON valido con questa struttura esatta:
{
  "title_en": "Titolo tradotto in inglese",
  "content_en": [{"type": "paragraph", "content": "Testo paragrafo tradotto"}, ...],
  "excerpt_en": "Excerpt tradotto",
  "meta_title_en": "Meta title in inglese (max 60 caratteri)",
  "meta_description_en": "Meta description in inglese (max 155 caratteri)",
  "slug_en": "slug-inglese-seo-friendly"
}

6. SLUG: Genera uno slug SEO-friendly in inglese (max 60 caratteri, keyword all'inizio, solo minuscole e trattini).

7. MANTIENI STRUTTURA: Il numero e il tipo di blocchi (paragraph/heading) deve essere IDENTICO all'originale. Traduci solo il contenuto testuale.`;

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

  const { title, content, excerpt, meta_title, meta_description } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: "Titolo e contenuto richiesti" });
  }

  try {
    const userPrompt = `Traduci questo articolo in inglese britannico mantenendo lo stile narrativo:

TITOLO: ${title}

EXCERPT: ${excerpt || ""}

META TITLE: ${meta_title || title}

META DESCRIPTION: ${meta_description || ""}

CONTENUTO (JSON):
${JSON.stringify(content, null, 2)}

Rispondi in formato JSON valido come da istruzioni di sistema.`;

    const response = await fetch(MAMMOUTH_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${MAMMOUTH_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: TRANSLATION_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.5,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Mammouth API error:", errorText);
      return res.status(500).json({ 
        error: "Errore API Mammouth", 
        details: errorText 
      });
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content;

    if (!rawContent) {
      return res.status(500).json({ error: "Risposta AI vuota" });
    }

    let parsedContent;
    try {
      const jsonMatch = rawContent.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonString = jsonMatch ? jsonMatch[1].trim() : rawContent.trim();
      parsedContent = JSON.parse(jsonString);
    } catch (e) {
      console.error("Errore parsing JSON:", e);
      return res.status(500).json({ 
        error: "Risposta traduzione non valida", 
        raw: rawContent 
      });
    }

    if (!parsedContent.content_en || !Array.isArray(parsedContent.content_en)) {
      return res.status(500).json({ 
        error: "Struttura traduzione non valida" 
      });
    }

    return res.status(200).json({
      success: true,
      data: parsedContent,
    });
  } catch (error: unknown) {
    console.error("Errore traduzione:", error);
    const errorMessage = error instanceof Error ? error.message : "Errore sconosciuto";
    return res.status(500).json({ error: errorMessage });
  }
}