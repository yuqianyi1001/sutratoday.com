#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { PRIORITY_WORKS, selectTopWorks } = require("./seo-priority-works");

const INDEX_PATH = path.join(__dirname, "..", "sutras-raw-index.json");
const OUTPUT_PATH = path.join(__dirname, "..", "sitemap.xml");
const SITE_URL = "https://sutratoday.com";

function buildSitemap() {
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf-8"));
  const top100 = selectTopWorks(index);
  const today = new Date().toISOString().split("T")[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${SITE_URL}/catalog</loc>
    <lastmod>${today}</lastmod>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${SITE_URL}/participate</loc>
    <lastmod>${today}</lastmod>
    <priority>0.5</priority>
  </url>
`;

  for (const { work } of top100) {
    const slug = work.first_slug;
    const lastmod = work.updated_at || today;
    const priority = PRIORITY_WORKS.has(work.cbeta_id) ? "0.8" : "0.6";
    // 与预生成静态页 canonical 一致：/sutra/<slug>（生产对 .html 会 308 到无后缀）
    xml += `  <url>
    <loc>${SITE_URL}/sutra/${encodeURIComponent(slug)}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${priority}</priority>
  </url>
`;
  }

  xml += `</urlset>
`;

  fs.writeFileSync(OUTPUT_PATH, xml, "utf-8");
  console.log(`Sitemap written to ${OUTPUT_PATH} with ${top100.length + 3} URLs`);
}

buildSitemap();
