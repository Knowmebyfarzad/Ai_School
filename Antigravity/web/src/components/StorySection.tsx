"use client";

import { useEffect, useRef } from "react";
import { getLocale, type Lang, type LocaleData } from "@/data/i18n";

declare global {
  interface Window {
    t?: (lang: string, key: string) => unknown;
    StoryAPI?: { setLocale: (lang: string) => void };
  }
}

export default function StorySection({ t, lang }: { t: LocaleData; lang: Lang }) {
  const langRef = useRef<Lang>(lang);
  langRef.current = lang;

  useEffect(() => {
    window.t = (l: string, key: string) => {
      const loc = getLocale((l as Lang) || langRef.current || "en");
      if (key === "mf") return [{ spacer: 1 }];
      const parts = key.split(".");
      let cur: unknown = loc;
      for (const p of parts) {
        if (cur && typeof cur === "object" && p in (cur as Record<string, unknown>)) {
          cur = (cur as Record<string, unknown>)[p];
        } else {
          return undefined;
        }
      }
      return cur;
    };

    const existing = document.querySelector('script[data-story-engine="1"]') as HTMLScriptElement | null;
    if (!existing) {
      const s = document.createElement("script");
      s.src = "/js/story.js";
      s.async = false;
      s.dataset.storyEngine = "1";
      s.onload = () => {
        window.StoryAPI?.setLocale(langRef.current);
      };
      document.body.appendChild(s);
    } else if (window.StoryAPI) {
      window.StoryAPI.setLocale(lang);
    }
  }, [lang]);

  return (
    <>
      <a className="story-anchor" id="story-anchor" aria-hidden="true" />
      <div id="story" dir="ltr">
        <header className="story-hero">
          <div className="sh-holder" id="shHolder" role="heading" aria-level={1} />
          <div className="sh-plane" id="shPlane" />
        </header>
        <div className="story-stage">
          <div className="process" id="process">
            <h2 className="proc-head" id="procHead" />
            <p className="proc-sub" id="procSub">
              {t.story.sub}
            </p>
            <a className="proc-cta" href="#curriculum" id="procCta">
              <span>{t.story.cta}</span>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
          <div className="cards" id="cards" />
          <div className="sky" id="skyPanel">
            <img className="sky-plate" id="skyPlate" alt="" />
            <video className="sky-video" id="skyVideo" muted loop playsInline preload="none" />
            <div className="sky-camera" id="skyCam" />
            <div className="sky-words sw-tl" id="swTl" />
            <div className="sky-words sw-br" id="swBr" />
          </div>
          <div className="blackout" id="blackout" />
        </div>
      </div>
      <div id="manifesto" aria-hidden="true">
        <div className="manifesto-stage">
          <div className="manifesto-track" id="mfTrack" />
        </div>
      </div>
    </>
  );
}
