import type { Lang } from "@/data/i18n";

const STATUS_MAP: Record<Lang, Record<string, string>> = {
  en: {
    PAID: "Paid",
    PENDING_PAYMENT: "Pending Payment",
    FAILED: "Failed",
    CANCELLED: "Cancelled",
    EXPIRED: "Expired",
    REFUNDED: "Refunded",
    ACTIVE: "Active",
    REVOKED: "Revoked",
    PUBLISHED: "Published",
    DRAFT: "Draft",
    ARCHIVED: "Archived",
    PENDING_VERIFICATION: "Pending Verification",
    SUSPENDED: "Suspended",
  },
  fa: {
    PAID: "پرداخت‌شده",
    PENDING_PAYMENT: "در انتظار پرداخت",
    FAILED: "ناموفق",
    CANCELLED: "لغوشده",
    EXPIRED: "منقضی‌شده",
    REFUNDED: "بازگشت وجه",
    ACTIVE: "فعال",
    REVOKED: "لغوشده",
    PUBLISHED: "منتشرشده",
    DRAFT: "پیش‌نویس",
    ARCHIVED: "بایگانی‌شده",
    PENDING_VERIFICATION: "در انتظار تأیید",
    SUSPENDED: "مسدودشده",
  },
  pt: {
    PAID: "Pago",
    PENDING_PAYMENT: "Aguardando pagamento",
    FAILED: "Falhou",
    CANCELLED: "Cancelado",
    EXPIRED: "Expirado",
    REFUNDED: "Reembolsado",
    ACTIVE: "Ativo",
    REVOKED: "Revogado",
    PUBLISHED: "Publicado",
    DRAFT: "Rascunho",
    ARCHIVED: "Arquivado",
    PENDING_VERIFICATION: "Aguardando verificação",
    SUSPENDED: "Suspenso",
  },
  es: {
    PAID: "Pagado",
    PENDING_PAYMENT: "Pago pendiente",
    FAILED: "Fallido",
    CANCELLED: "Cancelado",
    EXPIRED: "Expirado",
    REFUNDED: "Reembolsado",
    ACTIVE: "Activo",
    REVOKED: "Revocado",
    PUBLISHED: "Publicado",
    DRAFT: "Borrador",
    ARCHIVED: "Archivado",
    PENDING_VERIFICATION: "Verificación pendiente",
    SUSPENDED: "Suspendido",
  },
  de: {
    PAID: "Bezahlt",
    PENDING_PAYMENT: "Zahlung ausstehend",
    FAILED: "Fehlgeschlagen",
    CANCELLED: "Storniert",
    EXPIRED: "Abgelaufen",
    REFUNDED: "Erstattet",
    ACTIVE: "Aktiv",
    REVOKED: "Widerrufen",
    PUBLISHED: "Veröffentlicht",
    DRAFT: "Entwurf",
    ARCHIVED: "Archiviert",
    PENDING_VERIFICATION: "Verifizierung ausstehend",
    SUSPENDED: "Gesperrt",
  },
  ru: {
    PAID: "Оплачено",
    PENDING_PAYMENT: "Ожидает оплаты",
    FAILED: "Ошибка",
    CANCELLED: "Отменён",
    EXPIRED: "Истёк",
    REFUNDED: "Возврат",
    ACTIVE: "Активен",
    REVOKED: "Отозван",
    PUBLISHED: "Опубликовано",
    DRAFT: "Черновик",
    ARCHIVED: "В архиве",
    PENDING_VERIFICATION: "Ожидает подтверждения",
    SUSPENDED: "Заблокирован",
  },
};

export function localizeStatusLabel(status: string | undefined | null, lang: Lang): string {
  if (!status) return "—";
  const key = status.toUpperCase();
  return STATUS_MAP[lang]?.[key] ?? STATUS_MAP.en[key] ?? status;
}

export function formatOrderCode(orderNumber?: string | null, id?: string): string {
  const raw = (orderNumber || id || "").trim();
  if (!raw) return "—";
  const parts = raw.split("-");
  const tail = parts[parts.length - 1] || raw;
  return `#${tail.slice(-8).toUpperCase()}`;
}
