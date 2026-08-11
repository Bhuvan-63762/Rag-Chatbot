import { ReactNode } from "react";

type SkeletonProps = {
  className?: string;
  count?: number;
};

export function Skeleton({ className = "", count = 1 }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={[
            "animate-pulse rounded-lg bg-surface-100 dark:bg-surface-800",
            className,
          ].join(" ")}
        />
      ))}
    </>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-surface-100 bg-white p-6 dark:bg-surface-900 dark:border-surface-800">
      <Skeleton className="mb-3 h-5 w-1/3" />
      <Skeleton className="mb-2 h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}

export function ChatBubbleSkeleton({ variant = "assistant" }: { variant?: "user" | "assistant" }) {
  const isUser = variant === "user";
  return (
    <div
      className={[
        "flex flex-col gap-2 rounded-2xl p-4",
        isUser
          ? "ml-auto max-w-[80%] bg-surface-100 dark:bg-surface-800"
          : "max-w-[85%]",
      ].join(" ")}
    >
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}

export function MessageListSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <ChatBubbleSkeleton variant="user" />
      <ChatBubbleSkeleton variant="assistant" />
      <ChatBubbleSkeleton variant="user" />
      <ChatBubbleSkeleton variant="assistant" />
    </div>
  );
}

export function HistoryCardSkeleton() {
  return (
    <div className="rounded-2xl border border-surface-100 bg-white p-5 dark:bg-surface-900 dark:border-surface-800">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <Skeleton className="mb-2 h-5 w-2/5" />
          <Skeleton className="mb-3 h-4 w-full" />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="h-8 w-16 rounded-lg" />
      </div>
    </div>
  );
}
