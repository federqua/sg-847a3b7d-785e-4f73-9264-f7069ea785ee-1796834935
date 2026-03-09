import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
    if (!ANTHROPIC_API_KEY) {
      throw new Error("Missing ANTHROPIC_API_KEY");
    }

    const body = await req.json();
    const { title, blocks, postId, supabaseUrl, supabaseKey } = body;
    
    let fullContent = title + "

";
    if (blocks && Array.isArray(blocks)) {
      fullContent += blocks
        .filter((b: any) => b.type === "paragraph" || b.type === "heading")
        .map((b: any) => b.content || "")
        .join("

");
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1024,
        system: "Sei un esperto SEO per blog di wedding photography. Genera meta title, meta description, estratto (max 200 chars) e slug ottimizzati per motori di ricerca in italiano. Rispondi SOLO in formato JSON valido con chiavi: meta_title, meta_description, excerpt, slug. Non aggiungere altri testi.",
        messages: [
          {
            role: "user",
            content: "Genera SEO per questo articolo:

" + fullContent.substring(0, 3000)
          }
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Anthropic API error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    const textContent = data.content[0].text;
    
    // Find JSON in the response just in case
    const jsonMatch = textContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Impossibile trovare JSON nella risposta AI");
    }

    const seoContent = JSON.parse(jsonMatch[0]);

    // Save to Supabase if postId provided
    if (postId && supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      await supabase
        .from("posts")
        .update({
          meta_title: seoContent.meta_title,
          meta_description: seoContent.meta_description,
          excerpt: seoContent.excerpt,
          slug: seoContent.slug
        })
        .eq("id", postId);
    }

    return new Response(JSON.stringify(seoContent), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});