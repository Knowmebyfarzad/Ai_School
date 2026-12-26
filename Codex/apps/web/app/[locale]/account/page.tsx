"use client";

import { useEffect, useState } from "react";
import { apiBase, useProtectedSession } from "../../session";

type Dashboard = {
  counts: { completedLessons: number; accessibleLessons: number };
  subscription: { activePackages: { id: string; title: string }[] };
  recentOrders: { id: string; orderNumber: string; status: string; totalToman: number }[];
};

export default function AccountPage() {
  const { session, logout, locale } = useProtectedSession("account");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [failed, setFailed] = useState(false);
  const token = session?.accessToken;
  const fa = locale === "fa";
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setFailed(false);
    fetch(`${apiBase}/me/dashboard?locale=${locale}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw new Error();
      const { data } = await response.json();
      setDashboard(data);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [token, locale]);

  if (!session) return null;
  const { user } = session;
  return (
    <main className="admin-page" lang={locale} dir={fa ? "rtl" : "ltr"}>
      <header className="admin-header">
        <div>
          <a className="brand" href="/">Amirreza Vision · {fa ? "خانه" : "Home"}</a>
          <h1>{user.displayName || (fa ? "حساب من" : "My account")}</h1>
          <p dir="ltr" className="muted">{user.email}</p>
        </div>
        <button className="button secondary" onClick={logout}>{fa ? "خروج" : "Sign out"}</button>
      </header>
      {failed && <p className="error" role="alert">{fa ? "دریافت اطلاعات حساب ناموفق بود." : "Could not load your account."}</p>}
      {!dashboard && !failed && <p role="status">{fa ? "در حال بارگذاری…" : "Loading…"}</p>}
      {dashboard && (
        <div className="admin-grid">
          <section className="admin-card">
            <h2>{fa ? "دوره‌های من" : "My courses"}</h2>
            {dashboard.subscription.activePackages.length === 0
              ? <p className="muted">{fa ? "هنوز دوره‌ای ندارید." : "No active courses yet."}</p>
              : <ul className="resource-list">{dashboard.subscription.activePackages.map(item =>
                  <li key={item.id}>{item.title}</li>
                )}</ul>}
            <p className="mt-4">{fa ? "درس‌های تکمیل‌شده" : "Lessons completed"} {dashboard.counts.completedLessons} / {dashboard.counts.accessibleLessons}</p>
          </section>
          <section className="admin-card">
            <h2>{fa ? "سفارش‌های اخیر" : "Recent orders"}</h2>
            {dashboard.recentOrders.length === 0
              ? <p className="muted">{fa ? "هنوز سفارشی ندارید." : "No orders yet."}</p>
              : <ul className="resource-list">{dashboard.recentOrders.map(order =>
                  <li key={order.id}>
                    <span>{order.orderNumber}</span>
                    <span>{order.totalToman.toLocaleString(locale)} {fa ? "تومان" : "Toman"}</span>
                    <span className="pill">{order.status}</span>
                  </li>
                )}</ul>}
          </section>
        </div>
      )}
    </main>
  );
}
