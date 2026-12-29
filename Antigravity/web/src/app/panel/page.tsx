"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePanel } from "@/components/panel/PanelProvider";
import { formatOrderCode, localizeStatusLabel } from "@/lib/localize-status";
import { panelApi, type DashboardPayload } from "@/lib/panel-api";

export default function PanelOverviewPage() {
  const { user, lang, t, formatNumber, formatDate, formatToman } = usePanel();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const dash = await panelApi.dashboard(lang);
      setData(dash);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [lang, t.common.errorFallback]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-36 rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white/[0.03] border border-white/10 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-56 rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
          <div className="h-56 rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-3xl border border-red-400/25 bg-red-500/10 p-8 text-center space-y-4">
        <p className="text-sm text-red-200">{error || t.common.errorFallback}</p>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="px-5 py-2.5 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] transition"
        >
          {t.common.retry}
        </button>
      </div>
    );
  }

  const profile = data.profile ?? user!;
  const counts = data.counts;
  const totalLessons = counts.accessibleLessons || 0;
  const completedLessons = counts.completedLessons || 0;
  const remainingLessons = Math.max(0, totalLessons - completedLessons);
  const progressPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  // Real profile completion calculation
  const profileChecks = [
    { label: t.overview.profileFields.emailVerified, done: profile.status === "ACTIVE" },
    { label: t.overview.profileFields.displayName, done: Boolean(profile.displayName?.trim()) },
    { label: t.overview.profileFields.preferredLocale, done: Boolean(profile.preferredLocaleCode) },
  ];
  const profilePct = Math.round((profileChecks.filter((c) => c.done).length / profileChecks.length) * 100);

  // Smart real Next Step suggestion
  const nextStep =
    profilePct < 100
      ? {
          text: t.overview.nextStepCompleteProfile,
          cta: t.overview.nextStepCompleteProfileCta,
          href: "/panel/account",
        }
      : data.continueLearning
        ? {
            text: t.overview.nextStepResumeLesson,
            cta: t.overview.nextStepResumeLessonCta,
            href: "/panel/learning",
          }
        : {
            text: t.overview.nextStepExploreCatalog,
            cta: t.overview.nextStepExploreCatalogCta,
            href: "/panel/catalog",
          };

  const displayName = profile.displayName?.trim() || profile.email;

  return (
    <div className="space-y-6">
      {/* A. Welcome Header */}
      <section className="anim-up relative rounded-3xl border border-white/12 bg-gradient-to-br from-[#131522] via-[#0C0E16] to-[#08090E] p-6 sm:p-8 overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 end-0 w-72 h-72 rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.55), transparent 70%)" }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 text-xs text-[#D6C7B2]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7FA8D9]" />
                <span>{formatDate(new Date())}</span>
              </span>
              <Link
                href="/panel/orders"
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  (data.subscription?.active ?? counts.activeEnrollments > 0)
                    ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-400/30 bg-amber-500/10 text-amber-300"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    (data.subscription?.active ?? counts.activeEnrollments > 0)
                      ? "bg-emerald-400"
                      : "bg-amber-400"
                  }`}
                />
                <span>
                  {lang === "fa"
                    ? (data.subscription?.active ?? counts.activeEnrollments > 0)
                      ? "اشتراک فعال"
                      : "اشتراک غیرفعال"
                    : (data.subscription?.active ?? counts.activeEnrollments > 0)
                      ? "Subscription Active"
                      : "Subscription Inactive"}
                </span>
              </Link>
            </div>
            <h1 className="text-xl sm:text-3xl font-bold text-white tracking-tight">
              {t.overview.greetingPrefix} {displayName} — {t.overview.greetingQuestion}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              {t.overview.greetingSub}
            </p>
          </div>
          <Link
            href="/panel/learning"
            className="shrink-0 self-start sm:self-auto px-5 py-2.5 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] transition btn-glow"
          >
            {t.overview.focusCta}
          </Link>
        </div>
      </section>

      {/* D. Personal Real Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: t.overview.stats.activeCourses, value: formatNumber(counts.activeEnrollments), accent: "text-[#A78BFA]" },
          { label: t.overview.stats.completedLessons, value: `${formatNumber(completedLessons)} / ${formatNumber(totalLessons)}`, accent: "text-[#D6C7B2]" },
          { label: t.overview.stats.ordersCount, value: formatNumber(counts.orders), accent: "text-white" },
        ].map((stat, idx) => (
          <div
            key={stat.label}
            className="anim-up rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5 hover:border-white/20 transition"
            style={{ animationDelay: `${idx * 60}ms` }}
          >
            <div className="text-xs text-slate-400 mb-2">{stat.label}</div>
            <div className={`text-2xl sm:text-3xl font-bold tracking-tight ${stat.accent}`}>
              {stat.value}
            </div>
          </div>
        ))}
      </section>

      {/* B & C. Today's Focus + Continue Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* B. Today's Focus */}
        <section className="anim-up rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-white">{t.overview.focusTitle}</h2>
            <span className="text-xs font-semibold text-[#A78BFA]">{formatNumber(progressPct)}%</span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#D6C7B2] transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl bg-black/30 border border-white/8 p-3.5">
              <div className="text-lg font-bold text-white">{formatNumber(completedLessons)}</div>
              <div className="text-xs text-slate-400 mt-0.5">{t.overview.focusCompleted}</div>
            </div>
            <div className="rounded-2xl bg-black/30 border border-white/8 p-3.5">
              <div className="text-lg font-bold text-white">{formatNumber(remainingLessons)}</div>
              <div className="text-xs text-slate-400 mt-0.5">{t.overview.focusRemaining}</div>
            </div>
          </div>

          <div className="text-xs text-slate-400 flex items-center justify-between pt-1">
            <span>{t.overview.focusProgressLabel}</span>
            <Link href="/panel/learning" className="text-[#D6C7B2] hover:underline font-medium">
              {t.overview.focusCta}
            </Link>
          </div>
        </section>

        {/* C. Continue Activity */}
        <section className="anim-up rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white mb-4">{t.overview.continueTitle}</h2>
            {data.continueLearning ? (
              <div className="rounded-2xl bg-white/[0.03] border border-[#8B5CF6]/25 p-4 space-y-2">
                <div className="text-sm font-semibold text-white">{data.continueLearning.title}</div>
                <div className="text-xs text-slate-400">
                  {formatDate(data.continueLearning.lastViewedAt)}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-black/30 border border-white/8 p-5 space-y-1.5">
                <div className="text-sm font-semibold text-slate-200">{t.overview.continueEmptyTitle}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{t.overview.continueEmptyDesc}</p>
              </div>
            )}
          </div>

          <Link
            href={data.continueLearning ? "/panel/learning" : "/panel/catalog"}
            className="inline-flex items-center justify-center w-full py-3 rounded-full bg-white/[0.06] border border-white/15 text-xs sm:text-sm font-semibold text-white hover:bg-white/12 transition"
          >
            {data.continueLearning ? t.overview.continueResumeBtn : t.overview.continueBrowseBtn}
          </Link>
        </section>
      </div>

      {/* E, F, G. Profile Completion + Recent Activity + Next Step */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* E. Profile Completion */}
        <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">{t.overview.profileTitle}</h2>
            <span className="text-xs font-bold text-[#D6C7B2]">{formatNumber(profilePct)}%</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">{t.overview.profileDesc}</p>
          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#D6C7B2] transition-all duration-700"
              style={{ width: `${profilePct}%` }}
            />
          </div>
          <ul className="space-y-2 pt-1">
            {profileChecks.map((item) => (
              <li key={item.label} className="flex items-center justify-between text-xs">
                <span className={item.done ? "text-slate-200" : "text-slate-500"}>{item.label}</span>
                <span className={item.done ? "text-emerald-400" : "text-slate-600"}>
                  {item.done ? "✓" : "○"}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/panel/account"
            className="block text-center w-full py-2.5 rounded-full border border-white/15 text-xs font-medium text-white hover:bg-white/10 transition"
          >
            {t.overview.profileCompleteCta}
          </Link>
        </section>

        {/* F. Recent Activity / Orders */}
        <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">{t.overview.recentTitle}</h2>
            <Link href="/panel/orders" className="text-xs text-[#A78BFA] hover:underline">
              {t.common.viewAll}
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <div className="rounded-2xl bg-black/30 border border-white/8 p-5 text-xs text-slate-400 leading-relaxed">
              {t.overview.recentEmpty}
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-black/30 border border-white/8 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-white truncate" dir="ltr" title={order.orderNumber || order.id}>
                      {formatOrderCode(order.orderNumber, order.id)}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{formatDate(order.createdAt)}</div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="text-xs font-semibold text-[#D6C7B2]">{formatToman(order.totalToman)}</div>
                    <div className="text-[10px] text-slate-400">{localizeStatusLabel(order.status, lang)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* G. Next Step Suggestion */}
        <section className="rounded-3xl border border-[#8B5CF6]/25 bg-gradient-to-br from-[#8B5CF6]/12 via-[#0C0E16] to-[#08090E] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <span className="inline-flex px-2.5 py-1 rounded-full bg-[#8B5CF6]/20 text-[11px] font-semibold text-[#C4B5FD]">
              {t.overview.nextStepTitle}
            </span>
            <p className="text-sm text-slate-200 leading-relaxed">{nextStep.text}</p>
          </div>
          <Link
            href={nextStep.href}
            className="inline-flex items-center justify-center w-full py-3 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] transition btn-glow"
          >
            {nextStep.cta}
          </Link>
        </section>
      </div>
    </div>
  );
}
