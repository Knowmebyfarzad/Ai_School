"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DustParticles from "@/components/DustParticles";
import { authApi, AuthApiError } from "@/lib/auth-api";
import { localizeApiError } from "@/lib/localize-error";
import { LANG_LIST, type Lang } from "@/data/i18n";

type AuthStep = "email" | "login" | "register" | "verified_notice" | "success";

interface CopySet {
  dir: "ltr" | "rtl";
  backHome: string;
  brandPill: string;
  showcaseTitle1: string;
  showcaseTitle2: string;
  showcaseSub: string;
  emailStepTitle: string;
  emailStepSub: string;
  emailLabel: string;
  emailPlaceholder: string;
  continueBtn: string;
  changeEmail: string;
  backBtn: string;
  loginTitle: string;
  loginSub: string;
  registerTitle: string;
  registerSub: string;
  nameLabel: string;
  namePlaceholder: string;
  passwordLabel: string;
  passwordHint: string;
  passwordPlaceholder: string;
  signInBtn: string;
  createBtn: string;
  resendBtn: string;
  resentMsg: string;
  verifyTitle: string;
  verifyDesc: string;
  goToLoginBtn: string;
  successTitle: string;
  successDesc: string;
  invalidEmail: string;
  invalidName: string;
  shortPassword: string;
  showPassword: string;
  hidePassword: string;
}

