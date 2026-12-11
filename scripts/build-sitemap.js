#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { PRIORITY_WORKS, selectTopWorks } = require("./seo-priority-works");

const ROOT = path.join(__dirname, "..");
const INDEX_PATH = path.join(ROOT, "sutras-raw-index.json");
const MD_DIR = path.join(ROOT, "content", "sutras-raw");
const OUTPUT_PATH = path.join(ROOT, "sitemap.xml");
const SITE_URL = "https://sutratoday.com";

function buildSitemap() {
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf-8"));
  const top100 = selectTopWorks(index);
  const existing = readExistingSitemap(OUTPUT_PATH);
  const today = new Date().toISOString().split("T")[0];

  // 栏目页保持现有 lastmod（重建时不因 today 改动）
  const staticPages = [
    { loc: `${SITE_URL}/`, priority: "1.0", fallbackLastmod: today },
    { loc: `${SITE_URL}/catalog`, priority: "0.9", fallbackLastmod: today },
    { loc: `${SITE_URL}/participate`, priority: "0.5", fallbackLastmod: today },
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

  for (const page of staticPages) {
    const lastmod = existing.lastmodByLoc.get(page.loc) || page.fallbackLastmod;
    xml += `  <url>
    <loc>${page.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${page.priority}</priority>
  </url>
`;
  }

  for (const { work } of top100) {
    const slug = work.first_slug;
    // lastmod 以文稿 front matter 的 updated_at 为准；没有再回退索引 / 今天
    const lastmod = readFrontMatterUpdatedAt(slug) || work.updated_at || today;
    const priority = PRIORITY_WORKS.has(work.cbeta_id) ? "0.8" : "0.6";
    // 只收录 /sutra/<slug>（与静态页 canonical 一致），不再收录 /reader?doc=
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

function readFrontMatterUpdatedAt(slug) {
  const mdPath = path.join(MD_DIR, `${slug}.md`);
  if (!fs.existsSync(mdPath)) return null;
  const raw = fs.readFileSync(mdPath, "utf-8");
  const match = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  const line = match[1].split("\n").find((l) => l.startsWith("updated_at:"));
  if (!line) return null;
  const value = line.slice("updated_at:".length).trim();
  return value || null;
}

function readExistingSitemap(filePath) {
  const lastmodByLoc = new Map();
  if (!fs.existsSync(filePath)) return { lastmodByLoc };
  const raw = fs.readFileSync(filePath, "utf-8");
  const re = /<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g;
  let m;
  while ((m = re.exec(raw))) {
    lastmodByLoc.set(m[1], m[2]);
  }
  return { lastmodByLoc };
}

buildSitemap();
