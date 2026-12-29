"use client";

import { useEffect, useRef, useState } from "react";
import { getAccessToken } from "@/lib/auth-api";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1").replace(/\/$/, "");

export interface LiquidGlassPlayerProps {
  title: string;
  src?: string;
  protectedMedia?: { lessonId: string; mediaId: string };
  watermark?: string;
  initialPositionSeconds?: number;
  protectedLabel?: string;
  noVideoLabel?: string;
  onProgress?: (positionSeconds: number, completed?: boolean) => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function LiquidGlassPlayer({
  title,
  src,
  protectedMedia,
  watermark,
  initialPositionSeconds = 0,
  protectedLabel = "Protected Stream",
  noVideoLabel = "No video attached to this lesson yet.",
  onProgress,
}: LiquidGlassPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [streamError, setStreamError] = useState<string | null>(null);
  const lastSavedRef = useRef(0);

  const [streamUrl, setStreamUrl] = useState<string | null>(src ?? null);

  useEffect(() => {
    if (src) {
      setStreamUrl(src);
    } else if (protectedMedia) {
      const directBase =
        typeof window !== "undefined" &&
        window.location.hostname === "localhost" &&
        window.location.port === "3000"
          ? "http://localhost:4000/api/v1"
          : API_BASE;
      const token = getAccessToken();
      const qs = new URLSearchParams({ stream: "1" });
      if (token) qs.set("token", token);
      setStreamUrl(
        `${directBase}/me/learning/lessons/${encodeURIComponent(protectedMedia.lessonId)}/media/${encodeURIComponent(protectedMedia.mediaId)}?${qs.toString()}`
      );
    } else {
      setStreamUrl(null);
    }
    setStreamError(null);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [src, protectedMedia?.lessonId, protectedMedia?.mediaId]);

  const revealControls = () => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (playing) {
      hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), 2400);
    }
  };

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v || !streamUrl) return;
    if (v.paused) {
      void v.play().catch((err) => {
        setStreamError(err instanceof Error ? err.message : "Playback error");
      });
    } else {
      v.pause();
    }
    revealControls();
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    revealControls();
  };

  const cycleRate = () => {
    const rates = [1, 1.25, 1.5, 0.75];
    const next = rates[(rates.indexOf(rate) + 1) % rates.length];
    setRate(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
    revealControls();
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
    revealControls();
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const isRtl = document.documentElement.dir === "rtl";
    const frac = isRtl
      ? (rect.right - e.clientX) / rect.width
      : (e.clientX - rect.left) / rect.width;
    const clamped = Math.max(0, Math.min(1, frac));
    v.currentTime = clamped * duration;
    setCurrentTime(v.currentTime);
    revealControls();
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onMouseMove={revealControls}
      onMouseLeave={() => playing && setControlsVisible(false)}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
          e.preventDefault();
        } else if (e.key === " ") {
          e.preventDefault();
          togglePlay();
        }
      }}
      className="group relative aspect-video w-full overflow-hidden rounded-[24px] border border-white/15 bg-[#050811] select-none shadow-[0_24px_60px_rgba(0,0,0,0.6)] focus:outline-none focus:ring-2 focus:ring-[#7FA8D9]/50"
    >
      {/* Video Surface */}
      {streamUrl ? (
        <video
          ref={videoRef}
          src={streamUrl}
          playsInline
          preload="metadata"
          controlsList="nodownload noremoteplayback noplaybackrate"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setDuration(v.duration || 0);
            if (initialPositionSeconds > 0 && initialPositionSeconds < (v.duration || 0)) {
              v.currentTime = initialPositionSeconds;
              setCurrentTime(initialPositionSeconds);
            }
          }}
          onPlay={() => {
            setPlaying(true);
            setStreamError(null);
            revealControls();
          }}
          onPause={() => {
            setPlaying(false);
            setControlsVisible(true);
          }}
          onError={() => {
            setStreamError("Unable to stream video.");
          }}
          onTimeUpdate={(e) => {
            const pos = Math.floor(e.currentTarget.currentTime);
            setCurrentTime(e.currentTarget.currentTime);
            if (onProgress && Math.abs(pos - lastSavedRef.current) >= 8) {
              lastSavedRef.current = pos;
              onProgress(pos, false);
            }
          }}
          onEnded={(e) => {
            setPlaying(false);
            setControlsVisible(true);
            onProgress?.(Math.floor(e.currentTarget.duration || currentTime), true);
          }}
          className="h-full w-full object-contain pointer-events-none"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-slate-300 backdrop-blur-xl"
            style={{
              background: "rgba(255,255,255,0.06)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22)",
            }}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M15 10l4.55-2.27A1 1 0 0 1 21 8.62v6.76a1 1 0 0 1-1.45.89L15 14v-4Z" stroke="currentColor" strokeWidth="1.6" />
              <rect x="3" y="6" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-300">{noVideoLabel}</p>
        </div>
      )}

      {/* Subtle Ambient Vignette when controls visible */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          controlsVisible || !playing ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "linear-gradient(180deg, rgba(4,8,16,0.55) 0%, transparent 25%, transparent 65%, rgba(4,8,16,0.75) 100%)",
        }}
      />

      {/* Transparent Anti-Download Interaction Shield */}
      <div
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onContextMenu={(e) => e.preventDefault()}
        className="absolute inset-0 z-10 cursor-pointer"
      />

      {/* Top Liquid Glass Pill Bar */}
      <div
        className={`pointer-events-none absolute inset-x-4 top-4 z-20 flex items-center justify-between gap-3 transition-opacity duration-300 ${
          controlsVisible || !playing ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-2xl"
          style={{
            background: "linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 100%)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 24px rgba(0,0,0,0.3)",
          }}
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#7FA8D9]" fill="none" aria-hidden="true">
            <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.7" />
            <path d="M8 11V8a4 4 0 1 1 8 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <span className="truncate max-w-[200px] sm:max-w-xs">{title}</span>
          <span className="hidden sm:inline text-white/40">·</span>
          <span className="hidden sm:inline text-slate-300">{protectedLabel}</span>
        </div>

        {watermark && (
          <span
            className="rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[10px] font-mono text-white/50 backdrop-blur-xl"
            dir="ltr"
          >
            {watermark}
          </span>
        )}
      </div>

      {/* Center Liquid Glass Play Trigger */}
      {streamUrl && !playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play"
          className="absolute left-1/2 top-1/2 z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 text-white backdrop-blur-2xl transition-transform duration-200 hover:scale-105 active:scale-95"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.12) 60%, rgba(255,255,255,0.06) 100%)",
            boxShadow:
              "0 16px 40px rgba(0,0,0,0.5), inset 0 1.5px 2px rgba(255,255,255,0.65), inset 0 -1px 2px rgba(255,255,255,0.2)",
          }}
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7 translate-x-0.5" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13l10-6.5-10-6.5Z" />
          </svg>
        </button>
      )}

      {streamError && (
        <div className="pointer-events-none absolute inset-x-4 bottom-20 z-20 text-center">
          <span className="inline-block rounded-full border border-red-400/30 bg-red-950/80 px-4 py-1.5 text-xs text-red-200 backdrop-blur-xl">
            {streamError}
          </span>
        </div>
      )}

      {/* Floating Bottom Liquid Glass Control Bar */}
      {streamUrl && (
        <div
          className={`absolute inset-x-3 bottom-3 z-20 transition-all duration-300 sm:inset-x-5 sm:bottom-4 ${
            controlsVisible || !playing
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <div
            className="flex flex-col gap-2.5 rounded-2xl border border-white/25 px-4 py-3 backdrop-blur-2xl"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.07) 100%)",
              backdropFilter: "blur(28px) saturate(1.85)",
              WebkitBackdropFilter: "blur(28px) saturate(1.85)",
              boxShadow:
                "0 14px 36px rgba(0,0,0,0.45), inset 0 1.5px 1px rgba(255,255,255,0.48), inset 0 -1px 1px rgba(255,255,255,0.18)",
            }}
          >
            {/* Interactive Seek Bar */}
            <div
              role="slider"
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              onClick={handleSeek}
              className="group/seek relative h-1.5 w-full cursor-pointer rounded-full bg-white/25 transition-[height] hover:h-2"
            >
              <div
                className="relative h-full rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.65)]"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause" : "Play"}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
                >
                  {playing ? (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                      <path d="M7 5h3.5v14H7V5Zm6.5 0H17v14h-3.5V5Z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-4 w-4 translate-x-0.5" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l10-6.5-10-6.5Z" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
                >
                  {muted ? (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                      <path d="M11 5L6 9H3v6h3l5 4V5ZM16 9l5 6m0-6-5 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                      <path d="M11 5L6 9H3v6h3l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>

                <span className="ms-1 text-xs font-mono tabular-nums text-white/90" dir="ltr">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={cycleRate}
                  className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-mono tabular-nums text-white transition hover:bg-white/20"
                >
                  {rate}x
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label="Fullscreen"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
