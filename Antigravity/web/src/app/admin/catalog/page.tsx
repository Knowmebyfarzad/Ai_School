"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { LANG_LIST, type Lang } from "@/data/i18n";
import { useAdmin } from "@/components/admin/AdminProvider";
import { adminApi, type AdminCatalogItem } from "@/lib/admin-api";

interface TranslationDraft {
  title: string;
  summary: string;
}

interface CourseLessonItem {
  id: string;
  slug: string;
  status: string;
  sortOrder: number;
  durationSeconds?: number | null;
  translations?: Array<{ localeCode: string; title: string; summary?: string | null }>;
}

interface UploadQueueItem {
  id: string;
  file: File;
  loaded: number;
  total: number;
  percent: number;
  status: "uploading" | "done" | "error" | "canceled";
  error?: string;
  abort?: () => void;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

function formatDuration(sec?: number | null): string {
  if (!sec || sec <= 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function toSafeSlug(raw: string, fallbackPrefix = "course"): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function detectFileDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    if (!file.type.startsWith("video/") && !file.type.startsWith("audio/")) {
      resolve(0);
      return;
    }
    const url = URL.createObjectURL(file);
    const el = document.createElement(file.type.startsWith("audio/") ? "audio" : "video");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      const dur = Number.isFinite(el.duration) ? Math.round(el.duration) : 0;
      URL.revokeObjectURL(url);
      resolve(dur);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
    el.src = url;
  });
}

function localizeStatus(status: string, lang: Lang): string {
  const upper = status.toUpperCase();
  if (lang === "fa") {
    if (upper === "PUBLISHED") return "منتشرشده";
    if (upper === "DRAFT") return "پیش‌نویس";
    if (upper === "ARCHIVED") return "بایگانی‌شده";
  }
  if (lang === "pt") {
    if (upper === "PUBLISHED") return "Publicado";
    if (upper === "DRAFT") return "Rascunho";
    if (upper === "ARCHIVED") return "Arquivado";
  }
  if (lang === "es") {
    if (upper === "PUBLISHED") return "Publicado";
    if (upper === "DRAFT") return "Borrador";
    if (upper === "ARCHIVED") return "Archivado";
  }
  if (lang === "de") {
    if (upper === "PUBLISHED") return "Veröffentlicht";
    if (upper === "DRAFT") return "Entwurf";
    if (upper === "ARCHIVED") return "Archiviert";
  }
  if (lang === "ru") {
    if (upper === "PUBLISHED") return "Опубликовано";
    if (upper === "DRAFT") return "Черновик";
    if (upper === "ARCHIVED") return "В архиве";
  }
  return upper === "PUBLISHED" ? "Published" : upper === "DRAFT" ? "Draft" : upper === "ARCHIVED" ? "Archived" : status;
}

