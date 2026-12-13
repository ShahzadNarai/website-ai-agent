export interface Message {
  id: string
  role: "agent" | "user"
  content: string
  timestamp: Date
  options?: string[]
  isPageSuggestion?: boolean
  suggestedPages?: string[]
}

export interface Choice {
  id: string
  question: string
  answer: string
  step: string
}

export interface GeneratedPage {
  name: string
  html: string
  isGenerating: boolean
  featureDetails?: Record<string, string>
}

export interface FeatureQuestion {
  pageName: string
  question: string
  options?: string[]
  answered: boolean
  answer?: string
}

export interface BuilderState {
  messages: Message[]
  choices: Choice[]
  currentStep: string
  websiteType: string
  projectBrief?: string
  selectedPages: string[]
  generatedPages: GeneratedPage[]
  activePageIndex: number
  isGenerating: boolean
  isComplete: boolean
  featureQuestions: FeatureQuestion[]
  currentFeatureIndex: number
  currentPageIndex: number
}
