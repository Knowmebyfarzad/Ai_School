"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiBase, destination, useSession, type Session } from "../../session";

type Mode = "login" | "register" | "verify" | "forgot" | "reset";
type Envelope<T> = { data: T };

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const { session, loading, setSession } = useSession();
  const router = useRouter();
  const locale = useParams().locale === "fa" ? "fa" : "en";
  useEffect(() => {
    if (session) router.replace(destination(session.user, locale));
  }, [session, locale, router]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const title = mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : mode === "verify" ? "Verify your email" : mode === "forgot" ? "Recover your password" : "Set a new password";

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const body = mode === "login" ? { email, password } : mode === "register" ? { email, password, displayName } : mode === "verify" ? { token } : mode === "forgot" ? { email } : { token, newPassword: password };
      const path = mode === "login" ? "/auth/login" : mode === "register" ? "/auth/register" : mode === "verify" ? "/auth/verify-email" : mode === "forgot" ? "/auth/forgot-password" : "/auth/reset-password";
      const response = await fetch(`${apiBase}${path}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json() as Envelope<Session> | { error: { message: string } };
      if ("error" in result) throw new Error(result.error.message);
      if (mode === "login") setSession(result.data);
      else if (mode === "register") setMessage("Account created. Check your email for the verification link, then sign in.");
      else if (mode === "verify") setMessage("Email verified. You can now sign in.");
      else if (mode === "forgot") setMessage("If the account exists, recovery instructions have been sent.");
      else setMessage("Password updated. You can now sign in.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "The request could not be completed."); }
    finally { setBusy(false); }
  }

  if (loading || session) return <main className="auth-shell">…</main>;

  const fa = locale === "fa";
  const labels = {
    login: "ورود", register: "ثبت‌نام", forgot: "بازیابی رمز عبور",
    verify: "تأیید ایمیل", reset: "تعیین رمز جدید",
  };
  function changeMode(next: Mode) {
    setMode(next);
    setPassword("");
    setToken("");
    setMessage("");
    setError("");
  }

  return <main className="auth-shell" lang={locale} dir={fa ? "rtl" : "ltr"}>
    <section className="auth-card"><p className="brand">Amirreza Vision</p><h1>{fa ? labels[mode] : title}</h1>
      <nav className="mode-tabs">
          <button className={mode === "login" ? "selected" : ""} onClick={() => changeMode("login")}>{fa ? "ورود" : "Sign in"}</button>
          <button className={mode === "register" ? "selected" : ""} onClick={() => changeMode("register")}>{fa ? "ثبت‌نام" : "Register"}</button>
          <button className={mode === "forgot" ? "selected" : ""} onClick={() => changeMode("forgot")}>{fa ? "بازیابی رمز" : "Forgot password"}</button></nav>
      <form onSubmit={submit} className="stack">{(mode === "login" || mode === "register" || mode === "forgot") && <label>{fa ? "ایمیل" : "Email"}<input type="email" dir="ltr" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>}
          {mode === "register" && <label>{fa ? "نام" : "Display name"}<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={120} /></label>}
          {(mode === "login" || mode === "register" || mode === "reset") && <label>{fa ? "رمز عبور" : "Password"}<input type="password" dir="ltr" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "login" ? 1 : 8} required /></label>}
          {(mode === "verify" || mode === "reset") && <label>{fa ? "کد یک‌بارمصرف" : "One-time token"}<input value={token} onChange={(event) => setToken(event.target.value)} minLength={32} required /></label>}
          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}<button className="action" disabled={busy}>{busy ? "Working…" : fa ? labels[mode] : mode === "login" ? "Sign in" : mode === "register" ? "Create account" : mode === "verify" ? "Verify email" : mode === "forgot" ? "Send recovery email" : "Reset password"}</button></form>
      <div className="auth-links">
          <button className="text-button" onClick={() => changeMode("verify")}>{fa ? "کد تأیید ایمیل دارم" : "I have a verification token"}</button>
          <button className="text-button" onClick={() => changeMode("reset")}>{fa ? "کد بازیابی دارم" : "I have a reset token"}</button></div>
      <a className="action secondary-action" href="/">{fa ? "صفحهٔ اصلی" : "Home"}</a>
    </section>
  </main>;
}
