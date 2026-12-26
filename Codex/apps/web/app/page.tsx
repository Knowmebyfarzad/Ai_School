"use client";

import { useEffect, useState } from "react";
import { getLocale, LANG_LIST, type Lang } from "@/data/i18n";
import "./home.css";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import VisionPoster from "@/components/VisionPoster";
import StorySection from "@/components/StorySection";
import Curriculum from "@/components/Curriculum";
import Faq from "@/components/Faq";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("vp-lang") as Lang | null;
    if (saved && LANG_LIST.some((l) => l.code === saved)) {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    const t = getLocale(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    localStorage.setItem("vp-lang", lang);
    return () => {
      document.documentElement.lang = "en";
      document.documentElement.dir = "ltr";
    };
  }, [lang]);

  const t = getLocale(lang);

  return (
    <div className="storefront min-h-screen flex flex-col bg-[#07080D]">
      <Navbar t={t} lang={lang} onSelectLang={setLang} />
      <main className="flex-1">
        <Hero t={t} />
        <VisionPoster t={t} />
        <StorySection t={t} lang={lang} />
        <Curriculum t={t} />
        <Faq t={t} />
        <ContactSection t={t} />
      </main>
      <Footer t={t} lang={lang} onSelectLang={setLang} />
    </div>
  );
}
