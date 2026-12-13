"use client"

import { useEffect, useRef, useState } from "react"
import { ADAPTIVE_QUESTIONS, THEMES, WEBSITE_TYPES } from "@/shared/lib/agent-prompts"
import { PREVIEW_STORAGE_KEY } from "@/shared/lib/preview-site"
import { normalizePageName, toDisplayTitleCase } from "@/shared/lib/text-case"
import { BuilderState, Choice, FeatureQuestion, Message } from "@/shared/types"
import { BuildContext, PromptBuildResponse, PromptQuestion } from "@/shared/types/api"
import { SavedProject } from "@/shared/lib/saved-projects"

// ── Helpers ───────────────────────────────────────────────────────────────────

function generateId() {
  return Math.random().toString(36).slice(2, 11)
}

function createWelcomeMessage(): Message {
  return {
    id: generateId(),
    role: "agent",
    content:
      "Hi! I'm Dexter, your AI website builder.\n\nChoose options if you want, or just type one full prompt like: build me a flight booking website with login, search, results, payment, and a modern dark UI.",
    timestamp: new Date(),
    options: WEBSITE_TYPES.map((type) => type.label),
  }
}

function getQuestionMessage(question: PromptQuestion, pageName?: string) {
  const normalizedOptions =
    question.options && question.options.length > 0
      ? question.options
      : ["Clean and simple", "Balanced and professional", "Bold and premium"]
  return {
    content: pageName ? `Let's customize your ${pageName} page. ${question.question}` : question.question,
    options: normalizedOptions,
  }
}

// ── Initial state ─────────────────────────────────────────────────────────────

