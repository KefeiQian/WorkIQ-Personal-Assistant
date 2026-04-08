import { useChat } from '../context/ChatContext'

const SUGGESTIONS = [
  { emoji: '📅', text: 'Upcoming meetings' },
  { emoji: '📧', text: 'Unread emails' },
  { emoji: '📄', text: 'Recent documents' },
  { emoji: '💬', text: 'Teams highlights' },
]

interface InputBarProps {
  onSuggestionClick?: (text: string) => void
  showSuggestions?: boolean
}

export function InputBar({ onSuggestionClick, showSuggestions = false }: InputBarProps) {
  const { sendMessage, sending } = useChat()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const input = form.elements.namedItem('message') as HTMLTextAreaElement
    const text = input.value.trim()
    if (!text || sending) return
    sendMessage(text)
    input.value = ''
    input.style.height = 'auto'
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      const form = e.currentTarget.form
      if (form) form.requestSubmit()
    }
  }

  const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }

  return (
    <div className="px-8 pb-6 pt-4 border-t border-[#1a1a28]">
      {showSuggestions && (
        <div className="flex gap-2 mb-3 max-w-[720px] mx-auto flex-wrap">
          {SUGGESTIONS.map(s => (
            <button
              key={s.text}
              onClick={() => onSuggestionClick?.(s.text)}
              className="px-3.5 py-2 rounded-full border border-[#252540] bg-[#111120] text-[#888] text-xs cursor-pointer transition-all hover:border-indigo-500 hover:text-[#bbb]"
            >
              {s.emoji} {s.text}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className="max-w-[720px] mx-auto relative">
        <textarea
          name="message"
          rows={1}
          placeholder="Ask about your emails, meetings, documents..."
          disabled={sending}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          className="w-full bg-[#111120] border border-[#252540] rounded-[14px] py-4 pl-5 pr-14 text-[#ddd] text-sm outline-none resize-none font-[inherit] transition-colors focus:border-indigo-500 placeholder:text-[#444] disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={sending}
          className="absolute right-2.5 bottom-2.5 w-9 h-9 rounded-[10px] bg-gradient-to-br from-indigo-500 to-violet-500 border-none cursor-pointer flex items-center justify-center text-white text-base transition-opacity hover:opacity-85 disabled:opacity-40"
        >
          ↑
        </button>
      </form>
      <p className="text-center text-[11px] text-[#444] mt-2">
        WorkIQ Assistant queries your Microsoft 365 data
      </p>
    </div>
  )
}
