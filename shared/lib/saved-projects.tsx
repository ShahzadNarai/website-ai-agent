export interface SavedProject {
  id: string
  name: string
  savedAt: string
  websiteType: string
  niche: string
  style: string
  theme: string
  pages: { name: string; html: string }[]
}