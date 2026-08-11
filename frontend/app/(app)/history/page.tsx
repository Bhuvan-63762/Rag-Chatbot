"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { apiErrorMessage, isForbiddenApiKeyError } from "@/lib/api";
import { listChatSessions } from "@/lib/chat-api";
import { getAccessToken } from "@/lib/auth-storage";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { HistoryCardSkeleton } from "@/components/ui/Skeleton";
import type { ChatSessionRow } from "@/lib/types/chat";
import { formatMessageTime } from "@/lib/types/chat";

export default function HistoryPage() {
  const [sessions, setSessions] = useState<ChatSessionRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getAccessToken()) {
        setLoading(false);
        return;
      }
      try {
        const data = await listChatSessions();
        if (cancelled) return;
        setSessions(data?.sessions ?? []);
      } catch (e: unknown) {
        if (cancelled) return;
        if (isForbiddenApiKeyError(e)) {
          setError("API key mismatch — check NEXT_PUBLIC_X_API_KEY.");
        } else {
          setError(apiErrorMessage(e));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-6 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-xl font-semibold tracking-tight text-surface-900 dark:text-white">
          History
        </h1>
        <p className="mt-1 text-[0.875rem] text-surface-500 dark:text-surface-400">
          Past conversations &mdash; open any session to continue.
        </p>
      </header>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.8125rem] text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <HistoryCardSkeleton />
          <HistoryCardSkeleton />
          <HistoryCardSkeleton />
        </div>
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          title="No conversations yet"
          description="Start a chat and your sessions will appear here."
          action={
            <Link href="/dashboard">
              <Button>Start chatting</Button>
            </Link>
          }
        />
      ) : (
        <ul className="space-y-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="group flex items-center justify-between gap-4 rounded-xl border border-surface-100 bg-white p-4 transition-all duration-200 hover:shadow-medium hover:border-surface-200 dark:border-surface-800 dark:bg-surface-900 dark:hover:border-surface-700"
            >
              <div className="min-w-0 flex-1">
                <h2 className="mb-0.5 truncate text-[0.9375rem] font-medium text-surface-900 dark:text-white">
                  {s.title || "Chat"}
                </h2>
                <p className="mb-1 truncate text-[0.8125rem] text-surface-500 dark:text-surface-400">
                  {s.last_preview || "No messages yet"}
                </p>
                <p className="text-[0.75rem] text-surface-400 dark:text-surface-500">
                  {s.message_count ?? 0} message{(s.message_count ?? 0) === 1 ? "" : "s"}
                  {" \u00b7 "}
                  {formatMessageTime(s.updated_at)}
                </p>
              </div>
              <Link
                href={`/dashboard?session=${s.id}`}
                className="flex-shrink-0 rounded-lg border border-surface-200 bg-white px-3.5 py-1.5 text-[0.8125rem] font-medium text-surface-600 transition-all duration-150 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-400 dark:hover:border-brand-700 dark:hover:bg-brand-950 dark:hover:text-brand-300"
              >
                Open
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
