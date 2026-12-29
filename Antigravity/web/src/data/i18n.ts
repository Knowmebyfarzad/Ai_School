export type Lang = "en" | "fa" | "pt" | "es" | "de" | "ru";

export const LANG_LIST: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "fa", label: "فارسی" },
  { code: "pt", label: "Português (BR)" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
  { code: "ru", label: "Русский" },
];

export const NAV_PANEL_LABEL: Record<Lang, string> = {
  en: "My Panel",
  fa: "پنل من",
  pt: "Meu Painel",
  es: "Mi Panel",
  de: "Mein Panel",
  ru: "Мой кабинет",
};

export const NAV_PORTFOLIO_LABEL: Record<Lang, string> = {
  en: "View Portfolio",
  fa: "مشاهده پورتفولیو",
  pt: "Ver Portfólio",
  es: "Ver Portafolio",
  de: "Portfolio ansehen",
  ru: "Портфолио",
};

export interface PillarPath {
  num: string;
  title: string;
  sub: string;
  bullets: string[];
  more: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface LocaleData {
  dir: "ltr" | "rtl";
  nav: {
    role: string;
    home: string;
    about: string;
    projects: string;
    skills: string;
    contact: string;
    talk: string;
  };
  hero: {
    pill: string;
    line1: string;
    line2: string;
    role: string;
    quote: string;
    ctaPrimary: string;
    ctaSecondary: string;
    stat1Label: string;
    stat2Label: string;
    stat3Label: string;
    scrollLabel: string;
  };
  vision: {
    followers: string;
    ig: string;
    thanks: string;
  };
  story: {
    eyebrow: string;
    headline: string;
    sub: string;
    cta: string;
    process: (string | [string, number])[];
    skyTop: [string, number][];
    skyBottom: [string, number][];
  };
  curriculum: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    sub: string;
    moreLabel: string;
    lessLabel: string;
    paths: PillarPath[];
  };
  faq: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    items: FaqItem[];
  };
  contact: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    desc: string;
    ctaIg: string;
    ctaEmail: string;
    role: string;
  };
  footer: {
    tag: string;
    quick: string;
    langs: string;
    rights: string;
    made: string;
  };
}

