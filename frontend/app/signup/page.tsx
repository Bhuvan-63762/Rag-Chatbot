"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ApiKeySetupNotice } from "@/components/ApiKeySetupNotice";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import {
  apiJson,
  apiErrorMessage,
  isForbiddenApiKeyError,
  isPublicApiKeyConfigured,
} from "@/lib/api";
import { getAccessToken } from "@/lib/auth-storage";

const SIGNUP_NOTICE_KEY = "rag_chatbot_signup_notice";

export default function SignupPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [backendRejectedApiKey, setBackendRejectedApiKey] = useState(false);
  const hasKey = useMemo(() => isPublicApiKeyConfigured(), []);

  useEffect(() => {
    if (getAccessToken()) {
      router.replace("/dashboard");
    }
  }, [router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setBackendRejectedApiKey(false);
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      const raw = (await apiJson("/users/api/signup", {
        method: "POST",
        body: fd,
      })) as { message?: string };
      sessionStorage.setItem(
        SIGNUP_NOTICE_KEY,
        raw.message || "Account created. You can log in now.",
      );
      router.push("/login");
    } catch (ex) {
      setBackendRejectedApiKey(isForbiddenApiKeyError(ex));
      setErr(apiErrorMessage(ex));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface-50 px-4 py-8 dark:bg-surface-950">
      <div className="relative z-10 flex flex-col items-center gap-6">
        {!hasKey && <ApiKeySetupNotice scenario="missing-frontend-env" />}

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <span className="text-[0.9375rem] font-semibold tracking-tight text-surface-900 dark:text-white">
            RAG Chatbot
          </span>
        </div>

        <div className="w-full max-w-sm animate-fade-in">
          <div className="rounded-2xl border border-surface-200 bg-white p-8 shadow-elevated dark:border-surface-800 dark:bg-surface-900">
            <header className="mb-6">
              <h1 className="text-lg font-semibold tracking-tight text-surface-900 dark:text-white">
                Create your account
              </h1>
              <p className="mt-1 text-[0.875rem] text-surface-500 dark:text-surface-400">
                Join to start asking questions about IIT Delhi
              </p>
            </header>

            <form onSubmit={onSubmit} action="#" method="post" noValidate className="space-y-4">
              <div>
                <label htmlFor="display_name" className="mb-1.5 block text-[0.8125rem] font-medium text-surface-600 dark:text-surface-400">
                  Full name
                </label>
                <input
                  id="display_name"
                  name="display_name"
                  type="text"
                  autoComplete="name"
                  required
                  className="w-full rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-[0.9375rem] text-surface-900 placeholder:text-surface-400 transition-all duration-150 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-100 dark:placeholder:text-surface-500 dark:hover:border-surface-600 dark:focus:border-brand-500"
                  placeholder="Jane Doe"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-1.5 block text-[0.8125rem] font-medium text-surface-600 dark:text-surface-400">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-[0.9375rem] text-surface-900 placeholder:text-surface-400 transition-all duration-150 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-100 dark:placeholder:text-surface-500 dark:hover:border-surface-600 dark:focus:border-brand-500"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <PasswordInput
                  id="password"
                  name="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  aria-describedby="pwd-hint"
                  label="Password"
                />
                <p id="pwd-hint" className="mt-1.5 text-[0.8125rem] text-surface-400 dark:text-surface-500">
                  Min 8 characters with uppercase, lowercase, digit, and special character
                </p>
              </div>

              <Button
                type="submit"
                loading={busy}
                disabled={!hasKey}
                className="w-full"
                size="lg"
              >
                Create account
              </Button>
            </form>

            <footer className="mt-6 space-y-3">
              <p className="text-center text-[0.8125rem] text-surface-500 dark:text-surface-400">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
                  Sign in
                </Link>
              </p>
              {err && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.8125rem] text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300" role="alert">
                  {err}
                </div>
              )}
              {backendRejectedApiKey && (
                <ApiKeySetupNotice scenario="backend-rejected" variant="compact" />
              )}
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
