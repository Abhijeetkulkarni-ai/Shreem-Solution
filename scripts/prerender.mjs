import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { preview } from "vite";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

// keep a clean copy of the empty page for non-pre-rendered routes
await copyFile("dist/index.html", "dist/app.html");

const sitemap = await readFile("dist/sitemap.xml", "utf8");
const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)]
  .map((m) => new URL(m[1].trim()).pathname)
  .sort((a, b) => (a === "/") - (b === "/")); // homepage last

const server = await preview({ preview: { port: 4180 } });
const onVercel = !!process.env.VERCEL;
const browser = await puppeteer.launch({
  executablePath: onVercel
    ? await chromium.executablePath()
    : "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  args: onVercel ? chromium.args : [],
  headless: true,
});

for (const route of routes) {
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const url = req.url();
    // don't record fake visits, load video or run Translate
    const write = url.includes("supabase.co") && !["GET", "OPTIONS"].includes(req.method());
    if (write || req.resourceType() === "media" || url.includes("translate.google")) req.abort();
    else req.continue();
  });

  await page.goto(`http://localhost:4180${route}`, { waitUntil: "networkidle0" });
  await page.waitForSelector("#root h1, #root h2");
  const html = (await page.content()).replace('media="all"', 'media="print"');

  await mkdir(`dist${route}`, { recursive: true });
  await writeFile(`dist${route.replace(/\/$/, "")}/index.html`, html);
  await page.close();
  console.log("pre-rendered", route);
}

await browser.close();
await server.httpServer.close();