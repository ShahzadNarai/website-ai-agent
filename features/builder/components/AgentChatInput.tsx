import { useState } from "react"

interface AgentChatInputProps {
  isGenerating: boolean
  onUserMessage: (message: string) => void
}

export default function AgentChatInput({ isGenerating, onUserMessage }: AgentChatInputProps) {
  const [inputValue, setInputValue] = useState("")
  const [isFocused, setIsFocused] = useState(false)

  function handleSend() {
    if (!inputValue.trim() || isGenerating) return
    onUserMessage(inputValue.trim())
    setInputValue("")
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="relative border-t border-white/[0.07] bg-[#11151d] p-4">
      <div
        className={`flex items-center gap-2 rounded-xl border bg-[#0f1218] px-2 transition-all duration-200 ${
          isFocused ? "border-cyan-300/50" : "border-white/[0.08]"
        }`}
      >
        <input
          type="text"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Type a full website prompt or ask a question..."
          disabled={isGenerating}
          className="flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none disabled:opacity-50"
        />
        <button
          onClick={handleSend}
          disabled={isGenerating || !inputValue.trim()}
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 ${
            inputValue.trim() && !isGenerating
              ? "bg-cyan-300 hover:bg-cyan-200"
              : "bg-white/[0.08] text-zinc-600"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <svg className="h-4 w-4 text-[#04111d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-zinc-600">
        Press <kbd className="rounded bg-[#1f1f1f] px-1.5 py-0.5 text-zinc-500">Enter</kbd> to send a full build prompt or a chat message
      </p>
    </div>
  )
}
