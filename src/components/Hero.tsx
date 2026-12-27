import { ArrowRight, Globe, Headset, ShieldCheck } from "lucide-react";
import "../styles/hero.css";

const trust = [
  { icon: ShieldCheck, title: "QUALITY", detail: "Focused" },
  { icon: Globe, title: "GLOBAL", detail: "Connections" },
  { icon: Headset, title: "24/7", detail: "Support" },
];

export default function Hero() {
  return (
    <section className="hero" id="home">
      <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        poster="/images/hero-poster.webp"
        aria-hidden="true"
      >
        <source src="/videos/global-trade-small.mp4" type="video/mp4" />
      </video>

      <div className="hero-content">
        <p className="eyebrow hero-eyebrow">YOUR PARTNER IN GLOBAL TRADE</p>

        <h1>
          Moving Business <br />
          Across Borders, <br />
          <span>Seamlessly.</span>
        </h1>

        <p className="hero-description">
          End-to-end import and export solutions across multiple industries,
          from agricultural commodities to industrial machinery.
        </p>

        <div className="hero-actions">
          <a href="#contact" className="button button-primary">
            GET A QUOTE <ArrowRight size={16} />
          </a>
          <a href="#services" className="button button-outline">
            EXPLORE SERVICES <ArrowRight size={16} />
          </a>
        </div>

        <div className="hero-trust">
          {trust.map(({ icon: Icon, title, detail }) => (
            <div key={title}>
              <Icon />
              <span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* <div className="hero-stamp">
        <span>SHREEM SOLUTION</span>
        <strong>GLOBAL TRADE</strong>
        <small>BEYOND BORDERS</small>
      </div> */}
    </section>
  );
}