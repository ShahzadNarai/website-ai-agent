"use client";

const stats = [
  { value: "120+", label: "Projects Delivered" },
  { value: "98%", label: "Client Satisfaction" },
  { value: "3 Days", label: "Avg. Build Time" },
  { value: "40+", label: "Happy Clients" },
];

const team = [
  { name: "Alex Rivera", role: "Founder & Lead Dev", avatar: "AR", color: "#00d4ff" },
  { name: "Priya Sharma", role: "UI/UX Designer", avatar: "PS", color: "#bf7fff" },
  { name: "Omar Khalid", role: "AI Engineer", avatar: "OK", color: "#00ff9d" },
];

export default function AboutUs() {
  return (
    <section
      id="about"
      style={{
        background: "linear-gradient(180deg, #060d18 0%, #08101e 100%)",
        padding: "6rem 2rem",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "4rem" }}>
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
            Who We Are
          </p>
          <h2
            style={{
              fontSize: "clamp(2rem, 4vw, 3rem)",
              fontWeight: 800,
              color: "#e8f4ff",
              fontFamily: "'Syne', sans-serif",
              lineHeight: 1.1,
            }}
          >
            About Us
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

        {/* Two-column layout */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "3rem",
            alignItems: "center",
            marginBottom: "4rem",
          }}
        >
          {/* Left: Text */}
          <div>
            <h3
              style={{
                fontSize: "1.6rem",
                fontWeight: 700,
                color: "#e8f4ff",
                fontFamily: "'Syne', sans-serif",
                marginBottom: "1.25rem",
                lineHeight: 1.25,
              }}
            >
              We Build Websites That Actually Work.
            </h3>
            <p
              style={{
                color: "#6b8aaa",
                fontSize: "0.97rem",
                lineHeight: 1.8,
                marginBottom: "1rem",
              }}
            >
              Dexter AI is a next-generation web builder powered by artificial intelligence.
              We help entrepreneurs, startups, and businesses create complete, production-ready
              websites — without writing a single line of code.
            </p>
            <p
              style={{
                color: "#6b8aaa",
                fontSize: "0.97rem",
                lineHeight: 1.8,
                marginBottom: "2rem",
              }}
            >
              Our platform combines a chat-guided builder with live preview, multi-page generation,
              and real routing — so what you see is exactly what gets deployed.
            </p>

            {/* Feature list */}
            {[
              "AI-guided, page-by-page website generation",
              "Live preview that syncs as you build",
              "Real routing — behaves like a proper web app",
              "Deployable in minutes, not weeks",
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                <span
                  style={{
                    color: "#00d4ff",
                    fontSize: "1rem",
                    marginTop: "1px",
                    flexShrink: 0,
                  }}
                >
                  ✦
                </span>
                <span style={{ color: "#b8d0e8", fontSize: "0.92rem", lineHeight: 1.6 }}>
                  {item}
                </span>
              </div>
            ))}
          </div>

          {/* Right: Stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem",
            }}
          >
            {stats.map((s, i) => (
              <div
                key={i}
                style={{
                  background: "#0d1b2e",
                  border: "1px solid #1e3050",
                  borderRadius: "14px",
                  padding: "1.5rem 1.25rem",
                  textAlign: "center",
                  transition: "all 0.25s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "#00d4ff40";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 20px #00d4ff12";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "#1e3050";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                }}
              >
                <p
                  style={{
                    fontSize: "2rem",
                    fontWeight: 800,
                    color: "#00d4ff",
                    fontFamily: "'Syne', sans-serif",
                    marginBottom: "4px",
                  }}
                >
                  {s.value}
                </p>
                <p style={{ color: "#6b8aaa", fontSize: "0.82rem", lineHeight: 1.4 }}>
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <p
            style={{
              color: "#6b8aaa",
              fontSize: "0.78rem",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
            }}
          >
            Meet the Team
          </p>
        </div>
        <div
          style={{
            display: "flex",
            gap: "1.25rem",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          {team.map((member, i) => (
            <div
              key={i}
              style={{
                background: "#0d1b2e",
                border: "1px solid #1e3050",
                borderRadius: "14px",
                padding: "1.5rem 2rem",
                textAlign: "center",
                minWidth: "180px",
                transition: "all 0.25s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = member.color + "50";
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = "#1e3050";
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: `${member.color}20`,
                  border: `2px solid ${member.color}50`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.9rem",
                  fontWeight: 700,
                  color: member.color,
                  margin: "0 auto 0.75rem",
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                {member.avatar}
              </div>
              <p style={{ fontWeight: 600, color: "#e8f4ff", fontSize: "0.95rem", marginBottom: "3px" }}>
                {member.name}
              </p>
              <p style={{ color: "#6b8aaa", fontSize: "0.8rem" }}>{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}