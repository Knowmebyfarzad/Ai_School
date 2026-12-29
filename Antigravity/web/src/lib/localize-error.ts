import type { Lang } from "@/data/i18n";

type ErrorKey =
  | "invalidCredentials"
  | "emailNotVerified"
  | "emailExists"
  | "tokenInvalid"
  | "authRequired"
  | "rateLimited"
  | "forbidden"
  | "notFound"
  | "wrongCurrentPassword"
  | "networkError"
  | "checkEmailFailed"
  | "signInFailed"
  | "registerFailed"
  | "resendFailed";

const MESSAGES: Record<Lang, Record<ErrorKey, string>> = {
  en: {
    invalidCredentials: "Invalid email or password.",
    emailNotVerified: "Your email is not verified yet. Please check your inbox for the verification link.",
    emailExists: "An account with this email already exists.",
    tokenInvalid: "Verification or reset link is invalid or expired.",
    authRequired: "Please sign in to continue.",
    rateLimited: "Too many attempts. Please wait a moment and try again.",
    forbidden: "You do not have permission to perform this action.",
    notFound: "The requested item was not found.",
    wrongCurrentPassword: "Current password is incorrect.",
    networkError: "Unable to connect to the server. Please try again.",
    checkEmailFailed: "Unable to check email.",
    signInFailed: "Sign in failed.",
    registerFailed: "Registration failed.",
    resendFailed: "Could not resend verification email.",
  },
  fa: {
    invalidCredentials: "ایمیل یا رمز عبور اشتباه است.",
    emailNotVerified: "ایمیل شما هنوز تأیید نشده است. لطفاً صندوق ورودی خود را بررسی کنید.",
    emailExists: "حسابی با این ایمیل از قبل وجود دارد.",
    tokenInvalid: "لینک تأیید یا بازیابی نامعتبر یا منقضی شده است.",
    authRequired: "لطفاً برای ادامه وارد حساب خود شوید.",
    rateLimited: "تعداد تلاش‌ها بیش از حد مجاز است. لطفاً چند لحظه صبر کنید.",
    forbidden: "شما دسترسی لازم برای انجام این عملیات را ندارید.",
    notFound: "مورد درخواستی یافت نشد.",
    wrongCurrentPassword: "رمز عبور فعلی نادرست است.",
    networkError: "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
    checkEmailFailed: "بررسی ایمیل انجام نشد.",
    signInFailed: "ورود ناموفق بود.",
    registerFailed: "ثبت‌نام ناموفق بود.",
    resendFailed: "ارسال مجدد ایمیل انجام نشد.",
  },
  pt: {
    invalidCredentials: "E-mail ou senha inválidos.",
    emailNotVerified: "Seu e-mail ainda não foi verificado. Verifique sua caixa de entrada.",
    emailExists: "Já existe uma conta com este e-mail.",
    tokenInvalid: "O link de verificação ou redefinição é inválido ou expirou.",
    authRequired: "Faça login para continuar.",
    rateLimited: "Muitas tentativas. Aguarde um momento e tente novamente.",
    forbidden: "Você não tem permissão para realizar esta ação.",
    notFound: "O item solicitado não foi encontrado.",
    wrongCurrentPassword: "A senha atual está incorreta.",
    networkError: "Não foi possível conectar ao servidor. Tente novamente.",
    checkEmailFailed: "Não foi possível verificar o e-mail.",
    signInFailed: "Falha ao entrar.",
    registerFailed: "Falha no cadastro.",
    resendFailed: "Não foi possível reenviar o e-mail.",
  },
  es: {
    invalidCredentials: "Correo electrónico o contraseña incorrectos.",
    emailNotVerified: "Tu correo aún no está verificado. Revisa tu bandeja de entrada.",
    emailExists: "Ya existe una cuenta con este correo electrónico.",
    tokenInvalid: "El enlace de verificación o restablecimiento no es válido o ha expirado.",
    authRequired: "Inicia sesión para continuar.",
    rateLimited: "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
    forbidden: "No tienes permiso para realizar esta acción.",
    notFound: "No se encontró el elemento solicitado.",
    wrongCurrentPassword: "La contraseña actual es incorrecta.",
    networkError: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    checkEmailFailed: "No se pudo verificar el correo.",
    signInFailed: "Error al iniciar sesión.",
    registerFailed: "Error en el registro.",
    resendFailed: "No se pudo reenviar el correo.",
  },
  de: {
    invalidCredentials: "E-Mail-Adresse oder Passwort ungültig.",
    emailNotVerified: "Deine E-Mail-Adresse ist noch nicht bestätigt. Bitte prüfe dein Postfach.",
    emailExists: "Ein Konto mit dieser E-Mail-Adresse existiert bereits.",
    tokenInvalid: "Der Bestätigungs- oder Zurücksetzungslink ist ungültig oder abgelaufen.",
    authRequired: "Bitte melde dich an, um fortzufahren.",
    rateLimited: "Zu viele Versuche. Bitte warte einen Moment.",
    forbidden: "Du hast keine Berechtigung für diese Aktion.",
    notFound: "Der angeforderte Eintrag wurde nicht gefunden.",
    wrongCurrentPassword: "Das aktuelle Passwort ist falsch.",
    networkError: "Verbindung zum Server fehlgeschlagen. Bitte versuche es erneut.",
    checkEmailFailed: "E-Mail konnte nicht geprüft werden.",
    signInFailed: "Anmeldung fehlgeschlagen.",
    registerFailed: "Registrierung fehlgeschlagen.",
    resendFailed: "Bestätigungs-E-Mail konnte nicht erneut gesendet werden.",
  },
  ru: {
    invalidCredentials: "Неверный адрес электронной почты или пароль.",
    emailNotVerified: "Ваш email ещё не подтверждён. Проверьте входящие сообщения.",
    emailExists: "Аккаунт с таким email уже существует.",
    tokenInvalid: "Ссылка подтверждения или сброса недействительна или истекла.",
    authRequired: "Пожалуйста, войдите в аккаунт.",
    rateLimited: "Слишком много попыток. Подождите немного и попробуйте снова.",
    forbidden: "У вас нет прав для выполнения этого действия.",
    notFound: "Запрошенный элемент не найден.",
    wrongCurrentPassword: "Текущий пароль неверен.",
    networkError: "Не удалось подключиться к серверу. Попробуйте снова.",
    checkEmailFailed: "Не удалось проверить email.",
    signInFailed: "Ошибка входа.",
    registerFailed: "Ошибка регистрации.",
    resendFailed: "Не удалось повторно отправить письмо.",
  },
};

