import { getAccessToken, setAccessToken } from "./auth-api";
import { getActiveLang, localizeApiError } from "./localize-error";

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

export class AdminApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "ADMIN_API_ERROR") {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
  }
}

async function adminRequest<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && typeof init.body === "string" && !headers.has("Content-Type")) {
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
        return adminRequest<T>(path, init, false);
      }
    }
    setAccessToken(null);
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = json?.error?.message || json?.message || `Request failed (${res.status})`;
    const code = json?.error?.code || `HTTP_${res.status}`;
    throw new AdminApiError(localizeApiError(msg, getActiveLang(), undefined, code), res.status, code);
  }
  return (json && typeof json === "object" && "data" in json ? json.data : json) as T;
}

export interface AdminUserItem {
  id: string;
  email: string;
  displayName?: string | null;
  status: string;
  roles: string[];
  createdAt: string;
}

export interface AdminUserDetail extends AdminUserItem {
  preferredLocaleCode?: string | null;
  emailVerifiedAt?: string | null;
  permissions?: string[];
}

export interface AdminOrderItem {
  id: string;
  orderNumber?: string;
  status: string;
  totalToman: string | number;
  createdAt: string;
  user?: { id: string; email?: string; emailDisplay?: string; displayName?: string | null };
}

export interface SalesReportResponse {
  summary?: {
    paidOrders?: number;
    totalOrders?: number;
    grossRevenueToman?: string | number;
    netRevenueToman?: string | number;
  };
  paidOrders?: number;
  totalOrders?: number;
  grossRevenueToman?: string | number;
  netRevenueToman?: string | number;
  daily?: Array<{ date: string; orders: number; revenueToman: string | number }>;
  byDay?: Array<{ date: string; orders: number; revenueToman: string | number }>;
}

export interface AuditLogItem {
  id: string;
  action: string;
  resourceType?: string | null;
  resourceId?: string | null;
  outcome: string;
  createdAt: string;
  actorUserId?: string | null;
  actor?: { emailDisplay?: string; displayName?: string | null } | null;
}

export interface AdminCatalogItem {
  id: string;
  slug: string;
  status: string;
  priceToman?: string | number;
  baseLocale?: string;
  translations?: Array<{ localeCode: string; title: string; summary?: string | null }>;
}

