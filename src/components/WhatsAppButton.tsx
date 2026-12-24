import { FaWhatsapp } from "react-icons/fa6";
import { company } from "../data/company";
import "../styles/whatsapp.css";

export default function WhatsAppButton() {
  const number = company.phone.primary.replace(/\D/g, "");
  const message = encodeURIComponent(
    "Hello Shreem Solution, I would like to make an enquiry.",
  );
  const chatLink = `https://wa.me/${number}?text=${message}`;

  return (
    <div className="whatsapp-widget">
      {/* Opens on hover or keyboard focus */}
      <div className="whatsapp-popup">
        <div className="whatsapp-card">
          <p className="whatsapp-card-title">{company.name}</p>
          <p className="whatsapp-card-text">
            Have an import or export enquiry? Send us a message.
          </p>
          <a href={`tel:+${number}`}>{company.phone.whatsapp}</a>
          <a href={`mailto:${company.email.primary}`}>{company.email.primary}</a>
          <a
            className="whatsapp-card-button"
            href={chatLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Start chat
          </a>
        </div>
      </div>

      <a
        className="whatsapp-float"
        href={chatLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
      >
        <FaWhatsapp size={30} />
      </a>
    </div>
  );
}