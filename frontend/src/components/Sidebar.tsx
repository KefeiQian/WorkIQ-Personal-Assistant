import { useChat } from '../context/ChatContext'

export function Sidebar() {
  const {
    conversations,
    activeConversationId,
    selectConversation,
    newConversation,
    deleteConversation,
  } = useChat()

  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const isToday = (d: string) => new Date(d).toDateString() === today.toDateString()
  const isYesterday = (d: string) => new Date(d).toDateString() === yesterday.toDateString()

  const todayConvos = conversations.filter(c => isToday(c.updated_at))
  const yesterdayConvos = conversations.filter(c => isYesterday(c.updated_at))
  const olderConvos = conversations.filter(c => !isToday(c.updated_at) && !isYesterday(c.updated_at))

  const renderGroup = (label: string, convos: typeof conversations) => {
    if (convos.length === 0) return null
    return (
      <div className="mb-3">
        <div className="text-[11px] uppercase tracking-wider text-[#555] px-1 mb-2">{label}</div>
        {convos.map(c => (
          <div
            key={c.id}
            className={`group flex items-center gap-1 px-3.5 py-2.5 rounded-lg text-[13px] cursor-pointer mb-0.5 transition-colors truncate ${
              c.id === activeConversationId
                ? 'bg-[#1e1e35] text-white'
                : 'text-[#888] hover:bg-[#1a1a2e] hover:text-[#bbb]'
            }`}
            onClick={() => selectConversation(c.id)}
          >
            <span className="truncate flex-1">{c.title}</span>
            <button
              onClick={(e) => { e.stopPropagation(); deleteConversation(c.id) }}
              className="opacity-0 group-hover:opacity-100 text-[#555] hover:text-red-400 transition-opacity text-xs px-1"
              title="Delete"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="w-[280px] bg-[#111118] border-r border-[#1e1e2e] flex flex-col p-5 shrink-0">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-6 px-1">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-lg flex items-center justify-center text-base">
          ✦
        </div>
        <span className="text-base font-semibold text-white">WorkIQ Assistant</span>
      </div>

      {/* New Chat Button */}
      <button
        onClick={newConversation}
        className="flex items-center gap-2 px-3.5 py-2.5 bg-[#1a1a2e] border border-[#2a2a3e] rounded-[10px] text-[#a0a0b0] text-sm cursor-pointer mb-5 transition-colors hover:bg-[#222238] w-full"
      >
        ＋ New Chat
      </button>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {renderGroup('Today', todayConvos)}
        {renderGroup('Yesterday', yesterdayConvos)}
        {renderGroup('Older', olderConvos)}
        {conversations.length === 0 && (
          <p className="text-[#444] text-xs px-1">No conversations yet</p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto pt-3 border-t border-[#1e1e2e] flex items-center gap-2.5 px-1">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-sm font-semibold text-white">
          U
        </div>
        <span className="text-[13px] text-[#aaa]">User</span>
      </div>
    </div>
  )
}
