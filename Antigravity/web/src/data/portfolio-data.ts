import type { Lang } from "./i18n";

export interface PortfolioWork {
  id: string;
  title: string;
  category: string;
  views: string;
  summary: string;
  image: string;
}

export interface PortfolioCase {
  id: string;
  eyebrow: string;
  client: string;
  headline: string;
  metric?: string;
  points: string[];
  note?: string;
}

export interface PortfolioData {
  dir: "ltr" | "rtl";
  backHome: string;
  myPanel: string;
  navLabels: {
    overview: string;
    works: string;
    cases: string;
    workflow: string;
    contact: string;
  };
  cover: {
    eyebrow: string;
    badge: string;
    title: string;
    subtitle: string;
    lead: string;
    stats: { value: string; label: string }[];
  };
  identity: {
    eyebrow: string;
    title: string;
    lead: string;
    pillars: { title: string; detail: string }[];
    toolsNote: string;
  };
  practice: {
    eyebrow: string;
    title: string;
    items: { num: string; title: string; desc: string }[];
  };
  performance: {
    eyebrow: string;
    title: string;
    period: string;
    metrics: { value: string; label: string }[];
  };
  clients: {
    eyebrow: string;
    title: string;
    items: { name: string; scope: string }[];
  };
  works: {
    eyebrow: string;
    title: string;
    totalNote: string;
    allLabel: string;
    items: PortfolioWork[];
  };
  originalSeries: {
    eyebrow: string;
    title: string;
    subtitle: string;
    stats: { label: string; value: string }[];
    desc: string;
  };
  cases: {
    eyebrow: string;
    title: string;
    featured: PortfolioCase[];
    moreTitle: string;
    more: { brand: string; views: string; note: string }[];
  };
  recognition: {
    eyebrow: string;
    title: string;
    quoteSource: string;
    quoteText: string;
    features: {
      channel: string;
      stats: { value: string; label: string }[];
    }[];
  };
  industries: {
    eyebrow: string;
    title: string;
    items: string[];
  };
  characters: {
    eyebrow: string;
    title: string;
    items: { name: string; role: string; desc: string }[];
  };
  workflow: {
    eyebrow: string;
    title: string;
    steps: { num: string; title: string; desc: string }[];
    toolkitTitle: string;
    toolkit: { category: string; detail: string }[];
    whyTitle: string;
    why: { title: string; desc: string }[];
  };
  closing: {
    eyebrow: string;
    title: string;
    subtitle: string;
    emailLabel: string;
    email: string;
    instagramLabel: string;
    instagram: string;
    ctaEmail: string;
  };
}

