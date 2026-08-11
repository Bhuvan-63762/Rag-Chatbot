"use client";

type Scenario = "missing-frontend-env" | "backend-rejected";

type Props = {
  scenario: Scenario;
  variant?: "banner" | "compact";
};

export function ApiKeySetupNotice({ scenario, variant = "banner" }: Props) {
  const title =
    scenario === "missing-frontend-env"
      ? "Add the API key to the frontend"
      : "Fix the frontend API key";

  if (variant === "compact") {
    return (
      <aside
        className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[0.8125rem] dark:border-amber-800 dark:bg-amber-950"
        role="alert"
        aria-labelledby="api-key-notice-title-compact"
      >
        <strong
          id="api-key-notice-title-compact"
          className="mb-1 block font-semibold text-amber-800 dark:text-amber-200"
        >
          {title}
        </strong>
        <p className="text-amber-700 dark:text-amber-300">
          Check that <code className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-mono dark:bg-amber-900">NEXT_PUBLIC_X_API_KEY</code> matches{" "}
          <code className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-mono dark:bg-amber-900">X_API_KEY</code> in the backend.
        </p>
        {scenario === "backend-rejected" && (
          <p className="mt-2 text-amber-600 dark:text-amber-400">
            The key in the bundle does not match the server. Fix typos or restart the dev server.
          </p>
        )}
      </aside>
    );
  }

  return (
    <aside
      className="w-full rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950"
      role="alert"
      aria-labelledby="api-key-notice-title"
    >
      <strong
        id="api-key-notice-title"
        className="mb-2 block font-semibold text-amber-800 dark:text-amber-200"
      >
        {title}
      </strong>
      <p className="mb-3 text-[0.8125rem] text-amber-700 dark:text-amber-300">
        The backend protects routes with header <code className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-mono dark:bg-amber-900">X-API-Key</code>.
        The frontend must send the same value via{" "}
        <code className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-mono dark:bg-amber-900">NEXT_PUBLIC_X_API_KEY</code>.
      </p>
      <ol className="mb-0 space-y-2 pl-5 text-[0.8125rem] text-amber-800 dark:text-amber-200">
        <li>
          In <code className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-mono dark:bg-amber-900">frontend/.env.local</code>, set:
          <pre className="mt-1.5 overflow-x-auto rounded-lg bg-amber-100 p-2.5 font-mono text-[0.8125rem] dark:bg-amber-900">NEXT_PUBLIC_X_API_KEY=your-secret-here</pre>
        </li>
        <li>
          Copy <code className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-mono dark:bg-amber-900">X_API_KEY</code> from{" "}
          <code className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-mono dark:bg-amber-900">backend/.env</code> into that line.
        </li>
        <li>
          <strong>Restart</strong> <code className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-mono dark:bg-amber-900">npm run dev</code>.
        </li>
      </ol>
    </aside>
  );
}
