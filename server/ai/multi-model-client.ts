import { getChainForRole } from "./agent-chains"
import { ProviderError } from "./provider-errors"
import {
  completeWithProvider,
  getGroqKeyCount,
  logGroqKeyStatus,
} from "./providers"
import type { AgentChatResult, AgentRole, ChatMessage, ModelSlot } from "./types"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

const cooldownUntil = new Map<string, number>()
const COOLDOWN_MS = 60_000

function slotKey(slot: ModelSlot) {
  return `${slot.provider}:${slot.model}`
}

function isCoolingDown(slot: ModelSlot) {
  const until = cooldownUntil.get(slotKey(slot)) ?? 0
  return Date.now() < until
}

function markFailure(slot: ModelSlot) {
  cooldownUntil.set(slotKey(slot), Date.now() + COOLDOWN_MS)
}

function shouldSkipToNextModel(status?: number) {
  return status === 400 || status === 404
}

function shouldRetrySameSlot(status?: number) {
  return status === 429 || status === 502 || status === 503
}

function attemptsForSlot(slot: ModelSlot) {
  if (slot.provider === "groq") {
    return Math.max(getGroqKeyCount(), 1)
  }
  return 1
}

let loggedKeys = false

/**
 * Multi-model agent chat: walks the model chain for `role` until one succeeds.
 */
export async function agentChat(
  role: AgentRole,
  messages: ChatMessage[],
  maxTokensOverride?: number
): Promise<AgentChatResult> {
  if (!loggedKeys) {
    logGroqKeyStatus()
    loggedKeys = true
  }

  const chain = [...getChainForRole(role)].sort((a, b) => a.priority - b.priority)
  const failures: string[] = []

  if (chain.length === 0) {
    throw new Error(
      "No AI models configured. Set GROQ_API_KEYS, OPENAI_API_KEY or GEMINI_API_KEY (on Netlify, AI Gateway provides OpenAI and Gemini keys automatically)."
    )
  }

  for (const slot of chain) {
    if (isCoolingDown(slot)) {
      failures.push(`${slotKey(slot)}: cooling down`)
      continue
    }

    const maxTokens = maxTokensOverride ?? slot.maxTokens ?? 4000
    const maxAttempts = attemptsForSlot(slot)

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const content = await completeWithProvider(
          slot.provider,
          slot.model,
          messages,
          maxTokens
        )

        console.log(`[Dexter] ✅ ${role} → ${slot.provider}/${slot.model}`)
        return {
          content,
          provider: slot.provider,
          model: slot.model,
          role,
        }
      } catch (error) {
        const providerError = ProviderError.fromUnknown(error)
        const status = providerError.status
        const detail = providerError.code
          ? `${providerError.message} (${providerError.code})`
          : providerError.message

        failures.push(`${slotKey(slot)}: ${detail}`)
        console.warn(`[Dexter] ⚠️ ${role} ${slotKey(slot)} failed: ${detail}`)

        if (shouldSkipToNextModel(status)) {
          markFailure(slot)
          break
        }

        if (shouldRetrySameSlot(status) && attempt < maxAttempts - 1) {
          await sleep(1200 * (attempt + 1))
          continue
        }

        if (attempt < maxAttempts - 1) {
          await sleep(800)
          continue
        }

        markFailure(slot)
        break
      }
    }
  }

  throw new Error(
    failures.length > 0
      ? `All models failed for role "${role}".\n${failures.slice(-8).join("\n")}`
      : `All models failed for role "${role}".`
  )
}

/** Backward-compatible helper — returns content only using the chat role chain. */
export async function agentChatContent(
  role: AgentRole,
  messages: ChatMessage[],
  maxTokensOverride?: number
): Promise<string> {
  const result = await agentChat(role, messages, maxTokensOverride)
  return result.content
}
