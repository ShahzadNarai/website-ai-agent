import JSZip from "jszip"
import { getPreviewPages, extractCss, extractBody } from "./preview-site"
import { GeneratedPage } from "../types"

function toSentenceCase(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export async function downloadNextJsApp(
  pages: GeneratedPage[],
  niche: string,
  theme: string
) {
  const zip = new JSZip()
  const previewPages = getPreviewPages(pages)
  const homePage = previewPages.find((p) => p.slug === "home") || previewPages[0]

  const brandName = niche
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("")
    .slice(0, 12) || "MyBrand"

  // Clean and prepare page list for layout
  const pagesList = previewPages.map(p => ({
    name: p.name,
    slug: p.slug
  }))

  // Link adjust helper
  const adjustHtmlLinks = (html: string) => {
    let adjusted = html
    adjusted = adjusted.replace(/<!-- NAVBAR_PLACEHOLDER -->/gi, "")
    adjusted = adjusted.replace(/<!-- FOOTER_PLACEHOLDER -->/gi, "")

    previewPages.forEach(p => {
      const slug = p.slug
      const targetHref = slug === homePage.slug ? "/" : `/${slug}`

      adjusted = adjusted.replace(new RegExp(`href=["']\\/?preview\\/${slug}["']`, 'gi'), `href="${targetHref}"`)
      adjusted = adjusted.replace(new RegExp(`href=["']\\/?${slug}\\.html["']`, 'gi'), `href="${targetHref}"`)
      adjusted = adjusted.replace(new RegExp(`href=["']\\/?${slug}["']`, 'gi'), `href="${targetHref}"`)
    })
    return adjusted
  }

  // 1. package.json
  const packageJson = {
    name: "dexter-generated-site",
    version: "0.1.0",
    private: true,
    scripts: {
      dev: "next dev",
      build: "next build",
      start: "next start",
      lint: "next lint"
    },
    dependencies: {
      next: "^15.1.0",
      react: "^19.0.0",
      "react-dom": "^19.0.0"
    },
    devDependencies: {
      typescript: "^5",
      "@types/node": "^20",
      "@types/react": "^19",
      "@types/react-dom": "^19",
      postcss: "^8",
      tailwindcss: "^4.0.0",
      "@tailwindcss/postcss": "^4.0.0"
    }
  }
  zip.file("package.json", JSON.stringify(packageJson, null, 2))

  // 2. tsconfig.json
  const tsconfig = {
    compilerOptions: {
      target: "es5",
      lib: ["dom", "dom.iterable", "esnext"],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: "esnext",
      moduleResolution: "bundler",
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: "preserve",
      incremental: true,
      plugins: [
        {
          name: "next"
        }
      ],
      paths: {
        "@/*": ["./*"]
      }
    },
    include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
    exclude: ["node_modules"]
  }
  zip.file("tsconfig.json", JSON.stringify(tsconfig, null, 2))

  // 3. next-env.d.ts
  const nextEnvDts = `/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/basic-features/typescript for more information.
`
  zip.file("next-env.d.ts", nextEnvDts)

  // 4. next.config.ts
  const nextConfig = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
`
  zip.file("next.config.ts", nextConfig)

  // 5. postcss.config.mjs
  const postcssConfig = `const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
`
  zip.file("postcss.config.mjs", postcssConfig)

  // 6. .gitignore
  const gitignore = `# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
`
  zip.file(".gitignore", gitignore)

  // 7. app/globals.css
  const globalsCss = `@import "tailwindcss";

:root {
  --background: ${theme === "light" ? "#ffffff" : theme === "minimal" ? "#fafafa" : "#0a0a0a"};
  --foreground: ${theme === "light" || theme === "minimal" ? "#171717" : "#ededed"};
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  margin: 0;
  padding: 0;
  min-height: 100%;
}

html, body {
  height: 100%;
}
`
  zip.file("app/globals.css", globalsCss)

  // 8. app/components/Navbar.tsx
  const navbarContent = `"use client";

import { useState } from "react";
import Link from "next/link";

interface NavbarProps {
  brandName: string;
  pages: { name: string; slug: string }[];
  theme: string;
}

export default function Navbar({ brandName, pages, theme }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const isLight = theme === "light";
  const isMinimal = theme === "minimal";

  const navBg = isLight 
    ? "bg-white/80 border-slate-200 text-slate-900" 
    : isMinimal 
      ? "bg-zinc-50/80 border-zinc-200 text-zinc-900" 
      : "bg-slate-950/80 border-zinc-800 text-zinc-100";

  const linkClass = isLight
    ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    : isMinimal
      ? "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
      : "text-zinc-400 hover:bg-zinc-900 hover:text-white";

  const brandClass = isLight
    ? "text-cyan-600"
    : isMinimal
      ? "text-zinc-900"
      : "text-cyan-400";

  const buttonClass = isLight
    ? "bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white"
    : isMinimal
      ? "bg-zinc-900 hover:bg-zinc-800 text-white"
      : "bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-semibold";

  return (
    <nav className={\`sticky top-0 z-50 border-b backdrop-blur-md \${navBg}\`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className={\`font-bold text-xl \${brandClass}\`}>
              {brandName}
            </Link>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {pages.map((page) => {
                  const href = page.slug === "${homePage.slug}" ? "/" : \`/\${page.slug}\`;
                  return (
                    <Link
                      key={page.slug}
                      href={href}
                      className={\`px-3 py-2 rounded-md text-sm font-medium transition-colors \${linkClass}\`}
                    >
                      {page.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <Link
              href="/login-register"
              className={\`inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md transition-all shadow-sm \${buttonClass}\`}
            >
              Get Started
            </Link>
          </div>
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className={\`inline-flex items-center justify-center p-2 rounded-md focus:outline-none \${isLight || isMinimal ? "text-slate-500 hover:text-slate-900 hover:bg-slate-100" : "text-zinc-400 hover:text-white hover:bg-zinc-900"}\`}
            >
              <span className="sr-only">Open main menu</span>
              {!isOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {pages.map((page) => {
              const href = page.slug === "${homePage.slug}" ? "/" : \`/\${page.slug}\`;
              return (
                <Link
                  key={page.slug}
                  href={href}
                  onClick={() => setIsOpen(false)}
                  className={\`block px-3 py-2 rounded-md text-base font-medium \${linkClass}\`}
                >
                  {page.name}
                </Link>
              );
            })}
            <Link
              href="/login-register"
              onClick={() => setIsOpen(false)}
              className={\`block w-full text-center px-4 py-2 mt-4 text-base font-medium rounded-md \${buttonClass}\`}
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
`
  zip.file("app/components/Navbar.tsx", navbarContent)

  // 9. app/components/Footer.tsx
  const footerContent = `interface FooterProps {
  brandName: string;
  niche: string;
  theme: string;
}

export default function Footer({ brandName, niche, theme }: FooterProps) {
  const isLight = theme === "light";
  const isMinimal = theme === "minimal";

  const footerBg = isLight
    ? "bg-slate-50 border-slate-200 text-slate-600"
    : isMinimal
      ? "bg-zinc-50 border-zinc-200 text-zinc-600"
      : "bg-slate-950 border-zinc-900 text-zinc-400";

  const textWhite = isLight || isMinimal ? "text-slate-900" : "text-white";
  const brandClass = isLight
    ? "text-cyan-600"
    : isMinimal
      ? "text-zinc-900"
      : "text-cyan-400";

  const borderClass = isLight
    ? "border-slate-200"
    : isMinimal
      ? "border-zinc-200"
      : "border-zinc-900";

  return (
    <footer className={\`border-t py-12 mt-auto \${footerBg} \${borderClass}\`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className={\`text-xl font-bold mb-4 \${brandClass}\`}>{brandName}</div>
            <p className="text-sm leading-relaxed">
              Building the future of {niche}. Trusted by thousands worldwide.
            </p>
          </div>
          <div>
            <h3 className={\`text-sm font-semibold uppercase tracking-wider mb-4 \${textWhite}\`}>Company</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:underline">About Us</a></li>
              <li><a href="#" className="hover:underline">Careers</a></li>
              <li><a href="#" className="hover:underline">Press</a></li>
              <li><a href="#" className="hover:underline">Blog</a></li>
            </ul>
          </div>
          <div>
            <h3 className={\`text-sm font-semibold uppercase tracking-wider mb-4 \${textWhite}\`}>Support</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:underline">Help Center</a></li>
              <li><a href="#" className="hover:underline">Contact</a></li>
              <li><a href="#" className="hover:underline">Privacy</a></li>
              <li><a href="#" className="hover:underline">Terms</a></li>
            </ul>
          </div>
          <div>
            <h3 className={\`text-sm font-semibold uppercase tracking-wider mb-4 \${textWhite}\`}>Follow Us</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:underline">Instagram</a></li>
              <li><a href="#" className="hover:underline">Twitter</a></li>
              <li><a href="#" className="hover:underline">LinkedIn</a></li>
              <li><a href="#" className="hover:underline">YouTube</a></li>
            </ul>
          </div>
        </div>
        <div className={\`border-t mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-xs \${borderClass}\`}>
          <span>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</span>
          <span className="mt-4 md:mt-0">Made with Dexter AI</span>
        </div>
      </div>
    </footer>
  );
}
`
  zip.file("app/components/Footer.tsx", footerContent)

  // 10. app/layout.tsx
  const layoutContent = `import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export const metadata: Metadata = {
  title: "${brandName} - ${toSentenceCase(niche)}",
  description: "Created with Dexter AI website builder",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const brandName = "${brandName}";
  const niche = "${niche}";
  const theme = "${theme}";
  const pages = ${JSON.stringify(pagesList)};

  return (
    <html lang="en" className="h-full">
      <body className="flex flex-col min-h-full antialiased">
        <Navbar brandName={brandName} pages={pages} theme={theme} />
        <main className="flex-grow">{children}</main>
        <Footer brandName={brandName} niche={niche} theme={theme} />
      </body>
    </html>
  );
}
`
  zip.file("app/layout.tsx", layoutContent)

  // ── HTML-to-JSX helpers ──────────────────────────────────────────────────

  /** Map of HTML attributes → JSX equivalents */
  const ATTR_MAP: Record<string, string> = {
    class: "className",
    for: "htmlFor",
    tabindex: "tabIndex",
    readonly: "readOnly",
    maxlength: "maxLength",
    colspan: "colSpan",
    rowspan: "rowSpan",
    cellpadding: "cellPadding",
    cellspacing: "cellSpacing",
    enctype: "encType",
    crossorigin: "crossOrigin",
    autocomplete: "autoComplete",
    autofocus: "autoFocus",
    formaction: "formAction",
    novalidate: "noValidate",
    accesskey: "accessKey",
    contenteditable: "contentEditable",
    contextmenu: "contextMenu",
    datetime: "dateTime",
    frameborder: "frameBorder",
    hreflang: "hrefLang",
    inputmode: "inputMode",
    srcdoc: "srcDoc",
    srcset: "srcSet",
    usemap: "useMap",
    "accept-charset": "acceptCharset",
    "http-equiv": "httpEquiv",
    // SVG camelCase attributes
    viewbox: "viewBox",
    preserveaspectratio: "preserveAspectRatio",
    basefrequency: "baseFrequency",
    clippathunits: "clipPathUnits",
    diffuseconstant: "diffuseConstant",
    edgemode: "edgeMode",
    filterunits: "filterUnits",
    glyphref: "glyphRef",
    gradienttransform: "gradientTransform",
    gradientunits: "gradientUnits",
    kernelmatrix: "kernelMatrix",
    lengthadjust: "lengthAdjust",
    limitingconeangle: "limitingConeAngle",
    markerheight: "markerHeight",
    markerwidth: "markerWidth",
    maskcontentunits: "maskContentUnits",
    maskunits: "maskUnits",
    numoctaves: "numOctaves",
    pathlength: "pathLength",
    patterncontentunits: "patternContentUnits",
    patterntransform: "patternTransform",
    patternunits: "patternUnits",
    pointsatx: "pointsAtX",
    pointsaty: "pointsAtY",
    pointsatz: "pointsAtZ",
    primitiveunits: "primitiveUnits",
    refx: "refX",
    refy: "refY",
    repeatcount: "repeatCount",
    repeatdur: "repeatDur",
    requiredextensions: "requiredExtensions",
    requiredfeatures: "requiredFeatures",
    specularconstant: "specularConstant",
    specularexponent: "specularExponent",
    spreadmethod: "spreadMethod",
    startoffset: "startOffset",
    stddeviation: "stdDeviation",
    stitchtiles: "stitchTiles",
    surfacescale: "surfaceScale",
    systemlanguage: "systemLanguage",
    tablevalues: "tableValues",
    targetx: "targetX",
    targety: "targetY",
    textlength: "textLength",
    xchannelselector: "xChannelSelector",
    ychannelselector: "yChannelSelector",
    // stroke/fill camelCase
    "stroke-dasharray": "strokeDasharray",
    "stroke-dashoffset": "strokeDashoffset",
    "stroke-linecap": "strokeLinecap",
    "stroke-linejoin": "strokeLinejoin",
    "stroke-miterlimit": "strokeMiterlimit",
    "stroke-opacity": "strokeOpacity",
    "stroke-width": "strokeWidth",
    "fill-opacity": "fillOpacity",
    "fill-rule": "fillRule",
    "clip-path": "clipPath",
    "clip-rule": "clipRule",
    "flood-color": "floodColor",
    "flood-opacity": "floodOpacity",
    "font-family": "fontFamily",
    "font-size": "fontSize",
    "font-style": "fontStyle",
    "font-variant": "fontVariant",
    "font-weight": "fontWeight",
    "glyph-name": "glyphName",
    "horiz-adv-x": "horizAdvX",
    "marker-end": "markerEnd",
    "marker-mid": "markerMid",
    "marker-start": "markerStart",
    "overline-position": "overlinePosition",
    "overline-thickness": "overlineThickness",
    "paint-order": "paintOrder",
    "stop-color": "stopColor",
    "stop-opacity": "stopOpacity",
    "strikethrough-position": "strikethroughPosition",
    "strikethrough-thickness": "strikethroughThickness",
    "text-anchor": "textAnchor",
    "text-decoration": "textDecoration",
    "text-rendering": "textRendering",
    "underline-position": "underlinePosition",
    "underline-thickness": "underlineThickness",
    "unicode-bidi": "unicodeBidi",
    "unicode-range": "unicodeRange",
    "vert-adv-y": "vertAdvY",
    "word-spacing": "wordSpacing",
    "writing-mode": "writingMode",
  }

  /** Self-closing HTML/SVG tags */
  const VOID_TAGS = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
    "circle", "ellipse", "line", "path", "polygon", "polyline", "rect", "stop", "use",
  ])

  /** Convert an inline style string to a JSX style object string */
  function styleStringToJsx(style: string): string {
    const pairs: string[] = []
    style.split(";").forEach((decl) => {
      const colon = decl.indexOf(":")
      if (colon < 0) return
      const rawProp = decl.slice(0, colon).trim()
      const rawVal = decl.slice(colon + 1).trim()
      if (!rawProp || !rawVal) return
      // Convert CSS property to camelCase
      const prop = rawProp.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
      // Wrap value in quotes, unless it's a pure number
      const isNumeric = /^-?\d+(\.\d+)?$/.test(rawVal)
      pairs.push(isNumeric ? `${prop}: ${rawVal}` : `${prop}: "${rawVal}"`)
    })
    return `{{ ${pairs.join(", ")} }}`
  }

  /** Convert a DOM Element to a JSX string */
  function elementToJsx(el: Element, indent: string): string {
    const tag = el.tagName.toLowerCase()
    const parts: string[] = []
    parts.push(`${indent}<${tag}`)

    // Attributes
    for (const attr of Array.from(el.attributes)) {
      let name = attr.name.toLowerCase()
      const val = attr.value

      // Skip event handlers (onclick, etc.) — not supported in JSX server components
      if (name.startsWith("on")) continue

      // Map attribute name
      name = ATTR_MAP[name] || name

      if (name === "style") {
        parts.push(` style={${styleStringToJsx(val)}}`)
      } else if (val === "" || val === name) {
        // Boolean attribute
        parts.push(` ${name}`)
      } else {
        // Escape curly braces in attribute values
        const escaped = val.replace(/"/g, "&quot;")
        parts.push(` ${name}="${escaped}"`)
      }
    }

    // Self-closing tags
    if (VOID_TAGS.has(tag) && el.childNodes.length === 0) {
      parts.push(" />")
      return parts.join("")
    }

    parts.push(">")

    // Children
    const childIndent = indent + "  "
    let hasBlockChildren = false
    const childParts: string[] = []

    for (const child of Array.from(el.childNodes)) {
      if (child.nodeType === 1 /* Element */) {
        hasBlockChildren = true
        childParts.push(elementToJsx(child as Element, childIndent))
      } else if (child.nodeType === 3 /* Text */) {
        const text = child.textContent || ""
        if (text.trim()) {
          // Escape JSX-special characters in text
          const jsxText = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/{/g, "&#123;")
            .replace(/}/g, "&#125;")
          childParts.push(jsxText)
        }
      }
    }

    if (hasBlockChildren) {
      parts.push("\n")
      parts.push(childParts.join("\n"))
      parts.push(`\n${indent}</${tag}>`)
    } else {
      parts.push(childParts.join(""))
      parts.push(`</${tag}>`)
    }

    return parts.join("")
  }

  /** Convert an HTML body string to JSX using DOMParser */
  function htmlToJsx(bodyHtml: string): string {
    const parser = new DOMParser()
    const doc = parser.parseFromString(`<div id="__root">${bodyHtml}</div>`, "text/html")
    const root = doc.getElementById("__root")
    if (!root) return `<div>{/* Empty page */}</div>`

    const children: string[] = []
    for (const child of Array.from(root.childNodes)) {
      if (child.nodeType === 1) {
        children.push(elementToJsx(child as Element, "      "))
      } else if (child.nodeType === 3) {
        const text = (child.textContent || "").trim()
        if (text) children.push(`      ${text}`)
      }
    }

    return children.join("\n")
  }

  /** Strip the injected navbar and footer HTML from body content */
  function extractMainContent(bodyHtml: string): string {
    let content = bodyHtml
    // Remove the shared navbar block (the <style>...</style><nav class="snav">...</nav> block)
    content = content.replace(/<style[^>]*>[\s\S]*?\.snav[\s\S]*?<\/style>\s*<nav class="snav">[\s\S]*?<\/nav>/gi, "")
    // Also remove standalone <nav class="snav">...</nav> if style was separate
    content = content.replace(/<nav class="snav">[\s\S]*?<\/nav>/gi, "")
    // Remove the shared footer block
    content = content.replace(/<style[^>]*>[\s\S]*?\.sftr[\s\S]*?<\/style>\s*<footer class="sftr">[\s\S]*?<\/footer>/gi, "")
    content = content.replace(/<footer class="sftr">[\s\S]*?<\/footer>/gi, "")
    // Remove dexter-safety style block
    content = content.replace(/<style id="dexter-safety">[\s\S]*?<\/style>/gi, "")
    return content.trim()
  }

  /** Strip navbar/footer CSS from extracted CSS, keep only page-specific styles */
  function extractPageCss(cssText: string): string {
    let css = cssText
    // Remove navbar CSS blocks
    css = css.replace(/\.snav[^{]*\{[^}]*\}/g, "")
    css = css.replace(/\.snav-[^{]*\{[^}]*\}/g, "")
    // Remove footer CSS blocks
    css = css.replace(/\.sftr[^{]*\{[^}]*\}/g, "")
    css = css.replace(/\.sftr-[^{]*\{[^}]*\}/g, "")
    // Remove dexter-safety CSS
    css = css.replace(/\.card\{display:flex!important[\s\S]*?img\{max-width:100%\}/g, "")
    // Clean up excessive blank lines
    css = css.replace(/\n{3,}/g, "\n\n").trim()
    return css
  }

  // 11. Generate pages: app/page.tsx (home) and app/[slug]/page.tsx (other pages)
  previewPages.forEach((page) => {
    const isHome = page.slug === homePage.slug
    const dirPath = isHome ? "app" : `app/${page.slug}`

    const rawBody = adjustHtmlLinks(extractBody(page.html))
    const mainContent = extractMainContent(rawBody)
    const rawCss = extractCss(page.html)
    const pageCss = extractPageCss(rawCss)

    // Write the page CSS file
    if (pageCss) {
      zip.file(`${dirPath}/page.css`, pageCss)
    }

    // Convert HTML body to JSX
    const jsxContent = htmlToJsx(mainContent)

    const pageCode = `${pageCss ? 'import "./page.css";\n\n' : ""}export default function Page() {
  return (
    <>
${jsxContent}
    </>
  );
}
`
    zip.file(`${dirPath}/page.tsx`, pageCode)
  })

  // Generate and trigger download
  const blob = await zip.generateAsync({ type: "blob" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${brandName.toLowerCase()}-nextjs-app.zip`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
