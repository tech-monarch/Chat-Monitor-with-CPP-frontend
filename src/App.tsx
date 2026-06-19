import { useState, useCallback } from "react";
import { sendMessage, clearHistory } from "./services/api";
import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";
import MetricsDashboard from "./components/MetricsDashboard";
import type { Message, ChatMetrics } from "./types";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastMetrics, setLastMetrics] = useState<ChatMetrics | null>(null);

  // ─── Send a message ─────────────────────────────────────────────────────────
  const handleSend = useCallback(async (prompt: string) => {
    setError(null);
    setIsLoading(true);

    // Optimistically add the user message
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: prompt,
        timestamp: new Date().toISOString().split("T")[1].split(".")[0],
      },
    ]);

    try {
      const res = await sendMessage(prompt);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.message,
          timestamp: res.metrics.timestamp,
        },
      ]);
      setLastMetrics(res.metrics);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);

      // Remove the optimistic user message on failure
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ─── Clear chat ──────────────────────────────────────────────────────────────
  const handleClear = useCallback(async () => {
    try {
      await clearHistory();
    } catch {
      // Non-fatal – still clear the local state
    }
    setMessages([]);
    setLastMetrics(null);
    setError(null);
  }, []);

  return (
    <div className="h-screen bg-slate-900 text-slate-100 flex flex-col overflow-hidden">
      {/* ── Top bar ─────────────────────────────────────────────────────────── */}
      <header className="flex-shrink-0 bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center gap-3">
        <div className="w-7 h-7 rounded bg-sky-600 flex items-center justify-center text-xs font-bold">
          G
        </div>
        <h1 className="text-base font-semibold tracking-tight">
          Chat Token Monitor
        </h1>
        <span className="ml-auto text-[11px] text-slate-500 font-mono hidden sm:block">
          C++ / Crow · React / Vite
        </span>
      </header>

      {/* ── Main content ────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat panel */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Error banner */}
          {error && (
            <div className="flex-shrink-0 bg-red-900/50 border-b border-red-700 px-4 py-2 flex items-center justify-between">
              <span className="text-red-300 text-sm">{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-200 text-lg leading-none ml-4"
              >
                ×
              </button>
            </div>
          )}

          <ChatWindow messages={messages} isLoading={isLoading} />

          <ChatInput
            onSend={handleSend}
            disabled={isLoading}
            onClear={handleClear}
          />
        </main>

        {/* Metrics sidebar */}
        <MetricsDashboard lastMetrics={lastMetrics} />
      </div>
    </div>
  );
}
