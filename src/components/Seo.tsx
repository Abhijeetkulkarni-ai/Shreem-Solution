import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE = import.meta.env.VITE_SITE_URL || window.location.origin;
const DEFAULT_DESCRIPTION =
  "Shreem Solution offers end-to-end import and export solutions, from agricultural commodities to industrial machinery, across global markets.";

const pages: Record<string, [string, string]> = {
  "/": ["Import and Export Solutions", DEFAULT_DESCRIPTION],
  "/products": ["Import and Export Products", "Explore the products Shreem Solution imports and exports across multiple industries."],
  "/blog": ["Global Trade Blog", "Read Shreem Solution's articles on import, export and global trade."],
  "/terms-and-conditions": ["Terms and Conditions", "Terms and conditions for using the Shreem Solution website."],
  "/privacy-policy": ["Privacy Policy", "How Shreem Solution collects, uses and protects your information."],
};

function setTag(selector: string, tag: "meta" | "link", attrs: Record<string, string>) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.head.appendChild(document.createElement(tag));
  }
  Object.entries(attrs).forEach(([key, value]) => element!.setAttribute(key, value));
}

export default function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const detail = path.match(/^\/(products|blog)\/([^/]+)$/);
    let page = pages[path];

    if (!page && detail) {
      const name = detail[2].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      page = [name, `${name}: details from Shreem Solution, your partner in global trade.`];
    }

    const noIndex = !page || path.startsWith("/admin");
    const [name, description] = page ?? ["Page Not Found", DEFAULT_DESCRIPTION];
    const title = `${name} | Shreem Solution`;
    const url = `${SITE}${path}`;

    document.title = title;
    setTag('meta[name="description"]', "meta", { name: "description", content: description });
    setTag('meta[name="robots"]', "meta", { name: "robots", content: noIndex ? "noindex, nofollow" : "index, follow" });
    setTag('link[rel="canonical"]', "link", { rel: "canonical", href: url });
    setTag('meta[property="og:title"]', "meta", { property: "og:title", content: title });
    setTag('meta[property="og:description"]', "meta", { property: "og:description", content: description });
    setTag('meta[property="og:url"]', "meta", { property: "og:url", content: url });
  }, [pathname]);

  return null;
}