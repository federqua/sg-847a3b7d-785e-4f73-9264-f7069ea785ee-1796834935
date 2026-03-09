import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
    if (!ANTHROPIC_API_KEY) {
      throw new Error("Missing API Key");
    }

    const body = await req.json();
    const title = body.title || "";
    const blocks = body.blocks || [];
    
    let text = title + " ";
    for (const b of blocks) {
      if (b.type === "paragraph" || b.type === "heading") {
        text += (b.content || "") + " ";
      }
    }

    const promptText = "Genera SEO per questo articolo: " + text.substring(0, 3000);

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: "claude-3-opus-20240229",
        max_tokens: 1024,
        system: "Sei un esperto SEO per blog di wedding photography. Genera meta title, meta description, estratto (max 200 chars) e slug ottimizzati per motori di ricerca in italiano. Rispondi SOLO in formato JSON valido con chiavi: meta_title, meta_description, excerpt, slug.",
        messages: [
          {
            role: "user",
            content: promptText
          }
        ]
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(JSON.stringify(data));
    }

    const textContent = data.content[0].text;
    const match = textContent.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : textContent);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500
    });
  }
});