"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePanel } from "@/components/panel/PanelProvider";
import { formatOrderCode, localizeStatusLabel } from "@/lib/localize-status";
import { panelApi, type OrderRecord, type SubscriptionStatus } from "@/lib/panel-api";

export default function PanelOrdersPage() {
  const { lang, t, formatDate, formatToman } = usePanel();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ord, sub] = await Promise.all([
        panelApi.orders(1, 25),
        panelApi.subscription(lang).catch(() => null),
      ]);
      setOrders(ord.items ?? []);
      setSubscription(sub);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [lang, t.common.errorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleRetry(orderId: string) {
    try {
      const res = await panelApi.retryPayment(orderId);
      const url = res.payment?.redirectUrl || res.redirectUrl;
      if (url) {
        if (url.includes("/payments/offline/callback")) {
          window.location.href = `/payment/test?callbackUrl=${encodeURIComponent(url)}`;
        } else {
          window.location.href = url;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t.orders.title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.orders.subtitle}</p>
      </div>

      {/* Subscription Active / Inactive Card */}
      <section className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                subscription?.active ? "bg-emerald-400" : "bg-amber-400"
              }`}
              aria-hidden="true"
            />
            <h2 className="text-sm sm:text-base font-bold text-white">
              {lang === "fa"
                ? subscription?.active
                  ? "وضعیت اشتراک: فعال"
                  : "وضعیت اشتراک: غیرفعال"
                : subscription?.active
                  ? "Subscription Status: Active"
                  : "Subscription Status: Inactive"}
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            {subscription?.active
              ? lang === "fa"
                ? `${subscription.activeCount} دوره/اشتراک فعال دارید`
                : `You have ${subscription.activeCount} active subscription(s)`
              : lang === "fa"
                ? "در حال حاضر اشتراک فعالی روی حساب شما ثبت نشده است."
                : "No active subscription is currently linked to your account."}
          </p>
        </div>

        <Link
          href={subscription?.active ? "/panel/learning" : "/#curriculum"}
          className="inline-flex items-center justify-center rounded-full bg-[#F4F1EA] px-5 py-2 text-xs font-semibold text-[#07080D] transition hover:bg-[#D6C7B2] shrink-0"
        >
          {subscription?.active
            ? lang === "fa"
              ? "ورود به دوره‌ها"
              : "Go to Courses"
            : lang === "fa"
              ? "خرید / فعال‌سازی اشتراک"
              : "Activate Subscription"}
        </Link>
      </section>

      {error && (
        <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 flex items-center justify-between gap-4">
          <span className="text-xs text-red-200">{error}</span>
          <button type="button" onClick={() => void load()} className="text-xs font-semibold text-white underline">
            {t.common.retry}
          </button>
        </div>
      )}

      {loading ? (
        <div className="h-52 rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-10 text-center space-y-3">
          <h2 className="text-base font-bold text-white">{t.orders.emptyTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-400">{t.orders.emptyDesc}</p>
          <Link
            href="/panel/catalog"
            className="inline-flex mt-2 px-6 py-2.5 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] transition"
          >
            {t.orders.emptyCta}
          </Link>
        </div>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-start">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colOrder}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colStatus}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colAmount}</th>
                  <th className="py-3.5 px-4 font-medium text-start">{t.orders.colDate}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-white/5 last:border-0">
                    <td className="py-3.5 px-4 font-mono text-xs text-white" dir="ltr" title={order.orderNumber || order.id}>
                      {formatOrderCode(order.orderNumber, order.id)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-white/5 border border-white/10 text-[#D6C7B2]">
                          {localizeStatusLabel(order.status, lang)}
                        </span>
                        {order.status === "PENDING_PAYMENT" && (
                          <button
                            type="button"
                            onClick={() => void handleRetry(order.id)}
                            className="text-[11px] text-[#A78BFA] hover:underline"
                          >
                            {t.orders.retryPayment}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-white font-semibold">{formatToman(order.totalToman)}</td>
                    <td className="py-3.5 px-4 text-slate-400">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
