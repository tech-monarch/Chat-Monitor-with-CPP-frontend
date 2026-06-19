/// <reference types="vite/client" />
import axios, { AxiosError } from 'axios'
import type { ChatApiResponse, ServerStats, HealthResponse } from '../types'

// In production, set VITE_API_URL to your deployed backend.
// In dev, Vite proxies /api to localhost:8080 (see vite.config.ts).
const BASE_URL = import.meta.env.VITE_API_URL ?? ''

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractError(err: unknown): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data as { error?: string } | undefined
    if (data?.error) return data.error
    if (err.code === 'ECONNABORTED') return 'Request timed out – backend may be slow.'
    if (!err.response)               return 'Cannot reach the backend server.'
    return `HTTP ${err.response.status}: ${err.message}`
  }
  return String(err)
}

// ─── API calls ────────────────────────────────────────────────────────────────

export async function sendMessage(prompt: string): Promise<ChatApiResponse> {
  try {
    const res = await client.post<ChatApiResponse>('/api/chat', { prompt })
    return res.data
  } catch (err) {
    throw new Error(extractError(err))
  }
}

export async function fetchStats(): Promise<ServerStats> {
  try {
    const res = await client.get<ServerStats>('/api/stats')
    return res.data
  } catch (err) {
    throw new Error(extractError(err))
  }
}

export async function fetchHealth(): Promise<HealthResponse> {
  try {
    const res = await client.get<HealthResponse>('/api/health')
    return res.data
  } catch (err) {
    throw new Error(extractError(err))
  }
}

export async function clearHistory(): Promise<void> {
  try {
    await client.delete('/api/history')
  } catch (err) {
    throw new Error(extractError(err))
  }
}
