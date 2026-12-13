import { type NextRequest, NextResponse } from "next/server"
import { agentChat, agentChatContent } from "@/server/ai/multi-model-client"
import type { ChatMessage, AgentMeta } from "@/server/ai/types"
import {
  getAgentSystemPrompt,
  getBuildFromPromptPrompt,
  getPageDeciderPrompt,
} from "@/shared/lib/agent-prompts"
import { normalizePageName, toDisplayTitleCase } from "@/shared/lib/text-case"

type BuilderConversationMessage = {
  role: "agent" | "user"
  content: string
}

type PromptBuildPlan = {
  websiteType: string
  niche: string
  style: string
  theme: string
  suggestedPages: string[]
  summary: string
}

const OFF_TOPIC_REPLY =
  "I'm Dexter AI, a website builder assistant. I can only help you build and design websites. Please ask me something related to your website!"

function toMeta(result: { provider: string; model: string; role: string }): AgentMeta {
  return {
    provider: result.provider as AgentMeta["provider"],
    model: result.model,
    role: result.role as AgentMeta["role"],
  }
}

async function isOffTopic(message: string): Promise<boolean> {
  const result = await agentChatContent("classifier", [
    {
      role: "system",
      content: `You are a classifier. Your only job is to decide if a user message is related to website building, web design, pages, features, layout, or content.
Reply with ONLY "yes" if it is off-topic (unrelated to websites), or "no" if it is related to website building.
Examples of OFF-TOPIC: "hii", "hello", "how are you", "what is 2+2", "tell me a joke", "who are you", "what can you do", "write code for me"
Examples of ON-TOPIC: "build me a portfolio", "I want an ecommerce site", "add a contact page", "make it dark theme"
Reply with ONLY the word "yes" or "no". Nothing else.`,
    },
    { role: "user", content: message },
  ])
  return result.trim().toLowerCase().startsWith("yes")
}

function normalizeSuggestedPages(pages: string[]) {
  return pages.map((page) => normalizePageName(page))
}

export async function POST(request: NextRequest) {
  try {
    const { messages, currentStep, websiteType, niche, style, theme, prompt } =
      (await request.json()) as {
        messages: BuilderConversationMessage[]
        currentStep: string
        websiteType: string
        niche?: string
        style?: string
        theme?: string
        prompt?: string
      }

    if (!messages) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 })
    }

    const freeTextSteps = ["build_from_prompt", "chat", "complete", ""]
    const userMessage = prompt || messages[messages.length - 1]?.content || ""

    if (freeTextSteps.includes(currentStep) && userMessage.trim().length > 0) {
      const offTopic = await isOffTopic(userMessage)
      if (offTopic) {
        return NextResponse.json({
          success: true,
          message: OFF_TOPIC_REPLY,
          offTopic: true,
          nextStep: currentStep,
          suggestedPages: [],
          isPageSuggestion: false,
        })
      }
    }

    let response = ""
    let suggestedPages: string[] = []
    let isPageSuggestion = false
    let nextStep = currentStep
    let meta: AgentMeta | undefined

    if (currentStep === "build_from_prompt") {
      const sourcePrompt = prompt || messages[messages.length - 1]?.content || ""

      const planResult = await agentChat("planner", [
        {
          role: "system",
          content: "You are a web strategist. Return only valid JSON.",
        },
        { role: "user", content: getBuildFromPromptPrompt(sourcePrompt) },
      ])

      meta = toMeta(planResult)
      const planJson = planResult.content

      let plan: PromptBuildPlan

      try {
        const cleaned = planJson
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim()

        plan = JSON.parse(cleaned) as PromptBuildPlan
      } catch {
        plan = {
          websiteType: "custom",
          niche: "Custom website",
          style: "Modern",
          theme: "dark",
          suggestedPages: ["Home", "About", "Services", "Contact"],
          summary:
            "I'll turn your prompt into a complete multi-page website and start building it now.",
        }
      }

      plan = {
        ...plan,
        niche: toDisplayTitleCase(plan.niche || "Custom website"),
        style: toDisplayTitleCase(plan.style || "Modern"),
        suggestedPages: normalizeSuggestedPages(plan.suggestedPages || []),
      }

      response = plan.summary
      suggestedPages = plan.suggestedPages
      nextStep = "generating"
      isPageSuggestion = true

      return NextResponse.json({
        success: true,
        message: response,
        nextStep,
        suggestedPages,
        isPageSuggestion,
        offTopic: false,
        websiteType: plan.websiteType,
        niche: plan.niche,
        style: plan.style,
        theme: plan.theme,
        projectBrief: sourcePrompt,
        meta,
      })
    } else if (currentStep === "suggest_pages") {
      const pageDeciderPrompt = getPageDeciderPrompt(
        niche || websiteType,
        websiteType,
        style || "Modern",
        theme || "dark"
      )

      const pagesResult = await agentChat("page-decider", [
        {
          role: "system",
          content: "You are a web design expert. Return only a JSON array of page names.",
        },
        { role: "user", content: pageDeciderPrompt },
      ])

      try {
        const cleaned = pagesResult.content
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim()
        suggestedPages = normalizeSuggestedPages(JSON.parse(cleaned) as string[])
      } catch {
        suggestedPages = ["Login/Register", "Home", "Dashboard", "Profile", "Settings"]
      }

      isPageSuggestion = true
      nextStep = "generating"

      const chatResult = await agentChat("chat", [
        { role: "system", content: getAgentSystemPrompt() },
        {
          role: "user",
          content: `Tell the user excitedly that you will build their ${niche || websiteType} website with these pages: ${suggestedPages.join(", ")}.
Mention 1-2 unique/creative pages you included specifically for ${niche || websiteType}.
Keep it under 3 sentences. Be enthusiastic!`,
        },
      ])

      response = chatResult.content
      meta = toMeta(chatResult)
    } else {
      const chatMessages: ChatMessage[] = [
        { role: "system", content: getAgentSystemPrompt() },
        ...messages.slice(-10).map(
          (m): ChatMessage => ({
            role: m.role === "agent" ? "assistant" : "user",
            content: m.content,
          })
        ),
      ]

      const chatResult = await agentChat("chat", chatMessages)
      response = chatResult.content
      meta = toMeta(chatResult)
    }

    return NextResponse.json({
      success: true,
      message: response,
      nextStep,
      suggestedPages,
      isPageSuggestion,
      offTopic: false,
      meta,
    })
  } catch (error) {
    console.error("[Dexter] Agent error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Agent failed" },
      { status: 500 }
    )
  }
}
