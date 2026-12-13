import type { AgentRole, ModelSlot, ProviderId } from "./types"

const DEFAULT_GROQ_MODELS = [
  "llama-3.3-70b-versatile",
  "llama-3.1-70b-versatile",
  "llama-3.1-8b-instant",
  "gemma2-9b-it",
]

const DEFAULT_OPENAI_MODELS = ["gpt-4o-mini", "gpt-4o"]
const DEFAULT_GEMINI_MODELS = ["gemini-2.0-flash", "gemini-1.5-flash"]

function parseList(envValue: string | undefined, fallback: string[]) {
  const parsed = envValue?.split(",").map((s) => s.trim()).filter(Boolean)
  return parsed && parsed.length > 0 ? parsed : fallback
}

function groqModels() {
  return parseList(process.env.GROQ_MODELS, DEFAULT_GROQ_MODELS)
}

function openaiModels() {
  if (!process.env.OPENAI_API_KEY?.trim()) return []
  return parseList(process.env.OPENAI_MODELS, DEFAULT_OPENAI_MODELS)
}

function geminiModels() {
  if (!process.env.GEMINI_API_KEY?.trim()) return []
  return parseList(process.env.GEMINI_MODELS, DEFAULT_GEMINI_MODELS)
}

function slotsForProvider(
  provider: ProviderId,
  models: string[],
  priorityStart: number,
  maxTokens: number
): ModelSlot[] {
  return models.map((model, index) => ({
    provider,
    model,
    priority: priorityStart + index,
    maxTokens,
  }))
}

/** Groq first, then OpenAI, then Gemini as fallbacks. */
function buildChain(maxTokens: number, groqModelOverride?: string[]): ModelSlot[] {
  const groq = groqModelOverride ?? groqModels()
  const openai = openaiModels()
  const gemini = geminiModels()

  let priority = 1
  const chain: ModelSlot[] = []

  for (const slot of slotsForProvider("groq", groq, priority, maxTokens)) {
    chain.push(slot)
    priority = slot.priority + 1
  }

  for (const slot of slotsForProvider("openai", openai, priority, maxTokens)) {
    chain.push(slot)
    priority = slot.priority + 1
  }

  for (const slot of slotsForProvider("gemini", gemini, priority, maxTokens)) {
    chain.push(slot)
    priority = slot.priority + 1
  }

  return chain
}

const FAST_GROQ = ["llama-3.1-8b-instant", "gemma2-9b-it", "llama-3.3-70b-versatile"]

const ROLE_DEFAULTS: Record<AgentRole, { maxTokens: number; groqModels?: string[] }> = {
  classifier: { maxTokens: 16, groqModels: FAST_GROQ },
  planner: { maxTokens: 900 },
  "page-decider": { maxTokens: 500 },
  chat: { maxTokens: 500 },
  "feature-qa": { maxTokens: 800 },
  "html-builder": { maxTokens: 6000 },
}

export function getChainForRole(role: AgentRole): ModelSlot[] {
  const defaults = ROLE_DEFAULTS[role]
  return buildChain(defaults.maxTokens, defaults.groqModels)
}
