import { RefObject } from "react"

interface RegenerateMenuProps {
  showRegenConfirm: boolean
  setShowRegenConfirm: (show: boolean) => void
  isGenerating: boolean
  activePageIsGenerating?: boolean
  activePageName?: string
  onRegenerate: () => void
  regenMenuRef: RefObject<HTMLDivElement | null>
}

export default function RegenerateMenu({
  showRegenConfirm,
  setShowRegenConfirm,
  isGenerating,
  activePageIsGenerating,
  activePageName,
  onRegenerate,
  regenMenuRef,
}: RegenerateMenuProps) {
  return (
    <div className="relative" ref={regenMenuRef}>
      <button
        type="button"
        onClick={() => setShowRegenConfirm(!showRegenConfirm)}
        disabled={isGenerating || activePageIsGenerating || !activePageName}
        title="Regenerate this page"
        className="flex items-center gap-1.5 rounded-lg border border-orange-400/30 bg-orange-400/10 px-3 py-1.5 text-xs font-medium text-orange-300 transition hover:border-orange-400/60 hover:bg-orange-400/20 disabled:opacity-40"
      >
        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Regenerate
      </button>

      {showRegenConfirm && (
        <div className="absolute right-0 top-full z-50 mt-1.5 w-56 overflow-hidden rounded-xl border border-white/[0.08] bg-[#11151d] p-4 shadow-xl shadow-black/40">
          <p className="mb-1 text-sm font-semibold text-white">Regenerate page?</p>
          <p className="mb-4 text-xs text-zinc-400">
            This will rebuild <span className="text-orange-300 font-medium">{activePageName}</span> from scratch with fresh AI output.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onRegenerate}
              className="flex-1 rounded-lg bg-gradient-to-r from-orange-400 to-amber-500 py-1.5 text-xs font-semibold text-[#04111d] transition hover:brightness-110"
            >
              Yes, regenerate
            </button>
            <button
              type="button"
              onClick={() => setShowRegenConfirm(false)}
              className="flex-1 rounded-lg border border-white/[0.08] bg-white/[0.04] py-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
