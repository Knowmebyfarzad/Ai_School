"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { LANG_LIST, type Lang } from "@/data/i18n";
import { usePanel } from "@/components/panel/PanelProvider";
import { panelApi, type SessionRecord } from "@/lib/panel-api";

function formatUserAgent(ua?: string | null): string {
  if (!ua) return "Unknown Device";
  const browser =
    ua.includes("Edg/") ? "Edge" :
    ua.includes("OPR/") || ua.includes("Opera") ? "Opera" :
    ua.includes("Chrome/") ? "Chrome" :
    ua.includes("Firefox/") ? "Firefox" :
    ua.includes("Safari/") ? "Safari" : "Browser";
  const os =
    ua.includes("Windows") ? "Windows" :
    ua.includes("iPhone") || ua.includes("iPad") ? "iOS" :
    ua.includes("Android") ? "Android" :
    ua.includes("Mac OS") ? "macOS" :
    ua.includes("Linux") ? "Linux" : "";
  return os ? `${browser} · ${os}` : browser;
}

export default function PanelAccountPage() {
  const { user, setUser, lang, setLang, t, formatDate, logout } = usePanel();
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [preferredLocale, setPreferredLocale] = useState<string>(user?.preferredLocaleCode ?? lang);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName ?? "");
      if (user.preferredLocaleCode) setPreferredLocale(user.preferredLocaleCode);
    }
  }, [user]);

  const loadSessions = useCallback(async () => {
    setLoadingSessions(true);
    try {
      const list = await panelApi.sessions();
      setSessions(Array.isArray(list) ? list : []);
    } catch {
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await panelApi.updateProfile({
        displayName: displayName.trim() || null,
        preferredLocaleCode: preferredLocale || null,
      });
      setUser(updated);
      if (LANG_LIST.some((l) => l.code === preferredLocale)) {
        setLang(preferredLocale as Lang);
      }
      setNotice(t.common.saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setSavingPassword(true);
    setError(null);
    setNotice(null);
    try {
      await panelApi.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setNotice(t.account.passwordChanged);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleRevoke(id: string) {
    try {
      await panelApi.revokeSession(id);
      await loadSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleLogoutAll() {
    await panelApi.logoutAll();
    await logout();
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t.account.title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.account.subtitle}</p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-xs text-red-200">{error}</div>
      )}
      {notice && (
        <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">{notice}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleProfileSubmit}
          className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-white">{t.account.profileSection}</h2>
          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400">{t.account.displayNameLabel}</label>
            <input
              type="text"
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-2xl bg-black/40 border border-white/12 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#A78BFA]/60"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400">{t.account.preferredLocaleLabel}</label>
            <select
              value={preferredLocale}
              onChange={(e) => setPreferredLocale(e.target.value)}
              className="w-full rounded-2xl bg-black/40 border border-white/12 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#A78BFA]/60"
            >
              {LANG_LIST.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label} ({l.code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="w-full py-3 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] disabled:opacity-60 transition"
          >
            {savingProfile ? t.common.saving : t.common.save}
          </button>
        </form>

        {/* Password Form */}
        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-white">{t.account.securitySection}</h2>
          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400">{t.account.currentPasswordLabel}</label>
            <input
              type="password"
              required
              dir="ltr"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-2xl bg-black/40 border border-white/12 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#A78BFA]/60"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400">{t.account.newPasswordLabel}</label>
            <input
              type="password"
              required
              minLength={8}
              dir="ltr"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-2xl bg-black/40 border border-white/12 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#A78BFA]/60"
            />
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="w-full py-3 rounded-full border border-white/15 bg-white/[0.06] text-white text-xs font-semibold hover:bg-white/12 disabled:opacity-60 transition"
          >
            {savingPassword ? t.common.saving : t.account.changePasswordBtn}
          </button>
        </form>
      </div>

      {/* Active Sessions */}
      <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-white">{t.account.sessionsSection}</h2>
          <button
            type="button"
            onClick={() => void handleLogoutAll()}
            className="text-xs text-red-300 hover:underline"
          >
            {t.account.logoutAllBtn}
          </button>
        </div>

        {loadingSessions ? (
          <div className="h-20 rounded-2xl bg-white/[0.03] animate-pulse" />
        ) : sessions.length === 0 ? (
          <p className="text-xs text-slate-400">{t.account.sessionsEmpty}</p>
        ) : (
          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl bg-black/30 border border-white/8 p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-white truncate">
                    {formatUserAgent(s.userAgentSummary)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {s.ipSummary || "—"} • {formatDate(s.createdAt)}
                  </div>
                </div>
                {s.current ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] bg-emerald-500/15 text-emerald-300 shrink-0">
                    {t.account.currentSessionBadge}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleRevoke(s.id)}
                    className="px-3 py-1.5 rounded-full border border-white/12 text-[11px] text-slate-300 hover:text-red-300 hover:border-red-400/40 transition shrink-0"
                  >
                    {t.account.revokeSession}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
