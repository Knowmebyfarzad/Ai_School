import { getAccessToken, setAccessToken, type AuthUser } from "./auth-api";
import { getActiveLang, localizeApiError } from "./localize-error";

export interface DashboardCounts {
  orders: number;
  enrollments: number;
  activeEnrollments: number;
  completedLessons: number;
  accessibleLessons: number;
}

export interface EnrollmentPackage {
  id: string;
  slug: string;
  title: string;
  summary?: string | null;
  progress: { completedLessons: number; totalLessons: number; percent: number };
  access: { status: string; active: boolean };
  courses?: Array<{
    id: string;
    slug: string;
    title: string;
    lessons: Array<{
      id: string;
      slug: string;
      title: string;
      durationSeconds?: number | null;
      progress: { positionSeconds: number; completed: boolean; lastViewedAt: string | null };
    }>;
  }>;
}

export interface OrderRecord {
  id: string;
  orderNumber?: string;
  status: string;
  totalToman: string | number;
  createdAt: string;
  items?: Array<{ id: string; packageId: string; title: string; lineTotalToman: string | number }>;
}

export interface SubscriptionStatus {
  locale: string;
  active: boolean;
  activeCount: number;
  totalEnrollments: number;
  activePackages: Array<{ id: string; slug: string; title: string; status: string }>;
}

export interface LessonDetail {
  id: string;
  slug: string;
  title: string;
  summary?: string | null;
  description?: string | null;
  durationSeconds?: number | null;
  course: { id: string; slug: string; title: string };
  media: Array<{ id: string; mediaAssetId?: string; filename: string; mimeType: string }>;
  progress: { positionSeconds: number; completed: boolean };
}

export interface DashboardPayload {
  profile: AuthUser;
  locale: string;
  counts: DashboardCounts;
  subscription?: {
    active: boolean;
    activeCount: number;
    totalEnrollments: number;
    activePackages: Array<{ id: string; slug: string; title: string; status: string }>;
  };
  recentOrders: OrderRecord[];
  enrollments: EnrollmentPackage[];
  continueLearning: {
    lessonId: string;
    title: string;
    positionSeconds: number;
    lastViewedAt: string;
  } | null;
}

export interface CatalogPackage {
  id: string;
  slug: string;
  title?: string;
  name?: string;
  summary?: string | null;
  priceToman: string | number;
  category?: { slug: string; name?: string; title?: string } | null;
  lessonCount?: number;
}

export interface CartPayload {
  items: Array<{
    packageId: string;
    quantity: number;
    title?: string;
    priceToman?: string | number;
    unitPriceToman?: string | number;
    package?: CatalogPackage;
  }>;
  totalToman?: string | number;
  subtotalToman?: string | number;
}

export interface LicenseRecord {
  id: string;
  status: string;
  providerLicenseId?: string | null;
  issuedAt?: string | null;
  expiresAt?: string | null;
  package?: { id: string; title?: string; slug?: string };
}

