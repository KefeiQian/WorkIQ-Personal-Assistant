import type { Message } from '../types'
import { MarkdownRenderer } from './MarkdownRenderer'

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[500px] bg-[#1e1e35] border border-[#2a2a45] rounded-2xl rounded-br-sm px-[18px] py-3.5 text-[#ddd] text-sm leading-relaxed">
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3 items-start">
      <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-sm shrink-0 mt-0.5">
        ✦
      </div>
      <div className="text-[#ccc] text-sm leading-[1.7] min-w-0 flex-1">
        <MarkdownRenderer content={message.content} />
      </div>
    </div>
  )
}