export const I18N: Record<"en" | "fa", LocaleData> = {
  en: {
    dir: "ltr",
    nav: {
      role: "AI Content Creator",
      home: "Home",
      about: "About",
      projects: "Projects",
      skills: "Skills",
      contact: "Contact",
      talk: "My Panel",
    },
    hero: {
      pill: "AI • Content • Creativity",
      line1: "AMIRREZA",
      line2: "VISION",
      role: "AI Content Creator",
      quote: "Turn ideas into stunning content with the power of AI.",
      ctaPrimary: "Explore My Work",
      ctaSecondary: "Watch Intro",
      stat1Label: "Followers",
      stat2Label: "Projects",
      stat3Label: "Years Experience",
      scrollLabel: "Scroll to explore",
    },
    vision: {
      followers: "Followers",
      ig: "Instagram",
      thanks: "Thank You All",
    },
    story: {
      eyebrow: "Ideas in Motion",
      headline: "Ideas in Motion",
      sub: "Turning concepts into working visual stories and digital systems.",
      cta: "Explore the curriculum",
      process: [["From", 1], ["prompt", 0], "CHIP", ["to", 1], ["product", 0], "BREAK", ["built", 0], ["through", 1], ["real process", 0]],
      skyTop: [["Not just", 1], ["prompts", 0]],
      skyBottom: [["Real", 1], ["content", 0], ["that", 1], ["converts", 0]],
    },
    curriculum: {
      eyebrow: "Inside the studio",
      titleStart: "Four pillars.",
      titleAccent: "One vision.",
      sub: "How Amirreza Vision designs, produces, and scales visual stories.",
      moreLabel: "View {n} more items",
      lessLabel: "Show less",
      paths: [
        {
          num: "01",
          title: "Visual Direction",
          sub: "Cinematic framing, lighting and brand language",
          bullets: [
            "End-to-end art direction for reels, short films and brand campaigns",
            "Consistent visual identity from concept sketch to final grade",
            "Platform-native storytelling for Instagram, YouTube and LinkedIn",
            "High-retention pacing and editorial structure",
          ],
          more: [
            "Custom LUTs and lighting setups",
            "Storyboarding and shot-list systems",
          ],
        },
        {
          num: "02",
          title: "AI Production",
          sub: "AI for faster, more expressive execution",
          bullets: [
            "Precision prompts and workflows for image, video, voice and copy",
            "Repeatable daily pipelines built for speed without losing craft",
            "Full AI tool stack integration across generation and editing",
            "Cohesive visual output that stays true to your brand",
          ],
          more: [
            "Monthly AI workflow updates",
            "Quality-control standards before publishing",
          ],
        },
        {
          num: "03",
          title: "Community",
          sub: "Feedback, connection and creative exchange",
          bullets: [
            "A focused network of creators, designers and builders",
            "Direct creative critiques and collaborative feedback",
            "Monthly visual challenges and shared experiments",
            "Connecting with 100K+ engaged followers and peers",
          ],
          more: [
            "Early previews of new visual experiments",
            "Live Q&A breakdowns",
          ],
        },
        {
          num: "04",
          title: "Systems & Toolkit",
          sub: "Ready assets for daily creative execution",
          bullets: [
            "100+ production templates, prompts and motion presets",
            "Structured ideation cards for daily creative sprints",
            "Content calendars and release pipelines",
            "Proven frameworks from top-performing visual posts",
          ],
          more: [
            "Hook and narrative frameworks",
            "Thumbnail and cover composition guides",
          ],
        },
      ],
    },
    faq: {
      eyebrow: "Questions",
      titleStart: "Frequently asked",
      titleAccent: "questions",
      items: [
        {
          q: "What is Amirreza Vision?",
          a: "A creative AI studio and personal brand focused on cinematic visual storytelling, AI production workflows, and digital content systems.",
        },
        {
          q: "What kind of projects do you work on?",
          a: "AI-assisted short films, brand visuals, social campaigns, creative direction, and scalable content pipelines.",
        },
        {
          q: "How did the 100K+ workflow start?",
          a: "By combining disciplined visual storytelling with modern generative AI tools — turning raw concepts into consistent, high-impact posts.",
        },
        {
          q: "How can we collaborate?",
          a: "Use the Let's Talk button or reach out via Instagram to discuss creative direction, brand campaigns, or studio collaborations.",
        },
      ],
    },
    contact: {
      eyebrow: "Contact",
      titleStart: "Let's build",
      titleAccent: "something remarkable",
      desc: "Available for creative direction, brand campaigns, and AI visual production. Reach out directly to start a conversation.",
      ctaIg: "Message on Instagram",
      ctaEmail: "Send an Email",
      role: "Founder & Creative Director",
    },
    footer: {
      tag: "Creative AI direction, visual systems, and storytelling.",
      quick: "Quick links",
      langs: "Languages",
      rights: "© 2026 Amirreza Vision. All rights reserved.",
      made: "Made with care — designed to move.",
    },
  },
  fa: {
    dir: "rtl",
    nav: {
      role: "خالق محتوای هوش مصنوعی",
      home: "خانه",
      about: "درباره من",
      projects: "پروژه‌ها",
      skills: "مهارت‌ها",
      contact: "تماس",
      talk: "پنل من",
    },
    hero: {
      pill: "هوش مصنوعی • محتوا • خلاقیت",
      line1: "امیررضا",
      line2: "ویژن",
      role: "خالق محتوای هوش مصنوعی",
      quote: "ایده‌ها را با قدرت هوش مصنوعی به محتوای خیره‌کننده تبدیل کن.",
      ctaPrimary: "مشاهده آثار",
      ctaSecondary: "مشاهده معرفی",
      stat1Label: "فالوور",
      stat2Label: "پروژه",
      stat3Label: "سال تجربه",
      scrollLabel: "برای کاوش اسکرول کنید",
    },
    vision: {
      followers: "فالوور",
      ig: "اینستاگرام",
      thanks: "ممنون از همه‌تون",
    },
    story: {
      eyebrow: "ایده‌ها در حرکت",
      headline: "ایده‌ها در حرکت",
      sub: "تبدیل مفاهیم خام به داستان‌های بصری و سیستم‌های دیجیتال کارآمد.",
      cta: "مشاهده ساختار و مسیرها",
      process: [["از", 1], ["پرامپت", 0], "CHIP", ["تا", 1], ["محصول", 0], "BREAK", ["ساخته‌شده", 0], ["با", 1], ["فرآیند واقعی", 0]],
      skyTop: [["فقط", 1], ["پرامپت نیست", 0]],
      skyBottom: [["محتوای", 0], ["واقعی", 1], ["که", 1], ["نتیجه می‌دهد", 0]],
    },
    curriculum: {
      eyebrow: "درون استودیو",
      titleStart: "چهار ستون.",
      titleAccent: "یک چشم‌انداز.",
      sub: "نحوه طراحی، تولید و مقیاس‌دهی داستان‌های بصری در امیررضا ویژن.",
      moreLabel: "مشاهده {n} مورد دیگر",
      lessLabel: "نمایش کمتر",
      paths: [
        {
          num: "01",
          title: "کارگردانی بصری",
          sub: "قاب‌بندی سینمایی، نورپردازی و زبان برند",
          bullets: [
            "کارگردانی هنری کامل برای ریلز، ویدیوهای کوتاه و کمپین‌های برند",
            "هویت بصری یکپارچه از اتود اولیه تا اصلاح رنگ نهایی",
            "داستان‌سرایی تخصصی متناسب با اینستاگرام، یوتیوب و لینکدین",
            "ریتم تدوین حرفه‌ای و ساختار حفظ مخاطب",
          ],
          more: [
            "پریست‌های رنگ و چیدمان نور اختصاصی",
            "استوری‌بوردینگ و طراحی شات‌لیست",
          ],
        },
        {
          num: "02",
          title: "تولید با AI",
          sub: "هوش مصنوعی برای اجرای سریع‌تر و حرفه‌ای‌تر",
          bullets: [
            "پرامپت‌ها و ورک‌فلوهای دقیق برای تصویر، ویدیو، صدا و متن",
            "پایپ‌لاین روزانه تکرارپذیر با حفظ کیفیت سینمایی",
            "ترکیب کامل ابزارهای AI از تولید تا تدوین نهایی",
            "خروجی هماهنگ با هویت بصری برند",
          ],
          more: [
            "به‌روزرسانی مداوم با جدیدترین ابزارهای AI",
            "چک‌لیست کنترل کیفیت پیش از انتشار",
          ],
        },
        {
          num: "03",
          title: "کامیونیتی",
          sub: "ارتباط، بازخورد و تبادل خلاقانه",
          bullets: [
            "شبکه‌ای متمرکز از خالقان محتوا، طراحان و سازندگان",
            "نقد و بررسی خلاقانه و بازخورد مستقیم روی آثار",
            "چالش‌های بصری ماهانه و آزمایش‌های مشترک",
            "ارتباط با بیش از ۱۰۰ هزار مخاطب و همراه فعال",
          ],
          more: [
            "پیش‌نمایش زودهنگام آزمایش‌های بصری جدید",
            "جلسات پرسش‌وپاسخ و تحلیل پروژه",
          ],
        },
        {
          num: "04",
          title: "سیستم و ابزارها",
          sub: "امکانات آماده برای اجرای روزانه",
          bullets: [
            "بیش از ۱۰۰ قالب، پرامپت و پریست آماده اجرا",
            "کارت‌های ایده‌پردازی ساختاریافته برای اسپرینت‌های روزانه",
            "تقویم محتوا و جریان انتشار منظم",
            "چارچوب‌های اثبات‌شده از پست‌های پربازده",
          ],
          more: [
            "کتابخانه هوک و ساختار روایت",
            "راهنمای ترکیب‌بندی کاور و تامبنیل",
          ],
        },
      ],
    },
    faq: {
      eyebrow: "سوالات متداول",
      titleStart: "پرسش‌های",
      titleAccent: "پرتکرار",
      items: [
        {
          q: "امیررضا ویژن چیست؟",
          a: "یک استودیو خلاقیت و برند شخصی متمرکز بر داستان‌سرایی بصری سینمایی، ورک‌فلوهای هوش مصنوعی و سیستم‌های تولید محتوا.",
        },
        {
          q: "روی چه نوع پروژه‌هایی کار می‌کنید؟",
          a: "ویدیوهای کوتاه مبتنی بر AI، هویت بصری برندها، کمپین‌های شبکه‌های اجتماعی، کارگردانی خلاقانه و پایپ‌لاین‌های تولید محتوا.",
        },
        {
          q: "ورک‌فلو و رشد ۱۰۰ هزار فالوور چطور شکل گرفت؟",
          a: "با ترکیب اصول کارگردانی بصری و ابزارهای مدرن هوش مصنوعی — تبدیل ایده‌های خام به محتوای منظم و اثرگذار.",
        },
        {
          q: "چطور می‌توانیم همکاری کنیم؟",
          a: "از طریق بخش تماس با ما یا صفحه اینستاگرام می‌توانید برای همکاری‌های برندینگ، تولید محتوا و پروژه‌های خلاقانه در ارتباط باشید.",
        },
      ],
    },
    contact: {
      eyebrow: "تماس با ما",
      titleStart: "بیایید با هم",
      titleAccent: "اثر ماندگار بسازیم",
      desc: "برای کارگردانی خلاقانه، کمپین‌های برند و تولید محتوای بصری با هوش مصنوعی می‌توانید مستقیماً در ارتباط باشید.",
      ctaIg: "پیام در اینستاگرام",
      ctaEmail: "ارسال ایمیل",
      role: "مؤسس و کارگردان خلاق",
    },
    footer: {
      tag: "کارگردانی خلاقانه با AI، سیستم‌های بصری و داستان‌سرایی.",
      quick: "دسترسی سریع",
      langs: "زبان‌ها",
      rights: "© 2026 Amirreza Vision. تمامی حقوق محفوظ است.",
      made: "ساخته‌شده با دقت — طراحی‌شده برای حرکت.",
    },
  },
};

