"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiKeySetupNotice } from "@/components/ApiKeySetupNotice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  apiJson,
  apiErrorMessage,
  looksLikeApiKeyErrorMessage,
} from "@/lib/api";
import {
  clearAuthSession,
  getAccessToken,
  getUserSnapshot,
  mergeUserSnapshot,
  UserSnapshot,
} from "@/lib/auth-storage";

type ProfilePayload = {
  email?: string;
  display_name?: string | null;
  dob?: string | null;
  profile_picture_url?: string | null;
};

function isUnauthorized(ex: unknown): boolean {
  return (ex as Error & { status?: number }).status === 401;
}

export default function ProfilePage() {
  const router = useRouter();
  const [sessionOk, setSessionOk] = useState(false);
  const [snapshot, setSnapshot] = useState<UserSnapshot | null>(null);

  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [editName, setEditName] = useState("");
  const [editDob, setEditDob] = useState("");
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);
  const [saveOk, setSaveOk] = useState<string | null>(null);

  useEffect(() => {
    const t = getAccessToken();
    if (!t) {
      router.replace(`/login?next=${encodeURIComponent("/profile")}`);
      return;
    }
    setSessionOk(true);
    setSnapshot(getUserSnapshot());
  }, [router]);

  const handleAuthFailure = useCallback(() => {
    clearAuthSession();
    router.replace(`/login?next=${encodeURIComponent("/profile")}`);
  }, [router]);

  const loadProfile = useCallback(async () => {
    const t = getAccessToken();
    if (!t) {
      handleAuthFailure();
      return;
    }
    setProfileErr(null);
    setLoadingProfile(true);
    try {
      const res = (await apiJson("/users/profile-data", {
        method: "GET",
        auth: t,
      })) as ProfilePayload;
      setProfile(res);
      setEditName(res.display_name?.trim() || "");
      setEditDob(res.dob ? String(res.dob).slice(0, 10) : "");
      mergeUserSnapshot({
        display_name: res.display_name ?? null,
        profile_image_url: res.profile_picture_url ?? null,
      });
      setSnapshot(getUserSnapshot());
    } catch (ex) {
      if (isUnauthorized(ex)) {
        handleAuthFailure();
        return;
      }
      setProfileErr(apiErrorMessage(ex));
    } finally {
      setLoadingProfile(false);
    }
  }, [handleAuthFailure]);

  useEffect(() => {
    if (sessionOk) {
      void loadProfile();
    }
  }, [sessionOk, loadProfile]);

  async function onSaveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaveErr(null);
    setSaveOk(null);
    const t = getAccessToken();
    if (!t) {
      handleAuthFailure();
      return;
    }

    const form = e.currentTarget;
    const fileInput = form.elements.namedItem(
      "profile_picture",
    ) as HTMLInputElement;
    const file = fileInput.files?.[0];

    const fd = new FormData();
    if (editName.trim()) {
      fd.append("display_name", editName.trim());
    }
    if (editDob) {
      fd.append("dob", editDob);
    }
    if (file) {
      fd.append("profile_picture", file);
    }

    setSaveBusy(true);
    try {
      const res = (await apiJson("/users/update-profile", {
        method: "PATCH",
        body: fd,
        auth: t,
      })) as ProfilePayload;
      setProfile(res);
      setEditName(res.display_name?.trim() || "");
      setEditDob(res.dob ? String(res.dob).slice(0, 10) : "");
      mergeUserSnapshot({
        display_name: res.display_name ?? null,
        profile_image_url: res.profile_picture_url ?? null,
      });
      setSnapshot(getUserSnapshot());
      setSaveOk("Profile saved successfully.");
      fileInput.value = "";
    } catch (ex) {
      if (isUnauthorized(ex)) {
        handleAuthFailure();
        return;
      }
      setSaveErr(apiErrorMessage(ex));
    } finally {
      setSaveBusy(false);
    }
  }

  if (!sessionOk) {
    return (
      <div className="loading-screen">
        <p>Loading...</p>
      </div>
    );
  }

  const display =
    profile?.display_name ||
    snapshot?.display_name ||
    snapshot?.email ||
    "there";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-6 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-xl font-semibold tracking-tight text-surface-900 dark:text-white">
          Profile
        </h1>
        <p className="mt-1 text-[0.875rem] text-surface-500 dark:text-surface-400">
          Signed in as <span className="font-medium text-surface-700 dark:text-surface-300">{display}</span>
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[0.9375rem] font-semibold text-surface-900 dark:text-white">
              Your profile
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void loadProfile()}
              disabled={loadingProfile}
            >
              {loadingProfile ? "Loading..." : "Refresh"}
            </Button>
          </div>

          {profileErr && (
            <div className="mb-4 space-y-2">
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.8125rem] text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300" role="alert">
                {profileErr}
              </div>
              {looksLikeApiKeyErrorMessage(profileErr) && (
                <ApiKeySetupNotice scenario="backend-rejected" variant="compact" />
              )}
            </div>
          )}

          {loadingProfile && !profile && !profileErr && (
            <div className="space-y-4">
              <Skeleton className="h-5 w-1/4" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-14 w-14 rounded-xl" />
            </div>
          )}

          {profile && (
            <dl className="space-y-4">
              <ProfileField label="Email" value={profile.email || "\u2014"} />
              <ProfileField label="Display name" value={profile.display_name || "\u2014"} />
              <ProfileField label="Date of birth" value={profile.dob || "Not set"} />
              <div>
                <dt className="text-[0.75rem] font-medium text-surface-400 dark:text-surface-500">
                  Avatar
                </dt>
                <dd className="mt-1">
                  {profile.profile_picture_url ? (
                    <img
                      src={profile.profile_picture_url}
                      alt=""
                      className="h-14 w-14 rounded-xl border border-surface-200 object-cover dark:border-surface-700"
                      width={56}
                      height={56}
                    />
                  ) : (
                    <span className="text-[0.8125rem] text-surface-500 dark:text-surface-400">No photo</span>
                  )}
                </dd>
              </div>
            </dl>
          )}
        </Card>

        <Card>
          <h2 className="mb-1 text-[0.9375rem] font-semibold text-surface-900 dark:text-white">
            Edit profile
          </h2>
          <p className="mb-6 text-[0.8125rem] text-surface-400 dark:text-surface-500">
            Saves to <code className="rounded-md bg-surface-100 px-1.5 py-0.5 text-[0.8em] font-mono dark:bg-surface-800">PATCH /users/update-profile</code>
          </p>

          <form onSubmit={onSaveProfile} className="space-y-4">
            <div>
              <label htmlFor="edit-display_name" className="mb-1.5 block text-[0.8125rem] font-medium text-surface-600 dark:text-surface-400">
                Display name
              </label>
              <input
                id="edit-display_name"
                name="display_name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                autoComplete="name"
                className="w-full rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-[0.9375rem] text-surface-900 transition-all duration-150 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-100 dark:hover:border-surface-600"
              />
            </div>

            <div>
              <label htmlFor="edit-dob" className="mb-1.5 block text-[0.8125rem] font-medium text-surface-600 dark:text-surface-400">
                Date of birth
              </label>
              <input
                id="edit-dob"
                name="dob"
                type="date"
                value={editDob}
                onChange={(e) => setEditDob(e.target.value)}
                className="w-full rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-[0.9375rem] text-surface-900 transition-all duration-150 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-100 dark:hover:border-surface-600"
              />
            </div>

            <div>
              <label htmlFor="edit-photo" className="mb-1.5 block text-[0.8125rem] font-medium text-surface-600 dark:text-surface-400">
                Profile photo
              </label>
              <input
                id="edit-photo"
                name="profile_picture"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="w-full rounded-xl border border-dashed border-surface-300 bg-surface-50 px-4 py-3 text-[0.8125rem] text-surface-600 transition-all duration-150 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-500 file:px-3 file:py-1 file:text-[0.8125rem] file:font-medium file:text-white hover:border-brand-400 dark:border-surface-600 dark:bg-surface-800 dark:text-surface-400"
              />
            </div>

            <Button
              type="submit"
              loading={saveBusy}
              className="w-full"
            >
              Save changes
            </Button>
          </form>

          {saveOk && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[0.8125rem] text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" role="status">
              {saveOk}
            </div>
          )}
          {saveErr && (
            <div className="mt-4 space-y-2">
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.8125rem] text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300" role="alert">
                {saveErr}
              </div>
              {looksLikeApiKeyErrorMessage(saveErr) && (
                <ApiKeySetupNotice scenario="backend-rejected" variant="compact" />
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.75rem] font-medium text-surface-400 dark:text-surface-500">
        {label}
      </dt>
      <dd className="mt-0.5 text-[0.875rem] font-medium text-surface-800 dark:text-surface-200">
        {value}
      </dd>
    </div>
  );
}
