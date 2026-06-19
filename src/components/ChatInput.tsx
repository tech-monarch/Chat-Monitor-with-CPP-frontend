import { useState, useRef, type KeyboardEvent } from 'react'

interface Props {
  onSend:    (prompt: string) => void
  disabled:  boolean
  onClear:   () => void
}

export default function ChatInput({ onSend, disabled, onClear }: Props) {
  const [text, setText]   = useState('')
  const textareaRef       = useRef<HTMLTextAreaElement>(null)

  function handleSend() {
    const trimmed = text.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setText('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleInput() {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }

  return (
    <div className="border-t border-slate-700 p-3 bg-slate-800">
      <div className="flex gap-2 items-end">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          disabled={disabled}
          rows={1}
          placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
          className={`
            flex-1 resize-none rounded bg-slate-700 border border-slate-600
            text-slate-100 placeholder-slate-500 text-sm
            px-3 py-2 focus:outline-none focus:border-sky-500
            disabled:opacity-50 disabled:cursor-not-allowed
            min-h-[38px] max-h-[160px] leading-snug
          `}
        />

        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className={`
            flex-shrink-0 px-4 py-2 rounded text-sm font-medium
            bg-sky-600 text-white
            hover:bg-sky-500 active:bg-sky-700
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors h-[38px]
          `}
        >
          {disabled ? 'Sending…' : 'Send'}
        </button>

        <button
          onClick={onClear}
          disabled={disabled}
          title="Clear chat history"
          className={`
            flex-shrink-0 px-3 py-2 rounded text-sm font-medium
            bg-slate-700 text-slate-300 border border-slate-600
            hover:bg-slate-600 hover:text-white active:bg-slate-800
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors h-[38px]
          `}
        >
          Clear
        </button>
      </div>

      <p className="text-[10px] text-slate-600 mt-1.5 pl-0.5">
        {text.length} / 10,000 characters
      </p>
    </div>
  )
}
