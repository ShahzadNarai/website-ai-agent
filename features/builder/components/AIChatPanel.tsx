'use client'

import { useState } from "react"

// ── AI Chat After Build Panel ─────────────────────────────────────────────────
export default function AIChatPanel({
    pageName,
    pageHtml,
    niche,
    websiteType,
    theme,
    onApply,
    onClose,
  }: {
    pageName: string
    pageHtml: string
    niche: string
    websiteType: string
    theme: string
    onApply: (newHtml: string) => void
    onClose: () => void
  }) {
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [history, setHistory] = useState<{ role: "user" | "ai"; content: string }[]>([])
  
    async function handleSend() {
      const msg = input.trim()
      if (!msg || isLoading) return
      setInput("")
      setHistory((prev) => [...prev, { role: "user", content: msg }])
      setIsLoading(true)
  
      try {
        const res = await fetch("/api/builder-preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pageName,
            websiteType,
            niche,
            style: "Modern",
            theme,
            allPages: [pageName],
            projectBrief: `EXISTING PAGE HTML:\n${pageHtml.slice(0, 3000)}\n\nUSER CHANGE REQUEST: ${msg}\n\nApply the requested changes to the page while keeping everything else the same.`,
          }),
        })
        const data = await res.json()
        if (data.html) {
          onApply(data.html)
          setHistory((prev) => [...prev, { role: "ai", content: `Done! Applied: "${msg}" to the ${pageName} page.` }])
        } else {
          setHistory((prev) => [...prev, { role: "ai", content: "Sorry, could not apply that change. Try again." }])
        }
      } catch {
        setHistory((prev) => [...prev, { role: "ai", content: "Something went wrong. Please try again." }])
      } finally {
        setIsLoading(false)
      }
    }
  
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-end p-4 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#11151d] shadow-2xl shadow-black/60 flex flex-col" style={{ maxHeight: "480px" }}>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.06] p-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Edit with AI</h3>
              <p className="text-xs text-zinc-500">Editing: {pageName}</p>
            </div>
            <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/[0.06] hover:text-white transition">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
  
          {/* Chat history */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ minHeight: "160px" }}>
            {history.length === 0 && (
              <div className="text-center py-4">
                <p className="text-xs text-zinc-500">Tell me what to change on this page.</p>
                <div className="mt-3 flex flex-wrap gap-1.5 justify-center">
                  {[
                    "Make the hero bigger",
                    "Change button color to green",
                    "Add a pricing section",
                    "Make it more minimal",
                  ].map((s) => (
                    <button
                      key={s}
                      onClick={() => setInput(s)}
                      className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-400 hover:text-white hover:border-white/[0.15] transition"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {history.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-[#04111d] font-medium"
                    : "border border-white/[0.06] bg-[#0b0d12] text-zinc-300"
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d12] px-3 py-2">
                  <div className="flex gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
          </div>
  
          {/* Input */}
          <div className="border-t border-white/[0.06] p-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0b0d12] px-3 py-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSend() }}
                placeholder="e.g. Make the navbar sticky"
                disabled={isLoading}
                className="flex-1 bg-transparent text-xs text-white placeholder-zinc-600 focus:outline-none disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 disabled:opacity-40 transition hover:brightness-110"
              >
                <svg className="h-3 w-3 text-[#04111d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }