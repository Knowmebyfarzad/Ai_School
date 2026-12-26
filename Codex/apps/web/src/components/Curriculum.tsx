"use client";

import { useRef, useState } from "react";
import type { LocaleData } from "@/data/i18n";

const VIDEO_SRC =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261118_065029_a6ae2ebb-cd79-41fd-ae60-6b66fdda04ee.mp4";

export default function Curriculum({ t }: { t: LocaleData }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [moreOpen, setMoreOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const current = t.curriculum.paths[activeIdx];
  if (!current) return null;
  const moreItems = current.more || [];

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (!started) {
      v.src = VIDEO_SRC;
      v.load();
      setStarted(true);
    }
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const toggleFullscreen = () => {
    const w = wrapRef.current;
    if (!w) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (w.requestFullscreen) w.requestFullscreen();
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const isRtl = document.documentElement.dir === "rtl";
    const frac = isRtl
      ? (rect.right - e.clientX) / rect.width
      : (e.clientX - rect.left) / rect.width;
    v.currentTime = Math.max(0, Math.min(1, frac)) * v.duration;
  };

  return (
    <section
      id="curriculum"
      className="relative py-20 sm:py-28 px-5 sm:px-8 bg-[#07080D]"
      style={{
        background:
          "radial-gradient(100% 70% at 50% 30%, rgba(148, 163, 184, 0.08) 0%, #07080D 65%)",
      }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#D6C7B2] mb-3">
            {t.curriculum.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            {t.curriculum.titleStart}{" "}
            <span className="bg-gradient-to-r from-[#F5EFE6] via-[#D6C7B2] to-[#94A3B8] bg-clip-text text-transparent">
              {t.curriculum.titleAccent}
            </span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#8E99C0] max-w-xl mx-auto">
            {t.curriculum.sub}
          </p>
        </div>

        {/* Content Grid: Sidebar + Main Card (with Video Player, NO preview poster image) */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar Tabs: 2x2 Grid on mobile, vertical stack on desktop */}
          <aside
            className="w-full lg:w-[310px] grid grid-cols-2 lg:flex lg:flex-col gap-2.5 shrink-0"
            role="tablist"
          >
            {t.curriculum.paths.map((p, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={p.num}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveIdx(idx);
                    setMoreOpen(false);
                  }}
                  className={`w-full text-start px-3.5 py-3 lg:px-5 lg:py-4 rounded-2xl border transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600/15 border-blue-400/40 shadow-[0_10px_28px_rgba(3,7,18,0.5)] text-white"
                      : "bg-white/[0.02] border-white/[0.06] text-[#8E99C0] hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs sm:text-sm lg:text-base leading-snug">
                      {p.title}
                    </span>
                    <span
                      className={`text-[11px] sm:text-xs font-extrabold shrink-0 ${
                        isActive ? "text-blue-300" : "text-gray-500"
                      }`}
                    >
                      {p.num}
                    </span>
                  </div>
                  <p className="hidden lg:block text-xs text-[#8E99C0] mt-1.5 leading-relaxed">
                    {p.sub}
                  </p>
                </button>
              );
            })}
          </aside>

          {/* Main Card */}
          <div className="flex-1 w-full bg-[#090F24]/85 border border-white/10 rounded-3xl overflow-hidden shadow-[0_24px_60px_rgba(2,4,14,0.65)]">
            {/* Video Player (NO static preview poster) */}
            <div
              ref={wrapRef}
              id="intro-video"
              className="relative w-full aspect-video max-h-[380px] bg-gradient-to-b from-[#0a1330] to-[#050816] border-b border-white/10 overflow-hidden"
            >
              <video
                ref={videoRef}
                muted={muted}
                loop
                playsInline
                preload="none"
                onTimeUpdate={() => {
                  const v = videoRef.current;
                  if (v && v.duration) {
                    setProgress((v.currentTime / v.duration) * 100);
                  }
                }}
                className={`w-full h-full object-cover transition-opacity duration-500 ${
                  started ? "opacity-100" : "opacity-0"
                }`}
              />

              {!playing && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play video"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 rounded-full liquid-glass-pill flex items-center justify-center text-white hover:scale-110 transition-transform z-10 btn-glow"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 ms-0.5" fill="currentColor">
                    <path d="M8 5.5v13l11-6.5z" />
                  </svg>
                </button>
              )}

              {/* Custom Controls */}
              {started && (
                <div className="absolute bottom-0 inset-x-0 flex items-center gap-3 px-4 py-3 bg-gradient-to-t from-black/80 to-transparent z-10">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-blue-500/40 flex items-center justify-center text-white transition"
                    aria-label="Play / Pause"
                  >
                    {playing ? (
                      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
                        <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
                        <path d="M4 2.5v11l8-5.5z" />
                      </svg>
                    )}
                  </button>

                  <div
                    onClick={handleSeek}
                    className="flex-1 h-1.5 rounded-full bg-white/20 cursor-pointer overflow-hidden"
                  >
                    <div
                      className="h-full bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={toggleMute}
                    className={`w-8 h-8 rounded-lg bg-white/10 hover:bg-blue-500/40 flex items-center justify-center text-white transition ${
                      muted ? "opacity-60" : "opacity-100"
                    }`}
                    aria-label="Mute"
                  >
                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
                      <path d="M2 6v4h3l4 3V3L5 6z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-blue-500/40 flex items-center justify-center text-white transition"
                    aria-label="Fullscreen"
                  >
                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none">
                      <path
                        d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>

            {/* Details Area */}
            <div className="p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <h3 className="text-2xl font-extrabold text-white">
                  {current.title}
                </h3>
                <span className="text-xs sm:text-sm text-[#8E99C0]">
                  {current.sub}
                </span>
              </div>

              {/* 2x2 Feature Cards */}
              <div
                key={`${activeIdx}-${t.dir}`}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4"
              >
                {current.bullets.map((b, i) => (
                  <div
                    key={i}
                    className="feat-anim bg-white/[0.03] border border-white/[0.07] hover:border-blue-400/40 hover:bg-blue-500/[0.05] rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-all duration-200 hover:-translate-y-0.5"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <span className="text-sm text-[#D6DEF5] leading-relaxed">
                      {b}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none">
                        <path
                          d="M6 12.4l4 4L18 8"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </div>
                ))}
              </div>

              {/* Collapsible Extra Items */}
              {moreOpen && moreItems.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  {moreItems.map((b, i) => (
                    <div
                      key={i}
                      className="feat-anim bg-white/[0.03] border border-white/[0.07] rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-3"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <span className="text-sm text-[#D6DEF5] leading-relaxed">
                        {b}
                      </span>
                      <span className="w-6 h-6 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none">
                          <path
                            d="M6 12.4l4 4L18 8"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Expand Button */}
              {moreItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  className="w-full py-3.5 px-5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-blue-400/40 hover:bg-blue-500/10 text-sm font-semibold text-white flex items-center justify-center gap-2 transition"
                >
                  <span>
                    {moreOpen
                      ? t.curriculum.lessLabel
                      : t.curriculum.moreLabel.replace(
                          "{n}",
                          String(moreItems.length)
                        )}
                  </span>
                  <svg
                    viewBox="0 0 16 16"
                    className={`w-4 h-4 text-blue-300 transition-transform duration-300 ${
                      moreOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                  >
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
