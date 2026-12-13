interface BuilderToolbarProps {
  onSave: () => void
  onToggleAIChat: () => void
}

/** Save Project + Edit with AI toolbar — shown once the build is complete. */
export default function BuilderToolbar({ onSave, onToggleAIChat }: BuilderToolbarProps) {
  return (
    <div className="flex items-center gap-2 border-b border-white/[0.06] bg-[#0b0d12] px-4 py-2">
      <span className="text-xs text-zinc-500 mr-1">Project tools:</span>

      <button
        onClick={onSave}
        className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.15] hover:text-white"
      >
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
        </svg>
        Save Project
      </button>

      <button
        onClick={onToggleAIChat}
        className="flex items-center gap-1.5 rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-medium text-violet-300 transition hover:border-violet-400/40 hover:bg-violet-400/20"
      >
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        Edit with AI
      </button>
    </div>
  )
}