const COPY: Record<Lang, CopySet> = {
  fa: {
    dir: "rtl",
    backHome: "بازگشت به صفحه اصلی",
    brandPill: "ورود یکپارچه • Amirreza Vision",
    showcaseTitle1: "ورود به دنیای",
    showcaseTitle2: "Amirreza Vision",
    showcaseSub: "تلفیق هنر بصری، هوش مصنوعی و کارگردانی خلاق در یک پنل اختصاصی.",
    emailStepTitle: "خوش آمدید",
    emailStepSub: "برای ورود یا ساخت حساب کاربری، ایمیل خود را وارد کنید.",
    emailLabel: "آدرس ایمیل",
    emailPlaceholder: "you@domain.com",
    continueBtn: "ادامه",
    changeEmail: "تغییر",
    backBtn: "بازگشت",
    loginTitle: "ورود به حساب",
    loginSub: "حساب شما شناسایی شد. رمز عبور خود را وارد کنید.",
    registerTitle: "ساخت حساب جدید",
    registerSub: "حساب جدیدی با این ایمیل ساخته می‌شود. نام و رمز عبور را وارد کنید.",
    nameLabel: "نام",
    namePlaceholder: "مثلاً امیررضا",
    passwordLabel: "رمز عبور",
    passwordHint: "حداقل ۸ کاراکتر",
    passwordPlaceholder: "••••••••••••",
    signInBtn: "ورود",
    createBtn: "ثبت‌نام",
    resendBtn: "ارسال مجدد ایمیل تأیید",
    resentMsg: "درخواست ارسال مجدد ایمیل تأیید ثبت شد.",
    verifyTitle: "حساب شما ساخته شد",
    verifyDesc: "لینک تأیید ایمیل برای شما ثبت شد. پس از تأیید ایمیل می‌توانید وارد پنل شوید.",
    goToLoginBtn: "ادامه برای ورود",
    successTitle: "ورود موفق",
    successDesc: "در حال انتقال به پنل من...",
    invalidEmail: "لطفاً یک آدرس ایمیل معتبر وارد کنید.",
    invalidName: "لطفاً نام خود را وارد کنید.",
    shortPassword: "رمز عبور باید حداقل ۸ کاراکتر باشد.",
    showPassword: "نمایش رمز عبور",
    hidePassword: "مخفی کردن رمز عبور",
  },
  en: {
    dir: "ltr",
    backHome: "Back to Home",
    brandPill: "Unified Access • Amirreza Vision",
    showcaseTitle1: "Enter the Studio",
    showcaseTitle2: "Amirreza Vision",
    showcaseSub: "Creative AI direction, visual systems, and your personal workspace in one place.",
    emailStepTitle: "Welcome",
    emailStepSub: "Enter your email to sign in or create your account.",
    emailLabel: "Email address",
    emailPlaceholder: "you@domain.com",
    continueBtn: "Continue",
    changeEmail: "Change",
    backBtn: "Back",
    loginTitle: "Welcome back",
    loginSub: "We found your account. Enter your password to continue.",
    registerTitle: "Create your account",
    registerSub: "No account found for this email. Set your name and password.",
    nameLabel: "Name",
    namePlaceholder: "Your name",
    passwordLabel: "Password",
    passwordHint: "At least 8 characters",
    passwordPlaceholder: "••••••••••••",
    signInBtn: "Sign In",
    createBtn: "Create Account",
    resendBtn: "Resend verification email",
    resentMsg: "Verification email request has been sent.",
    verifyTitle: "Account created",
    verifyDesc: "Your account is ready for email verification. Once verified, sign in to enter your panel.",
    goToLoginBtn: "Continue to Sign In",
    successTitle: "Signed in",
    successDesc: "Redirecting to your panel...",
    invalidEmail: "Please enter a valid email address.",
    invalidName: "Please enter your name.",
    shortPassword: "Password must be at least 8 characters.",
    showPassword: "Show password",
    hidePassword: "Hide password",
  },
  pt: {
    dir: "ltr",
    backHome: "Voltar ao início",
    brandPill: "Acesso Unificado • Amirreza Vision",
    showcaseTitle1: "Entre no Estúdio",
    showcaseTitle2: "Amirreza Vision",
    showcaseSub: "Direção criativa com IA, sistemas visuais e seu painel pessoal em um só lugar.",
    emailStepTitle: "Bem-vindo",
    emailStepSub: "Digite seu e-mail para entrar ou criar sua conta.",
    emailLabel: "Endereço de e-mail",
    emailPlaceholder: "voce@dominio.com",
    continueBtn: "Continuar",
    changeEmail: "Alterar",
    backBtn: "Voltar",
    loginTitle: "Bem-vindo de volta",
    loginSub: "Encontramos sua conta. Digite sua senha para continuar.",
    registerTitle: "Criar sua conta",
    registerSub: "Nenhuma conta encontrada para este e-mail. Defina seu nome e senha.",
    nameLabel: "Nome",
    namePlaceholder: "Seu nome",
    passwordLabel: "Senha",
    passwordHint: "Pelo menos 8 caracteres",
    passwordPlaceholder: "••••••••••••",
    signInBtn: "Entrar",
    createBtn: "Criar conta",
    resendBtn: "Reenviar e-mail de verificação",
    resentMsg: "Solicitação de reenvio enviada.",
    verifyTitle: "Conta criada",
    verifyDesc: "Sua conta está pronta para verificação por e-mail. Após verificar, entre no seu painel.",
    goToLoginBtn: "Continuar para entrar",
    successTitle: "Conectado",
    successDesc: "Redirecionando para o seu painel...",
    invalidEmail: "Por favor, insira um e-mail válido.",
    invalidName: "Por favor, insira seu nome.",
    shortPassword: "A senha deve ter pelo menos 8 caracteres.",
    showPassword: "Mostrar senha",
    hidePassword: "Ocultar senha",
  },
  es: {
    dir: "ltr",
    backHome: "Volver al inicio",
    brandPill: "Acceso Unificado • Amirreza Vision",
    showcaseTitle1: "Entra al Estudio",
    showcaseTitle2: "Amirreza Vision",
    showcaseSub: "Dirección creativa con IA, sistemas visuales y tu espacio personal en un solo lugar.",
    emailStepTitle: "Bienvenido",
    emailStepSub: "Ingresa tu correo electrónico para iniciar sesión o crear tu cuenta.",
    emailLabel: "Correo electrónico",
    emailPlaceholder: "tu@dominio.com",
    continueBtn: "Continuar",
    changeEmail: "Cambiar",
    backBtn: "Atrás",
    loginTitle: "Bienvenido de nuevo",
    loginSub: "Encontramos tu cuenta. Ingresa tu contraseña para continuar.",
    registerTitle: "Crea tu cuenta",
    registerSub: "No hay una cuenta con este correo. Ingresa tu nombre y contraseña.",
    nameLabel: "Nombre",
    namePlaceholder: "Tu nombre",
    passwordLabel: "Contraseña",
    passwordHint: "Mínimo 8 caracteres",
    passwordPlaceholder: "••••••••••••",
    signInBtn: "Iniciar sesión",
    createBtn: "Crear cuenta",
    resendBtn: "Reenviar correo de verificación",
    resentMsg: "Se envió la solicitud de reenvío.",
    verifyTitle: "Cuenta creada",
    verifyDesc: "Tu cuenta está lista para verificación por correo. Una vez verificada, inicia sesión.",
    goToLoginBtn: "Continuar para iniciar sesión",
    successTitle: "Sesión iniciada",
    successDesc: "Redirigiendo a tu panel...",
    invalidEmail: "Por favor, ingresa un correo válido.",
    invalidName: "Por favor, ingresa tu nombre.",
    shortPassword: "La contraseña debe tener al menos 8 caracteres.",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
  },
  de: {
    dir: "ltr",
    backHome: "Zurück zur Startseite",
    brandPill: "Einheitlicher Zugang • Amirreza Vision",
    showcaseTitle1: "Betritt das Studio",
    showcaseTitle2: "Amirreza Vision",
    showcaseSub: "Kreative KI-Regie, visuelle Systeme und dein persönlicher Bereich an einem Ort.",
    emailStepTitle: "Willkommen",
    emailStepSub: "Gib deine E-Mail-Adresse ein, um dich anzumelden oder ein Konto zu erstellen.",
    emailLabel: "E-Mail-Adresse",
    emailPlaceholder: "du@domain.com",
    continueBtn: "Weiter",
    changeEmail: "Ändern",
    backBtn: "Zurück",
    loginTitle: "Willkommen zurück",
    loginSub: "Wir haben dein Konto gefunden. Gib dein Passwort ein.",
    registerTitle: "Konto erstellen",
    registerSub: "Kein Konto für diese E-Mail gefunden. Gib deinen Namen und dein Passwort ein.",
    nameLabel: "Name",
    namePlaceholder: "Dein Name",
    passwordLabel: "Passwort",
    passwordHint: "Mindestens 8 Zeichen",
    passwordPlaceholder: "••••••••••••",
    signInBtn: "Anmelden",
    createBtn: "Konto erstellen",
    resendBtn: "Bestätigungs-E-Mail erneut senden",
    resentMsg: "Die Bestätigungsanfrage wurde gesendet.",
    verifyTitle: "Konto erstellt",
    verifyDesc: "Dein Konto wartet auf die E-Mail-Bestätigung. Danach kannst du dich anmelden.",
    goToLoginBtn: "Weiter zur Anmeldung",
    successTitle: "Angemeldet",
    successDesc: "Weiterleitung zu deinem Panel...",
    invalidEmail: "Bitte gib eine gültige E-Mail-Adresse ein.",
    invalidName: "Bitte gib deinen Namen ein.",
    shortPassword: "Das Passwort muss mindestens 8 Zeichen lang sein.",
    showPassword: "Passwort anzeigen",
    hidePassword: "Passwort verbergen",
  },
  ru: {
    dir: "ltr",
    backHome: "На главную",
    brandPill: "Единый вход • Amirreza Vision",
    showcaseTitle1: "Войти в студию",
    showcaseTitle2: "Amirreza Vision",
    showcaseSub: "Креативное ИИ-направление, визуальные системы и ваш личный кабинет.",
    emailStepTitle: "Добро пожаловать",
    emailStepSub: "Введите e-mail, чтобы войти или создать аккаунт.",
    emailLabel: "Электронная почта",
    emailPlaceholder: "you@domain.com",
    continueBtn: "Продолжить",
    changeEmail: "Изменить",
    backBtn: "Назад",
    loginTitle: "С возвращением",
    loginSub: "Аккаунт найден. Введите пароль для входа.",
    registerTitle: "Создать аккаунт",
    registerSub: "Аккаунт не найден. Укажите имя и пароль.",
    nameLabel: "Имя",
    namePlaceholder: "Ваше имя",
    passwordLabel: "Пароль",
    passwordHint: "Минимум 8 символов",
    passwordPlaceholder: "••••••••••••",
    signInBtn: "Войти",
    createBtn: "Создать аккаунт",
    resendBtn: "Отправить письмо повторно",
    resentMsg: "Запрос на повторную отправку отправлен.",
    verifyTitle: "Аккаунт создан",
    verifyDesc: "Аккаунт готов к подтверждению по почте. После подтверждения выполните вход.",
    goToLoginBtn: "Перейти ко входу",
    successTitle: "Вход выполнен",
    successDesc: "Переход в ваш кабинет...",
    invalidEmail: "Пожалуйста, введите корректный e-mail.",
    invalidName: "Пожалуйста, введите ваше имя.",
    shortPassword: "Пароль должен содержать минимум 8 символов.",
    showPassword: "Показать пароль",
    hidePassword: "Скрыть пароль",
  },
};

