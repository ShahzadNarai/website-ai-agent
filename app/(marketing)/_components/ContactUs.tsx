"use client";
import { useState } from "react";

export default function ContactUs() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.message) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 1500);
  };

  const inputStyle = {
    width: "100%",
    background: "#0a1628",
    border: "1px solid #1e3050",
    borderRadius: "10px",
    padding: "0.8rem 1rem",
    color: "#e8f4ff",
    fontSize: "0.93rem",
    fontFamily: "'Space Grotesk', sans-serif",
    outline: "none",
    transition: "border-color 0.2s",
  };

  return (
    <section
      id="contact"
      style={{
        background: "linear-gradient(180deg, #08101e 0%, #060d18 100%)",
        padding: "6rem 2rem",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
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
            Get In Touch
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
            Contact Us
          </h2>
          <p style={{ color: "#6b8aaa", fontSize: "1rem", maxWidth: "480px", margin: "0 auto", lineHeight: 1.7 }}>
            Have a project in mind? We&apos;d love to hear about it. Send us a message and we&apos;ll get back to you within 24 hours.
          </p>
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

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1.5fr",
            gap: "2.5rem",
            alignItems: "start",
          }}
        >
          {/* Left info */}
          <div>
            {[
              { icon: "✉", label: "Email", value: "hello@dexterai.com", color: "#00d4ff" },
              { icon: "📞", label: "Phone", value: "+1 (555) 000-0000", color: "#00ff9d" },
              { icon: "📍", label: "Location", value: "San Francisco, CA", color: "#bf7fff" },
              { icon: "🕐", label: "Response Time", value: "Within 24 hours", color: "#ffd700" },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: "1rem",
                  alignItems: "flex-start",
                  padding: "1.1rem",
                  background: "#0d1b2e",
                  border: "1px solid #1e3050",
                  borderRadius: "12px",
                  marginBottom: "0.85rem",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = item.color + "40";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "#1e3050";
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    background: item.color + "18",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.1rem",
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <p style={{ color: "#6b8aaa", fontSize: "0.75rem", marginBottom: "2px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {item.label}
                  </p>
                  <p style={{ color: "#e8f4ff", fontSize: "0.9rem", fontWeight: 500 }}>{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Right form */}
          <div
            style={{
              background: "#0d1b2e",
              border: "1px solid #1e3050",
              borderRadius: "18px",
              padding: "2rem",
            }}
          >
            {sent ? (
              <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
                <h3 style={{ color: "#00ff9d", fontFamily: "'Syne', sans-serif", fontSize: "1.4rem", marginBottom: "0.5rem" }}>
                  Message Sent!
                </h3>
                <p style={{ color: "#6b8aaa", lineHeight: 1.6 }}>
                  Thanks for reaching out. We&apos;ll get back to you within 24 hours.
                </p>
                <button
                  onClick={() => { setSent(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                  style={{
                    marginTop: "1.5rem",
                    padding: "0.7rem 1.5rem",
                    background: "transparent",
                    border: "1px solid #00d4ff40",
                    borderRadius: "10px",
                    color: "#00d4ff",
                    cursor: "pointer",
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: "0.9rem",
                  }}
                >
                  Send Another
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label style={{ display: "block", color: "#6b8aaa", fontSize: "0.78rem", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                      Name
                    </label>
                    <input
                      style={inputStyle}
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      onFocus={(e) => (e.target.style.borderColor = "#00d4ff60")}
                      onBlur={(e) => (e.target.style.borderColor = "#1e3050")}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", color: "#6b8aaa", fontSize: "0.78rem", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                      Email
                    </label>
                    <input
                      style={inputStyle}
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      onFocus={(e) => (e.target.style.borderColor = "#00d4ff60")}
                      onBlur={(e) => (e.target.style.borderColor = "#1e3050")}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", color: "#6b8aaa", fontSize: "0.78rem", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    Subject
                  </label>
                  <input
                    style={inputStyle}
                    placeholder="What's this about?"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    onFocus={(e) => (e.target.style.borderColor = "#00d4ff60")}
                    onBlur={(e) => (e.target.style.borderColor = "#1e3050")}
                  />
                </div>

                <div>
                  <label style={{ display: "block", color: "#6b8aaa", fontSize: "0.78rem", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    Message
                  </label>
                  <textarea
                    style={{ ...inputStyle, minHeight: "120px", resize: "vertical" }}
                    placeholder="Tell us about your project..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    onFocus={(e) => (e.target.style.borderColor = "#00d4ff60")}
                    onBlur={(e) => (e.target.style.borderColor = "#1e3050")}
                  />
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  style={{
                    padding: "0.9rem",
                    background: loading ? "#00d4ff30" : "linear-gradient(135deg, #00d4ff, #0080cc)",
                    border: "none",
                    borderRadius: "10px",
                    color: loading ? "#00d4ff" : "#060d18",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    cursor: loading ? "not-allowed" : "pointer",
                    fontFamily: "'Space Grotesk', sans-serif",
                    transition: "all 0.2s",
                    letterSpacing: "0.03em",
                  }}
                >
                  {loading ? "Sending..." : "Send Message →"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}