import type { NextApiRequest, NextApiResponse } from "next";
import { supabase } from "@/integrations/supabase/client";

const BASE_URL = "https://www.frontpagestudio.it";

const staticPages = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/chi-sono", priority: "0.8", changefreq: "monthly" },
  { path: "/portfolio", priority: "0.9", changefreq: "weekly" },
  { path: "/film", priority: "0.8", changefreq: "monthly" },
  { path: "/party", priority: "0.7", changefreq: "monthly" },
  { path: "/contatti", priority: "0.7", changefreq: "monthly" },
  { path: "/prenotazione", priority: "0.6", changefreq: "monthly" },
  { path: "/guida-album", priority: "0.6", changefreq: "monthly" },
  { path: "/journal", priority: "0.8", changefreq: "daily" },
  { path: "/fotografo-matrimonio-irpinia", priority: "0.9", changefreq: "monthly" }
];

const hasEnglishVersion = (post: any): boolean => {
  if (post.title_en) {
    return true;
  }

  const contentEn = typeof post.content_en === "string" ? JSON.parse(post.content_en) : post.content_en;
  return Array.isArray(contentEn?.blocks) && contentEn.blocks.length > 0;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).end("Method Not Allowed");
  }

  const { data: posts } = await supabase
    .from("posts")
    .select("id, slug, updated_at, title_en, content_en")
    .eq("published", true);

  const now = new Date().toISOString();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">`;

  for (const page of staticPages) {
    xml += `
  <url>
    <loc>${BASE_URL}${page.path}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <xhtml:link rel="alternate" hreflang="it" href="${BASE_URL}${page.path}" />
    <xhtml:link rel="alternate" hreflang="en" href="${BASE_URL}/en${page.path === "/" ? "" : page.path}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}${page.path}" />
  </url>`;
  }

  if (posts && posts.length > 0) {
    for (const post of posts as any[]) {
      const lastmod = post.updated_at || now;
      const englishAvailable = hasEnglishVersion(post);

      xml += `
  <url>
    <loc>${BASE_URL}/journal/${post.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
    <xhtml:link rel="alternate" hreflang="it" href="${BASE_URL}/journal/${post.slug}" />
    ${englishAvailable ? `<xhtml:link rel="alternate" hreflang="en" href="${BASE_URL}/en/journal/${post.slug}" />` : ""}
    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/journal/${post.slug}" />
  </url>`;

      if (englishAvailable) {
        xml += `
  <url>
    <loc>${BASE_URL}/en/journal/${post.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${BASE_URL}/en/journal/${post.slug}" />
    <xhtml:link rel="alternate" hreflang="it" href="${BASE_URL}/journal/${post.slug}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/journal/${post.slug}" />
  </url>`;
      }
    }
  }

  xml += "\n</urlset>";

  res.setHeader("Content-Type", "application/xml");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");
  return res.status(200).send(xml);
}