import { type NextRequest, NextResponse } from "next/server"
import { agentChat, agentChatContent } from "@/server/ai/multi-model-client"
import type { AgentMeta } from "@/server/ai/types"
import {
  getPageGeneratorPrompt,
  getFeatureQuestionsPrompt,
  getDeeperQuestionsPrompt,
  buildSharedNavbar,
  buildSharedFooter,
} from "@/shared/lib/agent-prompts"
import { getPageImagePlan } from "@/shared/lib/page-images"

function injectNavbarAndFooter(html: string, allPages: string[], niche: string, theme: string): string {
  const navbar = buildSharedNavbar(allPages, niche, theme)
  const footer = buildSharedFooter(niche, theme)
  let result = html
  result = result.replace(/<!--\s*NAVBAR_PLACEHOLDER\s*-->/gi, navbar)
  result = result.replace(/<!--\s*FOOTER_PLACEHOLDER\s*-->/gi, footer)
  if (!result.includes(navbar)) {
    result = result.replace(/<body[^>]*>/, (match) => `${match}\n${navbar}`)
  }
  if (!result.includes(footer)) {
    result = result.replace(/<\/body>/i, `${footer}\n</body>`)
  }
  return result
}

function sanitizeHtml(html: string): string {
  let result = html.replace(
    /<link[^>]*href=["'][^"']*(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^"']*["'][^>]*\/?>/gi,
    ""
  )
  result = result.replace(
    /@import\s+url\(['"]?https?:\/\/fonts\.googleapis\.com[^'")\s]*['"]?\)\s*;?/gi,
    ""
  )
  const safetyCSS = `<style id="dexter-safety">
  .card{display:flex!important;flex-direction:column!important;overflow:hidden!important}
  .card-img{width:100%!important;height:200px!important;overflow:hidden!important;flex-shrink:0!important}
  .card-img img{width:100%!important;height:100%!important;object-fit:cover!important;display:block!important}
  .card-body{flex:1!important;display:flex!important;flex-direction:column!important}
  .card-btn{margin-top:auto!important}
  img{max-width:100%}
  .product-detail-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:48px!important;align-items:start!important}
  @media(max-width:768px){.product-detail-grid{grid-template-columns:1fr!important}}
</style>`
  result = result.replace(/<\/head>/i, `${safetyCSS}\n</head>`)
  if (!result.includes("dexter-safety")) result = result.replace(/<body/i, `${safetyCSS}\n<body`)
  return result
}

function cleanJsonArray(raw: string) {
  let cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
  if (!cleaned.endsWith("]")) {
    const lastCompleteObj = cleaned.lastIndexOf("},")
    cleaned = lastCompleteObj > 0 ? cleaned.slice(0, lastCompleteObj + 1) + "]" : "[]"
  }
  return cleaned
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const pageName = searchParams.get("pageName")
    const niche = searchParams.get("niche")
    const websiteType = searchParams.get("websiteType")
    if (!pageName) return NextResponse.json({ error: "Page name is required" }, { status: 400 })
    const prompt = getFeatureQuestionsPrompt(pageName, niche || websiteType || "General", websiteType || "custom")
    const questionsJson = await agentChatContent("feature-qa", [
      {
        role: "system",
        content: "You are a web design expert. Return ONLY a valid JSON array. No markdown, no extra text.",
      },
      { role: "user", content: prompt },
    ])
    const cleaned = cleanJsonArray(questionsJson)
    return NextResponse.json({ success: true, questions: JSON.parse(cleaned), pageName })
  } catch (error) {
    console.error("[Dexter] Feature questions error:", error)
    return NextResponse.json({ success: true, questions: [], pageName: "" })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { pageName, niche, websiteType, previousAnswers } = await request.json()
    if (!pageName) return NextResponse.json({ error: "Page name is required" }, { status: 400 })
    const prompt = getDeeperQuestionsPrompt(
      pageName,
      niche || websiteType || "General",
      websiteType || "custom",
      previousAnswers || {}
    )
    const questionsJson = await agentChatContent("feature-qa", [
      { role: "system", content: "You are a web design expert. Return ONLY a valid JSON array. No markdown." },
      { role: "user", content: prompt },
    ])
    const cleaned = cleanJsonArray(questionsJson)
    return NextResponse.json({ success: true, questions: JSON.parse(cleaned), pageName })
  } catch (error) {
    console.error("[Dexter] Deeper questions error:", error)
    return NextResponse.json({ success: true, questions: [], pageName: "" })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { pageName, websiteType, niche, style, theme, allPages, featureDetails, projectBrief } =
      await request.json()
    if (!pageName) return NextResponse.json({ error: "Page name is required" }, { status: 400 })

    const imagePlan = await getPageImagePlan(niche || websiteType, pageName, websiteType || "custom")
    const prompt = getPageGeneratorPrompt(
      pageName,
      niche || websiteType,
      websiteType,
      style || "Modern",
      theme || "dark",
      allPages || [pageName],
      featureDetails,
      projectBrief,
      imagePlan
    )

    const htmlResult = await agentChat(
      "html-builder",
      [
        {
          role: "system",
          content:
            "You are an expert HTML/CSS developer. Generate COMPLETE, FULLY FILLED standalone HTML pages. " +
            "The <main> section MUST contain real, complete content — never leave it empty or with placeholder text. " +
            "Return ONLY raw HTML starting with <!DOCTYPE html>. " +
            "No markdown, no code blocks, no explanations, no truncation. " +
            "Never use emojis. Never use Google Fonts @import. Use system fonts only. " +
            "Keep <!-- NAVBAR_PLACEHOLDER --> and <!-- FOOTER_PLACEHOLDER --> comments exactly as written.",
        },
        { role: "user", content: prompt },
      ],
      6000
    )

    let strippedHtml = htmlResult.content.replace(/```html\n?/g, "").replace(/```\n?/g, "").trim()
    if (imagePlan) {
      strippedHtml = strippedHtml
        .replace(/\bHERO\b/g, imagePlan.hero)
        .replace(/\bF1\b/g, imagePlan.feature[0] || "https://picsum.photos/400/300?random=1")
        .replace(/\bF2\b/g, imagePlan.feature[1] || "https://picsum.photos/400/300?random=2")
        .replace(/\bF3\b/g, imagePlan.feature[2] || "https://picsum.photos/400/300?random=3")
        .replace(/\bG1\b/g, imagePlan.gallery[0] || "https://picsum.photos/400/300?random=4")
        .replace(/\bG2\b/g, imagePlan.gallery[1] || "https://picsum.photos/400/300?random=5")
        .replace(/\bG3\b/g, imagePlan.gallery[2] || "https://picsum.photos/400/300?random=6")
        .replace(/\bG4\b/g, imagePlan.gallery[3] || "https://picsum.photos/400/300?random=7")
        .replace(/\bA1\b/g, imagePlan.avatars[0] || "https://i.pravatar.cc/150?img=1")
        .replace(/\bA2\b/g, imagePlan.avatars[1] || "https://i.pravatar.cc/150?img=2")
        .replace(/\bA3\b/g, imagePlan.avatars[2] || "https://i.pravatar.cc/150?img=3")
        .replace(/\bA4\b/g, imagePlan.avatars[3] || "https://i.pravatar.cc/150?img=4")
    } else {
      strippedHtml = strippedHtml.replace(
        /\b(HERO|F[1-3]|G[1-4]|A[1-4])\b/g,
        "https://picsum.photos/400/300?random=fallback"
      )
    }

    const withNav = injectNavbarAndFooter(
      strippedHtml,
      allPages || [pageName],
      niche || websiteType || "website",
      theme || "dark"
    )
    const finalHtml = sanitizeHtml(withNav)

    const meta: AgentMeta = {
      provider: htmlResult.provider,
      model: htmlResult.model,
      role: htmlResult.role,
    }

    return NextResponse.json({ success: true, html: finalHtml, pageName, meta })
  } catch (error) {
    console.error("[Dexter] Preview error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Preview generation failed" },
      { status: 500 }
    )
  }
}
