"use client";

const projects = [
  {
    id: 1,
    title: "NovaMart",
    category: "E-Commerce",
    desc: "Full-stack shopping platform with AI-powered recommendations and seamless checkout.",
    color: "#00d4ff",
    bg: "#0a1628",
    icon: "🛒",
    tags: ["Next.js", "Stripe", "AI"],
  },
  {
    id: 2,
    title: "MedPulse",
    category: "Healthcare",
    desc: "Doctor appointment booking system with real-time availability and telemedicine support.",
    color: "#00ff9d",
    bg: "#0a1f18",
    icon: "🏥",
    tags: ["React", "Node.js", "WebRTC"],
  },
  {
    id: 3,
    title: "FinTrack Pro",
    category: "Finance",
    desc: "Personal finance dashboard with budget tracking, analytics, and investment insights.",
    color: "#ffd700",
    bg: "#1a1600",
    icon: "📊",
    tags: ["Vue.js", "Chart.js", "API"],
  },
  {
    id: 4,
    title: "EduSphere",
    category: "EdTech",
    desc: "Interactive online learning platform with live classes, quizzes, and certifications.",
    color: "#bf7fff",
    bg: "#150a28",
    icon: "🎓",
    tags: ["Next.js", "Socket.io", "AWS"],
  },
  {
    id: 5,
    title: "StayEase",
    category: "Real Estate",
    desc: "Property rental and booking platform with 3D tours and smart search filters.",
    color: "#ff6b6b",
    bg: "#1f0a0a",
    icon: "🏡",
    tags: ["React", "Mapbox", "Prisma"],
  },
  {
    id: 6,
    title: "LaunchPad",
    category: "SaaS",
    desc: "Startup CRM and project management tool with team collaboration features.",
    color: "#ff9d4d",
    bg: "#1f1000",
    icon: "🚀",
    tags: ["Next.js", "Supabase", "Tailwind"],
  },
];

export default function OurWork() {
  return (
    <section
      id="our-work"
      style={{
        background: "linear-gradient(180deg, #060d18 0%, #080f1e 100%)",
        padding: "6rem 2rem",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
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
            Portfolio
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
            Our Work
          </h2>
          <p
            style={{
              color: "#6b8aaa",
              fontSize: "1.05rem",
              maxWidth: "520px",
              margin: "0 auto",
              lineHeight: 1.7,
            }}
          >
            From concept to deployment — here are some of the websites and
            platforms we&apos;ve built for our clients.
          </p>
          {/* Decorative line */}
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

        {/* Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {projects.map((p) => (
            <div
              key={p.id}
              style={{
                background: "#0d1b2e",
                border: "1px solid #1e3050",
                borderRadius: "16px",
                padding: "1.75rem",
                cursor: "pointer",
                transition: "all 0.3s ease",
                position: "relative",
                overflow: "hidden",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                el.style.borderColor = p.color + "60";
                el.style.transform = "translateY(-4px)";
                el.style.boxShadow = `0 12px 40px ${p.color}18`;
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                el.style.borderColor = "#1e3050";
                el.style.transform = "translateY(0)";
                el.style.boxShadow = "none";
              }}
            >
              {/* Top accent line */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "2px",
                  background: `linear-gradient(90deg, ${p.color}, transparent)`,
                }}
              />

              {/* Icon + category */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "1rem",
                }}
              >
                <span style={{ fontSize: "2rem" }}>{p.icon}</span>
                <span
                  style={{
                    fontSize: "0.72rem",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: p.color,
                    background: p.color + "18",
                    padding: "4px 10px",
                    borderRadius: "20px",
                    border: `1px solid ${p.color}30`,
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  {p.category}
                </span>
              </div>

              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  color: "#e8f4ff",
                  fontFamily: "'Syne', sans-serif",
                  marginBottom: "0.6rem",
                }}
              >
                {p.title}
              </h3>

              <p
                style={{
                  color: "#6b8aaa",
                  fontSize: "0.9rem",
                  lineHeight: 1.65,
                  marginBottom: "1.25rem",
                }}
              >
                {p.desc}
              </p>

              {/* Tags */}
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {p.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: "0.72rem",
                      color: "#6b8aaa",
                      background: "#0a1628",
                      border: "1px solid #1e3050",
                      padding: "3px 10px",
                      borderRadius: "6px",
                      fontFamily: "monospace",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}