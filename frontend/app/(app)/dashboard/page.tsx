"use client";

import { Suspense, useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { apiErrorMessage, isForbiddenApiKeyError } from "@/lib/api";
import {
  createChatSession,
  getChatMessages,
  sendChatMessage,
} from "@/lib/chat-api";
import { getAccessToken } from "@/lib/auth-storage";
import type { ChatMessage } from "@/lib/types/chat";
import { mapMessageRows } from "@/lib/types/chat";

function DashboardInner() {
  const inputId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionParam = searchParams?.get("session");

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [sessionTitle, setSessionTitle] = useState<string>("New Chat");
  const [domainKey, setDomainKey] = useState<string>("IIT_Delhi");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);
  const [pendingAssistantId, setPendingAssistantId] = useState<string | null>(null);

  const scrollToBottom = useCallback(() => {
    queueMicrotask(() => {
      listRef.current?.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: "smooth",
      });
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getAccessToken()) {
        setBooting(false);
        return;
      }
      setError(null);
      try {
        const sid = sessionParam ? Number(sessionParam) : NaN;
        if (Number.isFinite(sid) && sid > 0) {
          const data = await getChatMessages(sid);
          if (cancelled) return;
          if (!data?.session) {
            setSessionId(null);
            setMessages([]);
            setError("Session not found.");
          } else {
            setSessionId(data.session.id);
            setSessionTitle(data.session.title);
            setDomainKey(data.session.domain_key);
            setMessages(mapMessageRows(data.messages ?? []));
          }
        } else {
          const created = await createChatSession({ domain_key: "ChatBot" });
          if (cancelled) return;
          if (!created?.session) {
            setError("Could not start a chat session.");
          } else {
            setSessionId(created.session.id);
            setSessionTitle(created.session.title);
            setDomainKey(created.session.domain_key);
            setMessages([]);
            router.replace(`/dashboard?session=${created.session.id}`, {
              scroll: false,
            });
          }
        }
      } catch (e: unknown) {
        if (cancelled) return;
        if (isForbiddenApiKeyError(e)) {
          setError(
            "API key rejected — check NEXT_PUBLIC_X_API_KEY matches the backend X_API_KEY.",
          );
        } else {
          setError(apiErrorMessage(e));
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionParam, router]);

  async function sendQuestion(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (!q || busy || sessionId == null) return;

    const userMsg: ChatMessage = {
      id: `u-${crypto.randomUUID()}`,
      role: "user",
      text: q,
      createdAt: new Date().toISOString(),
    };
    const placeholderId = `a-pending-${crypto.randomUUID()}`;
    const placeholder: ChatMessage = {
      id: placeholderId,
      role: "assistant",
      text: "",
      sources: { agent_steps: [] },
    };

    setMessages((prev) => [...prev, userMsg, placeholder]);
    setPendingAssistantId(placeholderId);
    setInput("");
    scrollToBottom();
    setBusy(true);
    setError(null);

    try {
      const data = await sendChatMessage(sessionId, q);
      if (!data?.assistant_message) {
        throw new Error("No assistant reply");
      }
      setMessages((prev) =>
        prev.map((m) =>
          m.id === placeholderId
            ? {
                id: `a-${data.assistant_message.id}`,
                role: "assistant",
                text: data.assistant_message.content,
                sources: data.assistant_message.sources ?? undefined,
                createdAt: data.assistant_message.created_at,
              }
            : m,
        ),
      );
      if (sessionTitle === "New chat") {
        setSessionTitle(q.slice(0, 80) + (q.length > 80 ? "..." : ""));
      }
      scrollToBottom();
    } catch (err: unknown) {
      setMessages((prev) =>
        prev.filter((m) => m.id !== userMsg.id && m.id !== placeholderId),
      );
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
      setPendingAssistantId(null);
    }
  }

  if (booting) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 rounded-full border-[2.5px] border-surface-200 border-t-brand-500 animate-spin" />
          <p className="text-[0.8125rem] text-surface-400 dark:text-surface-500">
            Starting chat session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-[0.8125rem] text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300 animate-fade-in" role="alert">
          {error}
        </div>
      )}

      <div
        ref={listRef}
        className="flex-1 overflow-y-auto"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.length === 0 ? (
          <div className="flex h-full min-h-[400px] flex-col items-center justify-center px-6 text-center animate-fade-in">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-950 dark:text-brand-400">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h2 className="mb-1.5 text-lg font-semibold text-surface-900 dark:text-white">
              Ask about IIT Delhi
            </h2>
            <p className="max-w-sm text-[0.875rem] text-surface-500 dark:text-surface-400">
              Try &ldquo;What is the admission process for B.Tech?&rdquo; then
              follow up with &ldquo;Tell me more about the course.&rdquo;
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl px-4 py-6 lg:px-6">
            <ul className="flex flex-col gap-6">
              {messages.map((m) => (
                <ChatBubble
                  key={m.id}
                  message={m}
                  liveSteps={busy && m.id === pendingAssistantId}
                />
              ))}
            </ul>
          </div>
        )}
      </div>

      <ChatComposer
        inputId={inputId}
        value={input}
        onChange={setInput}
        onSubmit={sendQuestion}
        busy={busy}
        disabled={sessionId == null}
        placeholder="Ask a question about IIT Delhi..."
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-3 h-8 w-8 rounded-full border-[2.5px] border-surface-200 border-t-brand-500 animate-spin" />
            <p className="text-[0.8125rem] text-surface-400 dark:text-surface-500">
              Loading dashboard...
            </p>
          </div>
        </div>
      }
    >
      <DashboardInner />
    </Suspense>
  );
}
