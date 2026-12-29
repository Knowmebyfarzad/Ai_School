"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import DustParticles from "@/components/DustParticles";
import { authApi } from "@/lib/auth-api";

function VerifyEmailInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("در حال تأیید ایمیل...");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("توکن تأیید ایمیل نامعتبر یا خالی است.");
      return;
    }
    authApi
      .verifyEmail(token)
      .then(() => {
        setStatus("success");
        setMessage("ایمیل شما با موفقیت تأیید شد. اکنون می‌توانید وارد حساب خود شوید.");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "تأیید ایمیل ناموفق بود.");
      });
  }, [token]);

  return (
    <div className="anim-up relative z-10 w-full max-w-md rounded-[28px] border border-white/15 bg-gradient-to-br from-[#131622]/90 via-[#0C0E16]/95 to-[#08090E]/98 p-8 text-center space-y-5">
      {status === "loading" && (
        <div className="w-10 h-10 border-2 border-[#D6C7B2]/30 border-t-[#D6C7B2] rounded-full animate-spin mx-auto" />
      )}
      {status === "success" && (
        <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-400/40 mx-auto flex items-center justify-center text-emerald-300">
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
      )}
      {status === "error" && (
        <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-400/40 mx-auto flex items-center justify-center text-red-300">
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </div>
      )}
      <h1 className="text-xl font-bold text-white">تأیید حساب کاربری</h1>
      <p className="text-sm text-slate-300 leading-relaxed">{message}</p>
      <Link
        href="/auth"
        className="inline-flex justify-center w-full py-3.5 px-6 rounded-full bg-[#D6C7B2] text-[#090B11] font-semibold text-sm hover:bg-[#e5d8c5] transition btn-glow"
      >
        ورود به پنل من
      </Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div dir="rtl" className="relative min-h-screen flex items-center justify-center px-4 bg-[#07080D] text-[#f3f4f6] overflow-hidden">
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 50% 24%, rgba(214, 199, 178, 0.09) 0%, #07080D 76%)",
        }}
      />
      <DustParticles count={16} bottomFocus={false} />
      <Suspense fallback={<div className="text-sm text-slate-400">...</div>}>
        <VerifyEmailInner />
      </Suspense>
    </div>
  );
}
