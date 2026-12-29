"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getLocale, LANG_LIST, type Lang } from "@/data/i18n";
import { getPortfolioData } from "@/data/portfolio-data";

const WORK_MEDIA: Record<string, { img: string; url: string }> = {
  requiem: { img: "/assets/portfolio-media/p06-1.jpg", url: "https://www.instagram.com/reel/Dag6a40IOEK/" },
  "red-one": { img: "/assets/portfolio-media/p06-2.jpg", url: "https://www.instagram.com/reel/Dcy3lrFogZ1/" },
  legacy: { img: "/assets/portfolio-media/p06-3.jpg", url: "https://www.instagram.com/reel/DatEdA9o5OH/" },
  crossover: { img: "/assets/portfolio-media/p07-1.jpg", url: "https://www.instagram.com/reel/DaSjvJFoppI/" },
  titanic: { img: "/assets/portfolio-media/p07-2.jpg", url: "https://www.instagram.com/reel/DepIb48IoKf/" },
  leon: { img: "/assets/portfolio-media/p07-3.jpg", url: "https://www.instagram.com/reel/DbV7AMBINFy/" },
};

const CLIENT_LINKS: Record<string, string> = {
  CapCut: "https://www.instagram.com/reel/Df64-ixIRp9/",
  "Pollo AI": "https://www.instagram.com/reel/DbDuC_HovnM/",
  Apetelligence: "https://www.instagram.com/reel/Da2UnnqoLmT/",
  Syntx: "https://www.instagram.com/reel/DeeuEHIIZvO/",
  "Astorie.ai": "https://www.instagram.com/reel/Db8nHv_oHl7/",
};

const MORE_CAMPAIGN_MEDIA: Record<string, { img: string; url: string }> = {
  Syntx: { img: "/assets/portfolio-media/p11-1.jpg", url: "https://www.instagram.com/reel/DeeuEHIIZvO/" },
  Apetelligence: { img: "/assets/portfolio-media/p11-2.jpg", url: "https://www.instagram.com/reel/Da2UnnqoLmT/" },
  "Astorie.ai": { img: "/assets/portfolio-media/p11-3.jpg", url: "https://www.instagram.com/reel/Db8nHv_oHl7/" },
};

const INDUSTRY_IMAGES = [
  "/assets/portfolio-media/p15-1.jpg",
  "/assets/portfolio-media/p15-2.jpg",
  "/assets/portfolio-media/p15-3.jpg",
  "/assets/portfolio-media/p16-1.jpg",
  "/assets/portfolio-media/p16-2.jpg",
  "/assets/portfolio-media/p16-3.jpg",
  "/assets/portfolio-media/p17-1.jpg",
  "/assets/portfolio-media/p17-2.jpg",
  "/assets/portfolio-media/p17-3.jpg",
];

function SlideFrame({
  id,
  sectionLabel,
  slideNum,
  children,
}: {
  id?: string;
  sectionLabel: string;
  slideNum: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#060C18] px-5 py-6 sm:px-8 sm:py-8 lg:px-10"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 60% 50% at 15% 0%, rgba(56, 108, 176, 0.14) 0%, transparent 70%)",
      }}
    >
      <div className="mb-6 sm:mb-8 flex items-center justify-between border-b border-white/10 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-slate-400">
        <span>AMIRREZAVISION</span>
        <span>{sectionLabel}</span>
      </div>

      {children}

      <div className="mt-8 sm:mt-10 flex items-center justify-between border-t border-white/10 pt-3 text-[10px] font-medium uppercase tracking-[0.16em] rtl:tracking-normal text-slate-500">
        <span>A NEW VISION FOR EVERY STORY</span>
        <span className="tabular-nums" dir="ltr">
          {slideNum} / 22
        </span>
      </div>
    </section>
  );
}