const EN_PORTFOLIO: PortfolioData = {
  dir: "ltr",
  backHome: "Back to Home",
  myPanel: "My Panel",
  navLabels: {
    overview: "Overview",
    works: "Selected Works",
    cases: "Brand Cases",
    workflow: "Workflow",
    contact: "Contact",
  },
  cover: {
    eyebrow: "CREATIVE PORTFOLIO 2026",
    badge: "AMIRREZA VISION",
    title: "A NEW VISION FOR EVERY STORY",
    subtitle: "Amirreza Karbaschi — AI Filmmaker & AI Artist",
    lead: "Cinematic storytelling. Original digital characters. Global brand films and audience impact.",
    stats: [
      { value: "100K+", label: "FOLLOWERS" },
      { value: "23.2M+", label: "SELECTED WORK VIEWS" },
      { value: "3 YRS", label: "GENERATIVE AI" },
    ],
  },
  identity: {
    eyebrow: "01 / IDENTITY",
    title: "Cinema is the foundation. AI is the medium.",
    lead: "Every frame starts with traditional filmmaking craft—lighting, camera grammar, pacing, and emotional arc—before generative tools enter the pipeline.",
    pillars: [
      { title: "Cinema", detail: "Lighting, camera direction & narrative structure" },
      { title: "3D Design", detail: "Spatial scene creation, blocking & composition" },
      { title: "Music", detail: "Songwriting, rhythm & emotional soundscapes" },
    ],
    toolsNote: "Rooted in Autodesk 3ds Max, screenplay structure, and musical composition.",
  },
  practice: {
    eyebrow: "02 / CREATIVE PRACTICE",
    title: "From an idea to an experience.",
    items: [
      {
        num: "01",
        title: "CREATIVE DIRECTION",
        desc: "Visual worlds, narrative positioning, and tonal consistency for films and campaigns.",
      },
      {
        num: "02",
        title: "AI FILMMAKING",
        desc: "End-to-end generative cinema with disciplined continuity, pacing, and sound design.",
      },
      {
        num: "03",
        title: "VISUAL ART",
        desc: "Original digital humans, surreal concepts, and high-impact editorial imagery.",
      },
      {
        num: "04",
        title: "BRANDED CONTENT",
        desc: "Commissioned campaigns engineered for retention, shareability, and cultural reach.",
      },
    ],
  },
  performance: {
    eyebrow: "03 / AUDIENCE REACH",
    title: "Verified Instagram performance.",
    period: "@amirrezavision · 90-day reporting period: Sept 19 – Dec 17, 2026",
    metrics: [
      { value: "100,404", label: "INSTAGRAM FOLLOWERS" },
      { value: "5.28M", label: "VIEWS IN 90 DAYS" },
      { value: "3.73M", label: "VIEWERS IN 90 DAYS" },
      { value: "+20,689", label: "NET NEW FOLLOWERS" },
      { value: "+25.9%", label: "FOLLOWER GROWTH" },
      { value: "23.2M+", label: "SELECTED WORK VIEWS" },
    ],
  },
  clients: {
    eyebrow: "04 / CLIENTS & PARTNERS",
    title: "Trusted by global AI & consumer brands.",
    items: [
      { name: "CapCut", scope: "Global AI LAB campaign" },
      { name: "Pollo AI", scope: "Commissioned cinematic campaign" },
      { name: "Apetelligence", scope: "Creator Partnership Program" },
      { name: "Syntx", scope: "Brand campaign" },
      { name: "Astorie.ai", scope: "Commissioned video production" },
      { name: "FlySepehran Airlines", scope: "Mother's Day campaign film" },
    ],
  },
  works: {
    eyebrow: "05 / SELECTED VIRAL WORKS",
    title: "21.8M+ reported views across flagship films.",
    totalNote: "Independent cinematic experiments & micro-series",
    allLabel: "All",
    items: [
      {
        id: "requiem",
        title: "Requiem for a Dream",
        category: "SPORTS / CINEMATIC",
        views: "7.9M VIEWS",
        summary: "High-tension atmospheric sports film built around rhythm, sweat, and obsession.",
        image: "/assets/story-cards/card-1.webp",
      },
      {
        id: "red-one",
        title: "The Red One",
        category: "SCI-FI / MICRO-SERIES",
        views: "5.3M VIEWS",
        summary: "Original vertical sci-fi cinematic universe created and directed by Amirreza Vision.",
        image: "/assets/story-cards/card-2.webp",
      },
      {
        id: "legacy",
        title: "Legacy",
        category: "SPORTS / CINEMATIC",
        views: "3.8M VIEWS",
        summary: "Emotional visual tribute balancing mythic framing with intimate human stakes.",
        image: "/assets/story-cards/card-3.webp",
      },
      {
        id: "crossover",
        title: "Cross Over",
        category: "CINEMATIC CROSSOVER",
        views: "2.1M VIEWS",
        summary: "Seamless character & world collision crafted with unified lighting and camera language.",
        image: "/assets/story-cards/card-4.webp",
      },
      {
        id: "titanic",
        title: "Titanic: Could Jack Have Survived?!",
        category: "ALTERNATIVE STORYTELLING",
        views: "1.7M VIEWS",
        summary: "Viral counterfactual cinema piece reimagining an iconic ending with period detail.",
        image: "/assets/story-cards/card-5.webp",
      },
      {
        id: "leon",
        title: "Leon 2026",
        category: "CINEMATIC REIMAGINING",
        views: "1.0M VIEWS",
        summary: "Modernized neo-noir character study with tactile film grain and deliberate pacing.",
        image: "/assets/story-cards/card-6.webp",
      },
    ],
  },
  originalSeries: {
    eyebrow: "06 / ORIGINAL SERIES",
    title: "THE RED ONE",
    subtitle: "A vertical cinematic universe.",
    stats: [
      { label: "REPORTED VIDEO VIEWS", value: "5.3M" },
      { label: "FORMAT", value: "Vertical micro-series" },
      { label: "CREATED BY", value: "Amirrezavision" },
    ],
    desc: "Designed natively for mobile full-screen immersion while preserving widescreen theatrical blocking, consistent character identity, and serialized cliffhangers.",
  },
  cases: {
    eyebrow: "07 / COMMERCIAL CASES",
    title: "Brand campaigns engineered for attention.",
    featured: [
      {
        id: "capcut",
        eyebrow: "CASE 01 · GLOBAL CAMPAIGN",
        client: "CapCut Global AI LAB",
        headline: "Original digital character & end-to-end campaign film.",
        points: [
          "Concept development & scriptwriting",
          "Original character design (ANNA)",
          "Cinematic art direction",
          "End-to-end AI video production",
        ],
      },
      {
        id: "pollo",
        eyebrow: "CASE 02 · COMMISSIONED FILM",
        client: "Pollo AI — An imagined encounter.",
        headline: "High-retention narrative film spotlighted internationally.",
        metric: "800K REPORTED VIDEO VIEWS",
        points: [
          "Narrative concept & visual pacing",
          "Featured and praised by Arising AI",
          "Consistent lighting & facial performance",
        ],
      },
    ],
    moreTitle: "More Brand Campaigns",
    more: [
      { brand: "Syntx", views: "500K VIEWS", note: "Brand campaign production" },
      { brand: "Apetelligence", views: "103K VIEWS", note: "Creator Partnership Program" },
      { brand: "Astorie.ai", views: "35K VIEWS", note: "Commissioned video production" },
    ],
  },
  recognition: {
    eyebrow: "08 / GLOBAL RECOGNITION",
    title: "Featured across international AI & creative media.",
    quoteSource: "Arising AI",
    quoteText: "Recognized for pushing generative cinema beyond tech demos into genuine emotional storytelling.",
    features: [
      {
        channel: "AI Updates Hub",
        stats: [
          { value: "34.9K", label: "LIKES" },
          { value: "10.6K", label: "SHARES" },
          { value: "1,344", label: "REPOSTS" },
          { value: "2,462", label: "SAVES" },
        ],
      },
      {
        channel: "Nerds de Negócios",
        stats: [
          { value: "24.1K", label: "LIKES" },
          { value: "6,111", label: "SHARES" },
          { value: "822", label: "REPOSTS" },
          { value: "1,627", label: "SAVES" },
        ],
      },
    ],
  },
  industries: {
    eyebrow: "09 / SELECTED INDUSTRIES",
    title: "Nine visual disciplines across commercial & narrative work.",
    items: [
      "Sports",
      "Brand Films",
      "Music Videos",
      "Jewelry",
      "Perfume",
      "Beauty",
      "Fashion Portraits",
      "Furniture",
      "Animation",
    ],
  },
  characters: {
    eyebrow: "10 / CHARACTER DESIGN",
    title: "Consistent digital humans built for story & commerce.",
    items: [
      {
        name: "ANNA",
        role: "Original Digital Human · CapCut AI LAB",
        desc: "Multi-angle consistent persona designed for flagship commercial storytelling.",
      },
      {
        name: "Custom Brand Persona",
        role: "UGC-Style Commercial",
        desc: "Relatable, camera-natural spokesperson tailored for social-first brand conversions.",
      },
      {
        name: "Cinematic Digital Human",
        role: "Narrative & Film",
        desc: "Expressive dramatic character built for close-ups, mood lighting, and continuity.",
      },
    ],
  },
  workflow: {
    eyebrow: "11 / WORKFLOW & TOOLKIT",
    title: "Six disciplined stages from script to final master.",
    steps: [
      { num: "01", title: "Concept", desc: "Core hook, visual thesis, and audience angle." },
      { num: "02", title: "Script", desc: "Beat-by-beat narrative, voice, and pacing." },
      { num: "03", title: "Design", desc: "Character sheets, lighting, and 3D spatial reference." },
      { num: "04", title: "Generate", desc: "Controlled multi-pass image and video synthesis." },
      { num: "05", title: "Edit", desc: "Rhythm, sound design, music, and color grading." },
      { num: "06", title: "Deliver", desc: "Platform-native masters ready for global release." },
    ],
    toolkitTitle: "Production Stack",
    toolkit: [
      { category: "Generative AI", detail: "Image & video generation pipelines" },
      { category: "Production & Post", detail: "Premiere Pro / CapCut" },
      { category: "3D & Spatial", detail: "Autodesk 3ds Max" },
    ],
    whyTitle: "Why Collaborate",
    why: [
      { title: "Creative ownership", desc: "One directorial vision from first line to final cut." },
      { title: "Cinematic fluency", desc: "Grounded in film grammar, 3D blocking, and music." },
      { title: "Audience impact", desc: "Proven 23.2M+ organic views across global feeds." },
    ],
  },
  closing: {
    eyebrow: "OPEN TO GLOBAL COLLABORATIONS",
    title: "Let's create something memorable.",
    subtitle: "Brands · Creative agencies · Film & visual storytelling",
    emailLabel: "EMAIL",
    email: "amirrezakarbaschi@gmail.com",
    instagramLabel: "INSTAGRAM",
    instagram: "@amirrezavision",
    ctaEmail: "Start a Collaboration",
  },
};

