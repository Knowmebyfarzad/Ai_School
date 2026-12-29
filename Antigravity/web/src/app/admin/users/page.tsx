"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { adminApi, type AdminUserDetail, type AdminUserItem } from "@/lib/admin-api";

export default function AdminUsersPage() {
  const { can, t, formatDate, formatNumber } = useAdmin();
  const [items, setItems] = useState<AdminUserItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<AdminUserDetail | null>(null);
  const [sessions, setSessions] = useState<Array<{ id: string; ipSummary?: string | null; userAgentSummary?: string | null; createdAt: string }>>([]);
  const [events, setEvents] = useState<Array<{ id: string; eventType: string; outcome: string; createdAt: string }>>([]);
  const [roleCode, setRoleCode] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.users({
        page,
        pageSize: 15,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
      });
      setItems(res.items ?? []);
      setTotal(res.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, t.common.errorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  async function inspectUser(id: string) {
    try {
      const [detail, sess, ev] = await Promise.all([
        adminApi.userDetail(id),
        can("sessions.read") ? adminApi.userSessions(id).catch(() => []) : Promise.resolve([]),
        can("audit.read") ? adminApi.userSecurityEvents(id).catch(() => ({ items: [] })) : Promise.resolve({ items: [] }),
      ]);
      setSelected(detail);
      setSessions(Array.isArray(sess) ? sess : []);
      setEvents(ev.items ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function toggleStatus(u: AdminUserItem) {
    const next = u.status === "DISABLED" ? "ACTIVE" : "DISABLED";
    try {
      await adminApi.setUserStatus(u.id, next);
      await load();
      if (selected?.id === u.id) await inspectUser(u.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleAssignRole(e: FormEvent) {
    e.preventDefault();
    if (!selected || !roleCode.trim()) return;
    try {
      await adminApi.assignUserRole(selected.id, roleCode.trim());
      setRoleCode("");
      await inspectUser(selected.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleRemoveRole(code: string) {
    if (!selected) return;
    try {
      await adminApi.removeUserRole(selected.id, code);
      await inspectUser(selected.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleRevokeSession(sessionId: string) {
    if (!selected) return;
    try {
      await adminApi.revokeUserSession(selected.id, sessionId);
      await inspectUser(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t.users.title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.users.subtitle}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder={t.common.search}
          className="flex-1 rounded-2xl bg-white/[0.04] border border-white/12 px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#A78BFA]/60"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-2xl bg-[#0C0E16] border border-white/12 px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#A78BFA]/60"
        >
          <option value="">{t.common.all}</option>
          <option value="ACTIVE">{t.users.statusActive}</option>
          <option value="PENDING_VERIFICATION">{t.users.statusPending}</option>
          <option value="DISABLED">{t.users.statusDisabled}</option>
        </select>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-xs text-red-200">{error}</div>
      )}

      {/* Users Table */}
      <div className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 overflow-hidden">
        {loading ? (
          <div className="h-56 animate-pulse" />
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">{t.users.empty}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-start">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-3.5 px-4 font-medium text-start">{t.users.colUser}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.users.colEmail}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.users.colRoles}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.users.colStatus}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.users.colCreated}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.users.colActions}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-semibold text-white">{u.displayName || "—"}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-300" dir="ltr">{u.email}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {(u.roles ?? []).map((r) => (
                          <span key={r} className="px-2 py-0.5 rounded-full text-[10px] bg-[#8B5CF6]/20 text-[#C4B5FD]">
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-white/5 border border-white/10 text-[#D6C7B2]">
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400">{formatDate(u.createdAt)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void inspectUser(u.id)}
                          className="px-2.5 py-1 rounded-lg border border-white/12 text-[11px] text-slate-200 hover:bg-white/10 transition"
                        >
                          {t.users.detailsBtn}
                        </button>
                        {can("users.status.manage") && (
                          <button
                            type="button"
                            onClick={() => void toggleStatus(u)}
                            className="px-2.5 py-1 rounded-lg border border-white/12 text-[11px] text-[#D6C7B2] hover:bg-white/10 transition"
                          >
                            {u.status === "DISABLED" ? t.users.enableBtn : t.users.disableBtn}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>
            {t.common.page} {formatNumber(page)} ({formatNumber(total)})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg border border-white/12 disabled:opacity-40"
            >
              {t.common.previous}
            </button>
            <button
              type="button"
              disabled={page * 15 >= total}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded-lg border border-white/12 disabled:opacity-40"
            >
              {t.common.next}
            </button>
          </div>
        </div>
      </div>

      {/* Selected User Inspector */}
      {selected && (
        <section className="anim-up rounded-3xl border border-[#8B5CF6]/30 bg-[#0C0E16]/95 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">{selected.displayName || selected.email}</h2>
              <p className="text-xs font-mono text-slate-400" dir="ltr">{selected.email}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="px-3 py-1 rounded-full border border-white/15 text-xs text-slate-300"
            >
              {t.common.cancel}
            </button>
          </div>

          {/* Roles */}
          {can("roles.manage") && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {selected.roles.map((r) => (
                  <span key={r} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8B5CF6]/20 text-xs text-[#C4B5FD]">
                    <span>{r}</span>
                    <button type="button" onClick={() => void handleRemoveRole(r)} className="hover:text-white">
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <form onSubmit={handleAssignRole} className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value)}
                  placeholder={t.users.assignRolePlaceholder}
                  className="flex-1 rounded-xl bg-black/40 border border-white/12 px-3 py-2 text-xs text-white"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#D6C7B2] text-[#090B11] text-xs font-semibold">
                  {t.users.assignRoleBtn}
                </button>
              </form>
            </div>
          )}

          {/* Sessions + Security Events */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-white">{t.users.sessionsTitle}</h3>
              {sessions.length === 0 ? (
                <p className="text-xs text-slate-400">{t.common.empty}</p>
              ) : (
                sessions.map((s) => (
                  <div key={s.id} className="rounded-xl bg-black/30 border border-white/8 p-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="text-slate-200 truncate" dir="ltr">{s.userAgentSummary || s.id}</div>
                      <div className="text-[11px] text-slate-400">{s.ipSummary || "—"} • {formatDate(s.createdAt)}</div>
                    </div>
                    {can("sessions.revoke") && (
                      <button
                        type="button"
                        onClick={() => void handleRevokeSession(s.id)}
                        className="text-red-300 hover:underline shrink-0"
                      >
                        {t.users.revokeSession}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-white">{t.users.eventsTitle}</h3>
              {events.length === 0 ? (
                <p className="text-xs text-slate-400">{t.common.empty}</p>
              ) : (
                events.slice(0, 6).map((ev) => (
                  <div key={ev.id} className="rounded-xl bg-black/30 border border-white/8 p-3 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-200">{ev.eventType}</span>
                    <span className="text-slate-400">{ev.outcome} • {formatDate(ev.createdAt)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
