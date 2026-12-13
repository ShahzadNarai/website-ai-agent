"use client"

import Link from "next/link"
import { useState, useEffect, useRef, useCallback } from "react"
import { getPreviewPages, getPreviewPath } from "@/shared/lib/preview-site"
import { GeneratedPage } from "@/shared/types"
import { downloadNextJsApp } from "@/shared/lib/download-nextjs"
import ViewportControls from "./ViewportControls"
import DownloadMenu from "./DownloadMenu"
import RegenerateMenu from "./RegenerateMenu"

interface LivePreviewProps {
  pages: GeneratedPage[]
  activePageIndex: number
  onPageSelect: (index: number) => void
  onRegenerate: (pageName: string) => void
  niche: string
  theme: string
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}

function downloadFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/html;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

async function downloadAllAsZip(pages: GeneratedPage[]) {
  const readyPages = pages.filter((p) => p.html && !p.isGenerating)
  for (let i = 0; i < readyPages.length; i++) {
    const page = readyPages[i]
    downloadFile(`${slugify(page.name)}.html`, page.html)
    await new Promise((r) => setTimeout(r, 400))
  }
}

export default function LivePreview({
  pages,
  activePageIndex,
  onPageSelect,
  onRegenerate,
  niche,
  theme,
}: LivePreviewProps) {
  const [width, setWidth] = useState(800)
  const [isResizing, setIsResizing] = useState(false)
  const [isDesktop, setIsDesktop] = useState(true)
  const [viewportMode, setViewportMode] = useState<"desktop" | "tablet" | "mobile" | "custom">("tablet")
  const [downloading, setDownloading] = useState(false)
  const [showDownloadMenu, setShowDownloadMenu] = useState(false)
  const [showRegenConfirm, setShowRegenConfirm] = useState(false)
  const downloadMenuRef = useRef<HTMLDivElement>(null)
  const regenMenuRef = useRef<HTMLDivElement>(null)

  const isGenerating = pages.some((p) => p.isGenerating)
  const hasPages = pages.some((p) => p.html)
  const readyPages = pages.filter((p) => p.html && !p.isGenerating)
  const startXRef = useRef(0)
  const startWidthRef = useRef(800)

  const previewPages = getPreviewPages(pages)
  const activePreviewPage = previewPages[activePageIndex] || previewPages[0]
  const previewPath = getPreviewPath(activePreviewPage?.slug)
  const activePage = pages[activePageIndex] || pages.find((p) => p.html)
  const activePageIsGenerating = pages[activePageIndex]?.isGenerating

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target as Node)) {
        setShowDownloadMenu(false)
      }
      if (regenMenuRef.current && !regenMenuRef.current.contains(e.target as Node)) {
        setShowRegenConfirm(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    const checkDesktop = () => {
      const desktop = window.innerWidth >= 1280
      setIsDesktop(desktop)
      if (!desktop) {
        setWidth(Math.min(800, window.innerWidth - 32))
        setViewportMode("custom")
      }
    }
    checkDesktop()
    window.addEventListener("resize", checkDesktop)
    return () => window.removeEventListener("resize", checkDesktop)
  }, [])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "page-change") onPageSelect(event.data.index)
    }
    window.addEventListener("message", handleMessage)
    return () => window.removeEventListener("message", handleMessage)
  }, [onPageSelect])

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      setIsResizing(true)
      startXRef.current = e.clientX
      startWidthRef.current = width
      document.body.style.cursor = "ew-resize"
      document.body.style.userSelect = "none"
    },
    [width]
  )

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return
      const diff = e.clientX - startXRef.current
      const newWidth = Math.max(400, Math.min(1200, startWidthRef.current + diff))
      setViewportMode("custom")
      setWidth(newWidth)
    }
    const handleMouseUp = () => {
      setIsResizing(false)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
    }
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizing])

  function handleDownloadCurrent() {
    if (!activePage?.html) return
    downloadFile(`${slugify(activePage.name)}.html`, activePage.html)
    setShowDownloadMenu(false)
  }

  async function handleDownloadAll() {
    if (readyPages.length === 0) return
    setDownloading(true)
    setShowDownloadMenu(false)
    await downloadAllAsZip(readyPages)
    setDownloading(false)
  }

  async function handleDownloadNextJs() {
    if (readyPages.length === 0) return
    setDownloading(true)
    setShowDownloadMenu(false)
    try {
      await downloadNextJsApp(readyPages, niche, theme)
    } catch (error) {
      console.error("Failed to download Next.js app:", error)
    } finally {
      setDownloading(false)
    }
  }

  function handleRegenerate() {
    if (!activePage?.name) return
    setShowRegenConfirm(false)
    onRegenerate(activePage.name)
  }

  return (
    <div
      className="relative flex h-[45vh] min-h-[360px] w-full min-w-0 flex-col border-white/[0.07] bg-[#0b0d12] xl:h-screen xl:border-l"
      style={{ width: isDesktop ? `${width}px` : "100%", maxWidth: "100%" }}
    >
      {/* Resize Handle */}
      <div
        className={`absolute bottom-0 left-0 top-0 hidden w-1 cursor-ew-resize transition-colors hover:bg-cyan-400/50 xl:block ${isResizing ? "bg-cyan-300" : ""}`}
        onMouseDown={handleMouseDown}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <svg className="h-4 w-3 text-zinc-600" fill="currentColor" viewBox="0 0 6 12">
            <circle cx="2" cy="2" r="1" /><circle cx="2" cy="6" r="1" /><circle cx="2" cy="10" r="1" />
          </svg>
        </div>
      </div>

      {/* Header */}
      <div className="border-b border-white/[0.07] bg-[#11151d] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-300">
            <svg className="h-4 w-4 text-[#04111d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Live Preview</h2>
            <p className="text-xs text-zinc-500">Responsive viewport for the sandbox site</p>
          </div>

          {hasPages && (
            <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
              <ViewportControls
                width={width}
                viewportMode={viewportMode}
                onSetViewport={(opt) => {
                  setViewportMode(opt.id)
                  setWidth(opt.width)
                }}
              />

              <Link
                href={previewPath}
                target="_blank"
                className="rounded-lg border border-white/[0.10] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:border-cyan-300/40 hover:bg-white/[0.08]"
              >
                Open Site
              </Link>

              <RegenerateMenu
                showRegenConfirm={showRegenConfirm}
                setShowRegenConfirm={setShowRegenConfirm}
                isGenerating={isGenerating}
                activePageIsGenerating={activePageIsGenerating}
                activePageName={activePage?.name}
                onRegenerate={handleRegenerate}
                regenMenuRef={regenMenuRef}
              />

              <DownloadMenu
                showDownloadMenu={showDownloadMenu}
                setShowDownloadMenu={setShowDownloadMenu}
                downloading={downloading}
                activePageName={activePage?.name}
                readyPagesCount={readyPages.length}
                onDownloadCurrent={handleDownloadCurrent}
                onDownloadAll={handleDownloadAll}
                onDownloadNextJs={handleDownloadNextJs}
                downloadMenuRef={downloadMenuRef}
              />
            </div>
          )}
        </div>

        {/* Page tabs */}
        {hasPages && previewPages.length > 1 && (
          <div className="mt-3 flex gap-1 overflow-x-auto pb-0.5" style={{ scrollbarWidth: "none" }}>
            {previewPages.map((page, index) => {
              const rawPage = pages[index]
              const isActive = index === activePageIndex
              const isLoading = rawPage?.isGenerating
              return (
                <button
                  key={page.slug}
                  type="button"
                  onClick={() => onPageSelect(index)}
                  className={`flex flex-shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "border border-cyan-300/25 bg-cyan-300/15 text-cyan-200"
                      : "text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-300"
                  }`}
                >
                  {isLoading && (
                    <svg className="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                  )}
                  {page.name}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Preview Area */}
      <div className="relative flex-1 overflow-hidden">
        {!hasPages ? (
          <div className="relative flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#11151d]">
              <svg className="h-10 w-10 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="mb-2 text-base font-medium text-zinc-400">Your website will appear here</p>
            <p className="max-w-xs text-sm text-zinc-600">
              Answer Dexter&apos;s questions and watch your site come to life page by page.
            </p>
          </div>
        ) : activePageIsGenerating ? (
          <div className="h-full space-y-4 bg-[#0f1218] p-6">
            <div className="h-8 w-3/4 animate-pulse rounded bg-white/[0.07]" />
            <div className="h-4 animate-pulse rounded bg-white/[0.07]" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-white/[0.07]" />
            <div className="mt-4 h-32 animate-pulse rounded bg-white/[0.07]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-white/[0.07]" />
            <div className="h-4 animate-pulse rounded bg-white/[0.07]" />
            <div className="h-24 animate-pulse rounded bg-white/[0.07]" />
          </div>
        ) : (
          <iframe
            key={previewPath}
            src={previewPath}
            className="h-full w-full border-0"
            title="Website Preview"
          />
        )}
      </div>
    </div>
  )
}