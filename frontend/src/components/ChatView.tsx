import { useEffect, useRef } from 'react'
import { useChat } from '../context/ChatContext'
import { MessageBubble } from './MessageBubble'
import { InputBar } from './InputBar'
import { LoadingIndicator } from './LoadingIndicator'

export function ChatView() {
  const { messages, sending, activeConversationId, conversations, sendMessage } = useChat()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const activeConvo = conversations.find(c => c.id === activeConversationId)
  const hasMessages = messages.length > 0

  const handleSuggestion = (text: string) => {
    sendMessage(text)
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0d0d14] min-w-0">
      {/* Header */}
      <div className="px-8 py-4 border-b border-[#1a1a28] flex items-center">
        <h2 className="text-base font-medium text-[#ddd] truncate">
          {activeConvo?.title || 'New Conversation'}
        </h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-8 py-8">
        <div className="max-w-[720px] mx-auto flex flex-col gap-6">
          {!hasMessages && (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] gap-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-2xl">
                ✦
              </div>
              <div className="text-center">
                <h2 className="text-xl font-semibold text-white mb-2">
                  WorkIQ Personal Assistant
                </h2>
                <p className="text-[#666] text-sm max-w-md">
                  Ask about your emails, meetings, documents, Teams messages, and more from Microsoft 365.
                </p>
              </div>
              <div className="flex gap-2 flex-wrap justify-center mt-4">
                {[
                  { emoji: '📅', text: 'What meetings do I have today?' },
                  { emoji: '📧', text: 'Summarize my recent emails' },
                  { emoji: '📄', text: 'Find documents I worked on this week' },
                  { emoji: '💬', text: 'Show Teams channel highlights' },
                ].map(s => (
                  <button
                    key={s.text}
                    onClick={() => handleSuggestion(s.text)}
                    className="px-4 py-2.5 rounded-xl border border-[#252540] bg-[#111120] text-[#888] text-[13px] cursor-pointer transition-all hover:border-indigo-500 hover:text-[#bbb] text-left"
                  >
                    {s.emoji} {s.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {sending && (
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-sm shrink-0">
                ✦
              </div>
              <LoadingIndicator />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <InputBar showSuggestions={hasMessages} onSuggestionClick={handleSuggestion} />
    </div>
  )
}
