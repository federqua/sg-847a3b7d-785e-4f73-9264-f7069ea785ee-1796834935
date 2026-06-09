import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { title, blocks } = req.body;
  const apiKey = process.env.MAMMOUTH_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "API Key di Mammouth non configurata." });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // Sostituibile con il modello specifico Mammouth se richiesto
        messages: [
          {
            role: "system",
            content: `Sei un traduttore madrelingua inglese specializzato in wedding photography. 
Devi tradurre un articolo dall'italiano all'inglese.
Il testo in input è in formato JSON (titolo + blocchi). 
Traduci solo i testi dentro i campi "content" dei blocchi di testo, mantenendo inalterati eventuali URL di immagini. 
Restituisci ESCLUSIVAMENTE un JSON valido con questa struttura: 
{ "title_en": "...", "blocks_en": [ { "type": "...", "content": "..." } ] }`
          },
          {
            role: "user",
            content: JSON.stringify({ title, blocks })
          }
        ],
        temperature: 0.3,
        response_format: { type: "json_object" }
      })
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message);
    }

    const content = data.choices[0].message.content;
    const parsed = JSON.parse(content);

    res.status(200).json(parsed);
  } catch (error: any) {
    console.error("Errore traduzione AI:", error);
    res.status(500).json({ error: error.message || "Si è verificato un errore durante la traduzione." });
  }
}