export default function AuthExperience() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [step, setStep] = useState<AuthStep>("email");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [canResend, setCanResend] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("vp-lang") as Lang | null;
    if (saved && LANG_LIST.some((l) => l.code === saved)) {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    const activeDir = lang === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.documentElement.dir = activeDir;
    localStorage.setItem("vp-lang", lang);
  }, [lang]);

  useEffect(() => {
    // Redirect automatically if a valid refresh session already exists
    let mounted = true;
    authApi.refresh().then((user) => {
      if (mounted && user) {
        const isAdmin = Boolean(
          user.permissions?.includes("admin.access") || user.roles?.includes("super_admin")
        );
        router.replace(isAdmin ? "/admin" : "/panel");
      }
    });
    return () => {
      mounted = false;
    };
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (step === "email") emailRef.current?.focus();
      else if (step === "login") passwordRef.current?.focus();
      else if (step === "register") nameRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    const close = () => setLangMenuOpen(false);
    if (langMenuOpen) document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [langMenuOpen]);

  const c = COPY[lang] ?? COPY.en;

  function goBackToEmail() {
    setError(null);
    setNotice(null);
    setCanResend(false);
    setPassword("");
    setShowPassword(false);
    setStep("email");
  }

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setNotice(null);
    setCanResend(false);

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(c.invalidEmail);
      return;
    }

    setEmail(trimmed);
    setLoading(true);
    try {
      const result = await authApi.checkEmail(trimmed);
      setPassword("");
      setShowPassword(false);
      setStep(result.exists ? "login" : "register");
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      const code = err instanceof AuthApiError ? err.code : undefined;
      setError(localizeApiError(raw, lang, "checkEmailFailed", code));
    } finally {
      setLoading(false);
    }
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setNotice(null);
    setCanResend(false);

    if (!password) {
      setError(c.shortPassword);
      return;
    }

    setLoading(true);
    try {
      const result = await authApi.login(email, password);
      const isAdmin = Boolean(
        result.user?.permissions?.includes("admin.access") ||
          result.user?.roles?.includes("super_admin")
      );
      setStep("success");
      window.setTimeout(() => {
        router.push(isAdmin ? "/admin" : "/panel");
      }, 650);
    } catch (err) {
      const code = err instanceof AuthApiError ? err.code : undefined;
      if (code === "EMAIL_NOT_VERIFIED") {
        setCanResend(true);
      }
      const raw = err instanceof Error ? err.message : "";
      setError(localizeApiError(raw, lang, "signInFailed", code));
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setNotice(null);

    if (!displayName.trim()) {
      setError(c.invalidName);
      return;
    }
    if (password.length < 8) {
      setError(c.shortPassword);
      return;
    }

    setLoading(true);
    try {
      await authApi.register(email, displayName.trim(), password);
      setPassword("");
      setShowPassword(false);
      setStep("verified_notice");
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      const code = err instanceof AuthApiError ? err.code : undefined;
      setError(localizeApiError(raw, lang, "registerFailed", code));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      await authApi.resendVerification(email);
      setNotice(c.resentMsg);
      setCanResend(false);
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      const code = err instanceof AuthApiError ? err.code : undefined;
      setError(localizeApiError(raw, lang, "resendFailed", code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      dir={c.dir}
      className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#07080D] text-[#f3f4f6]"
    >
      {/* Editorial Ambient Glow + Volumetric Beam + Dust Particles (matching Homepage) */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 50% 24%, rgba(214, 199, 178, 0.09) 0%, rgba(148, 163, 184, 0.05) 38%, #07080D 76%)",
        }}
      />
      <div className="vision-beam opacity-45" aria-hidden="true" />
      <DustParticles count={20} bottomFocus={false} />
      <DustParticles count={12} bottomFocus={true} />

      {/* Top Minimal Floating Bar */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="liquid-glass-pill px-4 py-2 rounded-full inline-flex items-center gap-2.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition group"
        >
          <span className="transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5">
            {c.dir === "rtl" ? "→" : "←"}
          </span>
          <span>{c.backHome}</span>
        </Link>

        {/* 6-Language Dropdown (same as Homepage Navbar) */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            className="liquid-glass-pill px-3.5 py-2 rounded-full text-xs font-bold text-blue-100 hover:bg-white/10 transition inline-flex items-center gap-1.5"
            aria-haspopup="listbox"
            aria-expanded={langMenuOpen}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-blue-300" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
              <path
                d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
            <span>{lang.toUpperCase()}</span>
          </button>

          {langMenuOpen && (
            <div
              role="listbox"
              className="liquid-glass-menu absolute top-[calc(100%+10px)] end-0 min-w-[185px] rounded-2xl p-1.5 z-50"
            >
              {LANG_LIST.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={lang === item.code}
                  onClick={() => {
                    setLang(item.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                    lang === item.code
                      ? "bg-blue-500/25 text-white"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] font-bold text-blue-300/80 uppercase">
                    {item.code}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Main Split Editorial Layout */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left / Brand Atmospheric Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-start">
            <div
              className="anim-up inline-flex items-center gap-2.5 glass-pill px-4 py-1.5 rounded-full text-xs text-[#D6C7B2]"
              style={{ animationDelay: "0.05s" }}
            >
              <span className="w-2 h-2 rounded-full bg-[#D6C7B2] animate-pulse shadow-[0_0_10px_rgba(214,199,178,0.8)]" />
              <span>{c.brandPill}</span>
            </div>

            <div className="anim-up space-y-2" style={{ animationDelay: "0.14s" }}>
              <div className="inline-flex items-center gap-3 mb-2">
                <span className="text-2xl sm:text-3xl font-bold tracking-wider bg-gradient-to-r from-white to-[#D6C7B2] bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(214,199,178,0.35)]">
                  AV
                </span>
                <span className="h-5 w-px bg-white/20" aria-hidden="true" />
                <span className="text-xs sm:text-sm uppercase tracking-[0.22em] text-slate-400">
                  Studio Access
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold hero-title-grad leading-[1.1] tracking-tight">
                <span className="block">{c.showcaseTitle1}</span>
                <span className="block bg-gradient-to-r from-[#F5EFE6] via-[#D6C7B2] to-[#94A3B8] bg-clip-text text-transparent">
                  {c.showcaseTitle2}
                </span>
              </h1>
            </div>

            <p
              className="anim-up text-sm sm:text-base text-slate-400 font-light leading-relaxed max-w-md mx-auto lg:mx-0"
              style={{ animationDelay: "0.24s" }}
            >
              {c.showcaseSub}
            </p>
          </div>

          {/* Right / Bespoke Glass Auth Surface */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto lg:ms-auto lg:me-0">
            <div
              className="anim-up relative rounded-[28px] border border-white/15 bg-gradient-to-br from-[#131622]/90 via-[#0C0E16]/95 to-[#08090E]/98 backdrop-blur-2xl shadow-[0_30px_90px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.22)] p-6 sm:p-9 overflow-hidden"
              style={{ animationDelay: "0.18s" }}
            >
              {/* Subtle top champagne rim glow */}
              <div
                className="pointer-events-none absolute -top-24 inset-x-10 h-36 rounded-full blur-3xl opacity-35"
                style={{ background: "radial-gradient(circle, rgba(214,199,178,0.45), transparent 70%)" }}
              />

              {/* Step Progress Indicator */}
              <div className="relative z-10 flex items-center justify-between mb-7">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      step === "email" ? "w-8 bg-[#D6C7B2]" : "w-3 bg-white/25"
                    }`}
                  />
                  <span
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      step === "login" || step === "register"
                        ? "w-8 bg-[#D6C7B2]"
                        : step === "verified_notice" || step === "success"
                          ? "w-3 bg-[#D6C7B2]/60"
                          : "w-3 bg-white/15"
                    }`}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500 tracking-wider uppercase">
                  Amirreza Vision
                </span>
              </div>

              {/* Error Banner */}
              {error && (
                <div
                  key={error}
                  role="alert"
                  className="auth-error-shake relative z-10 mb-5 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200 leading-relaxed"
                >
                  <p>{error}</p>
                  {canResend && (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={loading}
                      className="mt-2 inline-flex items-center text-[11px] font-semibold text-[#D6C7B2] hover:underline disabled:opacity-50"
                    >
                      {c.resendBtn}
                    </button>
                  )}
                </div>
              )}

              {/* Info Notice */}
              {notice && (
                <div
                  role="status"
                  className="auth-step-enter relative z-10 mb-5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 leading-relaxed"
                >
                  {notice}
                </div>
              )}

              {/* STEP 1: EMAIL ONLY */}
              {step === "email" && (
                <form key="step-email" onSubmit={handleEmailSubmit} className="auth-step-enter relative z-10 space-y-6" noValidate>
                  <div className="space-y-1.5">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      {c.emailStepTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {c.emailStepSub}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
                      {c.emailLabel}
                    </label>
                    <div className="relative group">
                      <span className="pointer-events-none absolute inset-y-0 start-4 flex items-center text-slate-500 group-focus-within:text-[#D6C7B2] transition-colors">
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <rect x="3" y="5" width="18" height="14" rx="3" />
                          <path d="m4 7 8 6 8-6" />
                        </svg>
                      </span>
                      <input
                        ref={emailRef}
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        dir="ltr"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={c.emailPlaceholder}
                        className="w-full rounded-2xl bg-black/45 border border-white/12 ps-11 pe-4 py-3.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-[#D6C7B2]/75 focus:ring-2 focus:ring-[#D6C7B2]/20 transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-full bg-[#D6C7B2] text-[#090B11] font-semibold text-sm hover:bg-[#e5d8c5] active:scale-[0.985] disabled:opacity-60 disabled:pointer-events-none transition-all btn-glow inline-flex items-center justify-center gap-2.5"
                  >
                    {loading ? (
                      <span className="w-4 h-4 border-2 border-[#090B11]/30 border-t-[#090B11] rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>{c.continueBtn}</span>
                        <span className={c.dir === "rtl" ? "rotate-180 inline-block" : ""}>→</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* STEP 2A: EXISTING USER -> PASSWORD ONLY */}
              {step === "login" && (
                <form key="step-login" onSubmit={handleLoginSubmit} className="auth-step-enter relative z-10 space-y-5" noValidate>
                  <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                      {c.loginTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {c.loginSub}
                    </p>
                  </div>

                  {/* Preserved Email Pill */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-2.5">
                    <span className="text-xs sm:text-sm text-slate-200 truncate font-mono" dir="ltr">
                      {email}
                    </span>
                    <button
                      type="button"
                      onClick={goBackToEmail}
                      className="text-xs font-semibold text-[#D6C7B2] hover:text-white transition shrink-0"
                    >
                      {c.changeEmail}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="auth-login-password" className="block text-xs font-medium text-slate-300">
                      {c.passwordLabel}
                    </label>
                    <div className="relative group">
                      <span className="pointer-events-none absolute inset-y-0 start-4 flex items-center text-slate-500 group-focus-within:text-[#D6C7B2] transition-colors">
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <rect x="4" y="11" width="16" height="9" rx="2.5" />
                          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                        </svg>
                      </span>
                      <input
                        ref={passwordRef}
                        id="auth-login-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        dir="ltr"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={c.passwordPlaceholder}
                        className="w-full rounded-2xl bg-black/45 border border-white/12 ps-11 pe-11 py-3.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-[#D6C7B2]/75 focus:ring-2 focus:ring-[#D6C7B2]/20 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? c.hidePassword : c.showPassword}
                        className="absolute inset-y-0 end-3.5 flex items-center text-slate-400 hover:text-white transition"
                      >
                        {showPassword ? (
                          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 4.2A10.4 10.4 0 0 1 12 4c5.5 0 9.5 4.5 10.5 8-.4 1.3-1.2 2.7-2.4 3.9M6.2 6.2C4.2 7.6 2.8 9.7 2 12c1 3.5 5 8 10 8 1.9 0 3.7-.6 5.2-1.5" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={goBackToEmail}
                      disabled={loading}
                      className="px-4 py-3.5 rounded-full border border-white/15 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
                    >
                      {c.backBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-3.5 px-6 rounded-full bg-[#D6C7B2] text-[#090B11] font-semibold text-sm hover:bg-[#e5d8c5] active:scale-[0.985] disabled:opacity-60 disabled:pointer-events-none transition-all btn-glow inline-flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <span className="w-4 h-4 border-2 border-[#090B11]/30 border-t-[#090B11] rounded-full animate-spin" />
                      ) : (
                        <span>{c.signInBtn}</span>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2B: NEW USER -> NAME + PASSWORD ONLY */}
              {step === "register" && (
                <form key="step-register" onSubmit={handleRegisterSubmit} className="auth-step-enter relative z-10 space-y-5" noValidate>
                  <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                      {c.registerTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {c.registerSub}
                    </p>
                  </div>

                  {/* Preserved Email Pill */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-2.5">
                    <span className="text-xs sm:text-sm text-slate-200 truncate font-mono" dir="ltr">
                      {email}
                    </span>
                    <button
                      type="button"
                      onClick={goBackToEmail}
                      className="text-xs font-semibold text-[#D6C7B2] hover:text-white transition shrink-0"
                    >
                      {c.changeEmail}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300">
                      {c.nameLabel}
                    </label>
                    <input
                      ref={nameRef}
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={120}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={c.namePlaceholder}
                      className="w-full rounded-2xl bg-black/45 border border-white/12 px-4 py-3.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-[#D6C7B2]/75 focus:ring-2 focus:ring-[#D6C7B2]/20 transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="auth-register-password" className="text-xs font-medium text-slate-300">
                        {c.passwordLabel}
                      </label>
                      <span className="text-[11px] text-slate-500">{c.passwordHint}</span>
                    </div>
                    <div className="relative group">
                      <input
                        id="auth-register-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        dir="ltr"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={c.passwordPlaceholder}
                        className="w-full rounded-2xl bg-black/45 border border-white/12 ps-4 pe-11 py-3.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-[#D6C7B2]/75 focus:ring-2 focus:ring-[#D6C7B2]/20 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? c.hidePassword : c.showPassword}
                        className="absolute inset-y-0 end-3.5 flex items-center text-slate-400 hover:text-white transition"
                      >
                        {showPassword ? (
                          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 4.2A10.4 10.4 0 0 1 12 4c5.5 0 9.5 4.5 10.5 8-.4 1.3-1.2 2.7-2.4 3.9M6.2 6.2C4.2 7.6 2.8 9.7 2 12c1 3.5 5 8 10 8 1.9 0 3.7-.6 5.2-1.5" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={goBackToEmail}
                      disabled={loading}
                      className="px-4 py-3.5 rounded-full border border-white/15 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
                    >
                      {c.backBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-3.5 px-6 rounded-full bg-[#D6C7B2] text-[#090B11] font-semibold text-sm hover:bg-[#e5d8c5] active:scale-[0.985] disabled:opacity-60 disabled:pointer-events-none transition-all btn-glow inline-flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <span className="w-4 h-4 border-2 border-[#090B11]/30 border-t-[#090B11] rounded-full animate-spin" />
                      ) : (
                        <span>{c.createBtn}</span>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3A: REGISTRATION COMPLETE (VERIFICATION NOTICE) */}
              {step === "verified_notice" && (
                <div key="step-verified" className="auth-step-enter relative z-10 space-y-5 text-center py-2">
                  <div className="w-12 h-12 rounded-full bg-[#D6C7B2]/15 border border-[#D6C7B2]/40 mx-auto flex items-center justify-center text-[#D6C7B2]">
                    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-white">{c.verifyTitle}</h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{c.verifyDesc}</p>
                    <p className="text-xs font-mono text-[#D6C7B2]" dir="ltr">{email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("login")}
                    className="w-full py-3.5 px-6 rounded-full bg-[#D6C7B2] text-[#090B11] font-semibold text-sm hover:bg-[#e5d8c5] transition btn-glow"
                  >
                    {c.goToLoginBtn}
                  </button>
                </div>
              )}

              {/* STEP 3B: LOGIN SUCCESS */}
              {step === "success" && (
                <div key="step-success" className="auth-step-enter relative z-10 space-y-4 text-center py-6">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-400/40 mx-auto flex items-center justify-center text-emerald-300">
                    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-white">{c.successTitle}</h2>
                  <p className="text-xs sm:text-sm text-slate-400">{c.successDesc}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
