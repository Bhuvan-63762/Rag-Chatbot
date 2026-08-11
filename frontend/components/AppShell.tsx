"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiKeySetupNotice } from "@/components/ApiKeySetupNotice";
import { isPublicApiKeyConfigured } from "@/lib/api";
import {
  clearAuthSession,
  getAccessToken,
  getUserSnapshot,
  UserSnapshot,
} from "@/lib/auth-storage";

type NavKey = "dashboard" | "profile" | "history";

const navItems: { href: string; label: string; key: NavKey }[] = [
  { href: "/dashboard", label: "Chat", key: "dashboard" },
  { href: "/profile", label: "Profile", key: "profile" },
  { href: "/history", label: "History", key: "history" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [snapshot, setSnapshot] = useState<UserSnapshot | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const t = getAccessToken();
    const next = pathname && pathname.startsWith("/") ? pathname : "/dashboard";
    if (!t) {
      router.replace(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    setSnapshot(getUserSnapshot());
    setReady(true);
  }, [router, pathname]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  function logout() {
    clearAuthSession();
    router.replace("/login");
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains("dark");
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
  }

  if (!ready) {
    return (
      <div className="loading-screen">
        <p>Loading...</p>
      </div>
    );
  }

  const needsKeyBanner = !isPublicApiKeyConfigured();

  return (
    <div className="flex h-screen overflow-hidden bg-surface-50 dark:bg-surface-950">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-40 flex flex-col",
          "border-r border-surface-200 bg-white dark:border-surface-800 dark:bg-surface-900",
          "transition-all duration-200 ease-out",
          "lg:relative lg:translate-x-0",
          sidebarCollapsed ? "lg:w-[60px]" : "lg:w-[260px]",
          sidebarOpen ? "w-[260px] translate-x-0" : "-translate-x-full lg:translate-x-0",
        ].join(" ")}
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between px-3 py-3 border-b border-surface-100 dark:border-surface-800">
          {!sidebarCollapsed && (
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white transition-shadow group-hover:shadow-glow">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <span className="text-[0.875rem] font-semibold tracking-tight text-surface-900 dark:text-white">
                RAG Chatbot
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-surface-400 hover:bg-surface-100 hover:text-surface-600 dark:hover:bg-surface-800 dark:hover:text-surface-300 transition-colors"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {sidebarCollapsed ? (
                <>
                  <polyline points="9 18 15 12 9 6" />
                </>
              ) : (
                <>
                  <polyline points="15 18 9 12 15 6" />
                </>
              )}
            </svg>
          </button>
        </div>

        {!sidebarCollapsed && (
          <>
            <div className="flex-1 overflow-y-auto px-2 py-3">
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[0.8125rem] font-medium text-surface-600 hover:bg-surface-100 hover:text-surface-900 dark:text-surface-400 dark:hover:bg-surface-800 dark:hover:text-surface-200 transition-colors mb-1"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                New chat
              </Link>

              <nav className="mt-3 space-y-0.5">
                {navItems.map((item) => {
                  const active =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname?.startsWith(item.href) ?? false;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={[
                        "flex items-center gap-2.5 rounded-lg px-3 py-2",
                        "text-[0.8125rem] font-medium transition-colors duration-150",
                        active
                          ? "bg-surface-100 text-surface-900 dark:bg-surface-800 dark:text-white"
                          : "text-surface-500 hover:bg-surface-50 hover:text-surface-700 dark:text-surface-400 dark:hover:bg-surface-800 dark:hover:text-surface-300",
                      ].join(" ")}
                    >
                      <SidebarIcon tab={item.key} active={active} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-surface-100 dark:border-surface-800 px-2 py-3 space-y-1">
              {snapshot?.email && (
                <div className="flex items-center gap-2.5 px-3 py-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-[0.6875rem] font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                    {(snapshot.display_name || snapshot.email)[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.8125rem] font-medium text-surface-700 dark:text-surface-300">
                      {snapshot.display_name || snapshot.email.split("@")[0]}
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[0.8125rem] font-medium text-surface-500 transition-colors hover:bg-surface-50 hover:text-surface-700 dark:text-surface-400 dark:hover:bg-surface-800 dark:hover:text-surface-300"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
                Theme
              </button>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[0.8125rem] font-medium text-surface-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-surface-400 dark:hover:bg-red-950 dark:hover:text-red-400"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Log out
              </button>
            </div>
          </>
        )}

        {sidebarCollapsed && (
          <div className="flex-1 flex flex-col items-center gap-1 py-3">
            <Link
              href="/dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-surface-500 hover:bg-surface-100 hover:text-surface-700 dark:text-surface-400 dark:hover:bg-surface-800 transition-colors"
              title="New chat"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </Link>
            {navItems.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname?.startsWith(item.href) ?? false;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={[
                    "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                    active
                      ? "bg-surface-100 text-surface-900 dark:bg-surface-800 dark:text-white"
                      : "text-surface-400 hover:bg-surface-100 hover:text-surface-600 dark:text-surface-500 dark:hover:bg-surface-800 dark:hover:text-surface-300",
                  ].join(" ")}
                >
                  <SidebarIcon tab={item.key} active={active} />
                </Link>
              );
            })}
          </div>
        )}
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center gap-3 border-b border-surface-100 bg-white px-4 py-2.5 dark:border-surface-800 dark:bg-surface-900 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-surface-500 hover:bg-surface-100 dark:text-surface-400 dark:hover:bg-surface-800"
            aria-label="Open menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <span className="text-[0.875rem] font-semibold text-surface-900 dark:text-white">
            RAG Chatbot
          </span>
        </header>

        {needsKeyBanner && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950">
            <ApiKeySetupNotice scenario="missing-frontend-env" />
          </div>
        )}

        <main
          id="main-content"
          className="flex-1 overflow-y-auto"
          tabIndex={-1}
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarIcon({ tab, active }: { tab: NavKey; active: boolean }) {
  const cls = active
    ? "text-surface-800 dark:text-surface-200"
    : "text-surface-400 dark:text-surface-500";

  switch (tab) {
    case "dashboard":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "profile":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden>
          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "history":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    default:
      return null;
  }
}
