interface ViewportOption {
  readonly id: "desktop" | "tablet" | "mobile"
  readonly label: string
  readonly width: number
}

interface ViewportControlsProps {
  width: number
  viewportMode: string
  onSetViewport: (option: ViewportOption) => void
}

const viewportOptions: readonly ViewportOption[] = [
  { id: "desktop", label: "Desktop", width: 1120 },
  { id: "tablet", label: "Tablet", width: 820 },
  { id: "mobile", label: "Mobile", width: 390 },
] as const

export default function ViewportControls({ width, viewportMode, onSetViewport }: ViewportControlsProps) {
  return (
    <>
      <div className="hidden rounded-lg border border-white/[0.08] bg-[#0f1218] p-1 sm:flex">
        {viewportOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onSetViewport(option)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              viewportMode === option.id
                ? "bg-cyan-300 text-[#04111d]"
                : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-cyan-300/20 bg-cyan-300/[0.08] px-2 py-1">
        <span className="text-xs text-cyan-200">{width}px</span>
      </div>
    </>
  )
}
