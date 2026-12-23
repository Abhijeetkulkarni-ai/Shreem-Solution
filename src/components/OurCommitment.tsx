
import {
  ArrowUpRight,
  ShieldCheck,
  Handshake,
  Target,
  Compass,
} from "lucide-react";

const commitments = [
  {
    number: "01",
    title: "Quality First",
    description: "Reliable sourcing and quality-focused trade solutions.",
    icon: ShieldCheck,
  },
  {
    number: "02",
    title: "Trust & Transparency",
    description: "Honest communication and dependable coordination.",
    icon: Handshake,
  },
  {
    number: "03",
    title: "Customer Focus",
    description: "Practical solutions built around your business needs.",
    icon: Target,
  },
  {
    number: "04",
    title: "Long-term Partnerships",
    description: "Building relationships that create lasting value.",
    icon: Compass,
  },
];

const founders = [
  {
    name: "Mukesh Nagar",
    designation: "FOUNDER",
    image: "/images/founder.png",
    description:
      "As the Founder of Shreem Solution, Mukesh Nagar leads the company's vision of building meaningful business relationships through reliable global trade solutions. His focus is on trust, transparent communication and creating lasting partnerships between businesses across markets.",
  },

  {
    name: "Meera Makwana",
    designation: "CHIEF EXECUTIVE OFFICER",
    image: "/images/MEERA-MAKWANA.jpeg",
    description:
      "Supports operational excellence, customer relationships and the delivery of dependable international trade solutions.",
  },
  {
    name: "Parth Gaud",
    designation: "INTERNATIONAL BUSINESS MANAGER",
    image: "/images/Parth-gaud.jpeg",
    description:
      "Contributes to the company's strategic direction, business development and the growth of long-term relationships with global business partners.",
  },
];

export default function OurCommitment() {
  return (
    <section className="commitment-section" id="commitment">
      <div className="commitment-inner">

        {/* TOP LINE */}
        <div className="commitment-topline">
          <span>04 / OUR PHILOSOPHY</span>
          <span>BUILT ON TRUST. DRIVEN BY COMMITMENT.</span>
        </div>

        {/* COMMITMENT INTRO */}
        <div className="commitment-hero">
          <div>
            <div className="commitment-eyebrow">
              <span /> OUR SUCCESS. OUR COMMITMENT.
            </div>

            <h2>
              Your success
              <br />
              is <span>our commitment.</span>
            </h2>
          </div>

          <div className="commitment-intro">
            <p>
              Global trade is built on trust, consistency and
              meaningful business relationships.
            </p>

            <a href="#contact" className="commitment-link">
              LET'S PARTNER <ArrowUpRight size={17} />
            </a>
          </div>
        </div>

        {/* LEADERSHIP SECTION */}
        <div className="founders-section">

          <div className="founders-heading">
            <div className="founders-eyebrow">
              <span /> LEADERSHIP & VISION
            </div>

            <h3>
              The people behind
              <br />
              <span>our promise.</span>
            </h3>

            <p>
              Meet the people driving our vision, building relationships
              and creating opportunities across global markets.
            </p>
          </div>

          <div className="founders-grid">
            {founders.map((person, index) => (
              <article className="founder-card" key={person.name}>
                <div className="founder-card-image">
                  <img
                    src={person.image}
                    alt={person.name}
                    loading="lazy"
                  />

                  <span>0{index + 1}</span>
                </div>

                <div className="founder-card-content">
                  <h4>{person.name}</h4>

                  <span className="founder-designation">
                    {person.designation} · SHREEM SOLUTION
                  </span>

                  <p>{person.description}</p>

                  <a href="#contact" className="founders-link">
                    CONNECT WITH OUR TEAM
                    <ArrowUpRight size={17} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* COMMITMENT CARDS */}
        <div className="commitment-grid">
          {commitments.map((item) => {
            const Icon = item.icon;

            return (
              <article className="commitment-card" key={item.number}>
                <div className="commitment-card-top">
                  <span>{item.number} / 04</span>
                  <Icon size={22} strokeWidth={1.5} />
                </div>

                <div className="commitment-card-content">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <div className="commitment-card-bottom">
                  <span>OUR COMMITMENT</span>

                  <span className="commitment-card-arrow">
                    <ArrowUpRight size={17} />
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* BOTTOM LINE */}
        <div className="commitment-bottomline">
          <span>SHREEM SOLUTION / BEYOND EVERY BORDER.</span>
          <span>BUILT FOR BUSINESS. COMMITTED TO GROWTH.</span>
        </div>

      </div>
    </section>
  );
}
