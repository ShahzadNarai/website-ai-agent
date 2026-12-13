"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  PREVIEW_STORAGE_KEY,
  extractBody,
  extractCss,
  getPreviewPages,
  getPreviewPath,
  isCompleteHtml,
  slugifyPageName,
} from "@/shared/lib/preview-site"
import { GeneratedPage } from "@/shared/types"

function resolvePageTarget(value: string, pageMap: Map<string, string>, homeSlug?: string) {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/^\//, "")
    .replace(/\/$/, "")
    .replace(/^preview\//, "")
    .replace(/\.[a-z0-9]+$/i, "")
  if (!normalized) return homeSlug
  return pageMap.get(normalized) || pageMap.get(slugifyPageName(normalized))
}

export default function PreviewSitePage() {
  const params = useParams<{ slug?: string[] }>()
  const contentRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [pages, setPages] = useState<GeneratedPage[]>([])
  const currentSlug = params?.slug?.[0]

  useEffect(() => {
    const loadPages = () => {
      const raw = window.localStorage.getItem(PREVIEW_STORAGE_KEY)
      if (!raw) { setPages([]); return }
      try {
        const parsed = JSON.parse(raw) as { pages?: GeneratedPage[] }
        setPages(parsed.pages || [])
      } catch {
        setPages([])
      }
    }
    loadPages()
    window.addEventListener("storage", loadPages)
    return () => window.removeEventListener("storage", loadPages)
  }, [])

  const previewPages = useMemo(() => getPreviewPages(pages), [pages])
  const activePage = previewPages.find((p) => p.slug === currentSlug) || previewPages[0]

  useEffect(() => {
    if (!activePage) return
    const index = previewPages.findIndex((p) => p.slug === activePage.slug)
    window.parent?.postMessage({ type: "page-change", index, slug: activePage.slug }, "*")
  }, [activePage, previewPages])

  // Fix internal links in the div-based fallback renderer
  useEffect(() => {
    const container = contentRef.current
    if (!container || !activePage) return

    const pageMap = new Map<string, string>()
    previewPages.forEach((page) => {
      pageMap.set(page.slug, page.slug)
      pageMap.set(page.name.toLowerCase(), page.slug)
      pageMap.set(slugifyPageName(page.name), page.slug)
    })

    container.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => {
      const href = link.getAttribute("href") || ""
      const homeSlug = previewPages[0]?.slug
      const targetFromHref = resolvePageTarget(href, pageMap, homeSlug)
      const targetFromText = resolvePageTarget(link.textContent || "", pageMap, homeSlug)
      const target = targetFromHref || targetFromText
      if (!target) return
      link.setAttribute("href", getPreviewPath(target))
    })
  }, [activePage, previewPages])

  // Inject link interceptor into iframe so navbar links work
  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe || !activePage) return

    const pageMap = new Map<string, string>()
    previewPages.forEach((page) => {
      pageMap.set(page.slug, page.slug)
      pageMap.set(page.name.toLowerCase(), page.slug)
      pageMap.set(slugifyPageName(page.name), page.slug)
    })

    function handleIframeLoad() {
      try {
        const doc = iframe?.contentDocument
        if (!doc) return
        doc.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => {
          const href = link.getAttribute("href") || ""
          if (href.startsWith("http") || href.startsWith("mailto")) return
          const homeSlug = previewPages[0]?.slug
          const target = resolvePageTarget(href, pageMap, homeSlug)
          if (target) {
            link.setAttribute("href", getPreviewPath(target))
            link.setAttribute("target", "_self")
          }
        })
      } catch {}
    }

    iframe.addEventListener("load", handleIframeLoad)
    return () => iframe.removeEventListener("load", handleIframeLoad)
  }, [activePage, previewPages])

  if (!previewPages.length) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] px-6 py-16 text-white">
        <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Preview Site</p>
          <h1 className="mt-4 text-3xl font-semibold">No generated pages yet</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-300">
            Build a site in the builder first, then open preview again.
          </p>
          <Link
            href="/builder"
            className="mt-8 inline-flex rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-cyan-300"
          >
            Go to Builder
          </Link>
        </div>
      </main>
    )
  }

  if (!activePage) return null

  const html = activePage.html
  const isComplete = isCompleteHtml(html)

  return (
    <main className="min-h-screen bg-white">
      {isComplete ? (
        // ── Complete HTML document — render in iframe using srcdoc ──────────
        // This is the correct way: full CSS, scripts, and animations all work
        <iframe
          ref={iframeRef}
          srcDoc={html}
          className="w-full border-0"
          style={{ minHeight: "100vh", display: "block" }}
          title={activePage.name}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      ) : (
        // ── Fallback: partial HTML — extract and inject CSS + body ──────────
        <>
          <style>{`
            .preview-site, .preview-site * { box-sizing: border-box; }
            .preview-site { min-height: 100vh; width: 100%; overflow-x: clip; }
            .preview-site img, .preview-site video { max-width: 100%; }
            .preview-site table { display: block; max-width: 100%; overflow-x: auto; }
            .preview-site input, .preview-site textarea, .preview-site select, .preview-site button { max-width: 100%; font: inherit; }
            @media(max-width:768px) { .preview-site { overflow-x: hidden; } }
          `}</style>
          <style>{extractCss(html)}</style>
          <div
            ref={contentRef}
            className="preview-site min-h-screen overflow-x-hidden"
            dangerouslySetInnerHTML={{ __html: extractBody(html) }}
          />
        </>
      )}
    </main>
  )
}