import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();
  const { title, excerpt, blocks } = req.body;
  
  try {
    const prompt = `You are a professional translator specializing in wedding photography content for an Italian photographer targeting international couples planning destination weddings in Italy. Translate the following JSON article from Italian to English. Rules: keep a warm, professional, editorial tone; keep Italian geographic proper nouns in Italian (Irpinia, Campania, Costiera Amalfitana, Napoli, Avellino, and all town names); translate everything else naturally; generate an SEO-optimized English slug from the title (lowercase, hyphens only, max 7 words, no articles); generate an English excerpt of max 155 characters. Return ONLY a valid JSON object with no markdown, no backticks, no preamble, with these exact fields: {"title_en": "...", "slug_en": "...", "excerpt_en": "...", "blocks_en": [array of blocks with same structure as input, each block having type and content translated]}.`;
    
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY || "",
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 4000,
        messages: [
          { role: "user", content: prompt + "\n\n" + JSON.stringify({title, excerpt, blocks}) }
        ]
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API Error: ${errorText}`);
    }
    
    const data = await response.json();
    const textResp = data.content[0].text;
    
    const jsonStr = textResp.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(jsonStr);
    
    res.status(200).json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}