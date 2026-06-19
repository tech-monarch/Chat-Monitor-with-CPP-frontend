import type { Message } from '../types'

interface Props {
  message: Message
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {/* Avatar label */}
      {!isUser && (
        <div className="flex-shrink-0 w-7 h-7 rounded bg-sky-700 flex items-center justify-center text-xs font-bold text-white mr-2 mt-0.5">
          AI
        </div>
      )}

      <div className={`max-w-[78%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`
            px-3 py-2 rounded text-sm leading-relaxed whitespace-pre-wrap break-words
            ${isUser
              ? 'bg-sky-600 text-white rounded-br-none'
              : 'bg-slate-700 text-slate-100 rounded-bl-none'}
          `}
        >
          {message.content}
        </div>
        {message.timestamp && (
          <span className="text-[10px] text-slate-500 mt-0.5 px-1">
            {message.timestamp}
          </span>
        )}
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-7 h-7 rounded bg-slate-600 flex items-center justify-center text-xs font-bold text-white ml-2 mt-0.5">
          You
        </div>
      )}
    </div>
  )
}
