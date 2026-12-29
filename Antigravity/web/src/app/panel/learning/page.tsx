"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import LiquidGlassPlayer from "@/components/player/LiquidGlassPlayer";
import { usePanel } from "@/components/panel/PanelProvider";
import { localizeStatusLabel } from "@/lib/localize-status";
import {
  panelApi,
  type EnrollmentPackage,
  type LessonDetail,
} from "@/lib/panel-api";

export default function PanelLearningPage() {
  const { user, lang, t, formatNumber } = usePanel();
  const [enrollments, setEnrollments] = useState<EnrollmentPackage[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedPkg, setSelectedPkg] = useState<EnrollmentPackage | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LessonDetail | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const enr = await panelApi.enrollments(lang);
      const items = enr.items ?? [];
      setEnrollments(items);
      if (items.length > 0 && !selectedPkg) {
        setSelectedPkg(items[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [lang, selectedPkg, t.common.errorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  async function openLesson(lessonId: string) {
    setLoadingLesson(true);
    try {
      const detail = await panelApi.learningLesson(lessonId, lang);
      setSelectedLesson(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoadingLesson(false);
    }
  }

  const filtered = enrollments.filter((item) =>
    item.title.toLowerCase().includes(search.trim().toLowerCase())
  );

  const firstMedia = selectedLesson?.media?.[0];
  const protectedMediaId = firstMedia?.mediaAssetId || firstMedia?.id;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">{t.learning.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.learning.subtitle}</p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.common.searchPlaceholder}
          className="w-full sm:w-64 rounded-2xl bg-white/[0.04] border border-white/12 px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#7FA8D9]/60"
        />
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 flex items-center justify-between gap-4">
          <span className="text-xs text-red-200">{error}</span>
          <button type="button" onClick={() => void load()} className="text-xs font-semibold text-white underline">
            {t.common.retry}
          </button>
        </div>
      )}

      {/* Liquid Glass Non-Downloadable Lesson Player */}
      {selectedLesson && (
        <section className="rounded-3xl border border-white/12 bg-[#0C0E16]/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-[#7FA8D9]">{selectedLesson.course.title}</p>
              <h2 className="text-lg font-bold text-white">{selectedLesson.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedLesson(null)}
              className="rounded-full border border-white/12 px-3 py-1 text-xs text-slate-300 hover:bg-white/10"
            >
              ×
            </button>
          </div>

          <LiquidGlassPlayer
            title={selectedLesson.title}
            protectedMedia={
              protectedMediaId
                ? { lessonId: selectedLesson.id, mediaId: protectedMediaId }
                : undefined
            }
            watermark={user?.email || undefined}
            initialPositionSeconds={selectedLesson.progress.positionSeconds}
            protectedLabel={lang === "fa" ? "پخش محافظت‌شده · بدون دانلود" : "Protected Stream · No Download"}
            noVideoLabel={lang === "fa" ? "هنوز ویدیویی برای این جلسه متصل نشده است." : "No video attached to this lesson yet."}
            onProgress={(pos, completed) => {
              void panelApi.saveLessonProgress(selectedLesson.id, pos, completed).catch(() => {});
            }}
          />
        </section>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-10 text-center space-y-3">
          <h2 className="text-base font-bold text-white">{t.learning.emptyTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">{t.learning.emptyDesc}</p>
          <Link
            href="/panel/catalog"
            className="inline-flex mt-2 px-6 py-2.5 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] transition"
          >
            {t.learning.emptyCta}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((pkg) => {
            const isSelected = selectedPkg?.id === pkg.id;
            return (
              <article
                key={pkg.id}
                className={`rounded-3xl border bg-[#0C0E16]/90 p-6 space-y-4 transition ${
                  isSelected ? "border-[#7FA8D9]/45" : "border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-white">{pkg.title}</h2>
                    {pkg.summary && <p className="text-xs text-slate-400 mt-1 line-clamp-2">{pkg.summary}</p>}
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] bg-white/5 border border-white/10 text-[#D6C7B2]">
                    {localizeStatusLabel(pkg.access.status, lang)}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      {formatNumber(pkg.progress.completedLessons)} / {formatNumber(pkg.progress.totalLessons)}{" "}
                      {t.learning.lessonsLabel}
                    </span>
                    <span className="text-[#7FA8D9] font-semibold">{formatNumber(pkg.progress.percent)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#7FA8D9]"
                      style={{ width: `${pkg.progress.percent}%` }}
                    />
                  </div>
                </div>

                {/* Course Lessons List */}
                {pkg.courses && pkg.courses.length > 0 && (
                  <div className="space-y-2 border-t border-white/10 pt-3">
                    {pkg.courses.map((course) => (
                      <div key={course.id} className="space-y-1.5">
                        <div className="text-xs font-semibold text-slate-300">{course.title}</div>
                        <div className="space-y-1">
                          {course.lessons.map((lesson) => (
                            <button
                              key={lesson.id}
                              type="button"
                              disabled={loadingLesson}
                              onClick={() => {
                                setSelectedPkg(pkg);
                                void openLesson(lesson.id);
                              }}
                              className="flex w-full items-center justify-between rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2 text-start text-xs text-slate-200 transition hover:border-[#7FA8D9]/40 hover:bg-white/[0.05]"
                            >
                              <span className="truncate">{lesson.title}</span>
                              <span className="text-[11px] text-[#7FA8D9] shrink-0 ms-2">
                                {lesson.progress.completed
                                  ? "✓"
                                  : lang === "fa"
                                    ? "پخش"
                                    : "Play"}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
