import { agentChatContent } from "./multi-model-client"
import type { ChatMessage } from "./types"

/**
 * Legacy entry point — uses multi-model failover with the "chat" role chain.
 * Prefer `agentChat` / `agentChatContent` with a specific role in API routes.
 */
export async function groqChat(
  messages: ChatMessage[],
  maxTokens = 4000
): Promise<string> {
  return agentChatContent("chat", messages, maxTokens)
}
