import { ArrowUpRight } from "lucide-react";


const founders = [

  {
    name: "Meera Makwana",
    designation: "CHIEF EXECUTIVE OFFICER",
    image: "/images/MEERA-MAKWANA.jpeg",
    description:
      "Leads the company's vision and overall strategy, driving sustainable growth, operational excellence and dependable international trade solutions.",
  },
  {
    name: "Parth Gaud",
    designation: "INTERNATIONAL BUSINESS MANAGER",
    image: "/images/Parth-gaud.png",
    description:
      "Manages global business development, identifies new markets and builds lasting relationships with international buyers, suppliers and partners.",
  },
  {
    name: "Nagma Sameer",
    designation: "SALES & MARKETING HEAD",
    image: "/images/NagmaSameer.jpeg",
    description:
      "Leads sales and marketing strategy, strengthening the brand, opening new market opportunities and building lasting customer relationships across global markets.",
  },
  {
    name: "Abhijeet Kulkarni",
    designation: "HEAD – TECHNOLOGY & INNOVATION",
    image: "https://media.licdn.com/dms/image/v2/D4D03AQGssNDJqdczMw/profile-displayphoto-scale_400_400/B4DaBXRXOTJgAg-/0/1788170568257?e=1799884800&v=beta&t=NoOrdB8D7D1O7DAPari0tkPa6tNVKZVH4hBUlSb4rRU",
    description:
      "Drives technology and innovation across the company, turning fresh ideas into smart, secure digital solutions that keep global trade moving seamlessly.",
  },
];

export default function OurCommitment() {
  return (
    <section className="commitment-section" id="commitment">
      <div className="commitment-inner">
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
                  <img src={person.image} alt={person.name} loading="lazy" />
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
      </div>
    </section>
  );
}