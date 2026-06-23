import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { title, blocks } = req.body;
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY non configurata. Inseriscila in Settings > Environment." });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: `Sei un traduttore madrelingua inglese specializzato in wedding photography. 
Devi tradurre un articolo dall'italiano all'inglese.
Il testo in input è in formato JSON (titolo + blocchi). 
Traduci solo i testi dentro i campi "content" dei blocchi di testo, mantenendo inalterati eventuali URL di immagini. 
Restituisci ESCLUSIVAMENTE un JSON valido con questa struttura: 
{ "title_en": "...", "blocks_en": [ { "type": "...", "content": "..." } ] }
Non aggiungere MAI testo fuori dal JSON.`,
        messages: [
          {
            role: "user",
            content: JSON.stringify({ title, blocks })
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Anthropic API Error:", errorText);
      throw new Error(`Errore API: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.content[0].text;
    const parsed = JSON.parse(content);

    res.status(200).json(parsed);
  } catch (error: any) {
    console.error("Errore traduzione AI:", error);
    res.status(500).json({ error: error.message || "Si è verificato un errore durante la traduzione." });
  }
}