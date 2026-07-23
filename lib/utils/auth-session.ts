export type AuthSession = {
  email: string;
  displayName: string;
};

export type StoredAuthUser = {
  email: string;
  password: string;
  displayName: string;
};

export const defaultAuthSession: AuthSession = {
  email: "",
  displayName: ""
};

export const AUTH_SESSION_STORAGE_KEY = "arcinvoice.auth-session";
export const AUTH_USER_STORAGE_KEY = "arcinvoice.auth-user";

function deriveDisplayName(email: string) {
  return email.trim().split("@")[0] || "Operator";
}

export function readAuthSession(): AuthSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const rawSession = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);

  if (!rawSession) {
    return null;
  }

  try {
    const parsedSession = JSON.parse(rawSession) as Partial<AuthSession>;

    if (!parsedSession.email?.trim()) {
      return null;
    }

    return {
      ...defaultAuthSession,
      ...parsedSession,
      email: parsedSession.email.trim(),
      displayName: parsedSession.displayName?.trim() || parsedSession.email.trim().split("@")[0] || "Operator"
    };
  } catch {
    return null;
  }
}

export function saveAuthSession(session: AuthSession) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearAuthSession() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
}

export function readStoredAuthUser(): StoredAuthUser | null {
  if (typeof window === "undefined") {
    return null;
  }

  const rawUser = window.localStorage.getItem(AUTH_USER_STORAGE_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    const parsedUser = JSON.parse(rawUser) as Partial<StoredAuthUser>;

    if (!parsedUser.email?.trim() || !parsedUser.password?.trim()) {
      return null;
    }

    return {
      email: parsedUser.email.trim().toLowerCase(),
      password: parsedUser.password,
      displayName: parsedUser.displayName?.trim() || deriveDisplayName(parsedUser.email)
    };
  } catch {
    return null;
  }
}

export function saveStoredAuthUser(user: StoredAuthUser) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    AUTH_USER_STORAGE_KEY,
    JSON.stringify({
      ...user,
      email: user.email.trim().toLowerCase(),
      displayName: user.displayName.trim() || deriveDisplayName(user.email)
    })
  );
}

export function createSessionFromEmail(email: string): AuthSession {
  const normalizedEmail = email.trim().toLowerCase();

  return {
    email: normalizedEmail,
    displayName: deriveDisplayName(normalizedEmail)
  };
}