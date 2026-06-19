// ─── Shared TypeScript types ─────────────────────────────────────────────────

export interface Message {
  role:       'user' | 'assistant';
  content:    string;
  timestamp?: string;
}

export interface ChatMetrics {
  model:            string;
  prompt_length:    number;
  response_length:  number;
  total_characters: number;
  response_time_ms: number;
  timestamp:        string;
}

export interface ChatApiResponse {
  message: string;
  metrics: ChatMetrics;
}

export interface ServerStats {
  total_requests:        number;
  average_response_time: number;
  total_tokens_estimate: number;
  uptime_seconds:        number;
}

export interface HealthResponse {
  status:  string;
  service: string;
  version: string;
  model:   string;
}