export interface SessionRecord {
  id: string;
  userAgentSummary?: string | null;
  ipSummary?: string | null;
  createdAt: string;
  lastUsedAt?: string | null;
  current?: boolean;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1").replace(/\/$/, "");

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${name}=`));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice(name.length + 1));
  } catch {
    return null;
  }
}

async function panelRequest<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = getAccessToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const csrf = readCookie("ai_school_csrf");
  if (csrf && init.method && !["GET", "HEAD", "OPTIONS"].includes(init.method.toUpperCase())) {
    headers.set("X-CSRF-Token", csrf);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && retry) {
    const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(csrf ? { "X-CSRF-Token": csrf } : {}),
      },
    });
    if (refreshRes.ok) {
      const refreshJson = await refreshRes.json().catch(() => null);
      const nextToken = refreshJson?.data?.accessToken;
      if (nextToken) {
        setAccessToken(nextToken);
        return panelRequest<T>(path, init, false);
      }
    }
    setAccessToken(null);
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = json?.error?.message || json?.message || `Request failed (${res.status})`;
    const code = json?.error?.code || `HTTP_${res.status}`;
    throw new Error(localizeApiError(msg, getActiveLang(), undefined, code));
  }
  return (json && typeof json === "object" && "data" in json ? json.data : json) as T;
}

export const panelApi = {
  dashboard: (locale: string) =>
    panelRequest<DashboardPayload>(`/me/dashboard?locale=${encodeURIComponent(locale)}`),

  subscription: (locale: string) =>
    panelRequest<SubscriptionStatus>(`/me/subscription?locale=${encodeURIComponent(locale)}`),

  enrollments: (locale: string) =>
    panelRequest<{ items: EnrollmentPackage[] }>(`/me/enrollments?locale=${encodeURIComponent(locale)}`),

  learningPackage: (packageId: string, locale: string) =>
    panelRequest<EnrollmentPackage>(`/me/learning/packages/${encodeURIComponent(packageId)}?locale=${encodeURIComponent(locale)}`),

  learningLesson: (lessonId: string, locale: string) =>
    panelRequest<LessonDetail>(`/me/learning/lessons/${encodeURIComponent(lessonId)}?locale=${encodeURIComponent(locale)}`),

  saveLessonProgress: (lessonId: string, positionSeconds: number, completed?: boolean) =>
    panelRequest(`/me/learning/lessons/${encodeURIComponent(lessonId)}/progress`, {
      method: "PUT",
      body: JSON.stringify({ positionSeconds, ...(completed === undefined ? {} : { completed }) }),
    }),

  orders: (page = 1, pageSize = 20) =>
    panelRequest<{ items: OrderRecord[]; total: number }>(`/me/orders?page=${page}&pageSize=${pageSize}`),

  licenses: (page = 1, pageSize = 20) =>
    panelRequest<{ items: LicenseRecord[]; total: number }>(`/me/licenses?page=${page}&pageSize=${pageSize}`),

  catalogPackages: (params: { locale: string; search?: string; sort?: string }) => {
    const qs = new URLSearchParams({ locale: params.locale, pageSize: "24" });
    if (params.search) qs.set("search", params.search);
    if (params.sort) qs.set("sort", params.sort);
    return panelRequest<{ items: CatalogPackage[] }>(`/catalog/packages?${qs.toString()}`);
  },

  cart: () => panelRequest<CartPayload>("/me/cart"),

  addToCart: (packageId: string) =>
    panelRequest<CartPayload>("/me/cart/items", {
      method: "POST",
      body: JSON.stringify({ packageId, quantity: 1 }),
    }),

  removeFromCart: (packageId: string) =>
    panelRequest<CartPayload>(`/me/cart/items/${encodeURIComponent(packageId)}`, {
      method: "DELETE",
    }),

  clearCart: () => panelRequest<CartPayload>("/me/cart", { method: "DELETE" }),

  checkout: (idempotencyKey: string) =>
    panelRequest<{ payment?: { redirectUrl?: string }; redirectUrl?: string }>("/me/checkout", {
      method: "POST",
      body: JSON.stringify({ idempotencyKey }),
    }),

  retryPayment: (orderId: string) =>
    panelRequest<{ payment?: { redirectUrl?: string }; redirectUrl?: string }>(
      `/me/orders/${encodeURIComponent(orderId)}/payments/retry`,
      { method: "POST" }
    ),

  updateProfile: (payload: { displayName?: string | null; preferredLocaleCode?: string | null }) =>
    panelRequest<AuthUser>("/auth/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    panelRequest("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  sessions: () => panelRequest<SessionRecord[]>("/auth/sessions"),

  revokeSession: (id: string) =>
    panelRequest(`/auth/sessions/${encodeURIComponent(id)}`, { method: "DELETE" }),

  logoutAll: () => panelRequest("/auth/logout-all", { method: "POST" }),
};
