import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Get WordPress URL from request or use default
    let WP_API_URL = "https://www.federqua.it/wp-json/wp/v2/posts?per_page=20&_embed=true";
    
    if (req.method === "POST") {
      try {
        const body = await req.json();
        if (body?.wpUrl) {
          WP_API_URL = body.wpUrl;
          // Ensure _embed=true is added
          if (!WP_API_URL.includes("_embed")) {
            WP_API_URL += WP_API_URL.includes("?") ? "&_embed=true" : "?_embed=true";
          }
        }
      } catch {
        // Use default URL if body parsing fails
      }
    }

    console.log("Fetching articles from WordPress:", WP_API_URL);

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get("NEXT_PUBLIC_SUPABASE_URL") || "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
    );

    // WordPress API endpoint - Replace with your WordPress site URL
    const WP_API_URL = "https://www.federqua.it/wp-json/wp/v2/posts?per_page=20&_embed=true";
    
    console.log("Fetching articles from WordPress...");
    
    // Fetch from WordPress
    const response = await fetch(WP_API_URL);
    
    if (!response.ok) {
      throw new Error(`WordPress API error: ${response.status}`);
    }
    
    const posts = await response.json();
    console.log(`Found ${posts.length} posts`);

    // Process and sync each post
    const syncResults = [];
    
    for (const post of posts) {
      try {
        // Extract categories
        const categories = post._embedded?.["wp:term"]?.[0]?.map((cat: any) => cat.name) || [];
        
        // Extract tags
        const tags = post._embedded?.["wp:term"]?.[1]?.map((tag: any) => tag.name) || [];
        
        // Extract featured image
        const featuredImage = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
        
        // Extract author
        const authorName = post._embedded?.["author"]?.[0]?.name || null;
        
        // Create slug from title if not present
        const slug = post.slug || post.title.rendered.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        
        // Upsert to Supabase
        const { data, error } = await supabaseClient
          .from("wordpress_articles")
          .upsert({
            wp_id: post.id,
            slug: slug,
            title: post.title.rendered,
            content: post.content.rendered,
            excerpt: post.excerpt.rendered.replace(/<[^>]*>/g, ""),
            featured_image: featuredImage,
            categories: categories,
            tags: tags,
            author_name: authorName,
            published_date: post.date,
            last_synced: new Date().toISOString(),
            sync_status: "active"
          }, { onConflict: "wp_id" })
          .select()
          .single();

        if (error) {
          console.error(`Error syncing post ${post.id}:`, error);
          syncResults.push({ id: post.id, status: "error", error: error.message });
        } else {
          console.log(`Synced: ${post.title.rendered}`);
          syncResults.push({ id: post.id, status: "success", title: post.title.rendered });
        }
        
      } catch (postError) {
        console.error(`Error processing post ${post.id}:`, postError);
        syncResults.push({ id: post.id, status: "error", error: postError.message });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Synced ${posts.length} articles from WordPress`,
        results: syncResults
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
    
  } catch (error) {
    console.error("Sync error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});