export function getActiveLang(): Lang {
  if (typeof window === "undefined") return "en";
  const saved = window.localStorage.getItem("vp-lang");
  if (saved === "en" || saved === "fa" || saved === "pt" || saved === "es" || saved === "de" || saved === "ru") {
    return saved;
  }
  const docLang = document.documentElement.lang;
  if (docLang === "en" || docLang === "fa" || docLang === "pt" || docLang === "es" || docLang === "de" || docLang === "ru") {
    return docLang;
  }
  return "en";
}

export function localizeApiError(
  rawMessage: string,
  lang: Lang = getActiveLang(),
  fallbackKey?: ErrorKey,
  code?: string
): string {
  const dict = MESSAGES[lang] ?? MESSAGES.en;
  const msg = rawMessage.trim();
  const lower = msg.toLowerCase();

  if (code === "EMAIL_NOT_VERIFIED" || lower.includes("not verified")) {
    return dict.emailNotVerified;
  }
  if (lower.includes("invalid email or password")) {
    return dict.invalidCredentials;
  }
  if (lower.includes("already exists")) {
    return dict.emailExists;
  }
  if (lower.includes("token is invalid") || lower.includes("expired")) {
    return dict.tokenInvalid;
  }
  if (lower.includes("current password")) {
    return dict.wrongCurrentPassword;
  }
  if (lower.includes("authentication is required")) {
    return dict.authRequired;
  }
  if (lower.includes("too many") || code === "HTTP_429" || lower.includes("429")) {
    return dict.rateLimited;
  }
  if (code === "HTTP_403" || lower.includes("permission") || lower.includes("forbidden")) {
    return dict.forbidden;
  }
  if (lower.includes("not found")) {
    return dict.notFound;
  }
  if (lower.includes("failed to fetch") || lower.includes("networkerror")) {
    return dict.networkError;
  }
  if (fallbackKey && (!msg || lower.startsWith("request failed"))) {
    return dict[fallbackKey];
  }
  return msg || (fallbackKey ? dict[fallbackKey] : dict.networkError);
}
