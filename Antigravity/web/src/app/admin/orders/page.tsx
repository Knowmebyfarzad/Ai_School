"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { formatOrderCode, localizeStatusLabel } from "@/lib/localize-status";
import { adminApi, type AdminOrderItem } from "@/lib/admin-api";

export default function AdminOrdersPage() {
  const { can, lang, t, formatDate, formatToman, formatNumber } = useAdmin();
  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const ord = await adminApi.orders({ page, pageSize: 15, search: search.trim() || undefined });
      setOrders(ord.items ?? []);
      setTotal(ord.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [page, search, t.common.errorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleReconcile() {
    setNotice(null);
    setError(null);
    try {
      await adminApi.reconcilePendingPayments();
      setNotice(t.orders.reconcileDone);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleProcessQueue() {
    try {
      await adminApi.processLicenseJobs();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">{t.orders.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.orders.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={adminApi.salesCsvUrl()}
            className="px-4 py-2 rounded-full border border-white/15 text-xs font-medium text-white hover:bg-white/10 transition"
          >
            {t.orders.exportCsv}
          </a>
          {can("payments.reconcile") && (
            <button
              type="button"
              onClick={() => void handleReconcile()}
              className="px-4 py-2 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] transition"
            >
              {t.orders.reconcilePending}
            </button>
          )}
        </div>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => {
          setPage(1);
          setSearch(e.target.value);
        }}
        placeholder={t.common.search}
        className="w-full sm:w-80 rounded-2xl bg-white/[0.04] border border-white/12 px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#A78BFA]/60"
      />

      {error && <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-xs text-red-200">{error}</div>}
      {notice && <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">{notice}</div>}

      <div className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 overflow-hidden">
        {loading ? (
          <div className="h-48 animate-pulse" />
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">{t.orders.empty}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-start">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colOrder}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colCustomer}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colStatus}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colTotal}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colDate}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-white/5 last:border-0">
                    <td className="py-3 px-4 font-mono text-xs text-white" dir="ltr" title={o.orderNumber || o.id}>
                      {formatOrderCode(o.orderNumber, o.id)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300">{o.user?.displayName || o.user?.emailDisplay || o.user?.email || "—"}</td>
                    <td className="py-3 px-4 text-xs text-[#D6C7B2]">{localizeStatusLabel(o.status, lang)}</td>
                    <td className="py-3 px-4 text-xs font-semibold text-white">{formatToman(o.totalToman)}</td>
                    <td className="py-3 px-4 text-xs text-slate-400">{formatDate(o.createdAt)}</td>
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
      </div>
    </div>
  );
}
