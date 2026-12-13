import Link from "next/link"

/** Absolutely-positioned "← Back to Home" link rendered at the top-left of the builder page. */
export default function BackHomeLink() {
  return (
    <div className="z-10 text-zinc-200 absolute top-18 left-4 flex items-center">
      <Link className="flex items-center gap-2" href="/">
        <svg className="h-5 w-5" fill="none" stroke="#53eafd" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
        </svg>
        <span className="text-sm font-medium">Back to Home</span>
      </Link>
    </div>
  )
}