const FA_PORTFOLIO: PortfolioData = {
  dir: "rtl",
  backHome: "بازگشت به صفحه اصلی",
  myPanel: "پنل من",
  navLabels: {
    overview: "نمای کلی",
    works: "آثار منتخب",
    cases: "پروژه‌های برند",
    workflow: "فرآیند کار",
    contact: "تماس",
  },
  cover: {
    eyebrow: "پورتفولیوی خلاقانه ۲۰۲۶",
    badge: "AMIRREZA VISION",
    title: "نگاهی تازه برای هر داستان",
    subtitle: "امیررضا کرباسچی — فیلم‌ساز و هنرمند هوش مصنوعی",
    lead: "داستان‌گویی سینمایی، خلق کاراکترهای دیجیتال اصیل و ساخت فیلم‌های برند با اثرگذاری جهانی.",
    stats: [
      { value: "+100K", label: "دنبال‌کننده" },
      { value: "+23.2M", label: "بازدید آثار منتخب" },
      { value: "3 سال", label: "هوش مصنوعی مولد" },
    ],
  },
  identity: {
    eyebrow: "۰۱ / هویت هنری",
    title: "سینما پایه است. هوش مصنوعی رسانه.",
    lead: "هر قاب با اصول اصیل فیلم‌سازی — نورپردازی، زبان دوربین، ریتم و قوس دراماتیک — آغاز می‌شود و سپس ابزارهای مولد وارد خط تولید می‌شوند.",
    pillars: [
      { title: "سینما", detail: "نورپردازی، کارگردانی دوربین و ساختار روایت" },
      { title: "طراحی سه‌بعدی", detail: "چیدمان صحنه، فضاسازی و کمپوزیسیون" },
      { title: "موسیقی", detail: "ترانه‌سرایی، ریتم و فضای صوتی احساسی" },
    ],
    toolsNote: "متکی بر Autodesk 3ds Max، فیلم‌نامه‌نویسی و آهنگ‌سازی.",
  },
  practice: {
    eyebrow: "۰۲ / حوزه‌های فعالیت",
    title: "از یک ایده تا یک تجربه ماندگار.",
    items: [
      {
        num: "01",
        title: "کارگردانی خلاق",
        desc: "طراحی جهان بصری، لحن روایت و انسجام زیبایی‌شناختی برای فیلم‌ها و کمپین‌ها.",
      },
      {
        num: "02",
        title: "فیلم‌سازی با AI",
        desc: "تولید کامل سینمای مولد با حفظ تداوم بصری، تدوین دقیق و طراحی صدا.",
      },
      {
        num: "03",
        title: "هنر بصری",
        desc: "خلق انسان‌های دیجیتال اختصاصی، کانسپت‌های سورئال و تصاویر ادیتوریال.",
      },
      {
        num: "04",
        title: "محتوای برند",
        desc: "کمپین‌های سفارشی مهندسی‌شده برای نرخ ماندگاری بالا و وایرال شدن.",
      },
    ],
  },
  performance: {
    eyebrow: "۰۳ / بازخورد مخاطبان",
    title: "عملکرد واقعی در اینستاگرام.",
    period: "@amirrezavision · گزارش ۹۰ روزه: ۱۹ سپتامبر تا ۱۷ دسامبر ۲۰۲۶",
    metrics: [
      { value: "100,404", label: "دنبال‌کننده اینستاگرام" },
      { value: "5.28M", label: "بازدید در ۹۰ روز" },
      { value: "3.73M", label: "بیننده در ۹۰ روز" },
      { value: "+20,689", label: "دنبال‌کننده جدید خالص" },
      { value: "+25.9%", label: "رشد دنبال‌کنندگان" },
      { value: "+23.2M", label: "بازدید آثار منتخب" },
    ],
  },
  clients: {
    eyebrow: "۰۴ / برندها و همکاران",
    title: "اعتماد برندهای بین‌المللی هوش مصنوعی و مصرف‌کننده.",
    items: [
      { name: "CapCut", scope: "کمپین جهانی AI LAB" },
      { name: "Pollo AI", scope: "کمپین سینمایی سفارشی" },
      { name: "Apetelligence", scope: "برنامه همکاری خالقان محتوا" },
      { name: "Syntx", scope: "کمپین برند" },
      { name: "Astorie.ai", scope: "تولید ویدیوی سفارشی" },
      { name: "هواپیمایی سپهران", scope: "فیلم کمپین روز مادر" },
    ],
  },
  works: {
    eyebrow: "۰۵ / آثار منتخب وایرال",
    title: "بیش از ۲۱.۸ میلیون بازدید ثبت‌شده در آثار شاخص.",
    totalNote: "تجربه‌های سینمایی مستقل و مینی‌سریال‌ها",
    allLabel: "همه",
    items: [
      {
        id: "requiem",
        title: "Requiem for a Dream",
        category: "ورزشی / سینمایی",
        views: "7.9M بازدید",
        summary: "فیلم ورزشی پرانرژی و اتمسفریک بر پایه ریتم، تنش و اشتیاق.",
        image: "/assets/story-cards/card-1.webp",
      },
      {
        id: "red-one",
        title: "The Red One",
        category: "علمی‌تخیلی / مینی‌سریال",
        views: "5.3M بازدید",
        summary: "جهان سینمایی عمودی و اورجینال به خلق و کارگردانی امیررضا ویژن.",
        image: "/assets/story-cards/card-2.webp",
      },
      {
        id: "legacy",
        title: "Legacy",
        category: "ورزشی / سینمایی",
        views: "3.8M بازدید",
        summary: "ادای احترام بصری و احساسی با قاب‌بندی حماسی و روایت انسانی.",
        image: "/assets/story-cards/card-3.webp",
      },
      {
        id: "crossover",
        title: "Cross Over",
        category: "کراس‌اور سینمایی",
        views: "2.1M بازدید",
        summary: "تلاقی یکپارچه کاراکترها و دنیاها با نورپردازی و زبان دوربین واحد.",
        image: "/assets/story-cards/card-4.webp",
      },
      {
        id: "titanic",
        title: "Titanic: Could Jack Have Survived?!",
        category: "روایت جایگزین",
        views: "1.7M بازدید",
        summary: "بازآفرینی وایرال یکی از مشهورترین پایان‌های تاریخ سینما با جزئیات دقیق.",
        image: "/assets/story-cards/card-5.webp",
      },
      {
        id: "leon",
        title: "Leon 2026",
        category: "بازآفرینی سینمایی",
        views: "1.0M بازدید",
        summary: "مطالعه شخصیت نئونوآر مدرن با بافت فیلم ملموس و ریتم حساب‌شده.",
        image: "/assets/story-cards/card-6.webp",
      },
    ],
  },
  originalSeries: {
    eyebrow: "۰۶ / سریال اورجینال",
    title: "THE RED ONE",
    subtitle: "یک جهان سینمایی عمودی.",
    stats: [
      { label: "بازدید ثبت‌شده", value: "5.3M" },
      { label: "فرمت", value: "مینی‌سریال عمودی" },
      { label: "خالق اثر", value: "Amirrezavision" },
    ],
    desc: "طراحی‌شده به‌صورت بومی برای نمایشگر موبایل با حفظ قاب‌بندی سینمایی، هویت ثابت کاراکترها و تعلیق قسمت‌به‌قسمت.",
  },
  cases: {
    eyebrow: "۰۷ / کیس‌های تجاری",
    title: "کمپین‌های برند مهندسی‌شده برای جلب توجه.",
    featured: [
      {
        id: "capcut",
        eyebrow: "کیس ۰۱ · کمپین جهانی",
        client: "CapCut Global AI LAB",
        headline: "طراحی کاراکتر دیجیتال اصیل و تولید کامل فیلم کمپین.",
        points: [
          "ایده‌پردازی و نگارش فیلم‌نامه",
          "طراحی کاراکتر اختصاصی (ANNA)",
          "کارگردانی هنری سینمایی",
          "تولید صفر تا صد ویدیو با هوش مصنوعی",
        ],
      },
      {
        id: "pollo",
        eyebrow: "کیس ۰۲ · فیلم سفارشی",
        client: "Pollo AI — یک رویارویی خیالی",
        headline: "فیلم داستانی با ماندگاری بالا و بازتاب بین‌المللی.",
        metric: "800K بازدید ثبت‌شده",
        points: [
          "مفهوم داستانی و ریتم بصری",
          "بازنشر و تحسین توسط Arising AI",
          "نورپردازی و بازی چهره یکپارچه",
        ],
      },
    ],
    moreTitle: "سایر کمپین‌های برند",
    more: [
      { brand: "Syntx", views: "500K بازدید", note: "تولید کمپین برند" },
      { brand: "Apetelligence", views: "103K بازدید", note: "برنامه همکاری خالقان" },
      { brand: "Astorie.ai", views: "35K بازدید", note: "تولید ویدیوی سفارشی" },
    ],
  },
  recognition: {
    eyebrow: "۰۸ / بازتاب جهانی",
    title: "معرفی‌شده در رسانه‌های بین‌المللی هوش مصنوعی و خلاقیت.",
    quoteSource: "Arising AI",
    quoteText: "شناخته‌شده به دلیل عبور دادن سینمای مولد از دموهای فنی به داستان‌گویی واقعی و احساسی.",
    features: [
      {
        channel: "AI Updates Hub",
        stats: [
          { value: "34.9K", label: "لایک" },
          { value: "10.6K", label: "اشتراک‌گذاری" },
          { value: "1,344", label: "بازنشر" },
          { value: "2,462", label: "ذخیره" },
        ],
      },
      {
        channel: "Nerds de Negócios",
        stats: [
          { value: "24.1K", label: "لایک" },
          { value: "6,111", label: "اشتراک‌گذاری" },
          { value: "822", label: "بازنشر" },
          { value: "1,627", label: "ذخیره" },
        ],
      },
    ],
  },
  industries: {
    eyebrow: "۰۹ / صنایع منتخب",
    title: "نه شاخه تخصصی در پروژه‌های تجاری و روایی.",
    items: [
      "ورزشی",
      "فیلم برند",
      "موزیک ویدیو",
      "جواهرات",
      "عطر",
      "زیبایی",
      "پرتره مد",
      "مبلمان",
      "انیمیشن",
    ],
  },
  characters: {
    eyebrow: "۱۰ / طراحی کاراکتر",
    title: "انسان‌های دیجیتال با هویت ثابت برای داستان و تبلیغات.",
    items: [
      {
        name: "ANNA",
        role: "انسان دیجیتال اورجینال · CapCut AI LAB",
        desc: "شخصیت با ثبات چندزاویه، طراحی‌شده برای کمپین‌های تجاری شاخص.",
      },
      {
        name: "پرسونای اختصاصی برند",
        role: "تبلیغات سبک UGC",
        desc: "سخنگوی طبیعی و صمیمی متناسب با نرخ تبدیل بالا در شبکه‌های اجتماعی.",
      },
      {
        name: "انسان دیجیتال سینمایی",
        role: "روایت و فیلم",
        desc: "شخصیت دراماتیک و پرجزئیات برای کلوزآپ‌ها و نورپردازی اتمسفریک.",
      },
    ],
  },
  workflow: {
    eyebrow: "۱۱ / فرآیند و ابزارها",
    title: "شش مرحله منظم از فیلم‌نامه تا خروجی نهایی.",
    steps: [
      { num: "01", title: "ایده", desc: "هوک اصلی، ایده بصری و زاویه دید مخاطب." },
      { num: "02", title: "فیلم‌نامه", desc: "روایت صحنه‌به‌صحنه، صدا و ریتم." },
      { num: "03", title: "طراحی", desc: "برگه کاراکتر، نورپردازی و مرجع سه‌بعدی." },
      { num: "04", title: "تولید", desc: "تولید کنترل‌شده تصویر و ویدیو با AI." },
      { num: "05", title: "تدوین", desc: "ریتم، طراحی صدا، موسیقی و اصلاح رنگ." },
      { num: "06", title: "تحویل", desc: "خروجی استاندارد برای انتشار جهانی." },
    ],
    toolkitTitle: "ابزارهای تولید",
    toolkit: [
      { category: "هوش مصنوعی مولد", detail: "خطوط تولید تصویر و ویدیو" },
      { category: "تولید و پس‌تولید", detail: "Premiere Pro / CapCut" },
      { category: "سه‌بعدی و فضا", detail: "Autodesk 3ds Max" },
    ],
    whyTitle: "چرا همکاری؟",
    why: [
      { title: "مالکیت خلاقانه", desc: "یک دید کارگردانی واحد از ایده تا تدوین نهایی." },
      { title: "تسلط سینمایی", desc: "ریشه‌دار در زبان سینما، طراحی سه‌بعدی و موسیقی." },
      { title: "اثرگذاری واقعی", desc: "بیش از ۲۳.۲ میلیون بازدید ارگانیک اثبات‌شده." },
    ],
  },
  closing: {
    eyebrow: "آماده همکاری‌های بین‌المللی",
    title: "بیایید اثری ماندگار بسازیم.",
    subtitle: "برندها · آژانس‌های خلاق · فیلم و داستان‌گویی بصری",
    emailLabel: "ایمیل",
    email: "amirrezakarbaschi@gmail.com",
    instagramLabel: "اینستاگرام",
    instagram: "@amirrezavision",
    ctaEmail: "شروع همکاری",
  },
};

