"use client"

import { Choice } from "@/shared/types"

interface HistoryPanelProps {
  choices: Choice[]
  onEdit: (choice: Choice) => void
}

export default function HistoryPanel({ choices, onEdit }: HistoryPanelProps) {
  return (
    <aside className="hidden h-screen w-72 flex-col border-r border-white/[0.07] bg-[#0b0d12] xl:flex xl:flex-shrink-0">
      <div className="border-b border-white/[0.07] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-300">
            <svg className="h-4 w-4 text-[#04111d]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Your Journey</h2>
            <p className="text-xs text-zinc-500">{choices.length} decisions made</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {choices.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl border border-white/[0.08] bg-[#11151d]">
              <svg className="h-6 w-6 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="mb-1 text-sm text-zinc-500">No choices yet</p>
            <p className="text-xs text-zinc-600">Start chatting with Dexter to build your website.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {choices.map((choice, index) => (
              <div
                key={choice.id}
                className="group relative rounded-lg border border-white/[0.08] bg-[#11151d] p-3 transition-all duration-200 hover:border-cyan-300/40 hover:bg-[#151a23]"
              >
                <div className="absolute -left-2 top-3 flex h-5 w-5 items-center justify-center rounded-full border border-white/[0.08] bg-[#0b0d12]">
                  <span className="text-xs text-zinc-600">{index + 1}</span>
                </div>

                <p className="mb-2 pl-2 text-xs text-zinc-500">{choice.question}</p>
                <div className="flex items-center justify-between pl-2">
                  <p className="flex-1 truncate text-sm font-medium text-white">{choice.answer}</p>
                  <button
                    onClick={() => onEdit(choice)}
                    className="ml-2 rounded-md p-1.5 text-zinc-500 opacity-0 transition-all duration-200 hover:bg-cyan-300/[0.10] hover:text-cyan-300 group-hover:opacity-100"
                    title="Edit this choice"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-white/[0.07] p-3">
        <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
          <div className="h-2 w-2 rounded-full bg-cyan-300 animate-pulse" />
          <span>Use edit to replay any decision</span>
        </div>
      </div>
    </aside>
  )
}
