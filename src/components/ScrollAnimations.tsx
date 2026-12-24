import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Elements that fade and slide in. Add your own class names here.
const SELECTOR = [
  ".hero h1",
  ".hero p",
  ".certification-heading",
  ".about-content",
  ".about-stat-card",
  ".services-heading",
  ".import-feature",
  ".service-card",
  ".products-heading",
  ".product-card",
  ".products-bottom",
  ".network-content",
  ".network-visual",
  ".founders-heading",
  ".commitment-hero",
  ".commitment-card",
  ".faq-heading",
  ".faq-item",
  ".contact-heading",
  ".contact-layout",
  ".footer-main > div",
  ".footer-marquee",
  ".catalogue-hero-content",
  ".catalogue-toolbar",
  ".catalogue-product-card",
  ".product-gallery",
  ".product-detail-info",
  ".product-specification",
  ".legal-header",
  ".legal-section",
].join(",");

export default function ScrollAnimations() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<HTMLElement>();
    const hidden = new Set<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target as HTMLElement;
          // Cards appear one after another; whole sections have no delay
          const position =
            el.matches(SELECTOR) && el.parentElement
              ? Array.from(el.parentElement.children).indexOf(el)
              : 0;

          observer.unobserve(el);
          hidden.delete(el);
          el.style.opacity = "";

          // "translate" leaves your hover transforms alone
          el.animate([{ opacity: 0, translate: "0 40px", offset: 0 }], {
            duration: 700,
            delay: (position % 4) * 100,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          });
        });
      },
      // Works for very tall sections too
      { rootMargin: "0px 0px -60px 0px" },
    );

    const hide = (el: HTMLElement) => {
      seen.add(el);
      hidden.add(el);
      el.style.opacity = "0";
      observer.observe(el);
    };

    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        // Skip elements already handled, or inside another animated element
        if (seen.has(el) || el.parentElement?.closest(SELECTOR)) return;

        hide(el);
      });

      // Sections with nothing listed above fade in as a whole
      document
        .querySelectorAll<HTMLElement>("main > *:not(#home)")
        .forEach((section) => {
          if (seen.has(section) || section.matches(SELECTOR)) return;
          if (!section.querySelector(SELECTOR)) hide(section);
        });
    };

    scan();

    // Picks up content that loads later, such as products from an API
    const mutations = new MutationObserver(scan);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      hidden.forEach((el) => (el.style.opacity = ""));
    };
  }, [pathname]);

  return null;
}
