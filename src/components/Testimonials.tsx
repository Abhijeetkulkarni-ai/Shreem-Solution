
import type { CSSProperties } from "react";
import { Quote, ArrowUpRight } from "lucide-react";
import { testimonials } from "../data/testimonials";
import "../styles/testimonials.css";

export default function Testimonials() {
  return (
    <section className="testimonials-section" id="reviews">
      <div className="testimonials-wrap">

        <div className="contact-topline">
          <span>PARTNER STORIES</span>
          <span>BUILT ON TRUST. BACKED BY RELATIONSHIPS.</span>
        </div>

        <div className="testimonials-heading">
          <div className="testimonials-title-block">
            <span className="testimonials-eyebrow">
              WHAT OUR CLIENTS SAY
            </span>

            <h2>
              Trust is built
              <br />
              <span>through action.</span>
            </h2>
          </div>

          <div className="testimonials-intro">
            <p>
              Strong global trade begins with strong relationships.
              We believe every successful partnership is built on
              communication, commitment, and consistency.
            </p>

            <a href="#contact" className="testimonials-link">
              START A CONVERSATION
              <ArrowUpRight size={15} strokeWidth={1.8} />
            </a>
          </div>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((item, index) => (
            <article
              className="testimonial-card"
              key={item.number}
              style={
                {
                  "--card-index": index,
                } as CSSProperties
              }
            >
              <div className="testimonial-card-top">
                <span>{item.number} / TESTIMONIAL</span>
                <Quote size={21} strokeWidth={1.4} />
              </div>

              <span className="testimonial-category">
                {item.category}
              </span>

              <blockquote>{item.quote}</blockquote>

              <div className="testimonial-author">
                <div className="testimonial-avatar">
                  {item.name.charAt(0)}
                </div>

                <div className="testimonial-author-info">
                  <strong>{item.name}</strong>
                  <span>{item.company}</span>
                  <span>{item.location}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="testimonials-bottomline">
          <span>SHREEM SOLUTION</span>
          <span>CONNECTING MARKETS. CREATING OPPORTUNITIES.</span>
        </div>

      </div>
    </section>
  );
}
