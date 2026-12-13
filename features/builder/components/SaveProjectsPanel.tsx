'use client'

import { useState } from "react"
import { BuilderState } from "@/shared/types"



const PROJECTS_STORAGE_KEY = "dexter_projects"

interface SavedProject {
  id: string
  name: string
  savedAt: string
  websiteType: string
  niche: string
  style: string
  theme: string
  pages: { name: string; html: string }[]
}
function generateId() {
    return Math.random().toString(36).slice(2, 11)
  }

// ── Save Projects Panel ───────────────────────────────────────────────────────
export default function SaveProjectsPanel({
    niche,
    theme,
    style,
    websiteType,
    generatedPages,
    onLoad,
    onClose,
  }: {
    niche: string
    theme: string
    style: string
    websiteType: string
    generatedPages: BuilderState["generatedPages"]
    onLoad: (project: SavedProject) => void
    onClose: () => void
  }) {
    const [projects, setProjects] = useState<SavedProject[]>(() => {
      if (typeof window === "undefined") return []
      try {
        const raw = localStorage.getItem(PROJECTS_STORAGE_KEY)
        return raw ? JSON.parse(raw) : []
      } catch {
        return []
      }
    })
    const [saved, setSaved] = useState(false)
  
    function saveCurrentProject() {
      const readyPages = generatedPages.filter((p) => p.html && !p.isGenerating)
      if (readyPages.length === 0) return
      const project: SavedProject = {
        id: generateId(),
        name: niche || websiteType || "My Project",
        savedAt: new Date().toISOString(),
        websiteType,
        niche,
        style,
        theme,
        pages: readyPages.map((p) => ({ name: p.name, html: p.html })),
      }
      const updated = [project, ...projects].slice(0, 10) // keep max 10
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updated))
      setProjects(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  
    function deleteProject(id: string) {
      const updated = projects.filter((p) => p.id !== id)
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updated))
      setProjects(updated)
    }
  
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="w-full max-w-lg rounded-2xl border border-white/[0.08] bg-[#11151d] shadow-2xl shadow-black/60">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
            <div>
              <h2 className="font-semibold text-white">Saved Projects</h2>
              <p className="text-xs text-zinc-500 mt-0.5">Save your current site or load a previous one</p>
            </div>
            <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/[0.06] hover:text-white transition">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
  
          {/* Save current */}
          <div className="border-b border-white/[0.06] p-5">
            <button
              onClick={saveCurrentProject}
              disabled={generatedPages.filter((p) => p.html).length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 py-3 text-sm font-semibold text-[#04111d] transition hover:brightness-110 disabled:opacity-40"
            >
              {saved ? (
                <>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  Project Saved!
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  Save Current Project ({generatedPages.filter((p) => p.html).length} pages)
                </>
              )}
            </button>
          </div>
  
          {/* Projects list */}
          <div className="max-h-72 overflow-y-auto p-5 space-y-3">
            {projects.length === 0 ? (
              <p className="text-center text-sm text-zinc-500 py-6">No saved projects yet</p>
            ) : (
              projects.map((project) => (
                <div key={project.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b0d12] p-4">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-white text-sm truncate">{project.name}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      {project.pages.length} pages · {project.theme} · {new Date(project.savedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button
                    onClick={() => { onLoad(project); onClose() }}
                    className="flex-shrink-0 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-medium text-cyan-300 transition hover:border-cyan-300/40 hover:bg-cyan-300/20"
                  >
                    Load
                  </button>
                  <button
                    onClick={() => deleteProject(project.id)}
                    className="flex-shrink-0 rounded-lg p-1.5 text-zinc-600 hover:bg-white/[0.06] hover:text-red-400 transition"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    )
  }