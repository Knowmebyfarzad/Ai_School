import type { Lang } from "./i18n";

export interface PanelLocaleData {
  dir: "ltr" | "rtl";
  intlLocale: string;
  brand: {
    title: string;
    subtitle: string;
    backToSite: string;
    adminConsole: string;
  };
  nav: {
    groups: {
      main: string;
      learning: string;
      account: string;
    };
    overview: string;
    learning: string;
    catalog: string;
    orders: string;
    account: string;
    logout: string;
    collapseSidebar: string;
  };
  common: {
    loading: string;
    retry: string;
    errorFallback: string;
    searchPlaceholder: string;
    all: string;
    statusActive: string;
    statusPending: string;
    statusRevoked: string;
    statusExpired: string;
    toman: string;
    free: string;
    viewAll: string;
    save: string;
    saving: string;
    saved: string;
    cancel: string;
    remove: string;
    clear: string;
  };
  overview: {
    greetingPrefix: string;
    greetingQuestion: string;
    greetingSub: string;
    focusTitle: string;
    focusCompleted: string;
    focusRemaining: string;
    focusProgressLabel: string;
    focusCta: string;
    continueTitle: string;
    continueEmptyTitle: string;
    continueEmptyDesc: string;
    continueResumeBtn: string;
    continueBrowseBtn: string;
    stats: {
      activeCourses: string;
      completedLessons: string;
      ordersCount: string;
      licensesCount: string;
    };
    profileTitle: string;
    profileDesc: string;
    profileCompleteCta: string;
    profileFields: {
      emailVerified: string;
      displayName: string;
      preferredLocale: string;
    };
    recentTitle: string;
    recentEmpty: string;
    nextStepTitle: string;
    nextStepCompleteProfile: string;
    nextStepCompleteProfileCta: string;
    nextStepResumeLesson: string;
    nextStepResumeLessonCta: string;
    nextStepExploreCatalog: string;
    nextStepExploreCatalogCta: string;
  };
  learning: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    lessonsLabel: string;
    completedLabel: string;
    licensesTitle: string;
    licensesEmpty: string;
    licenseKey: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    addToCart: string;
    addedToCart: string;
    cartTitle: string;
    cartEmpty: string;
    total: string;
    checkout: string;
    checkingOut: string;
    checkoutSuccess: string;
    sortNewest: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
  };
  orders: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    colOrder: string;
    colStatus: string;
    colAmount: string;
    colDate: string;
    retryPayment: string;
  };
  account: {
    title: string;
    subtitle: string;
    profileSection: string;
    displayNameLabel: string;
    preferredLocaleLabel: string;
    securitySection: string;
    currentPasswordLabel: string;
    newPasswordLabel: string;
    changePasswordBtn: string;
    passwordChanged: string;
    sessionsSection: string;
    sessionsEmpty: string;
    revokeSession: string;
    logoutAllBtn: string;
    currentSessionBadge: string;
  };
}

