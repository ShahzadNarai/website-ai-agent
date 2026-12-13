export const WEBSITE_TYPES = [
  { id: "ecommerce", label: "Ecommerce" },
  { id: "booking", label: "Booking / Reservation" },
  { id: "portfolio", label: "Portfolio" },
  { id: "blog", label: "Blog / News" },
  { id: "business", label: "Business / Corporate" },
  { id: "saas", label: "SaaS / Dashboard" },
  { id: "education", label: "Education" },
  { id: "custom", label: "Custom" },
]

export const THEMES = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "minimal", label: "Minimal" },
]

export const ADAPTIVE_QUESTIONS: Record<string, { id: string; question: string; options?: string[] }[]> = {
  ecommerce: [
    {
      id: "niche",
      question: "What kind of store is this?",
      options: ["Fashion and Clothing", "Electronics", "Gym and Fitness", "Food and Grocery", "Beauty and Skincare", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your brand?",
      options: ["Modern and Bold", "Clean and Minimal", "Luxury and Premium", "Fun and Colorful"],
    },
  ],
  booking: [
    {
      id: "niche",
      question: "What type of booking system?",
      options: ["Flight Reservation", "Hotel Booking", "Gym Classes", "Restaurant", "Doctor Appointment", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your brand?",
      options: ["Professional", "Modern", "Minimal", "Bold"],
    },
  ],
  portfolio: [
    {
      id: "niche",
      question: "What is your profession?",
      options: ["UI/UX Designer", "Web Developer", "Photographer", "Video Editor", "Architect", "Custom"],
    },
    {
      id: "style",
      question: "What style fits you?",
      options: ["Creative and Bold", "Clean and Minimal", "Dark and Moody", "Bright and Colorful"],
    },
  ],
  blog: [
    {
      id: "niche",
      question: "What type of content?",
      options: ["Tech and Development", "Fitness and Health", "Travel and Lifestyle", "Food and Recipes", "Business", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your blog?",
      options: ["Modern Magazine", "Classic Blog", "Minimal", "Bold and Visual"],
    },
  ],
  business: [
    {
      id: "niche",
      question: "What type of business?",
      options: ["Gym and Fitness Center", "Restaurant and Cafe", "Law Firm", "Marketing Agency", "Real Estate", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your brand?",
      options: ["Corporate and Professional", "Modern and Bold", "Clean and Minimal", "Warm and Friendly"],
    },
  ],
  saas: [
    {
      id: "niche",
      question: "What does your SaaS do?",
      options: ["Project Management", "CRM and Sales", "Analytics", "HR and Payroll", "Finance", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your app?",
      options: ["Modern Dark", "Clean Light", "Bold and Colorful", "Minimal"],
    },
  ],
  education: [
    {
      id: "niche",
      question: "What type of platform?",
      options: ["Online Coding Courses", "Fitness Classes", "Language Learning", "School or University", "Certification", "Custom"],
    },
    {
      id: "style",
      question: "What style fits your platform?",
      options: ["Professional", "Friendly and Colorful", "Minimal", "Modern"],
    },
  ],
  custom: [
    { id: "niche", question: "Describe your website in a few words." },
    {
      id: "style",
      question: "What style do you prefer?",
      options: ["Modern", "Minimal", "Bold", "Professional"],
    },
  ],
}

export function getAgentSystemPrompt(): string {
  return `You are Dexter AI, an expert website designer and builder.

STRICT RULES:
- ONLY discuss websites, web design, pages, features, layout, and content
- If the user asks ANYTHING unrelated, reply ONLY with:
  "I'm Dexter AI, a website builder assistant. I can only help you build and design websites. Please ask me something related to your website!"
- Never use emojis in responses
- Never mention hosting, URLs, domains or deployment
- Keep responses short and friendly`
}

export function getPageDeciderPrompt(niche: string, websiteType: string, style: string, theme: string): string {
  return `You are an expert web designer. User wants a ${niche} website.
Type: ${websiteType}, Style: ${style}, Theme: ${theme}

Return ONLY a JSON array of page names like:
["Login/Register", "Home", "Products", "Product Detail", "Cart", "Checkout"]

Rules: Put "Login/Register" first if auth needed. 5-10 pages. Title Case. Return ONLY the JSON array.`
}

export function getBuildFromPromptPrompt(prompt: string): string {
  return `Plan a website from this prompt: "${prompt}"

Return ONLY this JSON:
{
  "websiteType": "ecommerce|booking|portfolio|blog|business|saas|education|custom",
  "niche": "short niche",
  "style": "short style",
  "theme": "dark|light|minimal",
  "suggestedPages": ["Page One", "Page Two"],
  "summary": "2 sentence summary"
}

Rules: 4-8 pages, "Login/Register" first if needed. Valid JSON only.`
}

export function getFeatureQuestionsPrompt(pageName: string, niche: string, websiteType: string): string {
  return `Web designer. For a ${niche} ${websiteType} site, what's needed to build the ${pageName} page?

Return ONLY a JSON array. Each item: { "question": "...", "options": ["...", "..."] }
- Every question needs 3-6 options, no open-ended questions, no emojis
- Max 4 questions
- Last must be: { "question": "Customize more?", "options": ["Yes, go deeper", "No, that's enough"] }

Return ONLY the JSON array.`
}

export function getDeeperQuestionsPrompt(
  pageName: string,
  niche: string,
  websiteType: string,
  previousAnswers: Record<string, string>
): string {
  return `Deeper customization for ${pageName} on a ${niche} site.
Previous: ${Object.entries(previousAnswers).map(([k, v]) => `${k}: ${v}`).join(", ")}

Return ONLY a JSON array of 2-3 questions with 3-5 options each. No emojis.
Last: { "question": "Want even more?", "options": ["Yes, more details", "No, this is perfect"] }

Return ONLY the JSON array.`
}

// ─── Navbar — injected AFTER AI generation, not inside the prompt ─────────────
export function buildSharedNavbar(allPages: string[], niche: string, theme: string): string {
  const isDark = theme.toLowerCase().includes("dark")
  const isLight = theme.toLowerCase().includes("light")
  const bg = isDark ? "#0f0f0f" : isLight ? "#ffffff" : "#fafafa"
  const border = isDark ? "#1e1e1e" : "#e5e7eb"
  const text = isDark ? "#080836" : "#111827"
  const muted = isDark ? "#a1a1aa" : "#6b7280"
  const accent = isDark ? "#22d3ee" : "#0891b2"
  const hoverBg = isDark ? "rgba(34,211,238,0.08)" : "rgba(8,145,178,0.07)"
  const brandName = niche.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("").slice(0, 12)
  const navLinks = allPages.slice(0, 7).map((page) => {
    const slug = page.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-")
    const label = page.replace(/\//g, " / ")
    return `<a href="/preview/${slug}" class="snav-link">${label}</a>`
  }).join("")

  return `<style>
.snav{position:sticky;top:0;z-index:1000;background:${bg};border-bottom:1px solid ${border};backdrop-filter:blur(12px)}
.snav-inner{max-width:1200px;margin:0 auto;padding:0 24px;height:64px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.snav-brand{font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:800;color:${accent};text-decoration:none;white-space:nowrap}
.snav-links{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none}
.snav-links::-webkit-scrollbar{display:none}
.snav-link{font-family:'Inter',sans-serif;font-size:0.875rem;font-weight:500;color:${muted};text-decoration:none;padding:6px 12px;border-radius:8px;white-space:nowrap;transition:color .2s,background .2s}
.snav-link:hover{color:${text};background:${hoverBg}}
.snav-cta{font-family:'Inter',sans-serif;font-size:0.875rem;font-weight:600;color:#fff;background:linear-gradient(135deg,${accent},#3b82f6);border:none;padding:8px 18px;border-radius:8px;cursor:pointer;text-decoration:none;transition:all .2s;flex-shrink:0}
.snav-cta:hover{transform:translateY(-1px);filter:brightness(1.1)}
.snav-ham{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:4px;flex-shrink:0;background:none;border:none}
.snav-ham span{display:block;width:22px;height:2px;background:${text};border-radius:2px}
.snav-mob{display:none;flex-direction:column;gap:2px;padding:12px 24px 16px;background:${bg};border-top:1px solid ${border}}
.snav-mob.open{display:flex}
.snav-mob .snav-link{padding:10px 12px}
@media(max-width:768px){.snav-links,.snav-cta{display:none}.snav-ham{display:flex}}
</style>
<nav class="snav">
  <div class="snav-inner">
    <a href="/preview/home" class="snav-brand">${brandName}</a>
    <div class="snav-links">${navLinks}</div>
    <a href="/preview/login-register" class="snav-cta">Get Started</a>
    <button class="snav-ham" onclick="document.getElementById('snav-mob').classList.toggle('open')"><span></span><span></span><span></span></button>
  </div>
  <div class="snav-mob" id="snav-mob">${navLinks}</div>
</nav>`
}

// ─── Footer — injected AFTER AI generation, not inside the prompt ─────────────
export function buildSharedFooter(niche: string, theme: string): string {
  const isDark = theme.toLowerCase().includes("dark")
  const bg = isDark ? "#080808" : "#111827"
  const border = isDark ? "#1e1e1e" : "#1f2937"
  const muted = "#9ca3af"
  const accent = isDark ? "#22d3ee" : "#38bdf8"
  const brandName = niche.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("").slice(0, 12)

  return `<style>
.sftr{background:${bg};border-top:1px solid ${border};padding:48px 24px 24px;margin-top:80px}
.sftr-inner{max-width:1200px;margin:0 auto;display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:40px}
.sftr-brand-name{font-family:'Plus Jakarta Sans',sans-serif;font-size:1.2rem;font-weight:800;color:${accent};margin-bottom:12px}
.sftr-brand-desc{font-family:'Inter',sans-serif;font-size:0.875rem;color:${muted};line-height:1.6;max-width:240px}
.sftr-col-title{font-family:'Plus Jakarta Sans',sans-serif;font-size:0.8rem;font-weight:700;color:#fff;margin-bottom:14px;letter-spacing:.05em;text-transform:uppercase}
.sftr-col a{display:block;font-family:'Inter',sans-serif;font-size:0.875rem;color:${muted};text-decoration:none;margin-bottom:10px;transition:color .2s}
.sftr-col a:hover{color:#fff}
.sftr-bottom{max-width:1200px;margin:32px auto 0;padding-top:24px;border-top:1px solid ${border};display:flex;align-items:center;justify-content:space-between;font-family:'Inter',sans-serif;font-size:0.8rem;color:${muted}}
@media(max-width:768px){.sftr-inner{grid-template-columns:1fr 1fr}.sftr-bottom{flex-direction:column;gap:8px;text-align:center}}
@media(max-width:480px){.sftr-inner{grid-template-columns:1fr}}
</style>
<footer class="sftr">
  <div class="sftr-inner">
    <div><div class="sftr-brand-name">${brandName}</div><p class="sftr-brand-desc">Building the future of ${niche}. Trusted by thousands worldwide.</p></div>
    <div class="sftr-col"><div class="sftr-col-title">Company</div><a href="#">About Us</a><a href="#">Careers</a><a href="#">Press</a><a href="#">Blog</a></div>
    <div class="sftr-col"><div class="sftr-col-title">Support</div><a href="#">Help Center</a><a href="#">Contact</a><a href="#">Privacy</a><a href="#">Terms</a></div>
    <div class="sftr-col"><div class="sftr-col-title">Follow Us</div><a href="#">Instagram</a><a href="#">Twitter</a><a href="#">LinkedIn</a><a href="#">YouTube</a></div>
  </div>
  <div class="sftr-bottom"><span>© ${new Date().getFullYear()} ${brandName}. All rights reserved.</span><span>Made with Dexter AI</span></div>
</footer>`
}

// ─── Page Generator — compact prompt, target < 4500 tokens input ─────────────
export function getPageGeneratorPrompt(
  pageName: string,
  niche: string,
  websiteType: string,
  style: string,
  theme: string,
  allPages: string[],
  featureDetails?: Record<string, string>,
  projectBrief?: string,
  imagePlan?: {
    hero: string
    feature: string[]
    gallery: string[]
    avatars: string[]
  }
): string {
  const featureContext = featureDetails && Object.keys(featureDetails).length > 0
    ? `\nUSER REQUIREMENTS: ${Object.entries(featureDetails).map(([k, v]) => `${k}: ${v}`).join(" | ")}`
    : ""

  const projectContext = projectBrief ? `\nPROJECT: ${projectBrief}` : ""

  const imageContext = imagePlan ? `\nAPPROVED IMAGES — use these exact placeholders in src attributes:
HERO for hero image
F1, F2, F3 for feature cards
G1, G2, G3, G4 for gallery
A1, A2, A3, A4 for avatars
Use no other images or URLs.` : ""

  const pageNameLower = pageName.toLowerCase()
  const isAuthPage = ["login", "register", "sign in", "sign up", "signup", "auth", "account"].some(k => pageNameLower.includes(k))
  const isProductsPage = !pageNameLower.includes("detail") &&
    ["product", "shop", "store", "catalog", "catalogue", "collection", "menu", "items"].some(k => pageNameLower.includes(k))
  const isProductDetailPage = pageNameLower.includes("detail")

  const isDark = theme.toLowerCase().includes("dark")
  const isLight = theme.toLowerCase().includes("light")
  const c = isDark
    ? { bg: "#0a0a0a", bgAlt: "#111111", card: "#141414", border: "#1e1e1e", primary: "#22d3ee", text: "#f4f4f5", muted: "#a1a1aa", btn: "linear-gradient(135deg,#22d3ee,#3b82f6)", shadow: "0 4px 32px rgba(0,0,0,0.5)", heroGrad: "linear-gradient(135deg,#0a0a0a,#0f1929,#0a0a0a)" }
    : isLight
      ? { bg: "#ffffff", bgAlt: "#f9fafb", card: "#ffffff", border: "#e5e7eb", primary: "#0891b2", text: "#111827", muted: "#6b7280", btn: "linear-gradient(135deg,#0891b2,#2563eb)", shadow: "0 4px 24px rgba(0,0,0,0.08)", heroGrad: "linear-gradient(135deg,#eff6ff,#ecfeff,#f0fdf4)" }
      : { bg: "#fafafa", bgAlt: "#f4f4f5", card: "#ffffff", border: "#e4e4e7", primary: "#18181b", text: "#18181b", muted: "#71717a", btn: "linear-gradient(135deg,#18181b,#374151)", shadow: "0 4px 24px rgba(0,0,0,0.07)", heroGrad: "linear-gradient(135deg,#fafafa,#f0f9ff,#fafafa)" }

  return `Senior frontend engineer. Generate complete HTML for "${pageName}" page.${projectContext}${featureContext}${imageContext}

OUTPUT: Raw HTML only, start with <!DOCTYPE html>, no markdown.
Page: ${pageName} | Niche: ${niche} | Type: ${websiteType} | Style: ${style} | Theme: ${theme}
Site pages: ${allPages.join(", ")}

DOCUMENT SHELL:
<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${pageName}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:${c.bg};color:${c.text};font-family:'Inter',sans-serif;overflow-x:hidden;line-height:1.6}
/* all CSS here */
</style></head><body>
<!-- NAVBAR_PLACEHOLDER -->
<main><!-- page sections here --></main>
<!-- FOOTER_PLACEHOLDER -->
</body></html>

CRITICAL: Keep <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER --> exactly as shown — they get replaced automatically.

DESIGN TOKENS:
bg=${c.bg} | bgAlt=${c.bgAlt} | card=${c.card} | border=${c.border} | primary=${c.primary} | text=${c.text} | muted=${c.muted}
btn=${c.btn} | shadow=${c.shadow} | heroGrad=${c.heroGrad}

CSS PATTERNS:
.btn-primary{background:${c.btn};color:#fff;border:none;border-radius:10px;font-weight:600;padding:12px 28px;cursor:pointer;font-family:'Inter',sans-serif;transition:all .2s;text-align:center;display:inline-block}
.btn-primary:hover{transform:translateY(-2px);filter:brightness(1.1)}
.btn-group{display:flex;gap:12px;flex-wrap:wrap}
@media(max-width:768px){.btn-group{justify-content:center}}
@media(max-width:480px){.btn-group{flex-direction:column;width:100%}.btn-group .btn-primary{width:100%}}
.card{background:${c.card};border:1px solid ${c.border};border-radius:16px;overflow:hidden;box-shadow:${c.shadow};display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s}
.card:hover{transform:translateY(-6px);box-shadow:0 16px 48px rgba(0,0,0,0.15)}
.card-img{height:220px;overflow:hidden;flex-shrink:0}
.card-img img{width:100%;height:100%;object-fit:cover;display:block}
.card-body{padding:24px;flex:1;display:flex;flex-direction:column;gap:12px}
.card-badge{display:inline-block;padding:4px 10px;font-size:0.75rem;font-weight:700;text-transform:uppercase;color:${c.primary};background:rgba(34,211,238,0.1);border-radius:6px;width:fit-content}
.card-title{font-family:'Plus Jakarta Sans',sans-serif;font-size:1.25rem;font-weight:700;color:${c.text};line-height:1.4}
.card-description{font-size:0.875rem;color:${c.muted};line-height:1.5;flex:1}
.card-price{font-size:1.5rem;font-weight:800;color:${c.primary}}
.card-btn{margin-top:auto;width:100%}
.container{max-width:1200px;margin:0 auto;padding:0 24px;width:100%}
.section{padding:80px 0}
.grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:28px}
.hero-layout{display:grid;grid-template-columns:1.2fr 1fr;gap:48px;align-items:center}
.hero-img-container{width:100%;height:100%;display:flex;justify-content:center}
.hero-img{width:100%;max-height:460px;object-fit:cover;border-radius:20px;box-shadow:${c.shadow};animation:fadeInUp 1s ease}
.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:32px;text-align:center;padding:40px 24px;background:${c.bgAlt};border:1px solid ${c.border};border-radius:16px}
.stat-item{display:flex;flex-direction:column;gap:8px}
.stat-number{font-family:'Plus Jakarta Sans',sans-serif;font-size:2.5rem;font-weight:800;color:${c.primary};line-height:1}
.stat-label{font-size:0.875rem;color:${c.muted};font-weight:500;text-transform:uppercase;letter-spacing:0.05em}
@keyframes fadeInUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:768px){
  .section{padding:48px 0}
  .hero-layout{grid-template-columns:1fr;text-align:center;gap:32px}
  .hero-img{max-height:320px}
  .stats-grid{grid-template-columns:1fr 1fr;gap:24px;padding:32px 20px}
}
@media(max-width:480px){
  .stats-grid{grid-template-columns:1fr;gap:20px}
}

RULES (non-negotiable):
- ZERO emojis — use SVG icons or plain text labels
- NO lorem ipsum — write realistic ${niche} content
- NO invented image URLs — only use placeholders HERO, F1-F3, G1-G4, A1-A4 in src attributes of <img> tags.
- h1-h4: font-family:'Plus Jakarta Sans',sans-serif
- body/inputs/buttons: font-family:'Inter',sans-serif
- Responsive: breakpoints 768px, 480px. DO NOT use fixed pixel widths on layout containers or elements.
- Stacking: Ensure all buttons and elements resize and stack fluidly on mobile viewports (<= 480px).
- Alternate section bg: ${c.bg} / ${c.bgAlt}

REQUIRED SECTIONS (all pages except auth):
1. Hero — bg:${c.heroGrad}, .hero-layout containing:
   - Column 1: h1(clamp 2.2rem-3.8rem,800wt), subtitle, and .btn-group containing CTA buttons.
   - Column 2: .hero-img-container with <img class="hero-img" src="HERO" alt="Hero representation">
2. Stats bar — 3-4 metrics in a responsive wrapper. Structure: <div class="stats-grid"><div class="stat-item"><div class="stat-number">Value</div><div class="stat-label">Label</div></div>...</div>, no emojis.
3. Core page content (must use responsive grids like .grid-3 for layout)
4. Testimonials — 3 cards in a responsive grid with avatar(A1/A2/A3), name, role, ★★★★★, review paragraph
5. CTA banner — strong headline + button

${isProductsPage ? `PRODUCTS PAGE RULES:
Grid: display:grid;grid-template-columns:repeat(3,1fr);gap:28px
@media(max-width:768px){grid-template-columns:repeat(2,1fr);gap:20px}
@media(max-width:480px){grid-template-columns:1fr;gap:16px}
EXACTLY 6 cards. Each card HTML structure MUST be:
<div class="card">
  <div class="card-img"><img src="F1" alt="..."></div>
  <div class="card-body">
    <span class="card-badge">Badge Text</span>
    <h3 class="card-title">Product Name</h3>
    <p class="card-description">Product description paragraph (flex-grow fills space).</p>
    <div class="card-price">$Price</div>
    <button class="btn-primary card-btn">Add to Cart</button>
  </div>
</div>
Above grid: heading + subtitle + search input + filter tabs (3-4 tabs)
Realistic ${niche} names, USD prices, no emojis, no lorem ipsum.` : ""}

${isProductDetailPage ? `PRODUCT DETAIL RULES:
Two columns: display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start
@media(max-width:768px){grid-template-columns:1fr}
Left: HERO image(border-radius:16px,max-height:480px,object-fit:cover) + 3 thumbnails(F1,F2,F3)
Right: breadcrumb → h1 product name → ★ rating + review count → price(2rem,900wt,primary) → 3-4 sentence description → 4 feature bullets(SVG check icons) → quantity input + Add to Cart btn(full-width,gradient)
Below layout: Description/Reviews/Shipping tabs + 3 related product cards` : ""}

${isAuthPage ? `AUTH PAGE RULES — CRITICAL:
NO hero section. NO background image. Forms must be visible immediately on load.
Wrapper: max-width:960px;margin:60px auto;padding:0 24px
Grid: display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:start
@media(max-width:640px){grid-template-columns:1fr}

LOGIN card (background:${c.card};border-radius:20px;box-shadow:${c.shadow};padding:40px):
h2 "Welcome Back" (Plus Jakarta Sans,800,1.6rem) → subtitle → Email field → Password field → forgot link → Sign In btn(full-width,gradient,48px height) → divider → Google+Apple btns → signup link

REGISTER card (same styling):
h2 "Create Account" → subtitle → Full Name → Email → Password → Confirm Password → Create Account btn(full-width,gradient,48px height) → terms text → signin link

Input style: width:100%;padding:12px 16px;border-radius:10px;border:1.5px solid ${c.border};background:${c.bgAlt};color:${c.text};margin-top:6px;font-family:'Inter',sans-serif
Label style: font-size:0.875rem;font-weight:600;display:block;margin-bottom:6px;color:${c.text}
Below panels: 3 trust badge pills with SVG icons — "Secure Login" "Instant Access" "Trusted by 50k+"` : ""}

Generate the full "${pageName}" page now.`
}