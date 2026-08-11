"use client";

import type { AgentStep } from "@/lib/types/chat";
import { AGENT_LABELS } from "@/lib/types/chat";

type Props = {
  steps: AgentStep[];
  live?: boolean;
};

export function AgentStepTimeline({ steps, live = false }: Props) {
  if (!steps.length && !live) return null;

  const display =
    live && steps.length === 0
      ? [
          {
            agent: "history_analyst",
            label: "History Analyst",
            status: "running",
            detail: "Analyzing conversation...",
          },
        ]
      : steps;

  return (
    <div className="mt-3">
      <button
        type="button"
        className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-surface-400 dark:text-surface-500"
        disabled
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
        Agent pipeline
      </button>
      <ol className="mt-2 space-y-1.5 pl-4">
        {display.map((step, i) => (
          <li key={`${step.agent}-${i}`} className="relative flex items-start gap-2 text-[0.8125rem]">
            <div className="absolute -left-4 top-[7px] h-1.5 w-1.5 rounded-full bg-surface-300 dark:bg-surface-600" />
            <div className="min-w-0 flex-1">
              <span className="font-medium text-surface-600 dark:text-surface-400">
                {step.label || AGENT_LABELS[step.agent] || step.agent}
              </span>
              {step.duration_ms != null && (
                <span className="ml-1.5 text-[0.6875rem] font-mono text-surface-300 dark:text-surface-600">
                  {step.duration_ms}ms
                </span>
              )}
              <span className="text-surface-400 dark:text-surface-500">
                {" "}&mdash; {step.detail}
              </span>
            </div>
          </li>
        ))}
        {live && (
          <li className="relative flex items-start gap-2 text-[0.8125rem]">
            <div className="absolute -left-4 top-[7px] h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
            <span className="font-medium text-brand-600 dark:text-brand-400">
              Working...
            </span>
          </li>
        )}
      </ol>
    </div>
  );
}
