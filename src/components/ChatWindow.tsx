import { useEffect, useRef } from 'react'
import type { Message } from '../types'
import MessageBubble from './MessageBubble'

interface Props {
  messages:  Message[]
  isLoading: boolean
}

export default function ChatWindow({ messages, isLoading }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  return (
    <div className="flex-1 overflow-y-auto chat-scroll p-4 space-y-1">
      {messages.length === 0 && (
        <div className="flex items-center justify-center h-full">
          <p className="text-slate-500 text-sm">Start a conversation…</p>
        </div>
      )}

      {messages.map((msg, idx) => (
        <MessageBubble key={idx} message={msg} />
      ))}

      {/* Typing indicator */}
      {isLoading && (
        <div className="flex justify-start mb-3">
          <div className="flex-shrink-0 w-7 h-7 rounded bg-sky-700 flex items-center justify-center text-xs font-bold text-white mr-2 mt-0.5">
            AI
          </div>
          <div className="bg-slate-700 text-slate-400 px-3 py-2 rounded rounded-bl-none text-sm">
            <span className="inline-flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:300ms]" />
            </span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
