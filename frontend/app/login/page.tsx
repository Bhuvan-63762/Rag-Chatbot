"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, Suspense } from "react";
import { ApiKeySetupNotice } from "@/components/ApiKeySetupNotice";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import {
  apiJson,
  apiErrorMessage,
  isForbiddenApiKeyError,
  isPublicApiKeyConfigured,
  unwrapApiData,
} from "@/lib/api";
import { getAccessToken, setAuthSession, UserSnapshot } from "@/lib/auth-storage";

const SIGNUP_NOTICE_KEY = "rag_chatbot_signup_notice";

type LoginData = {
  access_token: string;
  user_id: number;
  email: string;
  display_name: string | null;
  roles?: string[];
  profile_image_url?: string | null;
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [signupNotice, setSignupNotice] = useState<string | null>(null);
  const [backendRejectedApiKey, setBackendRejectedApiKey] = useState(false);
  const hasKey = useMemo(() => isPublicApiKeyConfigured(), []);

  const rawNext = searchParams?.get("next");
  const safeNext =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/dashboard";

  useEffect(() => {
    const m = sessionStorage.getItem(SIGNUP_NOTICE_KEY);
    if (m) {
      setSignupNotice(m);
      sessionStorage.removeItem(SIGNUP_NOTICE_KEY);
    }
  }, []);

  useEffect(() => {
    if (getAccessToken()) {
      router.replace(safeNext);
    }
  }, [router, safeNext]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setBackendRejectedApiKey(false);
    setBusy(true);
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;
    const remember_me = (form.elements.namedItem("remember_me") as HTMLInputElement).checked;

    try {
      const raw = await apiJson("/users/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember_me }),
      });

      const data = unwrapApiData<LoginData>(raw);
      if (!data?.access_token || data.user_id == null || !data.email) {
        setErr("Login succeeded but response was incomplete. Try again.");
        return;
      }

      const snapshot: UserSnapshot = {
        user_id: data.user_id,
        email: data.email,
        display_name: data.display_name ?? null,
        roles: data.roles,
        profile_image_url: data.profile_image_url ?? null,
      };
      setAuthSession(data.access_token, snapshot);
      router.replace(safeNext);
    } catch (ex) {
      setBackendRejectedApiKey(isForbiddenApiKeyError(ex));
      setErr(apiErrorMessage(ex));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-sm animate-fade-in">
      <div className="rounded-2xl border border-surface-200 bg-white p-8 shadow-elevated dark:border-surface-800 dark:bg-surface-900">
        <header className="mb-6">
          <h1 className="text-lg font-semibold tracking-tight text-surface-900 dark:text-white">
            Welcome back
          </h1>
          <p className="mt-1 text-[0.875rem] text-surface-500 dark:text-surface-400">
            Sign in to continue to your assistant
          </p>

          {signupNotice && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[0.8125rem] text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" role="status">
              {signupNotice}
            </div>
          )}
        </header>

        <form onSubmit={onSubmit} action="#" method="post" noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-[0.8125rem] font-medium text-surface-600 dark:text-surface-400">
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-[0.9375rem] text-surface-900 placeholder:text-surface-400 transition-all duration-150 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-100 dark:placeholder:text-surface-500 dark:hover:border-surface-600 dark:focus:border-brand-500"
              placeholder="you@example.com"
            />
          </div>

          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            required
            label="Password"
          />

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              name="remember_me"
              type="checkbox"
              className="h-4 w-4 rounded border-surface-300 text-brand-500 focus:ring-brand-500 dark:border-surface-600"
            />
            <span className="text-[0.8125rem] text-surface-600 dark:text-surface-400">
              Remember me
            </span>
          </label>

          <Button
            type="submit"
            loading={busy}
            disabled={!hasKey}
            className="w-full"
            size="lg"
          >
            Sign in
          </Button>
        </form>

        <footer className="mt-6 space-y-3">
          <p className="text-center text-[0.8125rem] text-surface-500 dark:text-surface-400">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
              Create one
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
  );
}

export default function LoginPage() {
  const hasKey = useMemo(() => isPublicApiKeyConfigured(), []);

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

        <Suspense
          fallback={
            <div className="w-full max-w-sm rounded-2xl border border-surface-200 bg-white p-8 shadow-elevated dark:border-surface-800 dark:bg-surface-900">
              <div className="animate-pulse space-y-4">
                <div className="h-5 w-1/3 rounded-lg bg-surface-200 dark:bg-surface-800" />
                <div className="h-4 w-2/3 rounded-lg bg-surface-200 dark:bg-surface-800" />
                <div className="space-y-3">
                  <div className="h-10 rounded-xl bg-surface-200 dark:bg-surface-800" />
                  <div className="h-10 rounded-xl bg-surface-200 dark:bg-surface-800" />
                </div>
              </div>
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
