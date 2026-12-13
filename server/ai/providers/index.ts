import type { ChatMessage, ProviderId } from "../types"
import { ProviderError } from "../provider-errors"
import { geminiComplete, hasGeminiKey } from "./gemini"
import { groqComplete } from "./groq"
import { openaiComplete, hasOpenAiKey } from "./openai"

export { getGroqKeyCount, logGroqKeyStatus } from "./groq"
export { hasOpenAiKey, hasGeminiKey }

export async function completeWithProvider(
  provider: ProviderId,
  model: string,
  messages: ChatMessage[],
  maxTokens: number
): Promise<string> {
  switch (provider) {
    case "groq":
      return groqComplete(model, messages, maxTokens)
    case "openai":
      return openaiComplete(model, messages, maxTokens)
    case "gemini":
      return geminiComplete(model, messages, maxTokens)
    default:
      throw new ProviderError(`Unknown provider: ${provider}`)
  }
}
