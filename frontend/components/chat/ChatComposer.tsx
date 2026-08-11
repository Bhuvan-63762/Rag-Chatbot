"use client";

import { useCallback, useEffect, useRef } from "react";

type Props = {
  inputId: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  busy: boolean;
  disabled?: boolean;
  placeholder?: string;
};

export function ChatComposer({
  inputId,
  value,
  onChange,
  onSubmit,
  busy,
  disabled = false,
  placeholder = "Ask a question...",
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const form = e.currentTarget.closest("form");
      if (form) form.requestSubmit();
    }
  }

  return (
    <form
      className="border-t border-surface-100 bg-white dark:border-surface-800 dark:bg-surface-900"
      onSubmit={onSubmit}
    >
      <div className="mx-auto max-w-3xl px-4 py-3">
        <label htmlFor={inputId} className="sr-only">
          Your question
        </label>
        <div
          className={[
            "flex items-end gap-2 rounded-2xl border bg-surface-50 p-2",
            "transition-all duration-200",
            "dark:bg-surface-800",
            busy
              ? "border-brand-300 dark:border-brand-700"
              : "border-surface-200 focus-within:border-surface-300 dark:border-surface-700 dark:focus-within:border-surface-600",
          ].join(" ")}
        >
          <textarea
            ref={textareaRef}
            id={inputId}
            rows={1}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={busy || disabled}
            className="flex-1 resize-none bg-transparent px-2 py-1.5 text-[0.9375rem] leading-relaxed text-surface-900 placeholder:text-surface-400 focus:outline-none disabled:opacity-50 dark:text-surface-100 dark:placeholder:text-surface-500"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={busy || disabled || !value.trim()}
            className={[
              "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl transition-all duration-150",
              value.trim() && !busy && !disabled
                ? "bg-brand-500 text-white hover:bg-brand-600"
                : "bg-surface-200 text-surface-400 dark:bg-surface-700 dark:text-surface-500",
              "disabled:cursor-not-allowed",
            ].join(" ")}
          >
            {busy ? (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </div>
        <p className="mt-1.5 text-center text-[0.75rem] text-surface-400 dark:text-surface-600">
          {busy ? (
            <span className="flex items-center justify-center gap-1.5">
              <span className="inline-block h-1 w-1 animate-pulse rounded-full bg-brand-500" />
              Agents are working...
            </span>
          ) : (
            <>
              Press <kbd className="mx-0.5 rounded border border-surface-200 bg-surface-100 px-1 py-px text-[0.6875rem] font-mono dark:border-surface-700 dark:bg-surface-800">Enter</kbd> to send, <kbd className="mx-0.5 rounded border border-surface-200 bg-surface-100 px-1 py-px text-[0.6875rem] font-mono dark:border-surface-700 dark:bg-surface-800">Shift+Enter</kbd> for new line
            </>
          )}
        </p>
      </div>
    </form>
  );
}
