export type ChatMessage = {
  role: "system" | "user" | "assistant"
  content: string
}

export type ProviderId = "groq" | "openai" | "gemini"

export type ModelSlot = {
  provider: ProviderId
  model: string
  priority: number
  maxTokens?: number
}

export type AgentRole =
  | "classifier"
  | "planner"
  | "page-decider"
  | "chat"
  | "feature-qa"
  | "html-builder"

export type AgentChatResult = {
  content: string
  provider: ProviderId
  model: string
  role: AgentRole
}

export type AgentMeta = {
  provider: ProviderId
  model: string
  role: AgentRole
}
