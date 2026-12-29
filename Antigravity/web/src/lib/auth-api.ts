export class AuthApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "AUTH_ERROR") {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.code = code;
  }
}

export interface AuthUser {
  id: string;
  email: string;
  displayName?: string | null;
  status?: string;
  roles?: string[];
  permissions?: string[];
  preferredLocaleCode?: string | null;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1").replace(/\/$/, "");
let memoryAccessToken: string | null = null;

export function getAccessToken(): string | null {
  return memoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  memoryAccessToken = token;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice(name.length + 1));
  } catch {
    return null;
  }
}

async function request<T>(path: string, init: RequestInit & { auth?: boolean } = {}): Promise<T> {
  const { auth = false, headers, ...rest } = init;
  const reqHeaders = new Headers(headers);
  if (rest.body && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json");
  }
  if (auth && memoryAccessToken) {
    reqHeaders.set("Authorization", `Bearer ${memoryAccessToken}`);
  }
  const csrf = readCookie("ai_school_csrf");
  if (csrf && rest.method && !["GET", "HEAD", "OPTIONS"].includes(rest.method.toUpperCase())) {
    reqHeaders.set("X-CSRF-Token", csrf);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: reqHeaders,
    credentials: "include",
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const err = json?.error;
    const message =
      (typeof err?.message === "string" && err.message) ||
      (typeof json?.message === "string" && json.message) ||
      `Request failed (${res.status})`;
    throw new AuthApiError(message, res.status, err?.code || `HTTP_${res.status}`);
  }

  if (json && typeof json === "object" && "data" in json) {
    return json.data as T;
  }
  return json as T;
}

export const authApi = {
  checkEmail: (email: string) =>
    request<{ exists: boolean }>("/auth/check-email", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  login: async (email: string, password: string) => {
    const data = await request<{
      accessToken: string;
      tokenType: string;
      expiresAt: string;
      user: AuthUser;
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAccessToken(data.accessToken);
    return data;
  },

  register: (email: string, displayName: string, password: string) =>
    request<{ user: AuthUser; verificationRequired: boolean }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email,
        displayName: displayName.trim() || undefined,
        password,
      }),
    }),

  resendVerification: (email: string) =>
    request<{ accepted: boolean }>("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  verifyEmail: (token: string) =>
    request<{ status?: string }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    }),

  refresh: async (): Promise<AuthUser | null> => {
    try {
      const data = await request<{ accessToken: string; user: AuthUser }>("/auth/refresh", {
        method: "POST",
      });
      setAccessToken(data.accessToken);
      return data.user;
    } catch {
      setAccessToken(null);
      return null;
    }
  },

  me: () => request<AuthUser>("/auth/me", { auth: true }),

  logout: async () => {
    try {
      await request("/auth/logout", { method: "POST", auth: true });
    } finally {
      setAccessToken(null);
    }
  },
};