export const PANEL_I18N: Record<Lang, PanelLocaleData> = {
  fa: {
    dir: "rtl",
    intlLocale: "fa-IR",
    brand: {
      title: "Amirreza Vision",
      subtitle: "پنل کاربری",
      backToSite: "بازگشت به سایت",
      adminConsole: "ورود به پنل مدیریت",
    },
    nav: {
      groups: { main: "خانه", learning: "منابع", account: "حساب" },
      overview: "خانه",
      learning: "دوره‌ها",
      catalog: "کاتالوگ",
      orders: "سفارش‌ها",
      account: "حساب",
      logout: "خروج",
      collapseSidebar: "منو",
    },
    common: {
      loading: "در حال بارگذاری...",
      retry: "تلاش مجدد",
      errorFallback: "دریافت اطلاعات از سرور با خطا مواجه شد.",
      searchPlaceholder: "جستجو...",
      all: "همه",
      statusActive: "فعال",
      statusPending: "در انتظار",
      statusRevoked: "لغوشده",
      statusExpired: "منقضی",
      toman: "تومان",
      free: "رایگان",
      viewAll: "مشاهده همه",
      save: "ذخیره تغییرات",
      saving: "در حال ذخیره...",
      saved: "تغییرات با موفقیت ذخیره شد.",
      cancel: "انصراف",
      remove: "حذف",
      clear: "پاک‌کردن",
    },
    overview: {
      greetingPrefix: "سلام",
      greetingQuestion: "آماده‌ای امروز یک قدم جلوتر بری؟",
      greetingSub: "مسیر پیشرفتت رو ادامه بده؛ امروز هم فرصت تازه‌ای برای ساختن چیزهای بزرگه.",
      focusTitle: "تمرکز امروز",
      focusCompleted: "جلسه تکمیل‌شده",
      focusRemaining: "جلسه باقی‌مانده",
      focusProgressLabel: "پیشرفت کل یادگیری",
      focusCta: "مشاهده مسیر یادگیری",
      continueTitle: "ادامه فعالیت",
      continueEmptyTitle: "هنوز فعالیتی شروع نشده است",
      continueEmptyDesc: "از کاتالوگ دوره‌ها یک مسیر انتخاب کن یا از بخش دوره‌های من اولین جلسه را باز کن.",
      continueResumeBtn: "ادامه از آخرین نقطه",
      continueBrowseBtn: "مشاهده کاتالوگ",
      stats: {
        activeCourses: "دوره‌های فعال",
        completedLessons: "جلسات تکمیل‌شده",
        ordersCount: "کل سفارش‌ها",
        licensesCount: "لایسنس‌های فعال",
      },
      profileTitle: "تکمیل پروفایل",
      profileDesc: "پروفایلت رو کامل کن تا حضورت در Amirreza Vision حرفه‌ای‌تر باشه.",
      profileCompleteCta: "تکمیل پروفایل",
      profileFields: {
        emailVerified: "تأیید ایمیل",
        displayName: "نام نمایشی",
        preferredLocale: "زبان پیش‌فرض",
      },
      recentTitle: "سفارش‌ها و فعالیت‌های اخیر",
      recentEmpty: "هنوز هیچ سفارش یا فعالیتی ثبت نشده است.",
      nextStepTitle: "قدم بعدی تو",
      nextStepCompleteProfile: "نام نمایشی و زبان پیش‌فرض خودت را در تنظیمات پروفایل کامل کن.",
      nextStepCompleteProfileCta: "رفتن به تنظیمات پروفایل",
      nextStepResumeLesson: "آخرین جلسه‌ای که باز کرده بودی را ادامه بده تا پیوستگی مسیرت حفظ شود.",
      nextStepResumeLessonCta: "ادامه جلسه",
      nextStepExploreCatalog: "دوره‌ها و پکیج‌های آموزشی آماده در کاتالوگ را بررسی کن.",
      nextStepExploreCatalogCta: "مشاهده دوره‌ها",
    },
    learning: {
      title: "دوره‌ها و مسیر یادگیری من",
      subtitle: "دسترسی مستقیم به پکیج‌های فعال، جلسات و میزان پیشرفت واقعی شما.",
      emptyTitle: "هنوز دوره‌ای برای شما فعال نیست",
      emptyDesc: "پس از تهیه دوره از کاتالوگ یا دریافت دسترسی، تمام جلسات اینجا نمایش داده می‌شوند.",
      emptyCta: "رفتن به کاتالوگ",
      lessonsLabel: "جلسه",
      completedLabel: "تکمیل‌شده",
      licensesTitle: "دسترسی‌های فعال",
      licensesEmpty: "هیچ لایسنسی ثبت نشده است.",
      licenseKey: "شناسه لایسنس",
    },
    catalog: {
      title: "کاتالوگ دوره‌ها و سبد خرید",
      subtitle: "پکیج‌های منتشرشده را مرور کنید و به سبد خرید اضافه کنید.",
      emptyTitle: "هنوز پکیجی در کاتالوگ منتشر نشده است",
      emptyDesc: "به محض انتشار دوره‌ها توسط مدیریت، در این بخش نمایش داده می‌شوند.",
      addToCart: "افزودن به سبد",
      addedToCart: "به سبد خرید اضافه شد.",
      cartTitle: "سبد خرید",
      cartEmpty: "سبد خرید خالی است.",
      total: "جمع کل",
      checkout: "ثبت سفارش و پرداخت",
      checkingOut: "در حال ثبت...",
      checkoutSuccess: "سفارش با موفقیت ثبت شد.",
      sortNewest: "جدیدترین",
      sortPriceAsc: "ارزان‌ترین",
      sortPriceDesc: "گران‌ترین",
    },
    orders: {
      title: "سفارش‌ها و لایسنس‌ها",
      subtitle: "تاریخچه خریدها، وضعیت پرداخت‌ها و لایسنس‌های صادرشده.",
      emptyTitle: "هنوز سفارشی ثبت نشده است",
      emptyDesc: "تمام سفارش‌ها و تراکنش‌های شما پس از خرید در اینجا ثبت می‌شوند.",
      emptyCta: "مشاهده کاتالوگ",
      colOrder: "شماره سفارش",
      colStatus: "وضعیت",
      colAmount: "مبلغ",
      colDate: "تاریخ",
      retryPayment: "تلاش مجدد پرداخت",
    },
    account: {
      title: "حساب کاربری و امنیت",
      subtitle: "مدیریت پروفایل، زبان پنل، تغییر رمز عبور و نشست‌های فعال.",
      profileSection: "اطلاعات پروفایل",
      displayNameLabel: "نام نمایشی",
      preferredLocaleLabel: "زبان پیش‌فرض",
      securitySection: "تغییر رمز عبور",
      currentPasswordLabel: "رمز عبور فعلی",
      newPasswordLabel: "رمز عبور جدید (حداقل ۸ کاراکتر)",
      changePasswordBtn: "به‌روزرسانی رمز عبور",
      passwordChanged: "رمز عبور با موفقیت تغییر یافت.",
      sessionsSection: "نشست‌های فعال",
      sessionsEmpty: "نشست فعالی یافت نشد.",
      revokeSession: "لغو نشست",
      logoutAllBtn: "خروج از همه دستگاه‌ها",
      currentSessionBadge: "نشست فعلی",
    },
  },
  en: {
    dir: "ltr",
    intlLocale: "en-US",
    brand: {
      title: "Amirreza Vision",
      subtitle: "Member Workspace",
      backToSite: "Back to Site",
      adminConsole: "Admin Console",
    },
    nav: {
      groups: { main: "Home", learning: "Library", account: "Account" },
      overview: "Home",
      learning: "Courses",
      catalog: "Catalog",
      orders: "Orders",
      account: "Account",
      logout: "Sign Out",
      collapseSidebar: "Menu",
    },
    common: {
      loading: "Loading...",
      retry: "Try Again",
      errorFallback: "Could not load data from the server.",
      searchPlaceholder: "Search...",
      all: "All",
      statusActive: "Active",
      statusPending: "Pending",
      statusRevoked: "Revoked",
      statusExpired: "Expired",
      toman: "Toman",
      free: "Free",
      viewAll: "View All",
      save: "Save Changes",
      saving: "Saving...",
      saved: "Changes saved successfully.",
      cancel: "Cancel",
      remove: "Remove",
      clear: "Clear",
    },
    overview: {
      greetingPrefix: "Hello",
      greetingQuestion: "Ready to take one step forward today?",
      greetingSub: "Keep building momentum — today is another opportunity to create something remarkable.",
      focusTitle: "Today's Focus",
      focusCompleted: "Lessons completed",
      focusRemaining: "Lessons remaining",
      focusProgressLabel: "Overall learning progress",
      focusCta: "Open Learning Path",
      continueTitle: "Continue Activity",
      continueEmptyTitle: "No recent lesson activity yet",
      continueEmptyDesc: "Pick a package from the catalog or open your first lesson in My Learning.",
      continueResumeBtn: "Resume Where You Left Off",
      continueBrowseBtn: "Browse Catalog",
      stats: {
        activeCourses: "Active Enrollments",
        completedLessons: "Completed Lessons",
        ordersCount: "Total Orders",
        licensesCount: "Active Licenses",
      },
      profileTitle: "Profile Completion",
      profileDesc: "Complete your profile to personalize your Amirreza Vision workspace.",
      profileCompleteCta: "Complete Profile",
      profileFields: {
        emailVerified: "Verified Email",
        displayName: "Display Name",
        preferredLocale: "Preferred Language",
      },
      recentTitle: "Recent Orders & Activity",
      recentEmpty: "No orders or activity recorded yet.",
      nextStepTitle: "Your Next Step",
      nextStepCompleteProfile: "Add your display name and preferred language in Account Settings.",
      nextStepCompleteProfileCta: "Go to Profile Settings",
      nextStepResumeLesson: "Continue your most recent lesson to keep your progress moving.",
      nextStepResumeLessonCta: "Resume Lesson",
      nextStepExploreCatalog: "Explore published courses and packages in the catalog.",
      nextStepExploreCatalogCta: "Explore Catalog",
    },
    learning: {
      title: "My Learning",
      subtitle: "Direct access to your active packages, lessons, and real progress.",
      emptyTitle: "No active enrollments yet",
      emptyDesc: "Once you enroll in a package from the catalog, your courses and lessons appear here.",
      emptyCta: "Browse Catalog",
      lessonsLabel: "lessons",
      completedLabel: "completed",
      licensesTitle: "Active Access",
      licensesEmpty: "No licenses issued yet.",
      licenseKey: "License ID",
    },
    catalog: {
      title: "Catalog & Cart",
      subtitle: "Browse published packages and manage your shopping cart.",
      emptyTitle: "No published packages yet",
      emptyDesc: "Packages published by administrators will appear here automatically.",
      addToCart: "Add to Cart",
      addedToCart: "Added to cart.",
      cartTitle: "Shopping Cart",
      cartEmpty: "Your cart is empty.",
      total: "Total",
      checkout: "Checkout",
      checkingOut: "Processing...",
      checkoutSuccess: "Order placed successfully.",
      sortNewest: "Newest",
      sortPriceAsc: "Lowest Price",
      sortPriceDesc: "Highest Price",
    },
    orders: {
      title: "Orders & Licenses",
      subtitle: "Purchase history, payment statuses, and issued licenses.",
      emptyTitle: "No orders yet",
      emptyDesc: "Your orders and payment records will appear here after checkout.",
      emptyCta: "Browse Catalog",
      colOrder: "Order #",
      colStatus: "Status",
      colAmount: "Amount",
      colDate: "Date",
      retryPayment: "Retry Payment",
    },
    account: {
      title: "Account & Security",
      subtitle: "Manage your profile, workspace language, password, and active sessions.",
      profileSection: "Profile Details",
      displayNameLabel: "Display Name",
      preferredLocaleLabel: "Preferred Language",
      securitySection: "Change Password",
      currentPasswordLabel: "Current Password",
      newPasswordLabel: "New Password (min 8 chars)",
      changePasswordBtn: "Update Password",
      passwordChanged: "Password updated successfully.",
      sessionsSection: "Active Sessions",
      sessionsEmpty: "No active sessions found.",
      revokeSession: "Revoke",
      logoutAllBtn: "Sign Out All Devices",
      currentSessionBadge: "Current",
    },
  },
  pt: {
    dir: "ltr",
    intlLocale: "pt-BR",
    brand: { title: "Amirreza Vision", subtitle: "Painel", backToSite: "Voltar ao Site", adminConsole: "Painel Admin" },
    nav: {
      groups: { main: "Início", learning: "Cursos", account: "Conta" },
      overview: "Início",
      learning: "Cursos",
      catalog: "Catálogo",
      orders: "Pedidos",
      account: "Conta",
      logout: "Sair",
      collapseSidebar: "Menu",
    },
    common: {
      loading: "Carregando...",
      retry: "Tentar novamente",
      errorFallback: "Não foi possível carregar os dados do servidor.",
      searchPlaceholder: "Buscar...",
      all: "Todos",
      statusActive: "Ativo",
      statusPending: "Pendente",
      statusRevoked: "Revogado",
      statusExpired: "Expirado",
      toman: "Toman",
      free: "Grátis",
      viewAll: "Ver tudo",
      save: "Salvar",
      saving: "Salvando...",
      saved: "Alterações salvas.",
      cancel: "Cancelar",
      remove: "Remover",
      clear: "Limpar",
    },
    overview: {
      greetingPrefix: "Olá",
      greetingQuestion: "Pronto para dar um passo à frente hoje?",
      greetingSub: "Continue evoluindo — hoje é mais uma oportunidade de criar algo incrível.",
      focusTitle: "Foco de Hoje",
      focusCompleted: "Aulas concluídas",
      focusRemaining: "Aulas restantes",
      focusProgressLabel: "Progresso geral",
      focusCta: "Abrir Cursos",
      continueTitle: "Continuar Atividade",
      continueEmptyTitle: "Nenhuma aula recente ainda",
      continueEmptyDesc: "Escolha um pacote no catálogo para começar.",
      continueResumeBtn: "Continuar",
      continueBrowseBtn: "Ver Catálogo",
      stats: {
        activeCourses: "Cursos Ativos",
        completedLessons: "Aulas Concluídas",
        ordersCount: "Pedidos",
        licensesCount: "Licenças",
      },
      profileTitle: "Conclusão do Perfil",
      profileDesc: "Complete seu perfil no Amirreza Vision.",
      profileCompleteCta: "Completar Perfil",
      profileFields: { emailVerified: "E-mail Verificado", displayName: "Nome", preferredLocale: "Idioma" },
      recentTitle: "Pedidos Recentes",
      recentEmpty: "Nenhum pedido registrado ainda.",
      nextStepTitle: "Seu Próximo Passo",
      nextStepCompleteProfile: "Preencha seu nome e idioma nas configurações.",
      nextStepCompleteProfileCta: "Configurações",
      nextStepResumeLesson: "Continue sua última aula.",
      nextStepResumeLessonCta: "Continuar",
      nextStepExploreCatalog: "Explore os pacotes publicados no catálogo.",
      nextStepExploreCatalogCta: "Explorar Catálogo",
    },
    learning: {
      title: "Meus Cursos",
      subtitle: "Acesso aos seus pacotes ativos e progresso real.",
      emptyTitle: "Nenhuma matrícula ativa",
      emptyDesc: "Seus cursos aparecerão aqui após a inscrição.",
      emptyCta: "Ver Catálogo",
      lessonsLabel: "aulas",
      completedLabel: "concluídas",
      licensesTitle: "Acessos Ativos",
      licensesEmpty: "Nenhuma licença emitida.",
      licenseKey: "ID da Licença",
    },
    catalog: {
      title: "Catálogo e Carrinho",
      subtitle: "Explore pacotes disponíveis.",
      emptyTitle: "Nenhum pacote publicado",
      emptyDesc: "Os pacotes publicados aparecerão aqui.",
      addToCart: "Adicionar",
      addedToCart: "Adicionado ao carrinho.",
      cartTitle: "Carrinho",
      cartEmpty: "Carrinho vazio.",
      total: "Total",
      checkout: "Finalizar Pedido",
      checkingOut: "Processando...",
      checkoutSuccess: "Pedido realizado.",
      sortNewest: "Mais recentes",
      sortPriceAsc: "Menor preço",
      sortPriceDesc: "Maior preço",
    },
    orders: {
      title: "Pedidos e Licenças",
      subtitle: "Histórico de compras e licenças.",
      emptyTitle: "Nenhum pedido ainda",
      emptyDesc: "Seus pedidos aparecerão aqui.",
      emptyCta: "Ver Catálogo",
      colOrder: "Pedido",
      colStatus: "Status",
      colAmount: "Valor",
      colDate: "Data",
      retryPayment: "Tentar pagamento",
    },
    account: {
      title: "Conta e Segurança",
      subtitle: "Gerencie perfil, senha e sessões.",
      profileSection: "Perfil",
      displayNameLabel: "Nome de exibição",
      preferredLocaleLabel: "Idioma preferido",
      securitySection: "Alterar Senha",
      currentPasswordLabel: "Senha atual",
      newPasswordLabel: "Nova senha (mín. 8 caracteres)",
      changePasswordBtn: "Atualizar Senha",
      passwordChanged: "Senha atualizada.",
      sessionsSection: "Sessões Ativas",
      sessionsEmpty: "Nenhuma sessão ativa.",
      revokeSession: "Revogar",
      logoutAllBtn: "Sair de todos dispositivos",
      currentSessionBadge: "Atual",
    },
  },
  es: {
    dir: "ltr",
    intlLocale: "es-ES",
    brand: { title: "Amirreza Vision", subtitle: "Panel", backToSite: "Volver al Sitio", adminConsole: "Panel Admin" },
    nav: {
      groups: { main: "Inicio", learning: "Cursos", account: "Cuenta" },
      overview: "Inicio",
      learning: "Cursos",
      catalog: "Catálogo",
      orders: "Pedidos",
      account: "Cuenta",
      logout: "Salir",
      collapseSidebar: "Menú",
    },
    common: {
      loading: "Cargando...",
      retry: "Reintentar",
      errorFallback: "No se pudieron cargar los datos del servidor.",
      searchPlaceholder: "Buscar...",
      all: "Todos",
      statusActive: "Activo",
      statusPending: "Pendiente",
      statusRevoked: "Revocado",
      statusExpired: "Expirado",
      toman: "Toman",
      free: "Gratis",
      viewAll: "Ver todo",
      save: "Guardar",
      saving: "Guardando...",
      saved: "Cambios guardados.",
      cancel: "Cancelar",
      remove: "Eliminar",
      clear: "Vaciar",
    },
    overview: {
      greetingPrefix: "Hola",
      greetingQuestion: "¿Listo para dar un paso adelante hoy?",
      greetingSub: "Sigue avanzando — hoy es otra oportunidad para crear algo grande.",
      focusTitle: "Enfoque de Hoy",
      focusCompleted: "Lecciones completadas",
      focusRemaining: "Lecciones restantes",
      focusProgressLabel: "Progreso general",
      focusCta: "Ir a Mis Cursos",
      continueTitle: "Continuar Actividad",
      continueEmptyTitle: "Sin actividad reciente",
      continueEmptyDesc: "Elige un paquete del catálogo para comenzar.",
      continueResumeBtn: "Continuar",
      continueBrowseBtn: "Ver Catálogo",
      stats: {
        activeCourses: "Cursos Activos",
        completedLessons: "Lecciones Completadas",
        ordersCount: "Pedidos",
        licensesCount: "Licencias",
      },
      profileTitle: "Perfil",
      profileDesc: "Completa tu perfil en Amirreza Vision.",
      profileCompleteCta: "Completar Perfil",
      profileFields: { emailVerified: "Correo Verificado", displayName: "Nombre", preferredLocale: "Idioma" },
      recentTitle: "Pedidos Recientes",
      recentEmpty: "Aún no hay pedidos registrados.",
      nextStepTitle: "Tu Próximo Paso",
      nextStepCompleteProfile: "Completa tu nombre e idioma en la configuración.",
      nextStepCompleteProfileCta: "Ir a Configuración",
      nextStepResumeLesson: "Continúa tu última lección.",
      nextStepResumeLessonCta: "Continuar",
      nextStepExploreCatalog: "Explora los cursos publicados en el catálogo.",
      nextStepExploreCatalogCta: "Explorar Catálogo",
    },
    learning: {
      title: "Mis Cursos",
      subtitle: "Acceso a tus paquetes activos y progreso real.",
      emptyTitle: "Sin inscripciones activas",
      emptyDesc: "Tus cursos aparecerán aquí al inscribirte.",
      emptyCta: "Ver Catálogo",
      lessonsLabel: "lecciones",
      completedLabel: "completadas",
      licensesTitle: "Accesos Activos",
      licensesEmpty: "Sin licencias emitidas.",
      licenseKey: "ID de Licencia",
    },
    catalog: {
      title: "Catálogo y Carrito",
      subtitle: "Explora paquetes disponibles.",
      emptyTitle: "No hay paquetes publicados",
      emptyDesc: "Los paquetes publicados aparecerán aquí.",
      addToCart: "Añadir",
      addedToCart: "Añadido al carrito.",
      cartTitle: "Carrito",
      cartEmpty: "Carrito vacío.",
      total: "Total",
      checkout: "Finalizar Compra",
      checkingOut: "Procesando...",
      checkoutSuccess: "Pedido realizado.",
      sortNewest: "Más recientes",
      sortPriceAsc: "Menor precio",
      sortPriceDesc: "Mayor precio",
    },
    orders: {
      title: "Pedidos y Licencias",
      subtitle: "Historial de compras y licencias.",
      emptyTitle: "Sin pedidos aún",
      emptyDesc: "Tus pedidos aparecerán aquí.",
      emptyCta: "Ver Catálogo",
      colOrder: "Pedido",
      colStatus: "Estado",
      colAmount: "Monto",
      colDate: "Fecha",
      retryPayment: "Reintentar pago",
    },
    account: {
      title: "Cuenta y Seguridad",
      subtitle: "Gestiona perfil, contraseña y sesiones.",
      profileSection: "Perfil",
      displayNameLabel: "Nombre",
      preferredLocaleLabel: "Idioma preferido",
      securitySection: "Cambiar Contraseña",
      currentPasswordLabel: "Contraseña actual",
      newPasswordLabel: "Nueva contraseña (mín. 8 caracteres)",
      changePasswordBtn: "Actualizar Contraseña",
      passwordChanged: "Contraseña actualizada.",
      sessionsSection: "Sesiones Activas",
      sessionsEmpty: "No hay sesiones activas.",
      revokeSession: "Revocar",
      logoutAllBtn: "Cerrar todas las sesiones",
      currentSessionBadge: "Actual",
    },
  },
  de: {
    dir: "ltr",
    intlLocale: "de-DE",
    brand: { title: "Amirreza Vision", subtitle: "Workspace", backToSite: "Zur Website", adminConsole: "Admin-Konsole" },
    nav: {
      groups: { main: "Start", learning: "Kurse", account: "Konto" },
      overview: "Start",
      learning: "Kurse",
      catalog: "Katalog",
      orders: "Orders",
      account: "Konto",
      logout: "Abmelden",
      collapseSidebar: "Menü",
    },
    common: {
      loading: "Wird geladen...",
      retry: "Erneut versuchen",
      errorFallback: "Daten konnten nicht geladen werden.",
      searchPlaceholder: "Suchen...",
      all: "Alle",
      statusActive: "Aktiv",
      statusPending: "Ausstehend",
      statusRevoked: "Widerrufen",
      statusExpired: "Abgelaufen",
      toman: "Toman",
      free: "Kostenlos",
      viewAll: "Alle ansehen",
      save: "Speichern",
      saving: "Speichern...",
      saved: "Änderungen gespeichert.",
      cancel: "Abbrechen",
      remove: "Entfernen",
      clear: "Leeren",
    },
    overview: {
      greetingPrefix: "Hallo",
      greetingQuestion: "Bereit für den nächsten Schritt heute?",
      greetingSub: "Bleib dran — heute ist eine neue Chance, Großartiges zu schaffen.",
      focusTitle: "Heutiger Fokus",
      focusCompleted: "Abgeschlossene Lektionen",
      focusRemaining: "Verbleibende Lektionen",
      focusProgressLabel: "Gesamtfortschritt",
      focusCta: "Kurse öffnen",
      continueTitle: "Aktivität fortsetzen",
      continueEmptyTitle: "Noch keine Aktivität",
      continueEmptyDesc: "Wähle ein Paket im Katalog aus.",
      continueResumeBtn: "Fortsetzen",
      continueBrowseBtn: "Katalog öffnen",
      stats: {
        activeCourses: "Aktive Kurse",
        completedLessons: "Abgeschlossen",
        ordersCount: "Bestellungen",
        licensesCount: "Lizenzen",
      },
      profileTitle: "Profilstatus",
      profileDesc: "Vervollständige dein Profil bei Amirreza Vision.",
      profileCompleteCta: "Profil bearbeiten",
      profileFields: { emailVerified: "E-Mail bestätigt", displayName: "Anzeigename", preferredLocale: "Sprache" },
      recentTitle: "Letzte Bestellungen",
      recentEmpty: "Noch keine Bestellungen vorhanden.",
      nextStepTitle: "Nächster Schritt",
      nextStepCompleteProfile: "Ergänze deinen Namen und deine Sprache.",
      nextStepCompleteProfileCta: "Zu den Einstellungen",
      nextStepResumeLesson: "Setze deine letzte Lektion fort.",
      nextStepResumeLessonCta: "Fortsetzen",
      nextStepExploreCatalog: "Entdecke veröffentlichte Pakete im Katalog.",
      nextStepExploreCatalogCta: "Katalog ansehen",
    },
    learning: {
      title: "Meine Kurse",
      subtitle: "Zugriff auf deine aktiven Pakete und Fortschritte.",
      emptyTitle: "Noch keine Kurse",
      emptyDesc: "Nach der Buchung erscheinen deine Kurse hier.",
      emptyCta: "Katalog ansehen",
      lessonsLabel: "Lektionen",
      completedLabel: "abgeschlossen",
      licensesTitle: "Aktive Zugänge",
      licensesEmpty: "Keine Lizenzen vorhanden.",
      licenseKey: "Lizenz-ID",
    },
    catalog: {
      title: "Katalog & Warenkorb",
      subtitle: "Veröffentlichte Pakete durchsuchen.",
      emptyTitle: "Noch keine Pakete veröffentlicht",
      emptyDesc: "Veröffentlichte Pakete erscheinen hier.",
      addToCart: "In den Warenkorb",
      addedToCart: "Hinzugefügt.",
      cartTitle: "Warenkorb",
      cartEmpty: "Warenkorb ist leer.",
      total: "Gesamt",
      checkout: "Bestellen",
      checkingOut: "Wird verarbeitet...",
      checkoutSuccess: "Bestellung erfolgreich.",
      sortNewest: "Neueste",
      sortPriceAsc: "Günstigste",
      sortPriceDesc: "Teuerste",
    },
    orders: {
      title: "Bestellungen & Lizenzen",
      subtitle: "Bestellverlauf und ausgestellte Lizenzen.",
      emptyTitle: "Noch keine Bestellungen",
      emptyDesc: "Deine Bestellungen erscheinen hier.",
      emptyCta: "Katalog ansehen",
      colOrder: "Bestellnr.",
      colStatus: "Status",
      colAmount: "Betrag",
      colDate: "Datum",
      retryPayment: "Zahlung wiederholen",
    },
    account: {
      title: "Konto & Sicherheit",
      subtitle: "Profil, Passwort und Sitzungen verwalten.",
      profileSection: "Profildaten",
      displayNameLabel: "Anzeigename",
      preferredLocaleLabel: "Bevorzugte Sprache",
      securitySection: "Passwort ändern",
      currentPasswordLabel: "Aktuelles Passwort",
      newPasswordLabel: "Neues Passwort (mind. 8 Zeichen)",
      changePasswordBtn: "Passwort aktualisieren",
      passwordChanged: "Passwort aktualisiert.",
      sessionsSection: "Aktive Sitzungen",
      sessionsEmpty: "Keine aktiven Sitzungen.",
      revokeSession: "Widerrufen",
      logoutAllBtn: "Alle Geräte abmelden",
      currentSessionBadge: "Aktuell",
    },
  },
  ru: {
    dir: "ltr",
    intlLocale: "ru-RU",
    brand: { title: "Amirreza Vision", subtitle: "Кабинет", backToSite: "На сайт", adminConsole: "Админ-панель" },
    nav: {
      groups: { main: "Обзор", learning: "Курсы", account: "Аккаунт" },
      overview: "Обзор",
      learning: "Курсы",
      catalog: "Каталог",
      orders: "Заказы",
      account: "Аккаунт",
      logout: "Выйти",
      collapseSidebar: "Меню",
    },
    common: {
      loading: "Загрузка...",
      retry: "Повторить",
      errorFallback: "Не удалось загрузить данные с сервера.",
      searchPlaceholder: "Поиск...",
      all: "Все",
      statusActive: "Активно",
      statusPending: "Ожидание",
      statusRevoked: "Отозвано",
      statusExpired: "Истекло",
      toman: "Томан",
      free: "Бесплатно",
      viewAll: "Посмотреть все",
      save: "Сохранить",
      saving: "Сохранение...",
      saved: "Изменения сохранены.",
      cancel: "Отмена",
      remove: "Удалить",
      clear: "Очистить",
    },
    overview: {
      greetingPrefix: "Привет",
      greetingQuestion: "Готовы сделать шаг вперёд сегодня?",
      greetingSub: "Продолжайте движение — сегодня отличный день для новых результатов.",
      focusTitle: "Фокус дня",
      focusCompleted: "Уроков завершено",
      focusRemaining: "Уроков осталось",
      focusProgressLabel: "Общий прогресс",
      focusCta: "Открыть курсы",
      continueTitle: "Продолжить",
      continueEmptyTitle: "Нет недавней активности",
      continueEmptyDesc: "Выберите курс в каталоге, чтобы начать.",
      continueResumeBtn: "Продолжить",
      continueBrowseBtn: "Перейти в каталог",
      stats: {
        activeCourses: "Активные курсы",
        completedLessons: "Пройдено уроков",
        ordersCount: "Заказы",
        licensesCount: "Лицензии",
      },
      profileTitle: "Профиль",
      profileDesc: "Заполните профиль в Amirreza Vision.",
      profileCompleteCta: "Заполнить профиль",
      profileFields: { emailVerified: "E-mail подтверждён", displayName: "Имя", preferredLocale: "Язык" },
      recentTitle: "Недавние заказы",
      recentEmpty: "Заказов пока нет.",
      nextStepTitle: "Следующий шаг",
      nextStepCompleteProfile: "Укажите имя и язык в настройках профиля.",
      nextStepCompleteProfileCta: "Настройки",
      nextStepResumeLesson: "Продолжите последний открытый урок.",
      nextStepResumeLessonCta: "Продолжить",
      nextStepExploreCatalog: "Изучите доступные пакеты в каталоге.",
      nextStepExploreCatalogCta: "В каталог",
    },
    learning: {
      title: "Мои курсы",
      subtitle: "Доступ к активным пакетам и реальному прогрессу.",
      emptyTitle: "Активных курсов пока нет",
      emptyDesc: "После записи на курс уроки появятся здесь.",
      emptyCta: "Перейти в каталог",
      lessonsLabel: "уроков",
      completedLabel: "завершено",
      licensesTitle: "Активные доступы",
      licensesEmpty: "Лицензий пока нет.",
      licenseKey: "ID лицензии",
    },
    catalog: {
      title: "Каталог и корзина",
      subtitle: "Просмотр опубликованных пакетов.",
      emptyTitle: "Пакеты ещё не опубликованы",
      emptyDesc: "Опубликованные курсы появятся здесь.",
      addToCart: "В корзину",
      addedToCart: "Добавлено в корзину.",
      cartTitle: "Корзина",
      cartEmpty: "Корзина пуста.",
      total: "Итого",
      checkout: "Оформить заказ",
      checkingOut: "Оформление...",
      checkoutSuccess: "Заказ оформлен.",
      sortNewest: "Новые",
      sortPriceAsc: "Дешевле",
      sortPriceDesc: "Дороже",
    },
    orders: {
      title: "Заказы и лицензии",
      subtitle: "История покупок и лицензии.",
      emptyTitle: "Заказов пока нет",
      emptyDesc: "Ваши заказы появятся здесь.",
      emptyCta: "В каталог",
      colOrder: "Заказ",
      colStatus: "Статус",
      colAmount: "Сумма",
      colDate: "Дата",
      retryPayment: "Повторить оплату",
    },
    account: {
      title: "Аккаунт и безопасность",
      subtitle: "Управление профилем, паролем и сессиями.",
      profileSection: "Профиль",
      displayNameLabel: "Отображаемое имя",
      preferredLocaleLabel: "Предпочитаемый язык",
      securitySection: "Смена пароля",
      currentPasswordLabel: "Текущий пароль",
      newPasswordLabel: "Новый пароль (мин. 8 символов)",
      changePasswordBtn: "Обновить пароль",
      passwordChanged: "Пароль обновлён.",
      sessionsSection: "Активные сессии",
      sessionsEmpty: "Активных сессий нет.",
      revokeSession: "Завершить",
      logoutAllBtn: "Выйти со всех устройств",
      currentSessionBadge: "Текущая",
    },
  },
};

export function getPanelLocale(lang: Lang): PanelLocaleData {
  return PANEL_I18N[lang] ?? PANEL_I18N.en;
}
