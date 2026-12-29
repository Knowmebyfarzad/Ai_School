"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getActiveLang } from "@/lib/localize-error";

function TestGatewayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "";
  const [lang, setLang] = useState<"en" | "fa" | "pt" | "es" | "de" | "ru">("fa");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const active = getActiveLang();
    setLang(active);
    document.documentElement.lang = active;
    document.documentElement.dir = active === "fa" ? "rtl" : "ltr";
  }, []);

  const isFa = lang === "fa";

  const paymentMeta = useMemo(() => {
    try {
      const u = new URL(callbackUrl, typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
      return {
        amountToman: Number(u.searchParams.get("amountToman") || 0),
        requestId: u.searchParams.get("providerRequestId") || "—",
      };
    } catch {
      return { amountToman: 0, requestId: "—" };
    }
  }, [callbackUrl]);

  async function handleConfirmPayment() {
    if (!callbackUrl || processing) return;
    setProcessing(true);
    setError(null);
    try {
      const res = await fetch(callbackUrl, { credentials: "include" });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message || json?.message || `Payment failed (${res.status})`);
      }
      setDone(true);
      window.setTimeout(() => {
        router.push("/panel/learning");
      }, 1100);
    } catch (err) {
      setError(err instanceof Error ? err.message : isFa ? "خطا در تأیید پرداخت" : "Payment verification failed");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#07080D] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-white/12 bg-[#0C0E16] p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5 border-b border-white/10 pb-4">
          <div className="text-xs font-medium text-[#7FA8D9]">
            {isFa ? "درگاه پرداخت آزمایشی · Amirreza Vision" : "Test Payment Gateway · Amirreza Vision"}
          </div>
          <h1 className="text-xl font-bold text-white">
            {isFa ? "تأیید پرداخت سفارش" : "Confirm Test Payment"}
          </h1>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-black/30 p-4 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-400">{isFa ? "مبلغ قابل پرداخت:" : "Amount:"}</span>
            <span className="text-base font-bold tabular-nums text-white" dir="ltr">
              {paymentMeta.amountToman.toLocaleString(isFa ? "fa-IR" : "en-US")} {isFa ? "تومان" : "Toman"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-400">{isFa ? "شناسه تراکنش:" : "Request ID:"}</span>
            <span className="font-mono text-[11px] text-slate-300 truncate max-w-[200px]" dir="ltr">
              {paymentMeta.requestId}
            </span>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-3.5 text-xs text-red-200">
            {error}
          </div>
        )}

        {done ? (
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-center text-xs font-semibold text-emerald-200">
            {isFa
              ? "پرداخت با موفقیت تأیید شد. در حال انتقال به دوره‌های شما..."
              : "Payment verified! Redirecting to your courses..."}
          </div>
        ) : (
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={!callbackUrl || processing}
              onClick={() => void handleConfirmPayment()}
              className="w-full rounded-full bg-[#F4F1EA] py-3 text-xs font-semibold text-[#07080D] transition hover:bg-[#D6C7B2] disabled:opacity-50"
            >
              {processing
                ? isFa
                  ? "در حال تأیید..."
                  : "Verifying..."
                : isFa
                  ? "پرداخت موفق (تستی)"
                  : "Complete Test Payment"}
            </button>
            <Link
              href="/panel/orders"
              className="block w-full rounded-full border border-white/15 py-3 text-center text-xs font-medium text-slate-300 transition hover:bg-white/10"
            >
              {isFa ? "انصراف و بازگشت به پنل" : "Cancel & Return"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TestPaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#07080D]" />}>
      <TestGatewayContent />
    </Suspense>
  );
}
