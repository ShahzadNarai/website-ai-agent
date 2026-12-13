interface AgentChatHeaderProps {
  progress: number
}

export default function AgentChatHeader({ progress }: AgentChatHeaderProps) {
  return (
    <div className="relative flex flex-wrap items-center gap-3 border-b border-white/[0.07] bg-[#11151d] px-5 py-4">
      <div className="relative">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300">
          <span className="text-sm font-bold text-[#04111d]">D</span>
        </div>
        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#11151d] bg-emerald-400" />
      </div>
      <div>
        <h1 className="flex items-center gap-2 text-base font-semibold text-white">
          Dexter
          <span className="rounded-md bg-cyan-300 px-2 py-0.5 text-xs font-semibold text-[#04111d]">
            AI
          </span>
        </h1>
        <p className="text-xs text-zinc-500">Build, edit, and preview your site</p>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="flex flex-col items-end gap-1">
          <span className="text-xs text-zinc-500">Progress</span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-cyan-300 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
