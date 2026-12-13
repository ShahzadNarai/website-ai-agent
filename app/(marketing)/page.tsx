"use client"

import { useState } from "react"
import Link from "next/link"
import SplashScreen from "@/shared/components/SplashScreen"
import OurWork from "@/app/(marketing)/_components/OurWork"
import Testimonials from "@/app/(marketing)/_components/Testimonials"
import AboutUs from "@/app/(marketing)/_components/AboutUs"
import ContactUs from "@/app/(marketing)/_components/ContactUs"

export default function Home() {
  const [showSplash, setShowSplash] = useState(true)

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      {/* ── HERO ── */}
      <section
        id="home"
        className="bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_35%)] py-20"
      >
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-12 lg:flex-row lg:items-center">

          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Dexter Ai</p>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
              Build a complete site, then preview it like a real website.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-zinc-300">
              Generate multi-page websites with Dexter, keep the live preview in sync,
              and open the final result in a routed preview that behaves like a proper app.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/builder"
                className="rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-cyan-300"
              >
                Open Builder
              </Link>
              <Link
                href="/preview"
                className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-300/40 hover:bg-white/10"
              >
                Open Preview
              </Link>
            </div>
          </div>

          <div className="w-full max-w-xl rounded-[28px] border border-white/10 bg-white/5 p-6 pr-0 shadow-2xl shadow-cyan-500/10 backdrop-blur lg:ml-auto">
            <div className="rounded-[22px] border border-white/10 bg-[#07111f] p-5">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-rose-400" />
                <div className="h-3 w-3 rounded-full bg-amber-300" />
                <div className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
                  <p className="text-sm text-cyan-100">
                    Choose a website type, style, theme, and pages.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Builder</p>
                    <p className="mt-2 text-sm text-zinc-200">
                      Chat-guided setup with page-by-page generation.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Preview</p>
                    <p className="mt-2 text-sm text-zinc-200">
                      Real navigation between generated routes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── OUR WORK ── */}
      <OurWork />

      {/* ── TESTIMONIALS ── */}
      <Testimonials />

      {/* ── ABOUT US ── */}
      <AboutUs />

      {/* ── CONTACT ── */}
      <ContactUs />

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/10 bg-[#020617] py-8 text-center text-sm text-zinc-600">
        © {new Date().getFullYear()} Dexter AI · All rights reserved.
      </footer>
    </div>
  )
}