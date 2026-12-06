"use client";

import { FormEvent, useState } from "react";

type Mode = "login" | "register" | "verify" | "forgot" | "reset";
type Envelope<T> = { data: T };
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [accessToken, setAccessToken] = useState("");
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
      const result = await response.json() as Envelope<{ accessToken?: string; user?: { email: string } }> | { message?: string };
      if (!response.ok) throw new Error((result as { message?: string }).message ?? "The request could not be completed.");
      const data = (result as Envelope<{ accessToken?: string; user?: { email: string } }>).data;
      if (mode === "login" && data.accessToken) { setAccessToken(data.accessToken); setMessage(`Signed in as ${data.user?.email ?? email}.`); }
      else if (mode === "register") setMessage("Account created. Check your email for the verification link, then sign in.");
      else if (mode === "verify") setMessage("Email verified. You can now sign in.");
      else if (mode === "forgot") setMessage("If the account exists, recovery instructions have been sent.");
      else setMessage("Password updated. You can now sign in.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "The request could not be completed."); }
    finally { setBusy(false); }
  }

  async function logout() {
    if (!accessToken) return; await fetch(`${apiBase}/auth/logout`, { method: "POST", credentials: "include", headers: { Authorization: `Bearer ${accessToken}` } }); setAccessToken(""); setMessage("You have been signed out.");
  }

  if (accessToken) return <main className="auth-shell"><section className="auth-card"><p className="brand">AI School</p><h1>Your account is ready</h1><p className="muted">{message}</p><button className="button" onClick={logout}>Sign out</button></section></main>;

  return <main className="auth-shell"><section className="auth-card"><p className="brand">AI School</p><h1>{title}</h1><p className="muted">Secure account access with verified email and protected sessions.</p><nav className="mode-tabs"><button className={mode === "login" ? "selected" : ""} onClick={() => setMode("login")}>Sign in</button><button className={mode === "register" ? "selected" : ""} onClick={() => setMode("register")}>Register</button><button className={mode === "forgot" ? "selected" : ""} onClick={() => setMode("forgot")}>Forgot password</button></nav><form onSubmit={submit} className="stack">{(mode === "login" || mode === "register" || mode === "forgot") && <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>}{mode === "register" && <label>Display name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={120} /></label>}{(mode === "login" || mode === "register" || mode === "reset") && <label>{mode === "reset" ? "New password" : "Password"}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} required /></label>}{(mode === "verify" || mode === "reset") && <label>One-time token<input value={token} onChange={(event) => setToken(event.target.value)} minLength={32} required /></label>}{error && <p className="error">{error}</p>}{message && <p className="success">{message}</p>}<button className="action" disabled={busy}>{busy ? "Working…" : mode === "login" ? "Sign in" : mode === "register" ? "Create account" : mode === "verify" ? "Verify email" : mode === "forgot" ? "Send recovery email" : "Reset password"}</button></form><div className="auth-links"><button className="text-button" onClick={() => setMode("verify")}>I have a verification token</button><button className="text-button" onClick={() => setMode("reset")}>I have a reset token</button></div><a className="action secondary-action" href="/">Return to storefront</a></section></main>;
}