export const adminApi = {
  healthReady: () =>
    adminRequest<{ status: string; dependencies?: { database?: string } }>("/health/ready"),

  salesReport: (from?: string, to?: string) => {
    const qs = new URLSearchParams();
    if (from) qs.set("from", from);
    if (to) qs.set("to", to);
    const q = qs.toString();
    return adminRequest<SalesReportResponse>(`/admin/reports/sales${q ? `?${q}` : ""}`);
  },

  salesCsvUrl: () => `${API_BASE}/admin/reports/sales.csv`,

  paymentProvider: () => adminRequest<{ providerCode?: string; productionReady?: boolean }>("/admin/payments/provider"),
  spotPlayerProvider: () => adminRequest<{ providerCode?: string; productionReady?: boolean }>("/admin/spotplayer/provider"),
  reconcilePendingPayments: () => adminRequest("/admin/payments/reconcile-pending", { method: "POST" }),

  // Users
  users: (params: { page?: number; pageSize?: number; search?: string; status?: string }) => {
    const qs = new URLSearchParams({
      page: String(params.page ?? 1),
      pageSize: String(params.pageSize ?? 20),
    });
    if (params.search) qs.set("search", params.search);
    if (params.status) qs.set("status", params.status);
    return adminRequest<{ items: AdminUserItem[]; total: number; page: number; pageSize: number }>(
      `/admin/users?${qs.toString()}`
    );
  },

  userDetail: (id: string) => adminRequest<AdminUserDetail>(`/admin/users/${encodeURIComponent(id)}`),

  setUserStatus: (id: string, status: "ACTIVE" | "DISABLED") =>
    adminRequest(`/admin/users/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  assignUserRole: (id: string, roleCode: string) =>
    adminRequest(`/admin/users/${encodeURIComponent(id)}/roles`, {
      method: "POST",
      body: JSON.stringify({ roleCode }),
    }),

  removeUserRole: (id: string, roleCode: string) =>
    adminRequest(`/admin/users/${encodeURIComponent(id)}/roles/${encodeURIComponent(roleCode)}`, {
      method: "DELETE",
    }),

  userSessions: (id: string) =>
    adminRequest<Array<{ id: string; ipSummary?: string | null; userAgentSummary?: string | null; createdAt: string }>>(
      `/admin/users/${encodeURIComponent(id)}/sessions`
    ),

  revokeUserSession: (userId: string, sessionId: string) =>
    adminRequest(`/admin/users/${encodeURIComponent(userId)}/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    }),

  userSecurityEvents: (id: string) =>
    adminRequest<{ items?: Array<{ id: string; eventType: string; outcome: string; createdAt: string }> }>(
      `/admin/users/${encodeURIComponent(id)}/security-events`
    ),

  // Catalog
  packages: (search?: string) =>
    adminRequest<AdminCatalogItem[]>(`/admin/catalog/packages${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  createPackage: (payload: {
    slug: string;
    baseLocale: string;
    priceToman: number;
    courseIds?: string[];
    translations: Array<{ localeCode: string; title: string; summary?: string }>;
  }) =>
    adminRequest<{ id: string }>("/admin/catalog/packages", {
      method: "POST",
      body: JSON.stringify({ categoryIds: [], courseIds: payload.courseIds ?? [], ...payload }),
    }),
  setPackageStatus: (id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED") =>
    adminRequest(`/admin/catalog/packages/${encodeURIComponent(id)}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    }),
  deletePackage: (id: string) =>
    adminRequest(`/admin/catalog/packages/${encodeURIComponent(id)}`, { method: "DELETE" }),

  courses: () => adminRequest<AdminCatalogItem[]>("/admin/catalog/courses"),
  courseDetail: (id: string) =>
    adminRequest<{
      id: string;
      slug: string;
      status: string;
      translations?: Array<{ localeCode: string; title: string; summary?: string | null }>;
      lessons?: Array<{
        id: string;
        slug: string;
        status: string;
        sortOrder: number;
        durationSeconds?: number | null;
        translations?: Array<{ localeCode: string; title: string; summary?: string | null }>;
      }>;
    }>(`/admin/catalog/courses/${encodeURIComponent(id)}`),
  createCourse: (payload: {
    slug: string;
    baseLocale: string;
    translations: Array<{ localeCode: string; title: string; summary?: string }>;
  }) =>
    adminRequest<{ id: string; slug: string }>("/admin/catalog/courses", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateCourse: (
    id: string,
    payload: {
      slug: string;
      baseLocale: string;
      translations: Array<{ localeCode: string; title: string; summary?: string }>;
    }
  ) =>
    adminRequest(`/admin/catalog/courses/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  setCourseStatus: (id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED") =>
    adminRequest(`/admin/catalog/courses/${encodeURIComponent(id)}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    }),
  deleteCourse: (id: string) =>
    adminRequest(`/admin/catalog/courses/${encodeURIComponent(id)}`, { method: "DELETE" }),
  createLesson: (
    courseId: string,
    payload: {
      slug: string;
      baseLocale: string;
      sortOrder?: number;
      durationSeconds?: number;
      translations: Array<{ localeCode: string; title: string; summary?: string }>;
    }
  ) =>
    adminRequest<{ id: string }>(`/admin/catalog/courses/${encodeURIComponent(courseId)}/lessons`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateLesson: (
    lessonId: string,
    payload: {
      slug: string;
      baseLocale: string;
      sortOrder?: number;
      durationSeconds?: number;
      translations: Array<{ localeCode: string; title: string; summary?: string }>;
    }
  ) =>
    adminRequest(`/admin/catalog/lessons/${encodeURIComponent(lessonId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  setLessonStatus: (id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED") =>
    adminRequest(`/admin/catalog/lessons/${encodeURIComponent(id)}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    }),
  deleteLesson: (id: string) =>
    adminRequest(`/admin/catalog/lessons/${encodeURIComponent(id)}`, { method: "DELETE" }),
  attachMediaToLesson: (lessonId: string, mediaAssetId: string) =>
    adminRequest(`/admin/catalog/lessons/${encodeURIComponent(lessonId)}/media`, {
      method: "POST",
      body: JSON.stringify({ mediaAssetId, purpose: "LESSON_VIDEO", sortOrder: 0 }),
    }),

  categories: () => adminRequest<AdminCatalogItem[]>("/admin/catalog/categories"),
  createCategory: (payload: {
    slug: string;
    baseLocale: string;
    translations: Array<{ localeCode: string; title: string }>;
  }) =>
    adminRequest("/admin/catalog/categories", { method: "POST", body: JSON.stringify(payload) }),
  setCategoryStatus: (id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED") =>
    adminRequest(`/admin/catalog/categories/${encodeURIComponent(id)}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    }),

  media: () =>
    adminRequest<Array<{ id: string; originalFilename: string; mimeType: string; byteSize: string; status: string }>>(
      "/admin/catalog/media"
    ),
  deleteMedia: (id: string) =>
    adminRequest(`/admin/catalog/media/${encodeURIComponent(id)}`, { method: "DELETE" }),
  uploadMedia: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return adminRequest("/admin/catalog/media/upload", { method: "POST", body: form });
  },

  uploadMediaWithProgress: (
    file: File,
    onProgress?: (loaded: number, total: number, percent: number) => void,
    onAbortReady?: (abort: () => void) => void
  ) =>
    new Promise<{ id: string; originalFilename: string; mimeType: string; byteSize: string; status: string }>(
      (resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const directBase =
          typeof window !== "undefined" &&
          window.location.hostname === "localhost" &&
          window.location.port === "3000"
            ? "http://localhost:4000/api/v1"
            : API_BASE;

        xhr.open("POST", `${directBase}/admin/catalog/media/upload`, true);
        xhr.withCredentials = true;

        const token = getAccessToken();
        if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        const csrf = readCookie("ai_school_csrf");
        if (csrf) xhr.setRequestHeader("X-CSRF-Token", csrf);

        if (onAbortReady) {
          onAbortReady(() => xhr.abort());
        }

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable && onProgress) {
            const pct = Math.min(100, Math.round((ev.loaded / ev.total) * 100));
            onProgress(ev.loaded, ev.total, pct);
          }
        };

        xhr.onload = () => {
          let json: any = null;
          try {
            json = JSON.parse(xhr.responseText);
          } catch {
            json = null;
          }
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve((json && typeof json === "object" && "data" in json ? json.data : json) as any);
          } else {
            const msg = json?.error?.message || json?.message || `Request failed (${xhr.status})`;
            const code = json?.error?.code || `HTTP_${xhr.status}`;
            reject(new AdminApiError(localizeApiError(msg, getActiveLang(), undefined, code), xhr.status, code));
          }
        };

        xhr.onerror = () => {
          reject(new AdminApiError(localizeApiError("Failed to fetch", getActiveLang()), 0, "NETWORK_ERROR"));
        };

        xhr.onabort = () => {
          reject(new AdminApiError("Upload canceled", 0, "ABORTED"));
        };

        const form = new FormData();
        form.append("file", file);
        xhr.send(form);
      }
    ),

  // Orders & SpotPlayer
  orders: (params: { page?: number; pageSize?: number; status?: string; search?: string }) => {
    const qs = new URLSearchParams({
      page: String(params.page ?? 1),
      pageSize: String(params.pageSize ?? 20),
    });
    if (params.status) qs.set("status", params.status);
    if (params.search) qs.set("search", params.search);
    return adminRequest<{ items: AdminOrderItem[]; total: number }>(`/admin/orders?${qs.toString()}`);
  },

  licenses: (page = 1, pageSize = 20) =>
    adminRequest<{ items: Array<{ id: string; status: string; providerLicenseId?: string | null; createdAt: string }> }>(
      `/admin/spotplayer/licenses?page=${page}&pageSize=${pageSize}`
    ),
  processLicenseJobs: () =>
    adminRequest("/admin/spotplayer/jobs/process", { method: "POST", body: JSON.stringify({ limit: 20 }) }),
  retryLicense: (id: string) =>
    adminRequest(`/admin/spotplayer/licenses/${encodeURIComponent(id)}/retry`, { method: "POST" }),
  revokeLicense: (id: string) =>
    adminRequest(`/admin/spotplayer/licenses/${encodeURIComponent(id)}/revoke`, { method: "POST" }),

  // System & Audit
  locales: () =>
    adminRequest<Array<{ code: string; displayName: string; nativeName: string; direction: "LTR" | "RTL"; isEnabled: boolean; isDefault: boolean }>>(
      "/admin/public/locales"
    ),
  toggleLocale: (code: string, isEnabled: boolean) =>
    adminRequest(`/admin/public/locales/${encodeURIComponent(code)}`, {
      method: "PATCH",
      body: JSON.stringify({ isEnabled }),
    }),

  auditLogs: (params: { page?: number; pageSize?: number; outcome?: string }) => {
    const qs = new URLSearchParams({
      page: String(params.page ?? 1),
      pageSize: String(params.pageSize ?? 20),
    });
    if (params.outcome) qs.set("outcome", params.outcome);
    return adminRequest<{ items: AuditLogItem[]; total: number }>(`/admin/audit-logs?${qs.toString()}`);
  },
};
