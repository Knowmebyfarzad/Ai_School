"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { adminApi, type AuditLogItem } from "@/lib/admin-api";

export default function AdminSystemPage() {
  const { can, t, formatDate, formatNumber } = useAdmin();
  const [locales, setLocales] = useState<Array<{ code: string; displayName: string; nativeName: string; direction: "LTR" | "RTL"; isEnabled: boolean; isDefault: boolean }>>([]);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [outcome, setOutcome] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [loc, aud] = await Promise.all([
        can("settings.manage") ? adminApi.locales().catch(() => []) : Promise.resolve([]),
        can("audit.read") ? adminApi.auditLogs({ page, pageSize: 15, outcome: outcome || undefined }).catch(() => ({ items: [], total: 0 })) : Promise.resolve({ items: [], total: 0 }),
      ]);
      setLocales(Array.isArray(loc) ? loc : []);
      setLogs(aud.items ?? []);
      setTotal(aud.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [can, outcome, page, t.common.errorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleToggleLocale(code: string, current: boolean) {
    try {
      await adminApi.toggleLocale(code, !current);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t.system.title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.system.subtitle}</p>
      </div>

      {error && <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-xs text-red-200">{error}</div>}

      {/* Platform Locales */}
      {can("settings.manage") && (
        <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-4">
          <h2 className="text-base font-bold text-white">{t.system.localesTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {locales.map((loc) => (
              <div key={loc.code} className="rounded-2xl bg-black/30 border border-white/8 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{loc.nativeName}</div>
                  <div className="text-[11px] font-mono text-slate-400">{loc.code.toUpperCase()} • {loc.direction}</div>
                </div>
                <button
                  type="button"
                  disabled={loc.isDefault}
                  onClick={() => void handleToggleLocale(loc.code, loc.isEnabled)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition disabled:opacity-50 ${
                    loc.isEnabled ? "bg-emerald-500/15 text-emerald-300" : "bg-white/5 text-slate-400"
                  }`}
                >
                  {loc.isEnabled ? t.system.enabled : t.system.disabled}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Audit Logs */}
      {can("audit.read") && (
        <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 overflow-hidden">
          <div className="p-5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">{t.system.auditTitle}</h2>
            <select
              value={outcome}
              onChange={(e) => {
                setPage(1);
                setOutcome(e.target.value);
              }}
              className="rounded-xl bg-black/40 border border-white/12 px-3 py-1.5 text-xs text-white"
            >
              <option value="">{t.system.auditOutcomeAll}</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="FAILED">FAILED</option>
              <option value="DENIED">DENIED</option>
            </select>
          </div>
          {loading ? (
            <div className="h-44 animate-pulse" />
          ) : logs.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">{t.system.emptyAudit}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="py-3 px-4 font-medium text-start">{t.system.colAction}</th>
                    <th className="py-3 px-4 font-medium text-start">{t.system.colResource}</th>
                    <th className="py-3 px-4 font-medium text-start">{t.system.colActor}</th>
                    <th className="py-3 px-4 font-medium text-start">{t.system.colOutcome}</th>
                    <th className="py-3 px-4 font-medium text-start">{t.system.colTime}</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l) => (
                    <tr key={l.id} className="border-b border-white/5 last:border-0">
                      <td className="py-3 px-4 font-mono text-white">{l.action}</td>
                      <td className="py-3 px-4 text-slate-300">{l.resourceType || "—"}</td>
                      <td className="py-3 px-4 text-slate-400">{l.actor?.emailDisplay || l.actorUserId || "—"}</td>
                      <td className="py-3 px-4 text-[#D6C7B2]">{l.outcome}</td>
                      <td className="py-3 px-4 text-slate-400">{formatDate(l.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span>{t.common.page} {formatNumber(page)} ({formatNumber(total)})</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded-lg border border-white/12 disabled:opacity-40">{t.common.previous}</button>
              <button type="button" disabled={page * 15 >= total} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded-lg border border-white/12 disabled:opacity-40">{t.common.next}</button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
