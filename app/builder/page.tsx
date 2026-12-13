"use client"

import useBuilderState from "@/features/builder/hooks/useBuilderState"
import AgentChat from "@/features/builder/components/AgentChat"
import HistoryPanel from "@/features/builder/components/HistoryPanel"
import LivePreview from "@/features/builder/components/LivePreview"
import SaveProjectsPanel from "@/features/builder/components/SaveProjectsPanel"
import AIChatPanel from "@/features/builder/components/AIChatPanel"
import BuilderToolbar from "@/features/builder/components/BuilderToolbar"
import BackHomeLink from "@/features/builder/components/BackHomeLink"

export default function BuilderPage() {
  const {
    state,
    setState,
    niche,
    theme,
    style,
    showSavePanel,
    setShowSavePanel,
    showAIChat,
    setShowAIChat,
    bottomRef,
    handleOptionSelect,
    handlePagesConfirm,
    handleUserMessage,
    handleRegenerate,
    handleLoadProject,
    handleApplyAIChange,
    handleEdit,
  } = useBuilderState()

  const activePage = state.generatedPages[state.activePageIndex]
  const hasBuiltPages = state.isComplete && state.generatedPages.some((p) => p.html)

  return (
    <div className="min-h-screen bg-[#0b0d12] text-white xl:flex xl:h-screen xl:overflow-hidden relative">
      <BackHomeLink />

      <HistoryPanel choices={state.choices} onEdit={handleEdit} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden border-x border-white/[0.06] bg-[#0f1218]">
        {hasBuiltPages && (
          <BuilderToolbar
            onSave={() => setShowSavePanel(true)}
            onToggleAIChat={() => setShowAIChat((p) => !p)}
          />
        )}

        <AgentChat
          messages={state.messages}
          isGenerating={state.isGenerating}
          onUserMessage={handleUserMessage}
          onOptionSelect={handleOptionSelect}
          onPagesConfirm={handlePagesConfirm}
        />
        <div ref={bottomRef} />
      </div>

      <LivePreview
        pages={state.generatedPages}
        activePageIndex={state.activePageIndex}
        onPageSelect={(index) => setState((prev) => ({ ...prev, activePageIndex: index }))}
        onRegenerate={handleRegenerate}
        niche={niche}
        theme={theme}
      />

      {showSavePanel && (
        <SaveProjectsPanel
          niche={niche}
          theme={theme}
          style={style}
          websiteType={state.websiteType}
          generatedPages={state.generatedPages}
          onLoad={handleLoadProject}
          onClose={() => setShowSavePanel(false)}
        />
      )}

      {showAIChat && activePage?.html && (
        <AIChatPanel
          pageName={activePage.name}
          pageHtml={activePage.html}
          niche={niche}
          websiteType={state.websiteType}
          theme={theme}
          onApply={handleApplyAIChange}
          onClose={() => setShowAIChat(false)}
        />
      )}
    </div>
  )
}