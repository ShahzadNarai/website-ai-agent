export default function AgentWelcome() {
  return (
    <div className="flex h-full min-h-[320px] flex-col items-center justify-center p-8 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan-300">
        <span className="text-2xl font-semibold text-[#04111d]">D</span>
      </div>
      <h2 className="mb-2 text-xl font-semibold text-white">Welcome to Dexter</h2>
      <p className="max-w-xs text-sm text-zinc-400">
        Answer a few questions and watch your website take shape in real time.
      </p>
    </div>
  )
}
