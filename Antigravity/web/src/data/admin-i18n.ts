import type { Lang } from "./i18n";

export interface AdminLocaleData {
  dir: "ltr" | "rtl";
  intlLocale: string;
  brand: {
    title: string;
    subtitle: string;
    backToPanel: string;
    backToSite: string;
  };
  nav: {
    groups: {
      overview: string;
      management: string;
      system: string;
    };
    dashboard: string;
    users: string;
    catalog: string;
    orders: string;
    system: string;
    logout: string;
    searchPlaceholder: string;
  };
  auth: {
    forbiddenTitle: string;
    forbiddenDesc: string;
    goToPanel: string;
    signOut: string;
  };
  common: {
    loading: string;
    retry: string;
    errorFallback: string;
    save: string;
    saving: string;
    saved: string;
    cancel: string;
    create: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    search: string;
    all: string;
    status: string;
    actions: string;
    previous: string;
    next: string;
    page: string;
    toman: string;
    empty: string;
  };
  overview: {
    title: string;
    subtitle: string;
    kpi: {
      totalUsers: string;
      totalPackages: string;
      totalCourses: string;
      totalOrders: string;
      paidRevenue: string;
    };
    chartTitle: string;
    chartSubtitle: string;
    chartEmpty: string;
    timelineTitle: string;
    timelineEmpty: string;
    quickActionsTitle: string;
    quickActions: {
      manageUsers: string;
      createPackage: string;
      viewOrders: string;
      systemAudit: string;
    };
    healthTitle: string;
    healthApi: string;
    healthDb: string;
    healthPayments: string;
    healthSpotPlayer: string;
  };
  users: {
    title: string;
    subtitle: string;
    colUser: string;
    colEmail: string;
    colRoles: string;
    colStatus: string;
    colCreated: string;
    colActions: string;
    filterStatus: string;
    statusActive: string;
    statusPending: string;
    statusDisabled: string;
    enableBtn: string;
    disableBtn: string;
    detailsBtn: string;
    sessionsTitle: string;
    revokeSession: string;
    assignRolePlaceholder: string;
    assignRoleBtn: string;
    eventsTitle: string;
    empty: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    tabs: {
      packages: string;
      courses: string;
      categories: string;
      media: string;
    };
    newPackage: string;
    newCourse: string;
    newCategory: string;
    uploadMedia: string;
    slugLabel: string;
    titleLabel: string;
    summaryLabel: string;
    priceLabel: string;
    publish: string;
    archive: string;
    draft: string;
    empty: string;
  };
  orders: {
    title: string;
    subtitle: string;
    exportCsv: string;
    reconcilePending: string;
    reconcileDone: string;
    colOrder: string;
    colCustomer: string;
    colStatus: string;
    colTotal: string;
    colDate: string;
    licensesTitle: string;
    processJobs: string;
    retryLicense: string;
    revokeLicense: string;
    empty: string;
  };
  system: {
    title: string;
    subtitle: string;
    localesTitle: string;
    auditTitle: string;
    auditOutcomeAll: string;
    colActor: string;
    colAction: string;
    colResource: string;
    colOutcome: string;
    colTime: string;
    enabled: string;
    disabled: string;
    toggleLocale: string;
    emptyAudit: string;
  };
}