const STORY_OVERRIDES: Partial<
  Record<
    Lang,
    {
      process: (string | [string, number])[];
      skyTop: [string, number][];
    }
  >
> = {
  pt: {
    process: [["Do", 1], ["prompt", 0], "CHIP", ["ao", 1], ["produto", 0], "BREAK", ["criado", 0], ["com", 0], ["processo", 1], ["real", 0]],
    skyTop: [["Não são apenas", 1], ["prompts", 0]],
  },
  es: {
    process: [["Del", 1], ["prompt", 0], "CHIP", ["al", 1], ["producto", 0], "BREAK", ["hecho", 0], ["con", 0], ["proceso", 1], ["real", 0]],
    skyTop: [["No son solo", 1], ["prompts", 0]],
  },
  de: {
    process: [["Vom", 1], ["Prompt", 0], "CHIP", ["zum", 1], ["Produkt", 0], "BREAK", ["durch", 0], ["echten", 0], ["Prozess", 1], ["gebaut", 0]],
    skyTop: [["Nicht nur", 1], ["Prompts", 0]],
  },
  ru: {
    process: [["От", 1], ["промпта", 0], "CHIP", ["к", 1], ["продукту", 0], "BREAK", ["через", 0], ["реальный", 1], ["процесс", 0]],
    skyTop: [["Не просто", 1], ["промпты", 0]],
  },
};

export function getLocale(lang: Lang): LocaleData {
  if (lang === "fa") return I18N.fa;
  const storyOverride = STORY_OVERRIDES[lang];
  if (!storyOverride) return I18N.en;
  return {
    ...I18N.en,
    story: {
      ...I18N.en.story,
      ...storyOverride,
    },
  };
}
