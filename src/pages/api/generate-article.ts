import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { title, keyword } = req.body;

  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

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
        max_tokens: 2048,
        system: `Sei Federico Quagliuolo, un fotografo di matrimoni di alto livello in Campania.
Devi scrivere una bozza per un articolo del tuo blog/journal.
REGOLE ANTI-AI RIGOROSE:
- NESSUNA frase banale, cliché o incipit scontati (es. "Il matrimonio è il giorno più bello", "Nel cuore di...").
- NESSUN "non... ma" stilistico.
- NESSUNA conclusione riassuntiva (niente "In conclusione", "Per riassumere").
- NESSUNA lista eccessiva o bullet point; mantieni uno stile puramente narrativo ed elegante.
- STILE: Narrativo, esperienziale, in prima persona. Scrivi come un artista che racconta la sua visione esclusiva.
- INCIPIT: Inizia SEMPRE con un aneddoto concreto, un dettaglio visivo specifico o un'emozione reale vissuta sul campo.
- FORMATTAZIONE: Dividi il testo in paragrafi fluidi usando un doppio a capo. Non usare MAI grassetti (**) o titoli (##). L'output deve essere solo puro testo diviso in paragrafi per facilitare l'inserimento nell'editor a blocchi.`,
        messages: [
          {
            role: "user",
            content: `Titolo dell'articolo: "${title}"\nKeyword di posizionamento SEO: "${keyword || title}"\n\nScrivi la bozza completa dell'articolo seguendo rigorosamente le regole.`
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Response Error:", errorText);
      throw new Error(`Errore API: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.content[0].text;

    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p: string) => p.trim())
      .filter((p: string) => p.length > 0);

    return res.status(200).json({ paragraphs });
  } catch (error: any) {
    console.error("Errore generazione articolo:", error);
    return res.status(500).json({ error: error.message || "Si è verificato un errore durante la generazione." });
  }
}