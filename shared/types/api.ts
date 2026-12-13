// Shared API-related types used by the builder page and hooks

export interface PromptQuestion {
  question: string
  options?: string[]
}

export interface BuildContext {
  websiteType: string
  niche: string
  style: string
  theme: string
  projectBrief?: string
}

export interface PromptBuildResponse {
  message: string
  offTopic?: boolean
  websiteType: string
  niche: string
  style: string
  theme: string
  suggestedPages: string[]
  projectBrief?: string
}
