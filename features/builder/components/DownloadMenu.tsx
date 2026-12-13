import { RefObject } from "react"

interface DownloadMenuProps {
  showDownloadMenu: boolean
  setShowDownloadMenu: (show: boolean) => void
  downloading: boolean
  activePageName?: string
  readyPagesCount: number
  onDownloadCurrent: () => void
  onDownloadAll: () => void
  onDownloadNextJs: () => void
  downloadMenuRef: RefObject<HTMLDivElement | null>
}

export default function DownloadMenu({
  showDownloadMenu,
  setShowDownloadMenu,
  downloading,
  activePageName,
  readyPagesCount,
  onDownloadCurrent,
  onDownloadAll,
  onDownloadNextJs,
  downloadMenuRef,
}: DownloadMenuProps) {
  return (
    <div className="relative" ref={downloadMenuRef}>
      <button
        type="button"
        onClick={() => setShowDownloadMenu(!showDownloadMenu)}
        disabled={downloading}
        className="flex items-center gap-1.5 rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:border-cyan-300/60 hover:bg-cyan-300/20 disabled:opacity-50"
      >
        {downloading ? (
          <>
            <svg className="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Downloading...
          </>
        ) : (
          <>
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </>
        )}
      </button>

      {showDownloadMenu && (
        <div className="absolute right-0 top-full z-50 mt-1.5 w-52 overflow-hidden rounded-xl border border-white/[0.08] bg-[#11151d] shadow-xl shadow-black/40">
          <button
            type="button"
            onClick={onDownloadCurrent}
            disabled={!activePageName}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-zinc-300 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
          >
            <svg className="h-4 w-4 flex-shrink-0 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div>
              <div className="font-medium">Current Page</div>
              <div className="truncate max-w-[140px] text-xs text-zinc-500">{activePageName || "—"}.html</div>
            </div>
          </button>
          <div className="mx-4 border-t border-white/[0.06]" />
          <button
            type="button"
            onClick={onDownloadAll}
            disabled={readyPagesCount === 0}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-zinc-300 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
          >
            <svg className="h-4 w-4 flex-shrink-0 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <div>
              <div className="font-medium">All Pages (HTML)</div>
              <div className="text-xs text-zinc-500">{readyPagesCount} file{readyPagesCount !== 1 ? "s" : ""} — one by one</div>
            </div>
          </button>
          <div className="mx-4 border-t border-white/[0.06]" />
          <button
            type="button"
            onClick={onDownloadNextJs}
            disabled={readyPagesCount === 0}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-zinc-300 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
          >
            <svg className="h-4 w-4 flex-shrink-0 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <div>
              <div className="font-medium">Next.js App</div>
              <div className="text-xs text-zinc-500">TypeScript + Tailwind CSS ZIP</div>
            </div>
          </button>
        </div>
      )}
    </div>
  )
}
