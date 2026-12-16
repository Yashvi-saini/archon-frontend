export const TOKEN_KEYS = {
  access: "archon_access_token",
  refresh: "archon_refresh_token",
  email: "archon_user_email",
} as const;

function resolveStorage(rememberMe?: boolean): Storage | null {
  if (typeof window === "undefined") return null;
  if (rememberMe === true) return localStorage;
  if (rememberMe === false) return sessionStorage;

  const hasSessionToken =
    sessionStorage.getItem(TOKEN_KEYS.access) !== null ||
    sessionStorage.getItem(TOKEN_KEYS.refresh) !== null;
  return hasSessionToken ? sessionStorage : localStorage;
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEYS.access) ?? sessionStorage.getItem(TOKEN_KEYS.access);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEYS.refresh) ?? sessionStorage.getItem(TOKEN_KEYS.refresh);
}

export function getStoredUserEmail(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEYS.email) ?? sessionStorage.getItem(TOKEN_KEYS.email);
}

export function saveUserEmail(email: string, rememberMe?: boolean): void {
  const storage = resolveStorage(rememberMe);
  if (!storage) return;
  const other = storage === localStorage ? sessionStorage : localStorage;
  other.removeItem(TOKEN_KEYS.email);
  storage.setItem(TOKEN_KEYS.email, email);
}

export function saveTokens(accessToken: string, refreshToken?: string, rememberMe?: boolean): void {
  const storage = resolveStorage(rememberMe);
  if (!storage) return;
  const other = storage === localStorage ? sessionStorage : localStorage;

  other.removeItem(TOKEN_KEYS.access);
  storage.setItem(TOKEN_KEYS.access, accessToken);

  if (refreshToken) {
    other.removeItem(TOKEN_KEYS.refresh);
    storage.setItem(TOKEN_KEYS.refresh, refreshToken);
  }
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;
  for (const key of Object.values(TOKEN_KEYS)) {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
}