export const ADMIN_I18N: Record<Lang, AdminLocaleData> = {
  fa: {
    dir: "rtl",
    intlLocale: "fa-IR",
    brand: {
      title: "Amirreza Vision",
      subtitle: "کنسول مدیریت",
      backToPanel: "پنل کاربری",
      backToSite: "سایت اصلی",
    },
    nav: {
      groups: { overview: "نمای کلی", management: "مدیریت", system: "سیستم" },
      dashboard: "داشبورد",
      users: "کاربران",
      catalog: "دوره‌ها",
      orders: "سفارش‌ها",
      system: "سیستم",
      logout: "خروج",
      searchPlaceholder: "پرش سریع...",
    },
    auth: {
      forbiddenTitle: "عدم دسترسی مدیریتی",
      forbiddenDesc: "حساب فعلی شما مجوز ورود به پنل مدیریت را ندارد.",
      goToPanel: "رفتن به پنل کاربری",
      signOut: "خروج از حساب",
    },
    common: {
      loading: "در حال بارگذاری...",
      retry: "تلاش مجدد",
      errorFallback: "خطا در ارتباط با سرور مدیریت.",
      save: "ذخیره",
      saving: "در حال ذخیره...",
      saved: "با موفقیت ذخیره شد.",
      cancel: "انصراف",
      create: "ایجاد",
      edit: "ویرایش",
      delete: "حذف",
      confirmDelete: "آیا از حذف این مورد مطمئن هستید؟",
      search: "جستجو...",
      all: "همه",
      status: "وضعیت",
      actions: "عملیات",
      previous: "قبلی",
      next: "بعدی",
      page: "صفحه",
      toman: "تومان",
      empty: "موردی یافت نشد.",
    },
    overview: {
      title: "نمای کلی مدیریت",
      subtitle: "وضعیت لحظه‌ای کاربران، فروش، کاتالوگ و سلامت سرویس‌ها.",
      kpi: {
        totalUsers: "کل کاربران",
        totalPackages: "پکیج‌ها",
        totalCourses: "دوره‌ها",
        totalOrders: "سفارش‌ها",
        paidRevenue: "فروش موفق",
      },
      chartTitle: "روند فروش و سفارش‌ها",
      chartSubtitle: "بر اساس داده‌های واقعی گزارش فروش",
      chartEmpty: "هنوز تراکنش پرداخت‌شده‌ای برای رسم نمودار ثبت نشده است.",
      timelineTitle: "تایم‌لاین فعالیت‌های اخیر",
      timelineEmpty: "هنوز رویدادی در Audit Log ثبت نشده است.",
      quickActionsTitle: "اقدامات سریع",
      quickActions: {
        manageUsers: "مدیریت کاربران",
        createPackage: "افزودن پکیج جدید",
        viewOrders: "گزارش سفارش‌ها",
        systemAudit: "لاگ سیستم و زبان‌ها",
      },
      healthTitle: "وضعیت سرویس‌ها",
      healthApi: "سرویس API",
      healthDb: "دیتابیس SQLite",
      healthPayments: "درگاه پرداخت",
      healthSpotPlayer: "سرویس پخش",
    },
    users: {
      title: "مدیریت کاربران و نقش‌ها",
      subtitle: "جستجو، تغییر وضعیت، مدیریت نقش‌ها، نشست‌های فعال و رویدادهای امنیتی.",
      colUser: "کاربر",
      colEmail: "ایمیل",
      colRoles: "نقش‌ها",
      colStatus: "وضعیت",
      colCreated: "ثبت‌نام",
      colActions: "عملیات",
      filterStatus: "وضعیت حساب",
      statusActive: "فعال",
      statusPending: "در انتظار تأیید",
      statusDisabled: "غیرفعال",
      enableBtn: "فعال‌سازی",
      disableBtn: "غیرفعال‌سازی",
      detailsBtn: "جزئیات",
      sessionsTitle: "نشست‌های فعال",
      revokeSession: "لغو نشست",
      assignRolePlaceholder: "کد نقش (مثلاً support)",
      assignRoleBtn: "افزودن نقش",
      eventsTitle: "رویدادهای امنیتی",
      empty: "کاربری با این مشخصات یافت نشد.",
    },
    catalog: {
      title: "مدیریت دوره‌ها و رسانه",
      subtitle: "ایجاد، ویرایش، انتشار و مدیریت پکیج‌ها، دوره‌ها، دسته‌بندی‌ها و فایل‌ها.",
      tabs: { packages: "پکیج‌ها", courses: "دوره‌ها", categories: "دسته‌بندی‌ها", media: "فایل‌ها" },
      newPackage: "پکیج جدید",
      newCourse: "دوره جدید",
      newCategory: "دسته‌بندی جدید",
      uploadMedia: "آپلود فایل",
      slugLabel: "اسلاگ (انگلیسی)",
      titleLabel: "عنوان",
      summaryLabel: "خلاصه",
      priceLabel: "قیمت (تومان)",
      publish: "انتشار",
      archive: "آرشیو",
      draft: "پیش‌نویس",
      empty: "آیتمی در این بخش وجود ندارد.",
    },
    orders: {
      title: "سفارش‌ها و فروش",
      subtitle: "مدیریت سفارش‌ها، خروجی CSV فروش، تطبیق پرداخت‌های معلق و لایسنس‌ها.",
      exportCsv: "دانلود CSV فروش",
      reconcilePending: "بررسی پرداخت‌های معلق",
      reconcileDone: "بررسی پرداخت‌های معلق انجام شد.",
      colOrder: "شماره سفارش",
      colCustomer: "کاربر",
      colStatus: "وضعیت",
      colTotal: "مبلغ",
      colDate: "تاریخ",
      licensesTitle: "دسترسی‌ها",
      processJobs: "پردازش صف لایسنس",
      retryLicense: "تلاش مجدد",
      revokeLicense: "لغو",
      empty: "سفارشی ثبت نشده است.",
    },
    system: {
      title: "تنظیمات سیستم و لاگ ممیزی",
      subtitle: "مدیریت زبان‌های فعال پلتفرم و بررسی دقیق Audit Log مدیران.",
      localesTitle: "زبان‌های سیستم",
      auditTitle: "گزارش ممیزی (Audit Logs)",
      auditOutcomeAll: "همه نتایج",
      colActor: "انجام‌دهنده",
      colAction: "عملیات",
      colResource: "منبع",
      colOutcome: "نتیجه",
      colTime: "زمان",
      enabled: "فعال",
      disabled: "غیرفعال",
      toggleLocale: "تغییر وضعیت",
      emptyAudit: "لاگی یافت نشد.",
    },
  },
  en: {
    dir: "ltr",
    intlLocale: "en-US",
    brand: {
      title: "Amirreza Vision",
      subtitle: "Admin Console",
      backToPanel: "Member Panel",
      backToSite: "Main Site",
    },
    nav: {
      groups: { overview: "Overview", management: "Platform", system: "System" },
      dashboard: "Dashboard",
      users: "Users",
      catalog: "Courses",
      orders: "Orders",
      system: "System",
      logout: "Sign Out",
      searchPlaceholder: "Quick jump...",
    },
    auth: {
      forbiddenTitle: "Admin Access Required",
      forbiddenDesc: "Your current account does not hold administrative permissions.",
      goToPanel: "Go to Member Panel",
      signOut: "Sign Out",
    },
    common: {
      loading: "Loading...",
      retry: "Retry",
      errorFallback: "Could not communicate with admin API.",
      save: "Save",
      saving: "Saving...",
      saved: "Saved successfully.",
      cancel: "Cancel",
      create: "Create",
      edit: "Edit",
      delete: "Delete",
      confirmDelete: "Are you sure you want to delete this item?",
      search: "Search...",
      all: "All",
      status: "Status",
      actions: "Actions",
      previous: "Previous",
      next: "Next",
      page: "Page",
      toman: "Toman",
      empty: "No records found.",
    },
    overview: {
      title: "Admin Overview",
      subtitle: "Real-time metrics across users, catalog, sales, and service health.",
      kpi: {
        totalUsers: "Total Users",
        totalPackages: "Packages",
        totalCourses: "Courses",
        totalOrders: "Orders",
        paidRevenue: "Paid Revenue",
      },
      chartTitle: "Sales & Order Trend",
      chartSubtitle: "Driven by real sales report data",
      chartEmpty: "No paid orders yet to plot.",
      timelineTitle: "Recent Audit Timeline",
      timelineEmpty: "No audit events recorded yet.",
      quickActionsTitle: "Quick Actions",
      quickActions: {
        manageUsers: "Manage Users",
        createPackage: "Create Package",
        viewOrders: "View Orders",
        systemAudit: "System & Locales",
      },
      healthTitle: "Service Health",
      healthApi: "API Service",
      healthDb: "SQLite Database",
      healthPayments: "Payment Provider",
      healthSpotPlayer: "Streaming Provider",
    },
    users: {
      title: "Users & Access Control",
      subtitle: "Search accounts, manage statuses, assign roles, inspect sessions and security logs.",
      colUser: "User",
      colEmail: "Email",
      colRoles: "Roles",
      colStatus: "Status",
      colCreated: "Joined",
      colActions: "Actions",
      filterStatus: "Account Status",
      statusActive: "Active",
      statusPending: "Pending",
      statusDisabled: "Disabled",
      enableBtn: "Activate",
      disableBtn: "Disable",
      detailsBtn: "Inspect",
      sessionsTitle: "Active Sessions",
      revokeSession: "Revoke",
      assignRolePlaceholder: "Role code (e.g. support)",
      assignRoleBtn: "Assign Role",
      eventsTitle: "Security Events",
      empty: "No matching users found.",
    },
    catalog: {
      title: "Courses & Media CMS",
      subtitle: "Create, publish, and manage packages, courses, categories, and media files.",
      tabs: { packages: "Packages", courses: "Courses", categories: "Categories", media: "Media" },
      newPackage: "New Package",
      newCourse: "New Course",
      newCategory: "New Category",
      uploadMedia: "Upload Media",
      slugLabel: "Slug",
      titleLabel: "Title",
      summaryLabel: "Summary",
      priceLabel: "Price (Toman)",
      publish: "Publish",
      archive: "Archive",
      draft: "Draft",
      empty: "No items found in this section.",
    },
    orders: {
      title: "Orders & Sales",
      subtitle: "Inspect orders, export sales CSV, reconcile pending payments, and manage licenses.",
      exportCsv: "Export Sales CSV",
      reconcilePending: "Reconcile Pending",
      reconcileDone: "Pending payment reconciliation completed.",
      colOrder: "Order #",
      colCustomer: "Customer",
      colStatus: "Status",
      colTotal: "Total",
      colDate: "Date",
      licensesTitle: "Access Grants",
      processJobs: "Process License Queue",
      retryLicense: "Retry",
      revokeLicense: "Revoke",
      empty: "No orders recorded yet.",
    },
    system: {
      title: "System Settings & Audit Logs",
      subtitle: "Manage platform locales and review administrative audit logs.",
      localesTitle: "Platform Locales",
      auditTitle: "Audit Logs",
      auditOutcomeAll: "All Outcomes",
      colActor: "Actor",
      colAction: "Action",
      colResource: "Resource",
      colOutcome: "Outcome",
      colTime: "Timestamp",
      enabled: "Enabled",
      disabled: "Disabled",
      toggleLocale: "Toggle",
      emptyAudit: "No audit logs found.",
    },
  },
  pt: {
    dir: "ltr",
    intlLocale: "pt-BR",
    brand: { title: "Amirreza Vision", subtitle: "Admin", backToPanel: "Painel", backToSite: "Site" },
    nav: {
      groups: { overview: "Geral", management: "Plataforma", system: "Sistema" },
      dashboard: "Painel",
      users: "Usuários",
      catalog: "Cursos",
      orders: "Pedidos",
      system: "Sistema",
      logout: "Sair",
      searchPlaceholder: "Busca rápida...",
    },
    auth: {
      forbiddenTitle: "Acesso Negado",
      forbiddenDesc: "Sua conta não possui permissões administrativas.",
      goToPanel: "Ir para o Painel",
      signOut: "Sair",
    },
    common: {
      loading: "Carregando...",
      retry: "Tentar novamente",
      errorFallback: "Erro na comunicação com o servidor.",
      save: "Salvar",
      saving: "Salvando...",
      saved: "Salvo.",
      cancel: "Cancelar",
      create: "Criar",
      edit: "Editar",
      delete: "Excluir",
      confirmDelete: "Tem certeza que deseja excluir este item?",
      search: "Buscar...",
      all: "Todos",
      status: "Status",
      actions: "Ações",
      previous: "Anterior",
      next: "Próximo",
      page: "Página",
      toman: "Toman",
      empty: "Nenhum registro encontrado.",
    },
    overview: {
      title: "Visão Geral Admin",
      subtitle: "Métricas reais da plataforma.",
      kpi: { totalUsers: "Usuários", totalPackages: "Pacotes", totalCourses: "Cursos", totalOrders: "Pedidos", paidRevenue: "Receita" },
      chartTitle: "Tendência de Vendas",
      chartSubtitle: "Dados reais de vendas",
      chartEmpty: "Sem vendas pagas ainda.",
      timelineTitle: "Linha do Tempo",
      timelineEmpty: "Nenhum evento registrado.",
      quickActionsTitle: "Ações Rápidas",
      quickActions: { manageUsers: "Usuários", createPackage: "Novo Pacote", viewOrders: "Pedidos", systemAudit: "Sistema" },
      healthTitle: "Saúde dos Serviços",
      healthApi: "API",
      healthDb: "SQLite",
      healthPayments: "Pagamentos",
      healthSpotPlayer: "Streaming",
    },
    users: {
      title: "Usuários e Permissões",
      subtitle: "Gerencie usuários, status e papéis.",
      colUser: "Usuário",
      colEmail: "E-mail",
      colRoles: "Papéis",
      colStatus: "Status",
      colCreated: "Cadastro",
      colActions: "Ações",
      filterStatus: "Status",
      statusActive: "Ativo",
      statusPending: "Pendente",
      statusDisabled: "Desativado",
      enableBtn: "Ativar",
      disableBtn: "Desativar",
      detailsBtn: "Detalhes",
      sessionsTitle: "Sessões Ativas",
      revokeSession: "Revogar",
      assignRolePlaceholder: "Código do papel",
      assignRoleBtn: "Atribuir",
      eventsTitle: "Eventos de Segurança",
      empty: "Nenhum usuário encontrado.",
    },
    catalog: {
      title: "Cursos e Mídia",
      subtitle: "Gerencie pacotes, cursos e arquivos.",
      tabs: { packages: "Pacotes", courses: "Cursos", categories: "Categorias", media: "Mídia" },
      newPackage: "Novo Pacote",
      newCourse: "Novo Curso",
      newCategory: "Nova Categoria",
      uploadMedia: "Enviar Mídia",
      slugLabel: "Slug",
      titleLabel: "Título",
      summaryLabel: "Resumo",
      priceLabel: "Preço",
      publish: "Publicar",
      archive: "Arquivar",
      draft: "Rascunho",
      empty: "Nenhum item encontrado.",
    },
    orders: {
      title: "Pedidos e Vendas",
      subtitle: "Gerencie pedidos e licenças.",
      exportCsv: "Exportar CSV",
      reconcilePending: "Reconciliar Pendentes",
      reconcileDone: "Reconciliação concluída.",
      colOrder: "Pedido",
      colCustomer: "Cliente",
      colStatus: "Status",
      colTotal: "Total",
      colDate: "Data",
      licensesTitle: "Acessos",
      processJobs: "Processar Fila",
      retryLicense: "Tentar",
      revokeLicense: "Revogar",
      empty: "Nenhum pedido.",
    },
    system: {
      title: "Sistema e Auditoria",
      subtitle: "Idiomas e logs de auditoria.",
      localesTitle: "Idiomas",
      auditTitle: "Logs de Auditoria",
      auditOutcomeAll: "Todos",
      colActor: "Ator",
      colAction: "Ação",
      colResource: "Recurso",
      colOutcome: "Resultado",
      colTime: "Data",
      enabled: "Ativo",
      disabled: "Inativo",
      toggleLocale: "Alternar",
      emptyAudit: "Sem logs.",
    },
  },
  es: {
    dir: "ltr",
    intlLocale: "es-ES",
    brand: { title: "Amirreza Vision", subtitle: "Admin", backToPanel: "Panel", backToSite: "Sitio" },
    nav: {
      groups: { overview: "General", management: "Plataforma", system: "Sistema" },
      dashboard: "Dashboard",
      users: "Usuarios",
      catalog: "Cursos",
      orders: "Pedidos",
      system: "Sistema",
      logout: "Salir",
      searchPlaceholder: "Ir rápido...",
    },
    auth: {
      forbiddenTitle: "Acceso Denegado",
      forbiddenDesc: "Tu cuenta no tiene permisos de administrador.",
      goToPanel: "Ir al Panel",
      signOut: "Salir",
    },
    common: {
      loading: "Cargando...",
      retry: "Reintentar",
      errorFallback: "Error de comunicación con el servidor.",
      save: "Guardar",
      saving: "Guardando...",
      saved: "Guardado.",
      cancel: "Cancelar",
      create: "Crear",
      edit: "Editar",
      delete: "Eliminar",
      confirmDelete: "¿Seguro que deseas eliminar este elemento?",
      search: "Buscar...",
      all: "Todos",
      status: "Estado",
      actions: "Acciones",
      previous: "Anterior",
      next: "Siguiente",
      page: "Página",
      toman: "Toman",
      empty: "No hay registros.",
    },
    overview: {
      title: "Resumen Admin",
      subtitle: "Métricas reales de la plataforma.",
      kpi: { totalUsers: "Usuarios", totalPackages: "Paquetes", totalCourses: "Cursos", totalOrders: "Pedidos", paidRevenue: "Ingresos" },
      chartTitle: "Tendencia de Ventas",
      chartSubtitle: "Datos reales de ventas",
      chartEmpty: "Sin ventas pagadas aún.",
      timelineTitle: "Actividad Reciente",
      timelineEmpty: "Sin eventos registrados.",
      quickActionsTitle: "Acciones Rápidas",
      quickActions: { manageUsers: "Usuarios", createPackage: "Nuevo Paquete", viewOrders: "Pedidos", systemAudit: "Sistema" },
      healthTitle: "Estado de Servicios",
      healthApi: "API",
      healthDb: "SQLite",
      healthPayments: "Pagos",
      healthSpotPlayer: "Streaming",
    },
    users: {
      title: "Usuarios y Roles",
      subtitle: "Gestiona cuentas, estados y roles.",
      colUser: "Usuario",
      colEmail: "Correo",
      colRoles: "Roles",
      colStatus: "Estado",
      colCreated: "Registro",
      colActions: "Acciones",
      filterStatus: "Estado",
      statusActive: "Activo",
      statusPending: "Pendiente",
      statusDisabled: "Deshabilitado",
      enableBtn: "Activar",
      disableBtn: "Deshabilitar",
      detailsBtn: "Detalles",
      sessionsTitle: "Sesiones Activas",
      revokeSession: "Revocar",
      assignRolePlaceholder: "Código de rol",
      assignRoleBtn: "Asignar",
      eventsTitle: "Eventos de Seguridad",
      empty: "No se encontraron usuarios.",
    },
    catalog: {
      title: "Cursos y Medios",
      subtitle: "Gestiona paquetes, cursos y archivos.",
      tabs: { packages: "Paquetes", courses: "Cursos", categories: "Categorías", media: "Medios" },
      newPackage: "Nuevo Paquete",
      newCourse: "Nuevo Curso",
      newCategory: "Nueva Categoría",
      uploadMedia: "Subir Archivo",
      slugLabel: "Slug",
      titleLabel: "Título",
      summaryLabel: "Resumen",
      priceLabel: "Precio",
      publish: "Publicar",
      archive: "Archivar",
      draft: "Borrador",
      empty: "No hay elementos.",
    },
    orders: {
      title: "Pedidos y Ventas",
      subtitle: "Gestiona pedidos y licencias.",
      exportCsv: "Exportar CSV",
      reconcilePending: "Conciliar Pendientes",
      reconcileDone: "Conciliación completada.",
      colOrder: "Pedido",
      colCustomer: "Cliente",
      colStatus: "Estado",
      colTotal: "Total",
      colDate: "Fecha",
      licensesTitle: "Accesos",
      processJobs: "Procesar Cola",
      retryLicense: "Reintentar",
      revokeLicense: "Revocar",
      empty: "Sin pedidos.",
    },
    system: {
      title: "Sistema y Auditoría",
      subtitle: "Idiomas y registros de auditoría.",
      localesTitle: "Idiomas",
      auditTitle: "Registros de Auditoría",
      auditOutcomeAll: "Todos",
      colActor: "Actor",
      colAction: "Acción",
      colResource: "Recurso",
      colOutcome: "Resultado",
      colTime: "Fecha",
      enabled: "Activo",
      disabled: "Inactivo",
      toggleLocale: "Cambiar",
      emptyAudit: "Sin registros.",
    },
  },
  de: {
    dir: "ltr",
    intlLocale: "de-DE",
    brand: { title: "Amirreza Vision", subtitle: "Admin", backToPanel: "Panel", backToSite: "Website" },
    nav: {
      groups: { overview: "Übersicht", management: "Plattform", system: "System" },
      dashboard: "Dashboard",
      users: "Benutzer",
      catalog: "Kurse",
      orders: "Bestellungen",
      system: "System",
      logout: "Abmelden",
      searchPlaceholder: "Schnellsuche...",
    },
    auth: {
      forbiddenTitle: "Admin-Zugriff erforderlich",
      forbiddenDesc: "Dein Konto hat keine Administratorrechte.",
      goToPanel: "Zum Benutzerbereich",
      signOut: "Abmelden",
    },
    common: {
      loading: "Wird geladen...",
      retry: "Wiederholen",
      errorFallback: "Verbindung zur Admin-API fehlgeschlagen.",
      save: "Speichern",
      saving: "Speichern...",
      saved: "Gespeichert.",
      cancel: "Abbrechen",
      create: "Erstellen",
      edit: "Bearbeiten",
      delete: "Löschen",
      confirmDelete: "Diesen Eintrag wirklich löschen?",
      search: "Suchen...",
      all: "Alle",
      status: "Status",
      actions: "Aktionen",
      previous: "Zurück",
      next: "Weiter",
      page: "Seite",
      toman: "Toman",
      empty: "Keine Einträge gefunden.",
    },
    overview: {
      title: "Admin-Übersicht",
      subtitle: "Echte Plattform-Kennzahlen in Echtzeit.",
      kpi: { totalUsers: "Benutzer", totalPackages: "Pakete", totalCourses: "Kurse", totalOrders: "Bestellungen", paidRevenue: "Umsatz" },
      chartTitle: "Umsatzentwicklung",
      chartSubtitle: "Basierend auf echten Verkaufsdaten",
      chartEmpty: "Noch keine bezahlten Bestellungen.",
      timelineTitle: "Aktivitätsverlauf",
      timelineEmpty: "Noch keine Audit-Logs.",
      quickActionsTitle: "Schnellaktionen",
      quickActions: { manageUsers: "Benutzer", createPackage: "Neues Paket", viewOrders: "Bestellungen", systemAudit: "System" },
      healthTitle: "Systemstatus",
      healthApi: "API",
      healthDb: "SQLite",
      healthPayments: "Zahlung",
      healthSpotPlayer: "Streaming",
    },
    users: {
      title: "Benutzer & Rollen",
      subtitle: "Konten, Status und Rollen verwalten.",
      colUser: "Benutzer",
      colEmail: "E-Mail",
      colRoles: "Rollen",
      colStatus: "Status",
      colCreated: "Beitritt",
      colActions: "Aktionen",
      filterStatus: "Status",
      statusActive: "Aktiv",
      statusPending: "Ausstehend",
      statusDisabled: "Deaktiviert",
      enableBtn: "Aktivieren",
      disableBtn: "Deaktivieren",
      detailsBtn: "Details",
      sessionsTitle: "Aktive Sitzungen",
      revokeSession: "Widerrufen",
      assignRolePlaceholder: "Rollen-Code",
      assignRoleBtn: "Zuweisen",
      eventsTitle: "Sicherheitsereignisse",
      empty: "Keine Benutzer gefunden.",
    },
    catalog: {
      title: "Kurse & Medien",
      subtitle: "Pakete, Kurse, Kategorien und Dateien.",
      tabs: { packages: "Pakete", courses: "Kurse", categories: "Kategorien", media: "Medien" },
      newPackage: "Neues Paket",
      newCourse: "Neuer Kurs",
      newCategory: "Neue Kategorie",
      uploadMedia: "Datei hochladen",
      slugLabel: "Slug",
      titleLabel: "Titel",
      summaryLabel: "Zusammenfassung",
      priceLabel: "Preis (Toman)",
      publish: "Veröffentlichen",
      archive: "Archivieren",
      draft: "Entwurf",
      empty: "Keine Einträge.",
    },
    orders: {
      title: "Bestellungen & Umsatz",
      subtitle: "Bestellungen, CSV-Export und Lizenzen.",
      exportCsv: "CSV exportieren",
      reconcilePending: "Ausstehende prüfen",
      reconcileDone: "Abgleich abgeschlossen.",
      colOrder: "Bestellnr.",
      colCustomer: "Kunde",
      colStatus: "Status",
      colTotal: "Summe",
      colDate: "Datum",
      licensesTitle: "Zugänge",
      processJobs: "Warteschlange verarbeiten",
      retryLicense: "Wiederholen",
      revokeLicense: "Widerrufen",
      empty: "Keine Bestellungen.",
    },
    system: {
      title: "System & Audit-Logs",
      subtitle: "Sprachen und administrative Protokolle.",
      localesTitle: "Sprachen",
      auditTitle: "Audit-Logs",
      auditOutcomeAll: "Alle",
      colActor: "Akteur",
      colAction: "Aktion",
      colResource: "Ressource",
      colOutcome: "Ergebnis",
      colTime: "Zeit",
      enabled: "Aktiv",
      disabled: "Inaktiv",
      toggleLocale: "Umschalten",
      emptyAudit: "Keine Protokolle.",
    },
  },
  ru: {
    dir: "ltr",
    intlLocale: "ru-RU",
    brand: { title: "Amirreza Vision", subtitle: "Админ-панель", backToPanel: "Кабинет", backToSite: "На сайт" },
    nav: {
      groups: { overview: "Обзор", management: "Управление", system: "Система" },
      dashboard: "Дашборд",
      users: "Пользователи",
      catalog: "Курсы",
      orders: "Заказы",
      system: "Система и логи",
      logout: "Выйти",
      searchPlaceholder: "Быстрый переход...",
    },
    auth: {
      forbiddenTitle: "Требуется доступ администратора",
      forbiddenDesc: "У вашей учётной записи нет прав администратора.",
      goToPanel: "В личный кабинет",
      signOut: "Выйти",
    },
    common: {
      loading: "Загрузка...",
      retry: "Повторить",
      errorFallback: "Ошибка связи с сервером.",
      save: "Сохранить",
      saving: "Сохранение...",
      saved: "Сохранено.",
      cancel: "Отмена",
      create: "Создать",
      edit: "Изменить",
      delete: "Удалить",
      confirmDelete: "Вы уверены, что хотите удалить этот элемент?",
      search: "Поиск...",
      all: "Все",
      status: "Статус",
      actions: "Действия",
      previous: "Назад",
      next: "Далее",
      page: "Страница",
      toman: "Томан",
      empty: "Записей не найдено.",
    },
    overview: {
      title: "Панель администратора",
      subtitle: "Актуальные показатели пользователей, каталога и продаж.",
      kpi: { totalUsers: "Пользователи", totalPackages: "Пакеты", totalCourses: "Курсы", totalOrders: "Заказы", paidRevenue: "Выручка" },
      chartTitle: "Динамика продаж",
      chartSubtitle: "На основе реальных отчётов",
      chartEmpty: "Оплаченных заказов пока нет.",
      timelineTitle: "Лента аудита",
      timelineEmpty: "Событий аудита пока нет.",
      quickActionsTitle: "Быстрые действия",
      quickActions: { manageUsers: "Пользователи", createPackage: "Создать пакет", viewOrders: "Заказы", systemAudit: "Система" },
      healthTitle: "Состояние сервисов",
      healthApi: "API-сервис",
      healthDb: "База SQLite",
      healthPayments: "Платежи",
      healthSpotPlayer: "Streaming",
    },
    users: {
      title: "Пользователи и роли",
      subtitle: "Поиск, управление статусами, ролями и сессиями.",
      colUser: "Пользователь",
      colEmail: "E-mail",
      colRoles: "Роли",
      colStatus: "Статус",
      colCreated: "Регистрация",
      colActions: "Действия",
      filterStatus: "Статус",
      statusActive: "Активен",
      statusPending: "Ожидание",
      statusDisabled: "Отключён",
      enableBtn: "Активировать",
      disableBtn: "Отключить",
      detailsBtn: "Подробнее",
      sessionsTitle: "Активные сессии",
      revokeSession: "Завершить",
      assignRolePlaceholder: "Код роли",
      assignRoleBtn: "Назначить",
      eventsTitle: "События безопасности",
      empty: "Пользователи не найдены.",
    },
    catalog: {
      title: "Курсы и медиа",
      subtitle: "Пакеты, курсы, категории и файлы.",
      tabs: { packages: "Пакеты", courses: "Курсы", categories: "Категории", media: "Медиа" },
      newPackage: "Новый пакет",
      newCourse: "Новый курс",
      newCategory: "Новая категория",
      uploadMedia: "Загрузить файл",
      slugLabel: "Slug",
      titleLabel: "Название",
      summaryLabel: "Описание",
      priceLabel: "Цена (Томан)",
      publish: "Опубликовать",
      archive: "В архив",
      draft: "Черновик",
      empty: "Нет элементов.",
    },
    orders: {
      title: "Заказы и продажи",
      subtitle: "Заказы, экспорт CSV и лицензии.",
      exportCsv: "Экспорт CSV",
      reconcilePending: "Сверить платежи",
      reconcileDone: "Сверка завершена.",
      colOrder: "Заказ",
      colCustomer: "Клиент",
      colStatus: "Статус",
      colTotal: "Сумма",
      colDate: "Дата",
      licensesTitle: "Доступы",
      processJobs: "Обработать очередь",
      retryLicense: "Повторить",
      revokeLicense: "Отозвать",
      empty: "Заказов нет.",
    },
    system: {
      title: "Система и аудит",
      subtitle: "Языки и журнал аудита.",
      localesTitle: "Языки",
      auditTitle: "Журнал аудита",
      auditOutcomeAll: "Все",
      colActor: "Инициатор",
      colAction: "Действие",
      colResource: "Ресурс",
      colOutcome: "Результат",
      colTime: "Время",
      enabled: "Включён",
      disabled: "Отключён",
      toggleLocale: "Переключить",
      emptyAudit: "Записей нет.",
    },
  },
};

export function getAdminLocale(lang: Lang): AdminLocaleData {
  return ADMIN_I18N[lang] ?? ADMIN_I18N.en;
}
