import { useEffect } from "react";

// Fades each homepage section up the first time it scrolls into view
export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.animate(
            [
              { opacity: 0, transform: "translateY(48px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 800, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" }
          );
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -60px 0px" }
    );

    document
      .querySelectorAll("main > *:not(#home)")
      .forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return null;
}