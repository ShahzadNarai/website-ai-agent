"use client";
import { useState } from "react";

const testimonials = [
  {
    name: "Sarah Mitchell",
    role: "CEO, NovaMart",
    avatar: "SM",
    color: "#00d4ff",
    text: "Dexter AI built our entire e-commerce platform in record time. The quality was exceptional — it felt like working with a senior dev team, not a tool. Our sales went up 40% after launch.",
    rating: 5,
  },
  {
    name: "Dr. Arjun Patel",
    role: "Founder, MedPulse",
    avatar: "AP",
    color: "#00ff9d",
    text: "I had zero technical background. Dexter AI walked me through every step and generated a fully functional healthcare app. I couldn't believe it was ready in days, not months.",
    rating: 5,
  },
  {
    name: "Jessica Lowe",
    role: "Product Manager, FinTrack",
    avatar: "JL",
    color: "#ffd700",
    text: "The live preview feature is a game changer. We could see every change in real time and iterate super fast. The final product looked better than what we had originally imagined.",
    rating: 5,
  },
  {
    name: "Marcus Chen",
    role: "Co-Founder, EduSphere",
    avatar: "MC",
    color: "#bf7fff",
    text: "We replaced a $20k agency quote with Dexter AI. Same quality, fraction of the cost and time. Our investors were shocked when we told them how the platform was built.",
    rating: 5,
  },
  {
    name: "Layla Hassan",
    role: "Director, StayEase",
    avatar: "LH",
    color: "#ff6b6b",
    text: "Multi-page website generation with real routing — I've never seen anything like it. Dexter AI is the future of web development. We launched in 3 days flat.",
    rating: 5,
  },
  {
    name: "Tom Brennan",
    role: "Founder, LaunchPad SaaS",
    avatar: "TB",
    color: "#ff9d4d",
    text: "The chat-guided builder made it feel natural and intuitive. No learning curve at all. We described what we wanted and it was built. Simple as that. Absolutely brilliant.",
    rating: 5,
  },
];

export default function Testimonials() {
  const [active, setActive] = useState(0);

  return (
    <section
      id="testimonials"
      style={{
        background: "linear-gradient(180deg, #080f1e 0%, #060d18 100%)",
        padding: "6rem 2rem",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <p
            style={{
              color: "#00d4ff",
              fontSize: "0.78rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              fontFamily: "'Space Grotesk', sans-serif",
              marginBottom: "0.75rem",
            }}
          >
            Testimonials
          </p>
          <h2
            style={{
              fontSize: "clamp(2rem, 4vw, 3rem)",
              fontWeight: 800,
              color: "#e8f4ff",
              fontFamily: "'Syne', sans-serif",
              lineHeight: 1.1,
              marginBottom: "1rem",
            }}
          >
            What Our Clients Say
          </h2>
          <div
            style={{
              width: "60px",
              height: "3px",
              background: "linear-gradient(90deg, #00d4ff, transparent)",
              margin: "1.5rem auto 0",
              borderRadius: "2px",
            }}
          />
        </div>

        {/* Featured testimonial */}
        <div
          style={{
            background: "#0d1b2e",
            border: `1px solid ${testimonials[active].color}40`,
            borderRadius: "20px",
            padding: "2.5rem",
            marginBottom: "2rem",
            position: "relative",
            transition: "all 0.3s ease",
            boxShadow: `0 0 40px ${testimonials[active].color}10`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "1.5rem",
              right: "2rem",
              fontSize: "5rem",
              color: testimonials[active].color,
              opacity: 0.08,
              lineHeight: 1,
              fontFamily: "Georgia, serif",
              userSelect: "none",
            }}
          >
            &ldquo;
          </div>

          <div style={{ display: "flex", gap: "1rem", marginBottom: "1.25rem", alignItems: "center" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "50%",
                background: `${testimonials[active].color}20`,
                border: `2px solid ${testimonials[active].color}50`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.9rem",
                fontWeight: 700,
                color: testimonials[active].color,
                fontFamily: "'Space Grotesk', sans-serif",
                flexShrink: 0,
              }}
            >
              {testimonials[active].avatar}
            </div>
            <div>
              <p style={{ fontWeight: 600, color: "#e8f4ff", fontSize: "1rem", marginBottom: "2px" }}>
                {testimonials[active].name}
              </p>
              <p style={{ color: "#6b8aaa", fontSize: "0.85rem" }}>{testimonials[active].role}</p>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: "3px" }}>
              {[...Array(5)].map((_, i) => (
                <span key={i} style={{ color: "#ffd700", fontSize: "1rem" }}>★</span>
              ))}
            </div>
          </div>

          <p
            style={{
              color: "#b8d0e8",
              fontSize: "1.05rem",
              lineHeight: 1.75,
              fontStyle: "italic",
              maxWidth: "780px",
            }}
          >
            &ldquo;{testimonials[active].text}&rdquo;
          </p>
        </div>

        {/* Avatar selector row */}
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          {testimonials.map((t, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              style={{
                width: "46px",
                height: "46px",
                borderRadius: "50%",
                background: i === active ? `${t.color}25` : "#0d1b2e",
                border: `2px solid ${i === active ? t.color : "#1e3050"}`,
                color: i === active ? t.color : "#6b8aaa",
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s",
                fontFamily: "'Space Grotesk', sans-serif",
              }}
              onMouseEnter={(e) => {
                if (i !== active) {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = t.color + "80";
                  (e.currentTarget as HTMLButtonElement).style.color = t.color;
                }
              }}
              onMouseLeave={(e) => {
                if (i !== active) {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "#1e3050";
                  (e.currentTarget as HTMLButtonElement).style.color = "#6b8aaa";
                }
              }}
            >
              {t.avatar}
            </button>
          ))}
        </div>

        {/* Dots */}
        <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "1.5rem" }}>
          {testimonials.map((t, i) => (
            <div
              key={i}
              onClick={() => setActive(i)}
              style={{
                width: i === active ? "24px" : "8px",
                height: "8px",
                borderRadius: "4px",
                background: i === active ? testimonials[active].color : "#1e3050",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}