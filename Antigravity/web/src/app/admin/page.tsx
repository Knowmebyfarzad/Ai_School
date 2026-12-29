"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminProvider";
import { adminApi, type AuditLogItem, type SalesReportResponse } from "@/lib/admin-api";

export default function AdminOverviewPage() {
  const { can, t, formatNumber, formatDate, formatToman } = useAdmin();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({ users: 0, packages: 0, courses: 0, orders: 0, revenue: 0 as string | number });
  const [salesPoints, setSalesPoints] = useState<Array<{ date: string; orders: number; revenueToman: number }>>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [health, setHealth] = useState({
    api: "—",
    db: "—",
    payments: "—",
    spotPlayer: "—",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        healthRes,
        usersRes,
        packagesRes,
        coursesRes,
        salesRes,
        auditRes,
        payRes,
        spRes,
      ] = await Promise.all([
        adminApi.healthReady().catch(() => null),
        can("users.read") ? adminApi.users({ page: 1, pageSize: 1 }).catch(() => ({ total: 0 })) : Promise.resolve({ total: 0 }),
        can("catalog.read") ? adminApi.packages().catch(() => []) : Promise.resolve([]),
        can("catalog.read") ? adminApi.courses().catch(() => []) : Promise.resolve([]),
        can("orders.read") ? adminApi.salesReport().catch(() => null) : Promise.resolve(null),
        can("audit.read") ? adminApi.auditLogs({ page: 1, pageSize: 6 }).catch(() => ({ items: [] })) : Promise.resolve({ items: [] }),
        can("payments.read") ? adminApi.paymentProvider().catch(() => null) : Promise.resolve(null),
        can("payments.read") ? adminApi.spotPlayerProvider().catch(() => null) : Promise.resolve(null),
      ]);

      const sales = salesRes as SalesReportResponse | null;
      const totalOrders = sales?.summary?.totalOrders ?? sales?.totalOrders ?? 0;
      const revenue = sales?.summary?.netRevenueToman ?? sales?.summary?.grossRevenueToman ?? sales?.netRevenueToman ?? sales?.grossRevenueToman ?? 0;

      setStats({
        users: usersRes.total ?? 0,
        packages: Array.isArray(packagesRes) ? packagesRes.length : 0,
        courses: Array.isArray(coursesRes) ? coursesRes.length : 0,
        orders: totalOrders,
        revenue,
      });

      const rawDaily = sales?.daily ?? sales?.byDay ?? [];
      setSalesPoints(
        rawDaily.map((d) => ({
          date: d.date,
          orders: Number(d.orders ?? 0),
          revenueToman: Number(d.revenueToman ?? 0),
        }))
      );

      setAuditLogs(auditRes.items ?? []);
      setHealth({
        api: healthRes?.status ?? "offline",
        db: healthRes?.dependencies?.database ?? "unknown",
        payments: payRes?.providerCode ?? "—",
        spotPlayer: spRes?.providerCode ?? "—",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [can, t.common.errorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white/[0.03] border border-white/10 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
          <div className="h-72 rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
        </div>
      </div>
    );
  }

  const maxRev = Math.max(1, ...salesPoints.map((p) => p.revenueToman));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t.overview.title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.overview.subtitle}</p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 flex items-center justify-between">
          <span className="text-xs text-red-200">{error}</span>
          <button type="button" onClick={() => void load()} className="text-xs font-semibold text-white underline">
            {t.common.retry}
          </button>
        </div>
      )}

      {/* A. Key Real KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {[
          { label: t.overview.kpi.totalUsers, value: formatNumber(stats.users), color: "text-[#A78BFA]" },
          { label: t.overview.kpi.totalPackages, value: formatNumber(stats.packages), color: "text-white" },
          { label: t.overview.kpi.totalCourses, value: formatNumber(stats.courses), color: "text-white" },
          { label: t.overview.kpi.totalOrders, value: formatNumber(stats.orders), color: "text-[#D6C7B2]" },
          { label: t.overview.kpi.paidRevenue, value: formatToman(stats.revenue), color: "text-emerald-300" },
        ].map((kpi, idx) => (
          <div
            key={kpi.label}
            className="anim-up rounded-2xl border border-white/10 bg-[#0C0E16]/90 p-4 sm:p-5 hover:border-white/20 transition"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="text-xs text-slate-400 mb-2">{kpi.label}</div>
            <div className={`text-xl sm:text-2xl font-bold tracking-tight ${kpi.color}`}>{kpi.value}</div>
          </div>
        ))}
      </section>

      {/* B. Sales Chart + D. Quick Actions & E. Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">{t.overview.chartTitle}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.overview.chartSubtitle}</p>
          </div>
          {salesPoints.length === 0 ? (
            <div className="h-52 rounded-2xl bg-black/30 border border-white/8 flex items-center justify-center text-xs text-slate-400 px-4 text-center">
              {t.overview.chartEmpty}
            </div>
          ) : (
            <div className="h-52 flex items-end gap-2 pt-4">
              {salesPoints.map((pt) => {
                const heightPct = Math.max(8, Math.round((pt.revenueToman / maxRev) * 100));
                return (
                  <div key={pt.date} className="flex-1 flex flex-col items-center gap-1.5 group">
                    <div
                      title={`${pt.date}: ${formatToman(pt.revenueToman)}`}
                      className="w-full rounded-t-lg bg-gradient-to-t from-[#8B5CF6]/50 to-[#D6C7B2]/85 transition-all group-hover:opacity-100 opacity-85"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] text-slate-500 truncate max-w-full">{pt.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="space-y-6">
          {/* Quick Actions */}
          <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-3">
            <h2 className="text-base font-bold text-white">{t.overview.quickActionsTitle}</h2>
            <div className="grid grid-cols-1 gap-2">
              {can("users.read") && (
                <Link href="/admin/users" className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition">
                  {t.overview.quickActions.manageUsers}
                </Link>
              )}
              {can("catalog.read") && (
                <Link href="/admin/catalog" className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition">
                  {t.overview.quickActions.createPackage}
                </Link>
              )}
              {can("orders.read") && (
                <Link href="/admin/orders" className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition">
                  {t.overview.quickActions.viewOrders}
                </Link>
              )}
              {(can("audit.read") || can("settings.manage")) && (
                <Link href="/admin/system" className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition">
                  {t.overview.quickActions.systemAudit}
                </Link>
              )}
            </div>
          </section>

          {/* System Health */}
          <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-3">
            <h2 className="text-base font-bold text-white">{t.overview.healthTitle}</h2>
            <div className="space-y-2 text-xs">
              {[
                { label: t.overview.healthApi, val: health.api },
                { label: t.overview.healthDb, val: health.db },
                { label: t.overview.healthPayments, val: health.payments },
                { label: t.overview.healthSpotPlayer, val: health.spotPlayer },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1 border-b border-white/5 last:border-0">
                  <span className="text-slate-400">{row.label}</span>
                  <span className="font-mono text-[#D6C7B2]">{row.val}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* C. Audit Timeline */}
      <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">{t.overview.timelineTitle}</h2>
          {can("audit.read") && (
            <Link href="/admin/system" className="text-xs text-[#A78BFA] hover:underline">
              {t.overview.quickActions.systemAudit}
            </Link>
          )}
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-400">{t.overview.timelineEmpty}</p>
        ) : (
          <div className="space-y-2.5">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-2xl bg-black/30 border border-white/8 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#A78BFA]" />
                  <span className="font-mono text-white">{log.action}</span>
                  {log.resourceType && <span className="text-slate-400">({log.resourceType})</span>}
                </div>
                <div className="flex items-center gap-3 text-slate-400">
                  <span>{log.outcome}</span>
                  <span>{formatDate(log.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
