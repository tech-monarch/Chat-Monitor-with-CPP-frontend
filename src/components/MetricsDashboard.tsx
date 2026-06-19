import { useEffect, useState, useCallback } from 'react'
import { fetchStats, fetchHealth } from '../services/api'
import type { ChatMetrics, ServerStats } from '../types'

interface Props {
  lastMetrics: ChatMetrics | null
}

// ─── Small stat card ─────────────────────────────────────────────────────────
function StatCard({ label, value, accent = false }: {
  label: string; value: string | number; accent?: boolean
}) {
  return (
    <div className="bg-slate-700/50 rounded p-2.5">
      <p className="text-[10px] text-slate-400 uppercase tracking-wide mb-0.5">{label}</p>
      <p className={`text-sm font-mono font-semibold ${accent ? 'text-sky-400' : 'text-slate-100'}`}>
        {value}
      </p>
    </div>
  )
}

// ─── Status dot ──────────────────────────────────────────────────────────────
function StatusDot({ online }: { online: boolean | null }) {
  if (online === null) return <span className="w-2 h-2 rounded-full bg-slate-500 inline-block" />
  return (
    <span className={`w-2 h-2 rounded-full inline-block ${online ? 'bg-green-500' : 'bg-red-500'}`} />
  )
}

// ─── Uptime formatter ─────────────────────────────────────────────────────────
function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return [
    h > 0 ? `${h}h` : '',
    m > 0 ? `${m}m` : '',
    `${s}s`,
  ].filter(Boolean).join(' ')
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function MetricsDashboard({ lastMetrics }: Props) {
  const [stats,   setStats]   = useState<ServerStats | null>(null)
  const [online,  setOnline]  = useState<boolean | null>(null)
  const [model,   setModel]   = useState<string>('—')
  const [statsErr, setStatsErr] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const [s, h] = await Promise.all([fetchStats(), fetchHealth()])
      setStats(s)
      setOnline(h.status === 'ok')
      setModel(h.model)
      setStatsErr(null)
    } catch {
      setOnline(false)
      setStatsErr('Could not reach backend')
    }
  }, [])

  // Poll every 10 s
  useEffect(() => {
    refresh()
    const id = setInterval(refresh, 10_000)
    return () => clearInterval(id)
  }, [refresh])

  return (
    <aside className="w-72 flex-shrink-0 bg-slate-800 border-l border-slate-700 flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-200">Metrics</span>
        <div className="flex items-center gap-1.5">
          <StatusDot online={online} />
          <span className="text-[11px] text-slate-400">
            {online === null ? 'Connecting…' : online ? 'Backend online' : 'Offline'}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">

        {/* ── Last request metrics ── */}
        <section>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
            Last Request
          </p>
          {lastMetrics ? (
            <div className="grid grid-cols-2 gap-2">
              <StatCard label="Model"     value={lastMetrics.model} accent />
              <StatCard label="Time"      value={`${lastMetrics.response_time_ms} ms`} accent />
              <StatCard label="Prompt"    value={`${lastMetrics.prompt_length} chars`} />
              <StatCard label="Response"  value={`${lastMetrics.response_length} chars`} />
              <StatCard label="Total"     value={`${lastMetrics.total_characters} chars`} />
              <StatCard label="Timestamp" value={lastMetrics.timestamp.split('T')[1] ?? lastMetrics.timestamp} />
            </div>
          ) : (
            <p className="text-slate-500 text-xs italic">No requests yet</p>
          )}
        </section>

        {/* Divider */}
        <div className="border-t border-slate-700" />

        {/* ── Server stats ── */}
        <section>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
            Server Stats
          </p>
          {statsErr && (
            <p className="text-red-400 text-xs mb-2">{statsErr}</p>
          )}
          {stats ? (
            <div className="grid grid-cols-2 gap-2">
              <StatCard label="Total Requests"  value={stats.total_requests} accent />
              <StatCard label="Avg Response"    value={`${stats.average_response_time.toFixed(0)} ms`} accent />
              <StatCard label="Tokens (est.)"   value={stats.total_tokens_estimate.toLocaleString()} />
              <StatCard label="Uptime"          value={formatUptime(stats.uptime_seconds)} />
            </div>
          ) : (
            <p className="text-slate-500 text-xs italic">Loading…</p>
          )}
        </section>

        {/* Divider */}
        <div className="border-t border-slate-700" />

        {/* ── Model info ── */}
        <section>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
            Backend
          </p>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Engine</span>
              <span className="text-slate-200 font-mono">C++ / Crow</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Model</span>
              <span className="text-sky-400 font-mono">{model}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">HTTP lib</span>
              <span className="text-slate-200 font-mono">libcurl</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">JSON lib</span>
              <span className="text-slate-200 font-mono">nlohmann/json</span>
            </div>
          </div>
        </section>

      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-slate-700">
        <button
          onClick={refresh}
          className="text-[11px] text-slate-500 hover:text-sky-400 transition-colors"
        >
          ↻ Refresh stats
        </button>
      </div>
    </aside>
  )
}
