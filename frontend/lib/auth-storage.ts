export const ACCESS_TOKEN_KEY = "access_token";
export const USER_SNAPSHOT_KEY = "rag_chatbot_user";

export type UserSnapshot = {
  user_id: number;
  email: string;
  display_name: string | null;
  roles?: string[];
  profile_image_url?: string | null;
};

export function getAccessToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(ACCESS_TOKEN_KEY) || "";
}

export function setAuthSession(token: string, user: UserSnapshot): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
  localStorage.setItem(USER_SNAPSHOT_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(USER_SNAPSHOT_KEY);
}

export function getUserSnapshot(): UserSnapshot | null {
  const raw = localStorage.getItem(USER_SNAPSHOT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserSnapshot;
  } catch {
    return null;
  }
}

/** Patch fields on the cached user (e.g. after profile refresh or update). */
export function mergeUserSnapshot(patch: Partial<UserSnapshot>): void {
  const cur = getUserSnapshot();
  if (!cur) return;
  localStorage.setItem(
    USER_SNAPSHOT_KEY,
    JSON.stringify({ ...cur, ...patch }),
  );
}