const CHROME_OVERRIDES: Partial<
  Record<
    Lang,
    Pick<PortfolioData, "backHome" | "myPanel" | "navLabels">
  >
> = {
  pt: {
    backHome: "Voltar ao Início",
    myPanel: "Meu Painel",
    navLabels: {
      overview: "Visão Geral",
      works: "Obras Selecionadas",
      cases: "Cases de Marca",
      workflow: "Fluxo",
      contact: "Contato",
    },
  },
  es: {
    backHome: "Volver al Inicio",
    myPanel: "Mi Panel",
    navLabels: {
      overview: "Resumen",
      works: "Obras Selectas",
      cases: "Casos de Marca",
      workflow: "Proceso",
      contact: "Contacto",
    },
  },
  de: {
    backHome: "Zur Startseite",
    myPanel: "Mein Panel",
    navLabels: {
      overview: "Überblick",
      works: "Ausgewählte Werke",
      cases: "Marken-Cases",
      workflow: "Workflow",
      contact: "Kontakt",
    },
  },
  ru: {
    backHome: "На главную",
    myPanel: "Мой кабинет",
    navLabels: {
      overview: "Обзор",
      works: "Избранное",
      cases: "Кейсы брендов",
      workflow: "Процесс",
      contact: "Контакт",
    },
  },
};

export function getPortfolioData(lang: Lang): PortfolioData {
  if (lang === "fa") return FA_PORTFOLIO;
  const override = CHROME_OVERRIDES[lang];
  if (!override) return EN_PORTFOLIO;
  return { ...EN_PORTFOLIO, ...override };
}
