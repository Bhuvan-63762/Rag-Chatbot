"use client";

import { useState } from "react";

import type { SourceChunk } from "@/lib/types/chat";

type Props = {
  chunks: SourceChunk[];
  rewrittenQuery?: string | null;
  historySummary?: string | null;
};

export function SourcePanel({ chunks, rewrittenQuery, historySummary }: Props) {
  const [open, setOpen] = useState(false);

  if (!chunks.length && !rewrittenQuery && !historySummary) return null;

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-surface-400 transition-colors hover:text-surface-600 dark:text-surface-500 dark:hover:text-surface-300"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
        {chunks.length} source{chunks.length === 1 ? "" : "s"}
      </button>

      {open && (
        <div className="mt-3 space-y-3 animate-slide-up">
          {historySummary && (
            <div className="rounded-lg bg-surface-50 px-3 py-2 dark:bg-surface-800">
              <span className="text-[0.6875rem] font-semibold uppercase tracking-wider text-surface-400 dark:text-surface-500">Context</span>
              <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-surface-600 dark:text-surface-400">
                {historySummary}
              </p>
            </div>
          )}
          {rewrittenQuery && (
            <div className="rounded-lg bg-surface-50 px-3 py-2 dark:bg-surface-800">
              <span className="text-[0.6875rem] font-semibold uppercase tracking-wider text-surface-400 dark:text-surface-500">Search query</span>
              <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-surface-600 dark:text-surface-400">
                {rewrittenQuery}
              </p>
            </div>
          )}
          <div className="space-y-2">
            {chunks.map((c) => (
              <div
                key={c.rank}
                className="rounded-lg border border-surface-100 bg-surface-50 p-3 dark:border-surface-800 dark:bg-surface-800/50"
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[0.6875rem] font-semibold text-surface-400 dark:text-surface-500">
                    Source {c.rank}
                  </span>
                  <span className="text-[0.625rem] font-mono text-surface-300 dark:text-surface-600">
                    {(c.score ?? 0).toFixed(3)}
                    {(c.semantic_score ?? c.meta?.semantic_score) != null
                      ? ` / sem ${Number(c.semantic_score ?? c.meta?.semantic_score).toFixed(2)}`
                      : ""}
                    {(c.bm25_score ?? c.meta?.bm25_score) != null
                      ? ` / bm25 ${Number(c.bm25_score ?? c.meta?.bm25_score).toFixed(2)}`
                      : ""}
                  </span>
                </div>
                <p className="text-[0.8125rem] leading-relaxed text-surface-600 dark:text-surface-400">
                  {c.preview}
                </p>
                {c.meta && Object.keys(c.meta).length > 0 && (
                  <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-surface-100 pt-2 dark:border-surface-700">
                    {Object.entries(c.meta)
                      .slice(0, 6)
                      .map(([k, v]) => (
                        <div key={k} className="text-[0.6875rem]">
                          <span className="font-medium text-surface-400 dark:text-surface-500">
                            {k}:{" "}
                          </span>
                          <span className="text-surface-500 dark:text-surface-400">
                            {String(v)}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