export default function PortfolioPage() {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("vp-lang") as Lang | null;
    if (saved && LANG_LIST.some((l) => l.code === saved)) {
      setLang(saved);
    }
  }, []);

  const t = getLocale(lang);
  const data = useMemo(() => getPortfolioData(lang), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    localStorage.setItem("vp-lang", lang);
  }, [lang, t.dir]);

  const isFa = lang === "fa";

  return (
    <div
      className="min-h-screen flex flex-col text-slate-100 overflow-x-hidden"
      style={{
        background:
          "linear-gradient(180deg, #07080D 0%, #060B17 6%, #060B17 94%, #07080D 100%)",
      }}
    >
      <Navbar t={t} lang={lang} onSelectLang={setLang} />

      <main className="flex-1 mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* SLIDE 01: COVER */}
        <section
          id="overview"
          className="overflow-hidden rounded-2xl border border-white/10 bg-[#060C18]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div
                className="relative flex flex-col items-center justify-center border-b border-white/10 px-6 py-12 text-center sm:py-16"
                style={{
                  background:
                    "radial-gradient(ellipse 75% 75% at 50% 45%, rgba(69, 118, 178, 0.22) 0%, #050B16 75%)",
                }}
              >
                <div className="text-2xl font-light tracking-[0.26em] text-white sm:text-5xl">
                  AMIRREZA
                </div>
                <div className="mt-1 text-2xl font-light tracking-[0.32em] text-white sm:text-5xl">
                  VISION
                </div>
                <div className="mt-3 text-[10px] font-medium tracking-[0.28em] text-slate-300 sm:text-xs">
                  A NEW VISION FOR EVERY STORY
                </div>
              </div>

              <div className="p-6 sm:p-10">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] rtl:tracking-normal text-[#6EA2D6]">
                  {data.cover.eyebrow}
                </div>
                <h1 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
                  {isFa ? "امیررضا کرباسچی" : "Amirreza Karbaschi"}
                </h1>
                <p className="mt-1 text-sm text-slate-300 sm:text-lg">
                  {data.cover.subtitle.replace("Amirreza Karbaschi — ", "")}
                </p>
                <p className="mt-3 max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {data.cover.lead}
                </p>

                <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 sm:gap-6">
                  {data.cover.stats.map((s) => (
                    <div key={s.label}>
                      <div className="text-lg font-bold tabular-nums text-white sm:text-2xl">
                        <bdi dir="ltr">{s.value}</bdi>
                      </div>
                      <div className="mt-1 text-[10px] font-medium uppercase tracking-wider rtl:tracking-normal text-slate-400">
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <a
              href="https://www.instagram.com/amirrezavision/"
              target="_blank"
              rel="noopener noreferrer"
              className="relative block min-h-[300px] border-t border-white/10 lg:col-span-5 lg:border-s lg:border-t-0"
            >
              <img
                src="/assets/portfolio-media/p01-2.jpg"
                alt="Amirreza Karbaschi"
                className="h-full w-full object-cover object-top"
              />
            </a>
          </div>
        </section>

        {/* SLIDE 02: IDENTITY */}
        <SlideFrame sectionLabel="ABOUT THE ARTIST" slideNum="02">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
                {data.identity.eyebrow}
              </div>
              <h2 className="mt-3 text-2xl font-bold leading-tight text-white sm:text-4xl">
                {data.identity.title}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {data.identity.lead}
              </p>
              <p className="mt-3 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                {data.identity.toolsNote}
              </p>

              <div className="mt-8 border-t border-white/10 pt-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {data.identity.pillars.map((p) => (
                    <div key={p.title}>
                      <div className="text-sm font-bold text-white">{p.title}</div>
                      <div className="mt-1 text-xs text-slate-400">{p.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0A1324]">
                <img
                  src="/assets/portfolio-media/p02-1.jpg"
                  alt="Amirreza Karbaschi"
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </SlideFrame>

        {/* SLIDE 03: THE CREATIVE PRACTICE */}
        <SlideFrame sectionLabel="CREATIVE VISION" slideNum="03">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
                {data.practice.eyebrow}
              </div>
              <h2 className="mt-3 text-2xl font-bold leading-tight text-white sm:text-4xl">
                {data.practice.title}
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-5 border-t border-white/10 pt-6 sm:grid-cols-2">
                {data.practice.items.map((item) => (
                  <div key={item.num}>
                    <div className="text-[11px] font-bold tabular-nums text-[#6EA2D6]">
                      {item.num}
                    </div>
                    <div className="mt-1 text-sm font-bold text-white">{item.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-6">
              <a
                href="https://www.instagram.com/reel/DXyiLDQoWlm/"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0A1324]"
              >
                <img
                  src="/assets/portfolio-media/p03-1.jpg"
                  alt="AI Filmmaking"
                  className="aspect-[9/14] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 end-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/60 text-xs text-white backdrop-blur-md">
                  ▶
                </span>
              </a>
              <a
                href="https://www.instagram.com/reel/Dcy3lrFogZ1/"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0A1324]"
              >
                <img
                  src="/assets/portfolio-media/p03-2.jpg"
                  alt="THE RED ONE"
                  className="aspect-[9/14] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 end-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/60 text-xs text-white backdrop-blur-md">
                  ▶
                </span>
              </a>
            </div>
          </div>
        </SlideFrame>

        {/* SLIDE 04: INSTAGRAM PERFORMANCE */}
        <SlideFrame sectionLabel="AUDIENCE AND IMPACT" slideNum="04">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
                {data.performance.eyebrow}
              </div>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
                {data.performance.title}
              </h2>
              <p className="mt-2 text-xs text-slate-400">
                <bdi dir="ltr">{data.performance.period}</bdi>
              </p>

              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6">
                {data.performance.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-xl font-bold tabular-nums text-white sm:text-3xl">
                      <bdi dir="ltr">{m.value}</bdi>
                    </div>
                    <div className="mt-1 text-[10px] font-medium uppercase tracking-wider rtl:tracking-normal text-slate-400">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7">
                <a
                  href="https://www.instagram.com/amirrezavision/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-lg border border-[#6EA2D6]/45 bg-[#0B1526] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider rtl:tracking-normal text-white transition hover:border-[#6EA2D6]"
                >
                  <span>{isFa ? "مشاهده پروفایل اینستاگرام" : "VIEW INSTAGRAM PROFILE"}</span>
                  <span className="rtl:rotate-180">→</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B1220]">
                <img
                  src="/assets/portfolio-media/p04-1.jpg"
                  alt="Instagram Performance Dashboard"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B1220]">
                <img
                  src="/assets/portfolio-media/p04-2.jpg"
                  alt="Instagram Audience Summary"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </SlideFrame>

        {/* SLIDE 05: CLIENTS & PARTNERS */}
        <SlideFrame sectionLabel="INTERNATIONAL COLLABORATIONS" slideNum="05">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
            {data.clients.eyebrow}
          </div>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
            {data.clients.title}
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.clients.items.map((c) => {
              const link = CLIENT_LINKS[c.name];
              const content = (
                <>
                  <div>
                    <div className="text-lg font-bold text-white">{c.name}</div>
                    <div className="mt-1 text-xs text-slate-400">{c.scope}</div>
                  </div>
                  <div className="mt-5 text-[10px] font-semibold uppercase tracking-widest rtl:tracking-normal text-[#6EA2D6]">
                    {link ? (isFa ? "مشاهده پروژه →" : "VIEW PROJECT →") : isFa ? "تجربه همکاری" : "ADDITIONAL EXPERIENCE"}
                  </div>
                </>
              );
              return link ? (
                <a
                  key={c.name}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1526] p-5 transition hover:border-[#6EA2D6]/50"
                >
                  {content}
                </a>
              ) : (
                <div
                  key={c.name}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1526] p-5"
                >
                  {content}
                </div>
              );
            })}
          </div>
        </SlideFrame>

        {/* SLIDES 06 & 07: SELECTED VIRAL WORKS */}
        <SlideFrame id="works" sectionLabel="FEATURED VIRAL WORKS" slideNum="06">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
            {data.works.eyebrow}
          </div>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
            {data.works.title}
          </h2>
          <p className="mt-1 text-xs text-slate-400">{data.works.totalNote}</p>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.works.items.map((work) => {
              const media = WORK_MEDIA[work.id];
              return (
                <a
                  key={work.id}
                  href={media?.url || "https://www.instagram.com/amirrezavision/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-12 overflow-hidden rounded-xl border border-white/10 bg-[#0B1526] text-start transition hover:border-[#6EA2D6]/55"
                >
                  <div className="relative col-span-6 sm:col-span-7 aspect-[3/4] overflow-hidden bg-black">
                    <img
                      src={media?.img || work.image}
                      alt={work.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-3 end-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/60 text-xs text-white backdrop-blur-md">
                      ▶
                    </span>
                  </div>
                  <div className="col-span-6 sm:col-span-5 flex flex-col justify-between p-4">
                    <div>
                      <div className="text-[9px] font-semibold uppercase tracking-wider rtl:tracking-normal text-[#6EA2D6]">
                        {work.category}
                      </div>
                      <div className="mt-2 text-sm font-bold leading-snug text-white">
                        {work.title}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="text-lg sm:text-xl font-bold tabular-nums text-white">
                        <bdi dir="ltr">{work.views}</bdi>
                      </div>
                      <div className="border-t border-white/10 pt-2.5 text-[10px] font-semibold uppercase tracking-wider rtl:tracking-normal text-slate-300 group-hover:text-white">
                        {isFa ? "مشاهده فیلم" : "WATCH FILM"}{" "}
                        <span className="inline-block rtl:rotate-180">→</span>
                      </div>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </SlideFrame>

        {/* SLIDE 08: ORIGINAL SERIES (THE RED ONE) */}
        <SlideFrame sectionLabel="ORIGINAL SERIES" slideNum="08">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <a
              href="https://www.instagram.com/reel/Dcy3lrFogZ1/"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden rounded-xl border border-white/10 bg-black lg:col-span-4"
            >
              <img
                src="/assets/portfolio-media/p08-1.jpg"
                alt="THE RED ONE"
                className="aspect-[9/14] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-4 end-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/60 text-sm text-white backdrop-blur-md">
                ▶
              </span>
            </a>
            <div className="lg:col-span-8">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
                {data.originalSeries.eyebrow}
              </div>
              <h2 className="mt-2 text-3xl font-bold text-white sm:text-5xl">
                {data.originalSeries.title}
              </h2>
              <p className="mt-2 text-base sm:text-lg text-slate-300">{data.originalSeries.subtitle}</p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400">
                {data.originalSeries.desc}
              </p>

              <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/10 pt-5 sm:gap-6">
                {data.originalSeries.stats.map((s) => (
                  <div key={s.label}>
                    <div className="text-lg font-bold text-white sm:text-2xl">
                      <bdi dir="ltr">{s.value}</bdi>
                    </div>
                    <div className="mt-1 text-[10px] uppercase tracking-wider rtl:tracking-normal text-slate-400">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <a
                  href="https://www.instagram.com/reel/Dcy3lrFogZ1/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-lg border border-[#6EA2D6]/45 bg-[#0B1526] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider rtl:tracking-normal text-white transition hover:border-[#6EA2D6]"
                >
                  <span>{isFa ? "تماشای THE RED ONE" : "WATCH THE RED ONE"}</span>
                  <span className="rtl:rotate-180">→</span>
                </a>
              </div>
            </div>
          </div>
        </SlideFrame>

        {/* SLIDES 09–11: COMMERCIAL CASES */}
        <SlideFrame id="cases" sectionLabel="COMMERCIAL CASES" slideNum="09">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
            {data.cases.eyebrow}
          </div>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
            {data.cases.title}
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* CapCut Case */}
            <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-white/10 bg-[#0B1526] sm:grid-cols-12">
              <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest rtl:tracking-normal text-[#6EA2D6]">
                    {data.cases.featured[0].eyebrow}
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    {data.cases.featured[0].client}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
                    {data.cases.featured[0].headline}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-slate-400">
                    {data.cases.featured[0].points.map((pt) => (
                      <li key={pt}>· {pt}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-5">
                  <a
                    href="https://www.instagram.com/reel/Df64-ixIRp9/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#6EA2D6]/45 bg-[#060C18] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-wider rtl:tracking-normal text-white transition hover:border-[#6EA2D6]"
                  >
                    <span>{isFa ? "مشاهده کمپین" : "WATCH THE CAMPAIGN"}</span>
                    <span className="rtl:rotate-180">→</span>
                  </a>
                </div>
              </div>
              <a
                href="https://www.instagram.com/reel/Df64-ixIRp9/"
                target="_blank"
                rel="noopener noreferrer"
                className="relative block sm:col-span-5 bg-black"
              >
                <img
                  src="/assets/portfolio-media/p09-1.jpg"
                  alt="CapCut Global AI LAB"
                  className="h-full w-full object-cover"
                />
              </a>
            </div>

            {/* Pollo AI Case */}
            <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-white/10 bg-[#0B1526] sm:grid-cols-12">
              <a
                href="https://www.instagram.com/reel/DbDuC_HovnM/"
                target="_blank"
                rel="noopener noreferrer"
                className="relative block sm:col-span-5 bg-black"
              >
                <img
                  src="/assets/portfolio-media/p10-1.jpg"
                  alt="Pollo AI"
                  className="h-full w-full object-cover"
                />
              </a>
              <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest rtl:tracking-normal text-[#6EA2D6]">
                    {data.cases.featured[1].eyebrow}
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    {data.cases.featured[1].client}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
                    {data.cases.featured[1].headline}
                  </p>
                  {data.cases.featured[1].metric && (
                    <div className="mt-4 text-lg font-bold text-white" dir="ltr">
                      {data.cases.featured[1].metric}
                    </div>
                  )}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <a
                    href="https://www.instagram.com/reel/DbDuC_HovnM/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#6EA2D6]/45 bg-[#060C18] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-wider rtl:tracking-normal text-white transition hover:border-[#6EA2D6]"
                  >
                    <span>{isFa ? "مشاهده کمپین" : "WATCH THE CAMPAIGN"}</span>
                    <span className="rtl:rotate-180">→</span>
                  </a>
                  <a
                    href="https://www.instagram.com/arising.ai/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#060C18] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-wider rtl:tracking-normal text-slate-200 transition hover:border-white/35"
                  >
                    <span>ARISING AI</span>
                    <span className="rtl:rotate-180">→</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.cases.more.map((m) => {
              const info = MORE_CAMPAIGN_MEDIA[m.brand];
              return (
                <a
                  key={m.brand}
                  href={info?.url || "https://www.instagram.com/amirrezavision/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-12 overflow-hidden rounded-xl border border-white/10 bg-[#0B1526] transition hover:border-[#6EA2D6]/50"
                >
                  <div className="col-span-6 aspect-[3/4] overflow-hidden bg-black">
                    <img
                      src={info?.img}
                      alt={m.brand}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="col-span-6 flex flex-col justify-between p-4">
                    <div>
                      <div className="text-base font-bold text-white">{m.brand}</div>
                      <p className="mt-1 text-xs text-slate-400">{m.note}</p>
                    </div>
                    <div>
                      <div className="text-lg font-bold tabular-nums text-[#6EA2D6]" dir="ltr">
                        {m.views}
                      </div>
                      <div className="mt-2 border-t border-white/10 pt-2 text-[10px] font-semibold uppercase tracking-wider rtl:tracking-normal text-slate-300">
                        {isFa ? "مشاهده فیلم" : "WATCH FILM"} <span className="rtl:rotate-180">→</span>
                      </div>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </SlideFrame>

        {/* SLIDES 12–14: GLOBAL RECOGNITION */}
        <SlideFrame sectionLabel="GLOBAL RECOGNITION" slideNum="12">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
            {data.recognition.eyebrow}
          </div>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
            {data.recognition.title}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1526] p-6 lg:col-span-5">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-widest rtl:tracking-normal text-[#6EA2D6]">
                  {data.recognition.quoteSource}
                </div>
                <p className="mt-3 text-base leading-relaxed text-slate-200">
                  &ldquo;{data.recognition.quoteText}&rdquo;
                </p>
              </div>
              <div className="mt-6">
                <a
                  href="https://www.instagram.com/arising.ai/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#6EA2D6]/45 bg-[#060C18] px-4 py-2 text-[10px] font-semibold uppercase tracking-wider rtl:tracking-normal text-white transition hover:border-[#6EA2D6]"
                >
                  <span>VIEW @ARISING.AI</span>
                  <span className="rtl:rotate-180">→</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {data.recognition.features.map((feat) => {
                const href =
                  feat.channel === "AI Updates Hub"
                    ? "https://www.instagram.com/aiupdates.hub/"
                    : "https://www.instagram.com/nerdsdenegociosoficial/";
                return (
                  <a
                    key={feat.channel}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B1526] p-5 transition hover:border-[#6EA2D6]/50"
                  >
                    <div>
                      <div className="text-base font-bold text-white">{feat.channel}</div>
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        {feat.stats.map((s) => (
                          <div key={s.label}>
                            <div className="text-lg font-bold tabular-nums text-white" dir="ltr">
                              {s.value}
                            </div>
                            <div className="mt-0.5 text-[10px] uppercase tracking-wider rtl:tracking-normal text-slate-400">
                              {s.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-5 border-t border-white/10 pt-3 text-[10px] font-semibold uppercase tracking-wider rtl:tracking-normal text-[#6EA2D6]">
                      {isFa ? "مشاهده صفحه رسانه" : "VIEW MEDIA PROFILE"}{" "}
                      <span className="rtl:rotate-180">→</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </SlideFrame>

        {/* SLIDES 15–17: SELECTED INDUSTRIES */}
        <SlideFrame sectionLabel="CREATIVE CAPABILITIES" slideNum="15">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
            {data.industries.eyebrow}
          </div>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
            {data.industries.title}
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.industries.items.map((ind, idx) => (
              <div
                key={ind}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#0B1526]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-black">
                  <img
                    src={INDUSTRY_IMAGES[idx] || "/assets/portfolio-media/p15-1.jpg"}
                    alt={ind}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="text-base font-bold text-white">{ind}</div>
                </div>
              </div>
            ))}
          </div>
        </SlideFrame>

        {/* SLIDES 18–19: CHARACTER DESIGN */}
        <SlideFrame sectionLabel="CHARACTER DESIGN" slideNum="18">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
            {data.characters.eyebrow}
          </div>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
            {data.characters.title}
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {[
              {
                item: data.characters.items[0],
                img: "/assets/portfolio-media/p18-1.jpg",
                url: "https://www.instagram.com/reel/DX1rXcmIa2D/",
              },
              {
                item: data.characters.items[1],
                img: "/assets/portfolio-media/p19-1.jpg",
                url: "https://www.instagram.com/reel/DXHVqmaCK2d/",
              },
              {
                item: data.characters.items[2],
                img: "/assets/portfolio-media/p19-2.jpg",
                url: "https://www.instagram.com/reel/DXyiLDQoWlm/",
              },
            ].map(({ item, img, url }) => (
              <a
                key={item.name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#0B1526] transition hover:border-[#6EA2D6]/50"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-black">
                  <img
                    src={img}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3 end-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/60 text-xs text-white backdrop-blur-md">
                    ▶
                  </span>
                </div>
                <div className="p-5">
                  <div className="text-[10px] font-semibold uppercase tracking-widest rtl:tracking-normal text-[#6EA2D6]">
                    {item.role}
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-white">{item.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </SlideFrame>

        {/* SLIDES 20–21: WORKFLOW & TOOLKIT */}
        <SlideFrame id="workflow" sectionLabel="CREATIVE WORKFLOW & TOOLKIT" slideNum="20">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] rtl:tracking-normal text-[#6EA2D6]">
            {data.workflow.eyebrow}
          </div>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">
            {data.workflow.title}
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.workflow.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-xl border border-white/10 bg-[#0B1526] p-5"
              >
                <div className="text-xs font-bold tabular-nums text-[#6EA2D6]">
                  {step.num}
                </div>
                <div className="mt-2 text-base font-bold text-white">{step.title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {data.workflow.toolkit.map((tool) => (
              <div
                key={tool.category}
                className="rounded-xl border border-white/10 bg-[#0B1526] p-5"
              >
                <div className="text-[10px] font-semibold uppercase tracking-widest rtl:tracking-normal text-[#6EA2D6]">
                  {tool.category}
                </div>
                <div className="mt-2 text-lg font-bold text-white">{tool.detail}</div>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <div className="mb-4 text-[10px] font-semibold uppercase tracking-widest rtl:tracking-normal text-[#6EA2D6]">
              {data.workflow.whyTitle}
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {data.workflow.why.map((item) => (
                <div key={item.title}>
                  <div className="text-sm font-bold text-white">{item.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </SlideFrame>

        {/* SLIDE 22: CLOSING / CONTACT */}
        <section
          id="contact"
          className="overflow-hidden rounded-2xl border border-white/10 bg-[#060C18]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] rtl:tracking-normal text-[#6EA2D6]">
                  {data.closing.eyebrow}
                </div>
                <h2 className="mt-3 text-2xl font-bold leading-tight text-white sm:text-5xl">
                  {data.closing.title}
                </h2>
                <p className="mt-3 text-sm text-slate-300">{data.closing.subtitle}</p>
              </div>

              <div className="mt-8 space-y-3">
                <a
                  href={`mailto:${data.closing.email}`}
                  className="flex max-w-md items-center justify-between rounded-lg border border-[#6EA2D6]/45 bg-[#0B1526] px-4 py-3 text-xs font-medium text-white transition hover:border-[#6EA2D6]"
                >
                  <span>
                    <span className="text-[#6EA2D6] me-2">{data.closing.emailLabel}</span>
                    <bdi dir="ltr">{data.closing.email}</bdi>
                  </span>
                  <span className="rtl:rotate-180">→</span>
                </a>

                <a
                  href="https://www.instagram.com/amirrezavision/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex max-w-md items-center justify-between rounded-lg border border-[#6EA2D6]/45 bg-[#0B1526] px-4 py-3 text-xs font-medium text-white transition hover:border-[#6EA2D6]"
                >
                  <span>
                    <span className="text-[#6EA2D6] me-2">{data.closing.instagramLabel}</span>
                    <bdi dir="ltr">{data.closing.instagram}</bdi>
                  </span>
                  <span className="rtl:rotate-180">→</span>
                </a>
              </div>
            </div>

            <div className="relative min-h-[300px] border-t border-white/10 lg:col-span-5 lg:border-s lg:border-t-0">
              <img
                src="/assets/portfolio-media/p02-1.jpg"
                alt="Amirreza Karbaschi"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer t={t} lang={lang} onSelectLang={setLang} />
    </div>
  );
}
