const ADMIN_SESSION_KEY = 'portfolio_admin_session_v1';
const LEGACY_SESSION_KEY = 'portfolio_admin_auth';
export const ADMIN_SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 1 day (24 hours)

interface AdminSessionData {
  authenticated: boolean;
  loggedInAt: number;
  expiresAt: number;
}

export function saveAdminSession(): AdminSessionData {
  const now = Date.now();
  const session: AdminSessionData = {
    authenticated: true,
    loggedInAt: now,
    expiresAt: now + ADMIN_SESSION_DURATION_MS,
  };

  try {
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    // Ignore storage restrictions
  }

  return session;
}

export function getValidAdminSession(): AdminSessionData | null {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AdminSessionData>;
    if (
      !parsed ||
      parsed.authenticated !== true ||
      typeof parsed.expiresAt !== 'number' ||
      Date.now() >= parsed.expiresAt
    ) {
      clearAdminSession();
      return null;
    }

    return parsed as AdminSessionData;
  } catch {
    clearAdminSession();
    return null;
  }
}

export function isAdminSessionValid(): boolean {
  return getValidAdminSession() !== null;
}

export function clearAdminSession(): void {
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    // Ignore storage restrictions
  }
}
