import { useEffect } from "react";
import { useLocation } from "react-router-dom";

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
  ".founder-card",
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
  ".product-category-card",
  ".products-bottom",
].join(",");

export default function ScrollAnimations() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const seen = new WeakSet<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target as HTMLElement;

          const position = el.classList.contains("founder-card")
            ? Array.from(el.parentElement?.children ?? []).indexOf(el)
            : 0;

          observer.unobserve(el);

          el.style.opacity = "";

          el.animate(
            [
              {
                opacity: 0,
                translate: "0 40px",
              },
              {
                opacity: 1,
                translate: "0 0",
              },
            ],
            {
              duration: 800,
              delay: el.classList.contains("founder-card")
                ? position * 140
                : 0,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "backwards",
            }
          );
        });
      },
      {
        threshold: 0.25,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    const hide = (el: HTMLElement) => {
      seen.add(el);
      el.style.opacity = "0";
      observer.observe(el);
    };

    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;

        // Avoid animating children of another animated element.
        if (el.parentElement?.closest(SELECTOR)) return;

        hide(el);
      });

      // Animate sections that have no individually selected elements.
      document
        .querySelectorAll<HTMLElement>("main > *:not(#home)")
        .forEach((section) => {
          if (seen.has(section)) return;
          if (section.matches(SELECTOR)) return;
          if (!section.querySelector(SELECTOR)) {
            hide(section);
          }
        });
    };

    scan();

    const mutations = new MutationObserver(() => {
      scan();
    });

    mutations.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      mutations.disconnect();
      observer.disconnect();

      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        el.style.opacity = "";
      });
    };
  }, [pathname]);

  return null;
}