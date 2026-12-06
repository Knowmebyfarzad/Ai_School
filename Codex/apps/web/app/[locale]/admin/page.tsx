"use client";

import { FormEvent, useCallback, useState } from "react";

type ApiEnvelope<T> = { data: T };
type User = { id: string; email: string; displayName: string | null; status: string; roles: string[] };
type Translation = { localeCode: string; title: string };
type Package = { id: string; slug: string; status: string; priceToman: number; translations: Translation[] };
type Course = { id: string; slug: string; status: string; lessons: unknown[]; translations: Translation[] };
type Category = { id: string; slug: string; status: string; translations: Translation[] };
type Media = { id: string; originalFilename: string; status: string; mimeType: string; byteSize: string | number };
type DashboardData = { users: { items: User[]; total: number }; packages: Package[]; courses: Course[]; categories: Category[]; media: Media[] };

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

async function request<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!(init?.body instanceof FormData)) headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${apiBase}${path}`, { ...init, credentials: "include", headers });
  const body = await response.json().catch(() => undefined) as ApiEnvelope<T> | { message?: string } | undefined;
  if (!response.ok) throw new Error((body as { message?: string } | undefined)?.message ?? `Request failed (${response.status})`);
  return (body as ApiEnvelope<T>).data;
}

const translation = (title: string) => [{ localeCode: "en", title, description: title }];

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [packageSlug, setPackageSlug] = useState("");
  const [packageTitle, setPackageTitle] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [categoryTitle, setCategoryTitle] = useState("");
  const [lessonCourseId, setLessonCourseId] = useState("");
  const [lessonSlug, setLessonSlug] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  const loadDashboard = useCallback(async (accessToken: string) => {
    const [users, packages, courses, categories, media] = await Promise.all([
      request<DashboardData["users"]>("/admin/users?page=1&pageSize=8", accessToken),
      request<DashboardData["packages"]>("/admin/catalog/packages", accessToken),
      request<DashboardData["courses"]>("/admin/catalog/courses", accessToken),
      request<DashboardData["categories"]>("/admin/catalog/categories", accessToken),
      request<DashboardData["media"]>("/admin/catalog/media", accessToken),
    ]);
    setDashboard({ users, packages, courses, categories, media });
  }, []);

  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch(`${apiBase}/auth/login`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const body = await response.json() as ApiEnvelope<{ accessToken: string }> | { message?: string };
      if (!response.ok) throw new Error((body as { message?: string }).message ?? "Login failed");
      const accessToken = (body as ApiEnvelope<{ accessToken: string }>).data.accessToken;
      setToken(accessToken); await loadDashboard(accessToken);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Login failed"); }
    finally { setBusy(false); }
  }

  async function mutate(event: FormEvent, path: string, body: unknown, reset: () => void) {
    event.preventDefault(); if (!token) return; setBusy(true); setError("");
    try { await request(path, token, { method: "POST", body: JSON.stringify(body) }); reset(); await loadDashboard(token); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Operation failed"); }
    finally { setBusy(false); }
  }

  async function uploadMedia(event: FormEvent) {
    event.preventDefault(); if (!token || !mediaFile) return; setBusy(true); setError("");
    try {
      const form = new FormData(); form.append("file", mediaFile);
      await request("/admin/catalog/media/upload", token, { method: "POST", body: form, headers: { Authorization: `Bearer ${token}` } });
      setMediaFile(null); await loadDashboard(token);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Upload failed"); }
    finally { setBusy(false); }
  }

  async function toggleUser(user: User) {
    if (!token) return; setBusy(true); setError("");
    try { await request(`/admin/users/${user.id}/status`, token, { method: "PATCH", body: JSON.stringify({ status: user.status === "DISABLED" ? "ACTIVE" : "DISABLED" }) }); await loadDashboard(token); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "User update failed"); }
    finally { setBusy(false); }
  }

  async function publishPackage(item: Package) {
    if (!token) return; setBusy(true); setError("");
    try { await request(`/admin/catalog/packages/${item.id}/status`, token, { method: "POST", body: JSON.stringify({ status: item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED" }) }); await loadDashboard(token); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Status update failed"); }
    finally { setBusy(false); }
  }

  if (!token) return <main className="admin-shell"><section className="admin-card admin-login"><p className="brand">AI School Administration</p><h1>Secure content workspace</h1><p className="muted">Sign in with an administrator account. Access tokens stay in memory and refresh credentials remain in HttpOnly cookies.</p><form onSubmit={login} className="stack"><label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{error && <p className="error">{error}</p>}<button className="action" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form></section></main>;

  return <main className="admin-page"><header className="admin-header"><div><p className="brand">AI School Administration</p><h1>Content and access control</h1></div><button className="button secondary" onClick={() => { setToken(""); setDashboard(null); }}>Sign out</button></header>{error && <p className="error">{error}</p>}
    <section className="stat-grid"><article><span>Users</span><strong>{dashboard?.users.total ?? "—"}</strong></article><article><span>Packages</span><strong>{dashboard?.packages.length ?? "—"}</strong></article><article><span>Courses</span><strong>{dashboard?.courses.length ?? "—"}</strong></article><article><span>Media assets</span><strong>{dashboard?.media.length ?? "—"}</strong></article></section>
    <section className="admin-grid"><article className="admin-card"><div className="card-heading"><h2>Packages</h2><span className="pill">Translations + publishing</span></div><form onSubmit={(event) => mutate(event, "/admin/catalog/packages", { slug: packageSlug, baseLocale: "en", priceToman: 0, categoryIds: [], courseIds: [], translations: translation(packageTitle) }, () => { setPackageSlug(""); setPackageTitle(""); })} className="inline-form"><input aria-label="Package slug" placeholder="package-slug" value={packageSlug} onChange={(event) => setPackageSlug(event.target.value)} required /><input aria-label="Package title" placeholder="Package title" value={packageTitle} onChange={(event) => setPackageTitle(event.target.value)} required /><button className="button" disabled={busy}>Create</button></form><div className="table-wrap"><table><thead><tr><th>Title</th><th>Status</th><th>Price</th><th /></tr></thead><tbody>{dashboard?.packages.map((item) => <tr key={item.id}><td>{item.translations.find((itemTranslation) => itemTranslation.localeCode === "en")?.title ?? item.slug}</td><td><span className="pill">{item.status}</span></td><td>{item.priceToman.toLocaleString()} تومان</td><td><button className="button secondary" onClick={() => publishPackage(item)} disabled={busy}>{item.status === "PUBLISHED" ? "Unpublish" : "Publish"}</button></td></tr>)}</tbody></table></div></article>
      <article className="admin-card"><div className="card-heading"><h2>Users</h2><span className="pill">RBAC protected</span></div><div className="table-wrap"><table><thead><tr><th>Email</th><th>Status</th><th>Roles</th><th /></tr></thead><tbody>{dashboard?.users.items.map((user) => <tr key={user.id}><td>{user.email}</td><td>{user.status}</td><td>{user.roles.join(", ") || "—"}</td><td><button className="button secondary" onClick={() => toggleUser(user)} disabled={busy}>{user.status === "DISABLED" ? "Reactivate" : "Disable"}</button></td></tr>)}</tbody></table></div></article></section>
    <section className="admin-grid"><article className="admin-card"><h2>Courses and lessons</h2><form onSubmit={(event) => mutate(event, "/admin/catalog/courses", { slug: courseSlug, baseLocale: "en", translations: translation(courseTitle) }, () => { setCourseSlug(""); setCourseTitle(""); })} className="stack"><input aria-label="Course slug" placeholder="course-slug" value={courseSlug} onChange={(event) => setCourseSlug(event.target.value)} required /><input aria-label="Course title" placeholder="Course title" value={courseTitle} onChange={(event) => setCourseTitle(event.target.value)} required /><button className="button" disabled={busy}>Create course</button></form><form onSubmit={(event) => mutate(event, `/admin/catalog/courses/${lessonCourseId}/lessons`, { slug: lessonSlug, baseLocale: "en", sortOrder: 0, translations: translation(lessonTitle) }, () => { setLessonSlug(""); setLessonTitle(""); })} className="stack lesson-form"><select aria-label="Lesson course" value={lessonCourseId} onChange={(event) => setLessonCourseId(event.target.value)} required><option value="">Select course</option>{dashboard?.courses.map((course) => <option key={course.id} value={course.id}>{course.slug}</option>)}</select><input aria-label="Lesson slug" placeholder="lesson-slug" value={lessonSlug} onChange={(event) => setLessonSlug(event.target.value)} required /><input aria-label="Lesson title" placeholder="Lesson title" value={lessonTitle} onChange={(event) => setLessonTitle(event.target.value)} required /><button className="button" disabled={busy || !lessonCourseId}>Create lesson</button></form><ul className="resource-list">{dashboard?.courses.map((course) => <li key={course.id}><span>{course.slug}</span><span className="pill">{course.lessons.length} lessons · {course.status}</span></li>)}</ul></article>
      <article className="admin-card"><h2>Categories and media</h2><form onSubmit={(event) => mutate(event, "/admin/catalog/categories", { slug: categorySlug, baseLocale: "en", sortOrder: 0, translations: translation(categoryTitle) }, () => { setCategorySlug(""); setCategoryTitle(""); })} className="inline-form"><input aria-label="Category slug" placeholder="category-slug" value={categorySlug} onChange={(event) => setCategorySlug(event.target.value)} required /><input aria-label="Category title" placeholder="Category title" value={categoryTitle} onChange={(event) => setCategoryTitle(event.target.value)} required /><button className="button" disabled={busy}>Create</button></form><form onSubmit={uploadMedia} className="stack"><label>Upload media<input type="file" accept="video/mp4,video/webm,audio/mpeg,audio/mp4,image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => setMediaFile(event.target.files?.[0] ?? null)} /></label><button className="button" disabled={busy || !mediaFile}>Upload and checksum</button></form><ul className="resource-list">{dashboard?.categories.map((category) => <li key={category.id}><span>{category.slug}</span><span className="pill">{category.status}</span></li>)}{dashboard?.media.slice(0, 6).map((asset) => <li key={asset.id}><span>{asset.originalFilename}</span><span className="pill">{asset.mimeType} · {asset.status}</span></li>)}</ul></article></section>
  </main>;
}