const initialState: BuilderState = {
  messages: [],
  choices: [],
  currentStep: "website_type",
  websiteType: "",
  projectBrief: "",
  selectedPages: [],
  generatedPages: [],
  activePageIndex: 0,
  isGenerating: false,
  isComplete: false,
  featureQuestions: [],
  currentFeatureIndex: 0,
  currentPageIndex: 0,
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export default function useBuilderState() {
  const [state, setState] = useState<BuilderState>(() => ({
    ...initialState,
    messages: [createWelcomeMessage()],
  }))

  const [adaptiveQuestionIndex, setAdaptiveQuestionIndex] = useState(0)
  const [niche, setNiche] = useState("")
  const [style, setStyle] = useState("")
  const [theme, setTheme] = useState("dark")
  const [projectBrief, setProjectBrief] = useState("")
  const [showSavePanel, setShowSavePanel] = useState(false)
  const [showAIChat, setShowAIChat] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [state.messages])

  // Persist generated pages to localStorage for the preview route
  useEffect(() => {
    window.localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify({ pages: state.generatedPages }))
  }, [state.generatedPages])

  // ── Message helpers ─────────────────────────────────────────────────────────

  function addAgentMessage(content: string, extras?: Partial<Message>) {
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, { id: generateId(), role: "agent", content, timestamp: new Date(), ...extras }],
    }))
  }

  function addUserMessage(content: string) {
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, { id: generateId(), role: "user", content, timestamp: new Date() }],
    }))
  }

  function addChoice(question: string, answer: string, step: string) {
    setState((prev) => ({
      ...prev,
      choices: [...prev.choices, { id: generateId(), question, answer, step }],
    }))
  }

  // ── Page generation ─────────────────────────────────────────────────────────

  async function generatePreview(
    pageName: string,
    allPages: string[],
    featureDetails?: Record<string, string>,
    buildContext?: BuildContext
  ) {
    const context = buildContext || { websiteType: state.websiteType, niche, style, theme, projectBrief }

    setState((prev) => ({
      ...prev,
      generatedPages: [
        ...prev.generatedPages,
        { name: pageName, html: "", isGenerating: true, featureDetails },
      ],
      activePageIndex: prev.generatedPages.length,
    }))

    try {
      const res = await fetch("/api/builder-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageName,
          websiteType: context.websiteType,
          niche: context.niche,
          style: context.style,
          theme: context.theme,
          allPages,
          featureDetails,
          projectBrief: context.projectBrief,
        }),
      })

      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`)
      const data = await res.json()
      if (data.error || !data.html) throw new Error(data.error || "Empty HTML")

      setState((prev) => ({
        ...prev,
        generatedPages: prev.generatedPages.map((page) =>
          page.name === pageName ? { ...page, html: data.html, isGenerating: false } : page
        ),
      }))
    } catch (error) {
      console.error("Preview generation failed:", error)
      setState((prev) => ({
        ...prev,
        generatedPages: prev.generatedPages.map((page) =>
          page.name === pageName ? { ...page, isGenerating: false } : page
        ),
      }))
      addAgentMessage(`Could not generate the ${pageName} page — the AI provider may be rate limited. You can retry in a moment.`)
    }
  }

  // ── Regenerate ──────────────────────────────────────────────────────────────

  async function handleRegenerate(pageName: string) {
    addAgentMessage(`Regenerating ${pageName} page with fresh AI output...`)

    setState((prev) => ({
      ...prev,
      generatedPages: prev.generatedPages.map((page) =>
        page.name === pageName ? { ...page, html: "", isGenerating: true } : page
      ),
    }))

    try {
      const res = await fetch("/api/builder-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageName,
          websiteType: state.websiteType,
          niche,
          style,
          theme,
          allPages: state.selectedPages,
          projectBrief,
        }),
      })

      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`)
      const data = await res.json()
      if (data.error || !data.html) throw new Error(data.error || "Empty HTML")

      setState((prev) => ({
        ...prev,
        generatedPages: prev.generatedPages.map((page) =>
          page.name === pageName ? { ...page, html: data.html, isGenerating: false } : page
        ),
      }))
      addAgentMessage(`${pageName} has been regenerated.`)
    } catch (error) {
      console.error("Regenerate failed:", error)
      setState((prev) => ({
        ...prev,
        generatedPages: prev.generatedPages.map((page) =>
          page.name === pageName ? { ...page, isGenerating: false } : page
        ),
      }))
      addAgentMessage(`Could not regenerate ${pageName}. Please try again in a moment.`)
    }
  }

  // ── Load saved project ──────────────────────────────────────────────────────

  function handleLoadProject(project: SavedProject) {
    setNiche(project.niche)
    setStyle(project.style)
    setTheme(project.theme)
    setState((prev) => ({
      ...prev,
      websiteType: project.websiteType,
      selectedPages: project.pages.map((p) => p.name),
      generatedPages: project.pages.map((p) => ({ name: p.name, html: p.html, isGenerating: false })),
      activePageIndex: 0,
      currentStep: "complete",
      isComplete: true,
    }))
    addAgentMessage(`Project "${project.name}" loaded. ${project.pages.length} pages are ready.`)
  }

  // ── AI apply change ─────────────────────────────────────────────────────────

  function handleApplyAIChange(newHtml: string) {
    const pageName = state.generatedPages[state.activePageIndex]?.name
    if (!pageName) return
    setState((prev) => ({
      ...prev,
      generatedPages: prev.generatedPages.map((page) =>
        page.name === pageName ? { ...page, html: newHtml } : page
      ),
    }))
  }

  // ── Feature questions ───────────────────────────────────────────────────────

  async function getFeatureQuestions(pageName: string) {
    try {
      const res = await fetch(
        `/api/builder-preview?pageName=${encodeURIComponent(pageName)}&niche=${encodeURIComponent(niche)}&websiteType=${encodeURIComponent(state.websiteType)}`
      )
      const data = await res.json()
      return data.questions || []
    } catch {
      return []
    }
  }

  async function buildFromPrompt(pages: string[], buildContext: BuildContext) {
    const normalizedPages = pages.map((page) => normalizePageName(page))
    const normalizedNiche = toDisplayTitleCase(buildContext.niche)
    const normalizedStyle = toDisplayTitleCase(buildContext.style)

    setNiche(normalizedNiche)
    setStyle(normalizedStyle)
    setTheme(buildContext.theme)
    setProjectBrief(buildContext.projectBrief || "")

    setState((prev) => ({
      ...prev,
      websiteType: buildContext.websiteType,
      projectBrief: buildContext.projectBrief || "",
      selectedPages: normalizedPages,
      generatedPages: [],
      activePageIndex: 0,
      currentStep: "generating",
      isGenerating: true,
      isComplete: false,
      featureQuestions: [],
      currentFeatureIndex: 0,
      currentPageIndex: 0,
    }))

    for (const [index, page] of normalizedPages.entries()) {
      setState((prev) => ({ ...prev, currentPageIndex: index }))
      addAgentMessage(`Building ${page} page...`)
      await generatePreview(page, normalizedPages, undefined, {
        ...buildContext,
        niche: normalizedNiche,
        style: normalizedStyle,
      })
      addAgentMessage(`${page} is ready.`)
    }

    setState((prev) => ({ ...prev, currentStep: "complete", isGenerating: false, isComplete: true }))
    addAgentMessage("Your website is ready. Open the site preview to navigate it like a real website.")
  }

  async function startFeatureCollection(pageName: string, allPages: string[]) {
    setState((prev) => ({ ...prev, currentStep: "feature_questions", isGenerating: true }))
    const questions = await getFeatureQuestions(pageName)

    if (questions.length === 0) {
      addAgentMessage(`Building ${pageName} page...`)
      await generatePreview(pageName, allPages)
      addAgentMessage(`${pageName} is ready.`)
      return nextPage()
    }

    setState((prev) => ({
      ...prev,
      featureQuestions: questions.map((question: PromptQuestion): FeatureQuestion => ({
        pageName,
        question: question.question,
        options: question.options,
        answered: false,
      })),
      currentFeatureIndex: 0,
      currentPageIndex: allPages.indexOf(pageName),
    }))

    const firstQuestion = getQuestionMessage(questions[0], pageName)
    addAgentMessage(firstQuestion.content, { options: firstQuestion.options })
    setState((prev) => ({ ...prev, isGenerating: false }))
  }

  async function handleFeatureAnswer(answer: string) {
    const { featureQuestions, currentFeatureIndex, selectedPages } = state
    const currentQuestion = featureQuestions[currentFeatureIndex]
    const isLastQuestion = currentFeatureIndex === featureQuestions.length - 1
    const normalizedQuestion = currentQuestion.question.toLowerCase()
    const normalizedAnswer = answer.toLowerCase().trim()
    const isDeeperQuestion =
      normalizedQuestion.includes("go deeper") ||
      normalizedQuestion.includes("more detail") ||
      normalizedQuestion.includes("customization")

    const updatedQuestions = [...featureQuestions]
    updatedQuestions[currentFeatureIndex] = { ...currentQuestion, answered: true, answer }
    setState((prev) => ({ ...prev, featureQuestions: updatedQuestions }))

    if (
      isLastQuestion &&
      (normalizedAnswer.includes("yes") || normalizedAnswer.includes("go deeper") || normalizedAnswer.includes("more"))
    ) {
      setState((prev) => ({ ...prev, isGenerating: true }))
      const previousAnswers: Record<string, string> = {}
      updatedQuestions.forEach((q) => {
        if (q.answer && !q.question.toLowerCase().includes("go deeper")) {
          previousAnswers[q.question] = q.answer
        }
      })

      try {
        const res = await fetch("/api/builder-preview", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pageName: currentQuestion.pageName, niche, websiteType: state.websiteType, previousAnswers }),
        })
        const data = await res.json()
        if (data.questions && data.questions.length > 0) {
          const deeperQuestions = data.questions.map((q: PromptQuestion): FeatureQuestion => ({
            pageName: currentQuestion.pageName,
            question: q.question,
            options: q.options,
            answered: false,
          }))
          setState((prev) => ({
            ...prev,
            featureQuestions: [...updatedQuestions, ...deeperQuestions],
            currentFeatureIndex: currentFeatureIndex + 1,
            isGenerating: false,
          }))
          addAgentMessage(`Let's go deeper. ${deeperQuestions[0].question}`, { options: deeperQuestions[0].options })
          return
        }
      } catch {}
    }

    if (currentFeatureIndex < featureQuestions.length - 1) {
      setState((prev) => ({ ...prev, currentFeatureIndex: currentFeatureIndex + 1, isGenerating: true }))
      setTimeout(() => {
        const nextQuestion = updatedQuestions[currentFeatureIndex + 1]
        const questionMessage = getQuestionMessage(nextQuestion)
        addAgentMessage(questionMessage.content, { options: questionMessage.options })
        setState((prev) => ({ ...prev, isGenerating: false }))
      }, 300)
      return
    }

    const featureDetails: Record<string, string> = {}
    updatedQuestions.forEach((q) => {
      const p = q.question.toLowerCase()
      if (q.answer && !p.includes("go deeper") && !p.includes("more detail") && !p.includes("customization")) {
        featureDetails[q.question] = q.answer
      }
    })

    addAgentMessage(`Building ${currentQuestion.pageName} with your customizations...`)
    await generatePreview(currentQuestion.pageName, selectedPages, featureDetails)
    addAgentMessage(`${currentQuestion.pageName} is ready.`)
    if (isDeeperQuestion) setState((prev) => ({ ...prev, isGenerating: false }))
    nextPage()
  }

  function nextPage() {
    const { currentPageIndex, selectedPages } = state
    const nextIndex = currentPageIndex + 1
    if (nextIndex < selectedPages.length) {
      startFeatureCollection(selectedPages[nextIndex], selectedPages)
      return
    }
    setState((prev) => ({ ...prev, currentStep: "complete", isComplete: true }))
    addAgentMessage("Your website is complete. Use the navbar or Open Site button to navigate the pages.")
  }

  // ── Option / message handlers ───────────────────────────────────────────────

  async function handleOptionSelect(option: string) {
    const { currentStep, websiteType } = state
    addUserMessage(option)

    if (currentStep === "feature_questions") { await handleFeatureAnswer(option); return }

    if (currentStep === "website_type") {
      const selectedType = WEBSITE_TYPES.find((t) => t.label === option)
      const typeId = selectedType?.id || "custom"
      addChoice("Website Type", option, "website_type")
      setState((prev) => ({ ...prev, websiteType: typeId, currentStep: "adaptive_questions", isGenerating: true }))
      const questions = ADAPTIVE_QUESTIONS[typeId] || ADAPTIVE_QUESTIONS.custom
      setTimeout(() => {
        addAgentMessage(`Great choice.\n\n${questions[0].question}`, { options: questions[0].options })
        setState((prev) => ({ ...prev, isGenerating: false }))
      }, 600)
      return
    }

    if (currentStep === "adaptive_questions") {
      const questions = ADAPTIVE_QUESTIONS[websiteType] || ADAPTIVE_QUESTIONS.custom
      const currentQuestion = questions[adaptiveQuestionIndex]
      addChoice(currentQuestion.question, option, "adaptive_questions")
      if (adaptiveQuestionIndex === 0) setNiche(option)
      else if (currentQuestion.id === "style") setStyle(option)
      const nextIndex = adaptiveQuestionIndex + 1
      if (nextIndex < questions.length) {
        setAdaptiveQuestionIndex(nextIndex)
        setState((prev) => ({ ...prev, isGenerating: true }))
        setTimeout(() => {
          addAgentMessage(questions[nextIndex].question, { options: questions[nextIndex].options })
          setState((prev) => ({ ...prev, isGenerating: false }))
        }, 500)
      } else {
        setState((prev) => ({ ...prev, currentStep: "theme", isGenerating: true }))
        setTimeout(() => {
          addAgentMessage("Last question. What theme do you want?", { options: THEMES.map((t) => t.label) })
          setState((prev) => ({ ...prev, isGenerating: false }))
        }, 500)
      }
      return
    }

    if (currentStep === "theme") {
      const selectedTheme = THEMES.find((t) => t.label === option)
      const themeId = selectedTheme?.id || "dark"
      addChoice("Theme", option, "theme")
      setTheme(themeId)
      setState((prev) => ({ ...prev, currentStep: "suggest_pages", isGenerating: true }))
      try {
        const res = await fetch("/api/builder-agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: [], choices: {}, currentStep: "suggest_pages", websiteType: state.websiteType, niche, style, theme: themeId }),
        })
        const data = await res.json()
        addAgentMessage(data.message, { isPageSuggestion: true, suggestedPages: data.suggestedPages })
      } catch {}
      finally { setState((prev) => ({ ...prev, isGenerating: false })) }
    }
  }

  async function handlePagesConfirm(pages: string[]) {
    const normalizedPages = pages.map((page) => normalizePageName(page))
    addUserMessage("Let's build these pages.")
    addChoice("Pages", normalizedPages.join(", "), "pages")
    setState((prev) => ({ ...prev, selectedPages: normalizedPages, currentStep: "generating" }))
    addAgentMessage(`Building your ${niche || state.websiteType} website. I'll ask about each page first.`)
    startFeatureCollection(normalizedPages[0], normalizedPages)
  }

  async function handleUserMessage(message: string) {
    addUserMessage(message)
    setState((prev) => ({ ...prev, isGenerating: true }))

    try {
      if (state.currentStep === "feature_questions") { await handleFeatureAnswer(message); return }

      const canBuildFromPrompt = state.currentStep !== "feature_questions" && state.currentStep !== "generating"

      if (canBuildFromPrompt) {
        const res = await fetch("/api/builder-agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...state.messages, { role: "user", content: message }],
            currentStep: "build_from_prompt",
            websiteType: state.websiteType,
            niche, style, theme,
            prompt: message,
          }),
        })
        const data = await res.json() as PromptBuildResponse
        if (data.offTopic) {
          addAgentMessage(data.message)
          setState((prev) => ({ ...prev, isGenerating: false }))
          return
        }
        addChoice("Build Prompt", message, "build_from_prompt")
        addAgentMessage(data.message)
        await buildFromPrompt(data.suggestedPages, {
          websiteType: data.websiteType || "custom",
          niche: data.niche || "Custom Website",
          style: data.style || "Modern",
          theme: data.theme || "dark",
          projectBrief: data.projectBrief || message,
        })
        return
      }

      const res = await fetch("/api/builder-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...state.messages, { role: "user", content: message }],
          choices: {}, currentStep: state.currentStep,
          websiteType: state.websiteType, niche, style, theme, prompt: projectBrief,
        }),
      })
      const data = await res.json()
      if (data.offTopic) {
        addAgentMessage(data.message)
        setState((prev) => ({ ...prev, isGenerating: false }))
        return
      }
      addAgentMessage(data.message)
    } catch {
      addAgentMessage("Sorry, something went wrong. Can you try again?")
    } finally {
      setState((prev) => ({ ...prev, isGenerating: false }))
    }
  }

  function handleEdit(choice: Choice) {
    const choiceIndex = state.choices.findIndex((item) => item.id === choice.id)
    addAgentMessage(`Sure. Let's update "${choice.question}". What would you like to change it to?`)
    setState((prev) => ({
      ...prev,
      choices: prev.choices.slice(0, choiceIndex),
      currentStep: choice.step,
      generatedPages: [],
      activePageIndex: 0,
      isComplete: false,
      currentFeatureIndex: 0,
      currentPageIndex: 0,
      featureQuestions: [],
      projectBrief: "",
    }))
    setProjectBrief("")
    setAdaptiveQuestionIndex(0)
  }

  // ── Expose ────────────────────────────────────────────────────────────────

  return {
    // Core builder state
    state,
    setState,
    // Derived metadata
    niche,
    theme,
    style,
    projectBrief,
    // UI toggles & refs
    showSavePanel,
    setShowSavePanel,
    showAIChat,
    setShowAIChat,
    bottomRef,
    // Handlers
    handleOptionSelect,
    handlePagesConfirm,
    handleUserMessage,
    handleRegenerate,
    handleLoadProject,
    handleApplyAIChange,
    handleEdit,
  }
}
