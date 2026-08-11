"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AgentStepTimeline } from "@/components/chat/AgentStepTimeline";
import { SourcePanel } from "@/components/chat/SourcePanel";
import type { ChatMessage } from "@/lib/types/chat";
import { formatMessageTime } from "@/lib/types/chat";

type Props = {
  message: ChatMessage;
  liveSteps?: boolean;
};

export function ChatBubble({ message, liveSteps = false }: Props) {
  const isUser = message.role === "user";
  const steps = message.sources?.agent_steps ?? [];
  const chunks = (message.sources?.chunks ?? []) as import("@/lib/types/chat").SourceChunk[];
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className={[
        "animate-fade-in",
        isUser ? "flex justify-end" : "",
      ].join(" ")}
    >
      <div
        className={[
          "group relative",
          isUser
            ? "max-w-[80%] rounded-2xl bg-surface-100 px-4 py-3 text-[0.9375rem] text-surface-800 dark:bg-surface-800 dark:text-surface-200"
            : "w-full",
        ].join(" ")}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <span className="text-[0.75rem] font-medium text-surface-400 dark:text-surface-500">
              Assistant
            </span>
            {message.createdAt ? (
              <time
                className="text-[0.6875rem] text-surface-300 dark:text-surface-600"
                dateTime={message.createdAt}
              >
                {formatMessageTime(message.createdAt)}
              </time>
            ) : null}
          </div>
        )}

        {isUser ? (
          <p className="whitespace-pre-wrap">{message.text}</p>
        ) : (
          <div className="chat-markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.text}
            </ReactMarkdown>
          </div>
        )}

        {!isUser && message.text && (
          <div className="flex items-center gap-1 mt-3 -ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[0.75rem] font-medium text-surface-400 hover:bg-surface-100 hover:text-surface-600 dark:text-surface-500 dark:hover:bg-surface-800 dark:hover:text-surface-300 transition-colors"
              aria-label="Copy message"
            >
              {copied ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}

        {!isUser && (liveSteps || steps.length > 0) ? (
          <AgentStepTimeline steps={steps} live={liveSteps} />
        ) : null}

        {!isUser && chunks.length > 0 ? (
          <SourcePanel
            chunks={chunks}
            rewrittenQuery={message.sources?.rewritten_query}
            historySummary={message.sources?.history_summary}
          />
        ) : null}
      </div>
    </div>
  );
}