export default function AdminUnifiedCoursesPage() {
  const { can, lang, t, formatToman } = useAdmin();
  const isFa = lang === "fa";

  const [courses, setCourses] = useState<AdminCatalogItem[]>([]);
  const [packages, setPackages] = useState<AdminCatalogItem[]>([]);
  const [media, setMedia] = useState<
    Array<{ id: string; originalFilename: string; mimeType: string; byteSize: string; status: string }>
  >([]);
  const [mediaDurations, setMediaDurations] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Unified Course Form (Create or Rename/Edit)
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [priceToman, setPriceToman] = useState("0");
  const [formLocale, setFormLocale] = useState<Lang>(lang);
  const [drafts, setDrafts] = useState<Record<string, TranslationDraft>>({});

  // Selected Course -> Chapters & Lessons
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [courseLessons, setCourseLessons] = useState<CourseLessonItem[]>([]);
  const [customChapters, setCustomChapters] = useState<string[]>([]);
  const [newChapterInput, setNewChapterInput] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");

  // Lesson Create / Edit
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonSlug, setLessonSlug] = useState("");
  const [lessonLocale, setLessonLocale] = useState<Lang>(lang);
  const [lessonDrafts, setLessonDrafts] = useState<Record<string, TranslationDraft>>({});
  const [attachMediaId, setAttachMediaId] = useState("");

  // Multi-File Upload Queue (Real XHR Progress)
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    setFormLocale(lang);
    setLessonLocale(lang);
  }, [lang]);

  const loadCourseLessons = useCallback(async (courseId: string) => {
    try {
      const detail = await adminApi.courseDetail(courseId);
      setCourseLessons(detail.lessons ?? []);
    } catch {
      setCourseLessons([]);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, p, m] = await Promise.all([
        adminApi.courses().catch(() => []),
        adminApi.packages().catch(() => []),
        adminApi.media().catch(() => []),
      ]);
      const courseList = Array.isArray(c) ? c : [];
      const mediaList = Array.isArray(m) ? m : [];
      setCourses(courseList);
      setPackages(Array.isArray(p) ? p : []);
      setMedia(mediaList);

      if (mediaList.length > 0 && !attachMediaId) {
        setAttachMediaId(mediaList[0].id);
      }

      if (selectedCourseId && courseList.some((item) => item.id === selectedCourseId)) {
        await loadCourseLessons(selectedCourseId);
      } else if (courseList.length > 0) {
        setSelectedCourseId(courseList[0].id);
        await loadCourseLessons(courseList[0].id);
      } else {
        setSelectedCourseId(null);
        setCourseLessons([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [attachMediaId, loadCourseLessons, selectedCourseId, t.common.errorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateDraft(locale: Lang, patch: Partial<TranslationDraft>) {
    setDrafts((prev) => ({
      ...prev,
      [locale]: {
        title: prev[locale]?.title ?? "",
        summary: prev[locale]?.summary ?? "",
        ...patch,
      },
    }));
  }

  function updateLessonDraft(locale: Lang, patch: Partial<TranslationDraft>) {
    setLessonDrafts((prev) => ({
      ...prev,
      [locale]: {
        title: prev[locale]?.title ?? "",
        summary: prev[locale]?.summary ?? "",
        ...patch,
      },
    }));
  }

  function startEditCourse(course: AdminCatalogItem) {
    setEditingCourseId(course.id);
    setSlug(course.slug);
    const nextDrafts: Record<string, TranslationDraft> = {};
    for (const tr of course.translations ?? []) {
      nextDrafts[tr.localeCode] = { title: tr.title ?? "", summary: "" };
    }
    setDrafts(nextDrafts);
    const linkedPkg = packages.find((p) => p.slug === `pkg-${course.slug}` || p.slug === course.slug);
    setPriceToman(linkedPkg?.priceToman !== undefined ? String(linkedPkg.priceToman) : "0");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditCourse() {
    setEditingCourseId(null);
    setSlug("");
    setPriceToman("0");
    setDrafts({});
  }

  async function handleSaveCourse(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const translations = LANG_LIST.map((l) => ({
      localeCode: l.code,
      title: (drafts[l.code]?.title ?? "").trim(),
      summary: (drafts[l.code]?.summary ?? "").trim() || undefined,
    })).filter((item) => item.title.length > 0);

    if (translations.length === 0) {
      setError(
        isFa
          ? "لطفاً حداقل نام دوره را به یک زبان وارد کنید."
          : "Please enter the course name in at least one language."
      );
      return;
    }

    const baseLocale =
      translations.find((tr) => tr.localeCode === lang)?.localeCode || translations[0].localeCode;
    const normalizedSlug = toSafeSlug(slug || translations[0].title, "course");

    try {
      if (editingCourseId) {
        await adminApi.updateCourse(editingCourseId, {
          slug: normalizedSlug,
          baseLocale,
          translations,
        });
        cancelEditCourse();
        setNotice(t.common.saved);
      } else {
        const created = await adminApi.createCourse({
          slug: normalizedSlug,
          baseLocale,
          translations,
        });
        await adminApi.setCourseStatus(created.id, "PUBLISHED").catch(() => {});
        const pkgRes = await adminApi.createPackage({
          slug: `pkg-${created.slug}`,
          baseLocale,
          priceToman: Number(priceToman) || 0,
          courseIds: [created.id],
          translations,
        });
        await adminApi.setPackageStatus(pkgRes.id, "PUBLISHED").catch(() => {});
        setSlug("");
        setDrafts({});
        setPriceToman("0");
        setSelectedCourseId(created.id);
        setNotice(t.common.saved);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleCourseStatus(id: string, status: "DRAFT" | "PUBLISHED") {
    try {
      await adminApi.setCourseStatus(id, status);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleDeleteCourse(course: AdminCatalogItem) {
    if (!window.confirm(t.common.confirmDelete)) return;
    setError(null);
    setNotice(null);
    try {
      const detail = await adminApi.courseDetail(course.id);
      for (const lesson of detail.lessons ?? []) {
        if (lesson.status !== "DRAFT") {
          await adminApi.setLessonStatus(lesson.id, "DRAFT");
        }
        await adminApi.deleteLesson(lesson.id);
      }
      const linkedPkg = packages.find((p) => p.slug === `pkg-${course.slug}` || p.slug === course.slug);
      if (linkedPkg) {
        if (linkedPkg.status !== "DRAFT") {
          await adminApi.setPackageStatus(linkedPkg.id, "DRAFT");
        }
        await adminApi.deletePackage(linkedPkg.id).catch(() => {});
      }
      if (course.status !== "DRAFT") {
        await adminApi.setCourseStatus(course.id, "DRAFT");
      }
      await adminApi.deleteCourse(course.id);
      if (selectedCourseId === course.id) {
        setSelectedCourseId(null);
        setCourseLessons([]);
      }
      setNotice(t.common.saved);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  function handleAddChapter() {
    const ch = newChapterInput.trim();
    if (!ch) return;
    setCustomChapters((prev) => (prev.includes(ch) ? prev : [...prev, ch]));
    setSelectedChapter(ch);
    setNewChapterInput("");
  }

  function startEditLesson(lesson: CourseLessonItem) {
    setEditingLessonId(lesson.id);
    setLessonSlug(lesson.slug);
    const nextDrafts: Record<string, TranslationDraft> = {};
    let detectedChapter = "";
    for (const tr of lesson.translations ?? []) {
      const parts = (tr.summary ?? "").split("—").map((s) => s.trim());
      if (!detectedChapter && parts[0]) detectedChapter = parts[0];
      nextDrafts[tr.localeCode] = {
        title: tr.title ?? "",
        summary: parts.slice(1).join(" — "),
      };
    }
    setLessonDrafts(nextDrafts);
    if (detectedChapter) setSelectedChapter(detectedChapter);
  }

  function cancelEditLesson() {
    setEditingLessonId(null);
    setLessonSlug("");
    setLessonDrafts({});
  }

  async function handleSaveLesson(e: FormEvent) {
    e.preventDefault();
    if (!selectedCourseId) return;
    setError(null);
    setNotice(null);

    const chapterPrefix = selectedChapter.trim();
    const translations = LANG_LIST.map((l) => {
      const title = (lessonDrafts[l.code]?.title ?? "").trim();
      const rawSummary = (lessonDrafts[l.code]?.summary ?? "").trim();
      const summary = chapterPrefix
        ? rawSummary
          ? `${chapterPrefix} — ${rawSummary}`
          : chapterPrefix
        : rawSummary || undefined;
      return {
        localeCode: l.code,
        title,
        summary,
      };
    }).filter((item) => item.title.length > 0);

    if (translations.length === 0) {
      setError(isFa ? "لطفاً عنوان جلسه را وارد کنید." : "Please enter a lesson title.");
      return;
    }

    const baseLocale =
      translations.find((tr) => tr.localeCode === lang)?.localeCode || translations[0].localeCode;
    const normalizedSlug = toSafeSlug(lessonSlug || translations[0].title, "lesson");
    const autoDuration = attachMediaId ? mediaDurations[attachMediaId] ?? 0 : 0;

    try {
      if (editingLessonId) {
        const existing = courseLessons.find((l) => l.id === editingLessonId);
        await adminApi.updateLesson(editingLessonId, {
          slug: normalizedSlug,
          baseLocale,
          sortOrder: existing?.sortOrder ?? 1,
          durationSeconds: autoDuration || existing?.durationSeconds || 0,
          translations,
        });
        if (attachMediaId) {
          await adminApi.attachMediaToLesson(editingLessonId, attachMediaId).catch(() => {});
        }
        cancelEditLesson();
      } else {
        const created = await adminApi.createLesson(selectedCourseId, {
          slug: normalizedSlug,
          baseLocale,
          sortOrder: courseLessons.length + 1,
          durationSeconds: autoDuration,
          translations,
        });
        await adminApi.setLessonStatus(created.id, "PUBLISHED").catch(() => {});
        if (attachMediaId) {
          await adminApi.attachMediaToLesson(created.id, attachMediaId).catch(() => {});
        }
        setLessonSlug("");
        setLessonDrafts({});
      }
      setNotice(t.common.saved);
      await loadCourseLessons(selectedCourseId);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleDeleteLesson(lesson: CourseLessonItem) {
    if (!selectedCourseId) return;
    try {
      if (lesson.status !== "DRAFT") {
        await adminApi.setLessonStatus(lesson.id, "DRAFT");
      }
      await adminApi.deleteLesson(lesson.id);
      if (editingLessonId === lesson.id) cancelEditLesson();
      await loadCourseLessons(selectedCourseId);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleDeleteMedia(id: string) {
    if (!window.confirm(t.common.confirmDelete)) return;
    setError(null);
    try {
      await adminApi.deleteMedia(id);
      if (attachMediaId === id) setAttachMediaId("");
      setNotice(t.common.saved);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  function startUploads(fileList: FileList | File[] | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setNotice(null);

    Array.from(fileList).forEach(async (file) => {
      const detectedDuration = await detectFileDuration(file);
      const qId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const entry: UploadQueueItem = {
        id: qId,
        file,
        loaded: 0,
        total: file.size,
        percent: 0,
        status: "uploading",
      };

      setUploadQueue((prev) => [entry, ...prev]);

      adminApi
        .uploadMediaWithProgress(
          file,
          (loaded, total, percent) => {
            setUploadQueue((prev) =>
              prev.map((item) => (item.id === qId ? { ...item, loaded, total, percent } : item))
            );
          },
          (abortFn) => {
            setUploadQueue((prev) =>
              prev.map((item) => (item.id === qId ? { ...item, abort: abortFn } : item))
            );
          }
        )
        .then((uploaded) => {
          if (detectedDuration > 0 && uploaded?.id) {
            setMediaDurations((prev) => ({ ...prev, [uploaded.id]: detectedDuration }));
          }
          setUploadQueue((prev) =>
            prev.map((item) =>
              item.id === qId ? { ...item, percent: 100, loaded: item.total, status: "done" } : item
            )
          );
          void load();
        })
        .catch((err) => {
          const isAbort = err?.code === "ABORTED";
          setUploadQueue((prev) =>
            prev.map((item) =>
              item.id === qId
                ? {
                    ...item,
                    status: isAbort ? "canceled" : "error",
                    error: isAbort ? undefined : err instanceof Error ? err.message : t.common.errorFallback,
                  }
                : item
            )
          );
        });
    });
  }

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) ?? null;
  const activeDraft = drafts[formLocale] ?? { title: "", summary: "" };
  const activeLessonDraft = lessonDrafts[lessonLocale] ?? { title: "", summary: "" };

  const allChapters = useMemo(() => {
    const set = new Set<string>(customChapters);
    for (const lesson of courseLessons) {
      const tr =
        lesson.translations?.find((x) => x.localeCode === lang) || lesson.translations?.[0];
      const ch = tr?.summary?.split("—")[0]?.trim();
      if (ch) set.add(ch);
    }
    return Array.from(set);
  }, [courseLessons, customChapters, lang]);

  const groupedLessons = useMemo(() => {
    const groups = new Map<string, CourseLessonItem[]>();
    for (const ch of customChapters) {
      if (!groups.has(ch)) groups.set(ch, []);
    }
    for (const lesson of courseLessons) {
      const tr =
        lesson.translations?.find((x) => x.localeCode === lang) || lesson.translations?.[0];
      const chapter = tr?.summary?.split("—")[0]?.trim() || (isFa ? "سرفصل عمومی" : "General Chapter");
      const list = groups.get(chapter) ?? [];
      list.push(lesson);
      groups.set(chapter, list);
    }
    return Array.from(groups.entries());
  }, [courseLessons, customChapters, isFa, lang]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          {isFa ? "مدیریت یکپارچه دوره‌ها، سرفصل‌ها و فایل‌ها" : "Unified Courses, Chapters & Media"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          {isFa
            ? "ساخت و ویرایش دوره، تعریف فصل و جلسه با محاسبه خودکار زمان ویدیو و آپلود/حذف چندفایلی."
            : "Create & edit courses, organize chapters & lessons with automatic video duration, and manage files."}
        </p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-xs text-red-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">
          {notice}
        </div>
      )}

      {/* 1. Create or Rename Course */}
      {can("catalog.write") && (
        <form
          onSubmit={handleSaveCourse}
          className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h2 className="text-sm font-bold text-white">
              {editingCourseId
                ? isFa
                  ? "ویرایش نام و مشخصات دوره"
                  : "Edit Course Name & Details"
                : isFa
                  ? "ساخت دوره جدید (همراه با قیمت)"
                  : "Create New Course (with Pricing)"}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {LANG_LIST.map((l) => {
                const hasText = Boolean(drafts[l.code]?.title?.trim());
                const isActive = formLocale === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setFormLocale(l.code)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                      isActive
                        ? "border-[#7FA8D9] bg-[#7FA8D9]/20 text-white"
                        : hasText
                          ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                          : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                    }`}
                  >
                    {l.label} {hasText ? "✓" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                {isFa ? `نام دوره (${formLocale.toUpperCase()})` : `Course Name (${formLocale.toUpperCase()})`}
              </label>
              <input
                type="text"
                value={activeDraft.title}
                onChange={(e) => updateDraft(formLocale, { title: e.target.value })}
                placeholder={isFa ? "مثلاً آموزش جامع هوش مصنوعی" : "AI Cinema Mastery"}
                className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                {isFa ? `توضیح کوتاه (${formLocale.toUpperCase()})` : `Summary (${formLocale.toUpperCase()})`}
              </label>
              <input
                type="text"
                value={activeDraft.summary}
                onChange={(e) => updateDraft(formLocale, { summary: e.target.value })}
                className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                {isFa ? "اسلاگ (اختیاری - انگلیسی)" : "Slug (optional)"}
              </label>
              <input
                type="text"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="ai-cinema-mastery"
                className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
              />
            </div>

            {!editingCourseId && (
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t.catalog.priceLabel}</label>
                <input
                  type="number"
                  min={0}
                  dir="ltr"
                  value={priceToman}
                  onChange={(e) => setPriceToman(e.target.value)}
                  className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
                />
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#F4F1EA] text-[#07080D] text-xs font-semibold hover:bg-[#D6C7B2] transition"
              >
                {editingCourseId ? t.common.save : t.common.create}
              </button>
              {editingCourseId && (
                <button
                  type="button"
                  onClick={cancelEditCourse}
                  className="py-2.5 px-3 rounded-xl border border-white/15 text-xs text-slate-300 hover:bg-white/10"
                >
                  {t.common.cancel}
                </button>
              )}
            </div>
          </div>
        </form>
      )}

      {/* 2. Two-Column Unified Workspace: Courses List + Chapters & Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Courses List */}
        <section className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#0C0E16]/90 overflow-hidden">
          <div className="border-b border-white/10 px-5 py-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              {isFa ? "دوره‌ها (برای مدیریت انتخاب کنید)" : "Courses (Select to Manage)"}
            </h2>
            <span className="text-xs tabular-nums text-slate-400">{courses.length}</span>
          </div>

          {loading ? (
            <div className="h-44 animate-pulse" />
          ) : courses.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">{t.catalog.empty}</div>
          ) : (
            <div className="divide-y divide-white/5">
              {courses.map((course) => {
                const label =
                  course.translations?.find((tr) => tr.localeCode === lang)?.title ||
                  course.translations?.[0]?.title ||
                  course.slug;
                const linkedPkg = packages.find(
                  (p) => p.slug === `pkg-${course.slug}` || p.slug === course.slug
                );
                const isSelected = selectedCourseId === course.id;

                return (
                  <div
                    key={course.id}
                    onClick={() => {
                      setSelectedCourseId(course.id);
                      void loadCourseLessons(course.id);
                    }}
                    className={`p-4 cursor-pointer transition space-y-2.5 ${
                      isSelected ? "bg-[#7FA8D9]/10" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white">{label}</div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5" dir="ltr">
                          {course.slug}
                          {linkedPkg?.priceToman !== undefined
                            ? ` · ${formatToman(linkedPkg.priceToman)}`
                            : ""}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-[#D6C7B2]">
                        {localizeStatus(course.status, lang)}
                      </span>
                    </div>

                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {can("catalog.write") && (
                        <button
                          type="button"
                          onClick={() => startEditCourse(course)}
                          className="px-2.5 py-1 rounded-lg border border-white/12 text-[11px] text-slate-200 hover:bg-white/10"
                        >
                          {isFa ? "ویرایش نام" : "Rename"}
                        </button>
                      )}
                      {can("catalog.publish") && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleCourseStatus(
                              course.id,
                              course.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"
                            )
                          }
                          className="px-2.5 py-1 rounded-lg border border-white/12 text-[11px] text-emerald-300 hover:bg-white/10"
                        >
                          {course.status === "PUBLISHED" ? t.catalog.draft : t.catalog.publish}
                        </button>
                      )}
                      {can("catalog.write") && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCourse(course)}
                          className="px-2.5 py-1 rounded-lg border border-red-400/25 text-[11px] text-red-300 hover:bg-red-500/10"
                        >
                          {t.common.delete}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Chapters & Lessons Manager for Selected Course */}
        <section className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-5 sm:p-6 space-y-5">
          {!selectedCourse ? (
            <div className="py-16 text-center text-xs text-slate-400">
              {isFa
                ? "یک دوره را از لیست انتخاب کنید یا دوره جدید بسازید."
                : "Select a course from the list or create a new one."}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <div className="text-[11px] text-[#7FA8D9]">
                    {isFa ? "فصل‌ها و جلسات دوره" : "Chapters & Lessons"}
                  </div>
                  <h2 className="text-base font-bold text-white">
                    {selectedCourse.translations?.find((tr) => tr.localeCode === lang)?.title ||
                      selectedCourse.translations?.[0]?.title ||
                      selectedCourse.slug}
                  </h2>
                </div>
                <span className="text-xs tabular-nums text-slate-400">
                  {courseLessons.length} {isFa ? "جلسه" : "lessons"}
                </span>
              </div>

              {/* Dedicated Add Chapter Control */}
              {can("catalog.write") && (
                <div className="rounded-2xl border border-white/10 bg-black/25 p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-white">
                    {isFa ? "افزودن فصل جدید" : "Add Chapter"}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newChapterInput}
                      onChange={(e) => setNewChapterInput(e.target.value)}
                      placeholder={isFa ? "مثلاً فصل ۱: مبانی کارگردانی" : "e.g. Chapter 1: Foundations"}
                      className="flex-1 rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddChapter}
                      className="px-4 py-2 rounded-xl border border-[#7FA8D9]/40 bg-[#7FA8D9]/15 text-xs font-semibold text-white hover:bg-[#7FA8D9]/25 transition"
                    >
                      {isFa ? "افزودن فصل" : "Add Chapter"}
                    </button>
                  </div>
                </div>
              )}

              {/* Add / Edit Lesson Form (No Manual Duration!) */}
              {can("catalog.write") && (
                <form onSubmit={handleSaveLesson} className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      {editingLessonId
                        ? isFa
                          ? "ویرایش جلسه"
                          : "Edit Lesson"
                        : isFa
                          ? "افزودن جلسه به فصل"
                          : "Add Lesson to Chapter"}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {LANG_LIST.map((l) => {
                        const hasText = Boolean(lessonDrafts[l.code]?.title?.trim());
                        const isActive = lessonLocale === l.code;
                        return (
                          <button
                            key={l.code}
                            type="button"
                            onClick={() => setLessonLocale(l.code)}
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition ${
                              isActive
                                ? "border-[#7FA8D9] bg-[#7FA8D9]/20 text-white"
                                : hasText
                                  ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                                  : "border-white/10 bg-white/[0.03] text-slate-400"
                            }`}
                          >
                            {l.code.toUpperCase()} {hasText ? "✓" : ""}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isFa ? "انتخاب فصل" : "Select Chapter"}
                      </label>
                      <select
                        value={selectedChapter}
                        onChange={(e) => setSelectedChapter(e.target.value)}
                        className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
                      >
                        <option value="">{isFa ? "سرفصل عمومی" : "General Chapter"}</option>
                        {allChapters.map((ch) => (
                          <option key={ch} value={ch}>
                            {ch}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isFa ? `عنوان جلسه (${lessonLocale.toUpperCase()})` : `Lesson Title (${lessonLocale.toUpperCase()})`}
                      </label>
                      <input
                        type="text"
                        value={activeLessonDraft.title}
                        onChange={(e) => updateLessonDraft(lessonLocale, { title: e.target.value })}
                        placeholder={isFa ? "جلسه اول: معرفی" : "Lesson 1: Intro"}
                        className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isFa ? "اسلاگ جلسه (اختیاری)" : "Lesson Slug (optional)"}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={lessonSlug}
                        onChange={(e) => setLessonSlug(e.target.value)}
                        placeholder="lesson-01"
                        className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isFa ? "فایل ویدیو / محتوا" : "Lesson Media File"}
                      </label>
                      <select
                        value={attachMediaId}
                        onChange={(e) => setAttachMediaId(e.target.value)}
                        className="w-full rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
                      >
                        <option value="">{isFa ? "بدون فایل" : "None"}</option>
                        {media.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.originalFilename}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    {editingLessonId && (
                      <button
                        type="button"
                        onClick={cancelEditLesson}
                        className="py-2 px-4 rounded-xl border border-white/15 text-xs text-slate-300 hover:bg-white/10"
                      >
                        {t.common.cancel}
                      </button>
                    )}
                    <button
                      type="submit"
                      className="py-2.5 px-5 rounded-xl bg-[#F4F1EA] text-[#07080D] text-xs font-semibold hover:bg-[#D6C7B2] transition"
                    >
                      {editingLessonId ? t.common.save : isFa ? "افزودن جلسه" : "Add Lesson"}
                    </button>
                  </div>
                </form>
              )}

              {/* Grouped Chapters & Lessons List */}
              {groupedLessons.length === 0 ? (
                <div className="rounded-2xl border border-white/8 bg-black/20 p-6 text-center text-xs text-slate-400">
                  {isFa ? "هنوز فصل یا جلسه‌ای برای این دوره ثبت نشده است." : "No chapters or lessons added yet."}
                </div>
              ) : (
                <div className="space-y-4">
                  {groupedLessons.map(([chapterTitle, items]) => (
                    <div key={chapterTitle} className="rounded-2xl border border-white/10 bg-black/20 overflow-hidden">
                      <div className="border-b border-white/10 bg-white/[0.03] px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-[#7FA8D9]">
                        <span>{chapterTitle}</span>
                        <span className="text-[11px] text-slate-400">{items.length}</span>
                      </div>
                      {items.length === 0 ? (
                        <div className="p-3.5 text-[11px] text-slate-500">
                          {isFa ? "هنوز جلسه‌ای در این فصل ثبت نشده است." : "No lessons in this chapter yet."}
                        </div>
                      ) : (
                        <div className="divide-y divide-white/5">
                          {items.map((lesson) => (
                            <div
                              key={lesson.id}
                              className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                            >
                              <div>
                                <div className="font-semibold text-white">
                                  {lesson.translations?.find((tr) => tr.localeCode === lang)?.title ||
                                    lesson.translations?.[0]?.title ||
                                    lesson.slug}
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                                  <span>{localizeStatus(lesson.status, lang)}</span>
                                  {lesson.durationSeconds ? (
                                    <span className="font-mono tabular-nums" dir="ltr">
                                      · {formatDuration(lesson.durationSeconds)}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {can("catalog.write") && (
                                  <button
                                    type="button"
                                    onClick={() => startEditLesson(lesson)}
                                    className="px-2.5 py-1 rounded-lg border border-white/15 text-[11px] text-slate-200 hover:bg-white/10"
                                  >
                                    {isFa ? "ویرایش" : "Edit"}
                                  </button>
                                )}
                                {can("catalog.write") && (
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteLesson(lesson)}
                                    className="px-2.5 py-1 rounded-lg border border-red-400/25 text-[11px] text-red-300 hover:bg-red-500/10"
                                  >
                                    {t.common.delete}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* 3. Multi-File Upload & Media Library (with Delete!) */}
      {can("catalog.write") && (
        <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-white">
              {isFa ? "آپلود چندفایلی و مدیریت فایل‌ها" : "Multi-File Upload & Media Library"}
            </h2>
            <span className="text-xs text-slate-400">
              {media.length} {isFa ? "فایل" : "files"}
            </span>
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              startUploads(e.dataTransfer.files);
            }}
            className={`block cursor-pointer rounded-2xl border border-dashed p-6 text-center transition ${
              dragOver
                ? "border-[#7FA8D9] bg-[#7FA8D9]/10"
                : "border-white/15 bg-black/25 hover:border-white/30"
            }`}
          >
            <input
              type="file"
              multiple
              accept="video/mp4,video/webm,audio/mpeg,audio/mp4,application/pdf,image/png,image/jpeg,image/webp"
              onChange={(e) => {
                startUploads(e.target.files);
                e.target.value = "";
              }}
              className="sr-only"
            />
            <div className="text-xs sm:text-sm font-semibold text-white">
              {isFa
                ? "انتخاب یا کشیدن چند فایل همزمان (ویدیو MP4/WebM، صوت، PDF، تصویر)"
                : "Select or drop multiple files (MP4/WebM, Audio, PDF, Image)"}
            </div>
          </label>

          {uploadQueue.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{isFa ? "صف آپلود" : "Upload Queue"}</span>
                <button
                  type="button"
                  onClick={() =>
                    setUploadQueue((prev) => prev.filter((item) => item.status === "uploading"))
                  }
                  className="hover:text-white"
                >
                  {isFa ? "پاک‌کردن تکمیل‌شده‌ها" : "Clear Finished"}
                </button>
              </div>
              {uploadQueue.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-black/30 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-mono text-white truncate" dir="ltr">
                      {item.file.name}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono tabular-nums text-[11px] text-slate-400" dir="ltr">
                        {formatBytes(item.loaded)} / {formatBytes(item.total)} ({item.percent}%)
                      </span>
                      {item.status === "uploading" && item.abort && (
                        <button
                          type="button"
                          onClick={() => item.abort?.()}
                          className="text-[11px] text-red-300 hover:underline"
                        >
                          {isFa ? "لغو" : "Cancel"}
                        </button>
                      )}
                      {item.status === "done" && (
                        <span className="text-[11px] text-emerald-300">
                          {isFa ? "آپلود شد" : "Uploaded"}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-[width] duration-150 ${
                        item.status === "error"
                          ? "bg-red-400"
                          : item.status === "done"
                            ? "bg-emerald-400"
                            : "bg-[#7FA8D9]"
                      }`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                  {item.error && <p className="text-[11px] text-red-300">{item.error}</p>}
                </div>
              ))}
            </div>
          )}

          {media.length > 0 && (
            <div className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-black/20">
              {media.map((m) => (
                <div key={m.id} className="p-3 flex items-center justify-between gap-4 text-xs">
                  <div className="min-w-0">
                    <div className="font-mono text-white truncate" dir="ltr">
                      {m.originalFilename}
                    </div>
                    <div className="text-[11px] text-slate-400" dir="ltr">
                      {m.mimeType} · {formatBytes(Number(m.byteSize))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteMedia(m.id)}
                    className="px-2.5 py-1 rounded-lg border border-red-400/25 text-[11px] text-red-300 hover:bg-red-500/10 shrink-0"
                  >
                    {t.common.delete}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
