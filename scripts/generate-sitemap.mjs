import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const SITE_URL = "https://shreemsolutions.co.in";
const OUTPUT_DIR = path.resolve("dist");
const PAGE_SIZE = 1000;

const env = loadEnv("production", process.cwd(), "VITE_");
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables.");
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const staticPages = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/products", priority: "0.9", changefreq: "daily" },
  { path: "/blog", priority: "0.8", changefreq: "daily" },
  { path: "/terms-and-conditions", priority: "0.3", changefreq: "yearly" },
  { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function fetchAllRows(table) {
  const rows = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select("slug,status")
      .order("slug")
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw new Error(`Could not fetch ${table}: ${error.message}`);
    }

    rows.push(...(data ?? []));

    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

function toPages(rows, { statuses, prefix, priority, changefreq }) {
  return rows
    .filter((row) => row.slug)
    .filter((row) => statuses.includes(String(row.status ?? "").toLowerCase()))
    .map((row) => ({
      path: `${prefix}/${encodeURIComponent(row.slug)}`,
      priority,
      changefreq,
    }));
}

async function generateSitemap() {
  console.log("Generating Shreem Solution sitemap...");

  const [products, blogs] = await Promise.all([
    fetchAllRows("products"),
    fetchAllRows("blog_posts"),
  ]);

  const productPages = toPages(products, {
    statuses: ["published", "active"],
    prefix: "/products",
    priority: "0.8",
    changefreq: "weekly",
  });

  const blogPages = toPages(blogs, {
    statuses: ["published"],
    prefix: "/blog",
    priority: "0.7",
    changefreq: "monthly",
  });

  const allPages = [...staticPages, ...productPages, ...blogPages];

  const urls = allPages
    .map(
      (page) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${page.path}`)}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
    )
    .join("\n");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  await mkdir(OUTPUT_DIR, { recursive: true });
  await writeFile(path.join(OUTPUT_DIR, "sitemap.xml"), sitemap, "utf8");

  console.log("Sitemap generated successfully.");
  console.log(`Static pages: ${staticPages.length}`);
  console.log(`Product pages: ${productPages.length}`);
  console.log(`Blog pages: ${blogPages.length}`);
  console.log(`Total URLs: ${allPages.length}`);
}

generateSitemap().catch((error) => {
  console.error("Sitemap generation failed:", error);
  process.exit(1);
});