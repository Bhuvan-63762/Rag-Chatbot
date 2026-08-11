export type SourceChunk = {
  rank: number;
  score: number;
  semantic_score?: number;
  bm25_score?: number;
  meta: Record<string, unknown>;
  preview: string;
};

export type AgentStep = {
  agent: string;
  label: string;
  status: string;
  detail: string;
  duration_ms?: number;
};

export type MessageSources = {
  chunks?: SourceChunk[];
  agent_steps?: AgentStep[];
  history_summary?: string | null;
  rewritten_query?: string | null;
};

export type ChatSessionRow = {
  id: number;
  title: string;
  domain_key: string;
  created_at: string;
  updated_at: string;
  last_preview?: string | null;
  message_count?: number | null;
};

export type ChatMessageRow = {
  id: number;
  role: string;
  content: string;
  sources?: MessageSources | null;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: MessageSources;
  createdAt?: string;
};

export function mapMessageRows(rows: ChatMessageRow[]): ChatMessage[] {
  return rows.map((m) => ({
    id: `db-${m.id}`,
    role: m.role as "user" | "assistant",
    text: m.content,
    sources: m.sources ?? undefined,
    createdAt: m.created_at,
  }));
}

export function formatMessageTime(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export const AGENT_LABELS: Record<string, string> = {
  history_analyst: "History Analyst",
  retriever: "Retriever",
  grader: "Relevance Grader",
  query_optimizer: "Query Optimizer",
  synthesizer: "Answer Synthesizer",
};
