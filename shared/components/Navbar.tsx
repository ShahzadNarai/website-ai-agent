"use client"

import { usePathname } from "next/navigation"

export default function Navbar() {
  const pathname = usePathname()

  if (pathname.startsWith("/builder") || pathname.startsWith("/preview")) {
    return null
  }

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <nav className="flex items-center justify-between border-b border-white/10 bg-[#020617]/95 px-8 py-4 backdrop-blur-md">
      {/* Logo */}
      <button
        onClick={() => scrollTo("home")}
        className="text-lg font-bold text-cyan-400 cursor-pointer bg-transparent border-0"
      >
        Dexter Ai
      </button>

      {/* Nav links */}
      <div className="flex items-center gap-6">
        {[
          { label: "Home",         id: "home"         },
          { label: "Our Work",     id: "our-work"     },
          { label: "Testimonials", id: "testimonials" },
          { label: "About Us",     id: "about"        },
          { label: "Contact",      id: "contact"      },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => scrollTo(item.id)}
            className="bg-transparent border-0 cursor-pointer text-sm text-zinc-400 hover:text-white transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* CTA */}
      <button
        onClick={() => scrollTo("our-work")}
        className="rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-black hover:bg-cyan-300 transition cursor-pointer border-0"
      >
        Open Builder
      </button>
    </nav>
  )
}