import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { AuditService } from "../audit/audit.service.js";
import { DatabaseService } from "../database/database.service.js";
import type { PublicCatalogQueryDto, PublicSettingQueryDto, UpdateLocaleDto, UpsertPublicSettingDto } from "./public-storefront.dto.js";

const publicPackageSummaryInclude = {
  translations: true,
  courses: {
    where: { course: { status: "PUBLISHED" } },
    orderBy: { sortOrder: "asc" as const },
    include: { course: { include: { translations: true } } },
  },
  categories: {
    where: { category: { status: "PUBLISHED" } },
    include: { category: { include: { translations: true } } },
  },
} as const;

const publicPackageDetailInclude = {
  translations: true,
  courses: {
    where: { course: { status: "PUBLISHED" } },
    orderBy: { sortOrder: "asc" as const },
    include: {
      course: {
        include: {
          translations: true,
          lessons: {
            where: { status: "PUBLISHED" },
            orderBy: { sortOrder: "asc" as const },
            include: {
              translations: true,
              media: {
                orderBy: { sortOrder: "asc" as const },
                include: { mediaAsset: { select: { id: true, mimeType: true, byteSize: true, status: true } } },
              },
            },
          },
        },
      },
    },
  },
  categories: {
    where: { category: { status: "PUBLISHED" } },
    include: { category: { include: { translations: true } } },
  },
} as const;

const chooseTranslation = <T extends { localeCode: string }>(translations: T[], requested: string, baseLocale?: string): any => {
  return translations.find((item) => item.localeCode.toLowerCase() === requested.toLowerCase())
    ?? (baseLocale ? translations.find((item) => item.localeCode.toLowerCase() === baseLocale.toLowerCase()) : undefined)
    ?? translations[0]
    ?? null;
};

const searchVariants = (value: string) => {
  const arabicToPersian = value.replaceAll("ي", "ی").replaceAll("ى", "ی").replaceAll("ك", "ک");
  const persianToArabic = value.replaceAll("ی", "ي").replaceAll("ک", "ك");
  const toLatinDigits = (input: string) => input.replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 && code <= 0x06f9 ? code - 0x06f0 : code - 0x0660);
  });
  return [...new Set([value, arabicToPersian, persianToArabic, toLatinDigits(value), toLatinDigits(arabicToPersian)])].filter(Boolean);
};

const parseStoredJson = (value: string): unknown => {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
};

@Injectable()
export class PublicStorefrontService {
  constructor(private readonly database: DatabaseService, private readonly auditService: AuditService) {}

  async resolveLocale(requested?: string) {
    const locales = await this.database.locale.findMany({ where: { isEnabled: true }, orderBy: [{ sortOrder: "asc" }, { code: "asc" }] });
    const defaultLocale = locales.find((locale) => locale.isDefault) ?? locales[0];
    if (!defaultLocale) throw new Error("No enabled default locale is configured.");
    const requestedLocale = requested?.trim().toLowerCase();
    const selected = locales.find((locale) => locale.code.toLowerCase() === requestedLocale) ?? defaultLocale;
    return { selected, defaultLocale, locales };
  }

  async listPublicLocales() {
    const resolved = await this.resolveLocale();
    return {
      defaultLocale: resolved.defaultLocale.code,
      locales: resolved.locales.map((locale) => ({
        code: locale.code,
        displayName: locale.displayName,
        nativeName: locale.nativeName,
        direction: locale.direction,
        sortOrder: locale.sortOrder,
      })),
    };
  }

  async listAdminLocales() {
    return this.database.locale.findMany({ orderBy: [{ sortOrder: "asc" }, { code: "asc" }] });
  }

  async updateLocale(code: string, input: UpdateLocaleDto, actorUserId: string, requestId: string) {
    const existing = await this.database.locale.findUnique({ where: { code } });
    if (!existing) throw new NotFoundException("Locale not found.");
    if (input.isDefault === false && existing.isDefault) throw new BadRequestException("The default locale cannot be unset without selecting another default.");
    if (input.isEnabled === false && (existing.isDefault || input.isDefault === true)) throw new BadRequestException("The default locale must remain enabled.");

    const updated = await this.database.$transaction(async (transaction) => {
      if (input.isDefault === true) await transaction.locale.updateMany({ data: { isDefault: false } });
      return transaction.locale.update({ where: { code }, data: { ...input, ...(input.isDefault === true ? { isEnabled: true } : {}) } });
    });
    await this.auditService.record({ actorUserId, actorType: "ADMIN", action: "PUBLIC_LOCALE_UPDATED", resourceType: "LOCALE", resourceId: code, outcome: "SUCCESS", requestId, changes: { ...input } });
    return updated;
  }

  async listPackages(query: PublicCatalogQueryDto) {
    const locale = await this.resolveLocale(query.locale);
    if (query.minPriceToman !== undefined && query.maxPriceToman !== undefined && query.minPriceToman > query.maxPriceToman) throw new BadRequestException("The minimum price cannot exceed the maximum price.");
    const search = query.search?.trim();
    const searchWhere = search ? searchVariants(search).flatMap((variant) => [
      { slug: { contains: variant } },
      { translations: { some: { OR: [{ title: { contains: variant } }, { summary: { contains: variant } }, { description: { contains: variant } }] } } },
    ]) : [];
    const where = {
      status: "PUBLISHED",
      ...(searchWhere.length ? { OR: searchWhere } : {}),
      ...(query.category?.trim() ? { categories: { some: { category: { slug: query.category.trim(), status: "PUBLISHED" } } } } : {}),
      ...(query.minPriceToman !== undefined || query.maxPriceToman !== undefined ? { priceToman: { ...(query.minPriceToman !== undefined ? { gte: query.minPriceToman } : {}), ...(query.maxPriceToman !== undefined ? { lte: query.maxPriceToman } : {}) } } : {}),
    };
    const orderBy = query.sort === "price_asc" ? { priceToman: "asc" as const } : query.sort === "price_desc" ? { priceToman: "desc" as const } : { publishedAt: "desc" as const };
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const [total, packages] = await Promise.all([
      this.database.package.count({ where }),
      this.database.package.findMany({ where, include: publicPackageSummaryInclude, orderBy, skip: (page - 1) * pageSize, take: pageSize }),
    ]);
    const items = packages.map((item) => this.mapPackageSummary(item, locale.selected.code, query.locale));
    if (query.sort === "title_asc") items.sort((left, right) => (left.translation?.title ?? "").localeCompare(right.translation?.title ?? "", locale.selected.code));
    return { items, meta: { locale: locale.selected.code, defaultLocale: locale.defaultLocale.code, page, pageSize, total, pageCount: Math.ceil(total / pageSize) } };
  }

  async getPackage(slug: string, requestedLocale?: string) {
    const locale = await this.resolveLocale(requestedLocale);
    const item = await this.database.package.findFirst({ where: { slug, status: "PUBLISHED" }, include: publicPackageDetailInclude });
    if (!item) throw new NotFoundException("Published package not found.");
    return {
      ...this.mapPackageSummary(item, locale.selected.code, requestedLocale),
      courses: item.courses.map(({ course }) => ({
        id: course.id,
        slug: course.slug,
        translation: this.mapCourseTranslation(course.translations, locale.selected.code, course.baseLocale),
        lessons: course.lessons.map((lesson) => ({
          id: lesson.id,
          slug: lesson.slug,
          sortOrder: lesson.sortOrder,
          durationSeconds: lesson.durationSeconds,
          translation: this.mapCourseTranslation(lesson.translations, locale.selected.code, lesson.baseLocale),
          media: lesson.media.map(({ mediaAsset, purpose, sortOrder }) => ({ id: mediaAsset.id, mimeType: mediaAsset.mimeType, byteSize: mediaAsset.byteSize.toString(), status: mediaAsset.status, purpose, sortOrder })),
        })),
      })),
      seo: this.seoForTranslation(chooseTranslation(item.translations, locale.selected.code, item.baseLocale), item.slug),
    };
  }

  async listCategories(requestedLocale?: string) {
    const locale = await this.resolveLocale(requestedLocale);
    const categories = await this.database.category.findMany({ where: { status: "PUBLISHED", packages: { some: { package: { status: "PUBLISHED" } } } }, include: { translations: true }, orderBy: [{ sortOrder: "asc" }, { slug: "asc" }] });
    return { locale: locale.selected.code, defaultLocale: locale.defaultLocale.code, items: categories.map((category) => ({ id: category.id, slug: category.slug, translation: this.mapCategoryTranslation(category.translations, locale.selected.code, category.baseLocale) })) };
  }

  async listPublicSettings(query: PublicSettingQueryDto) {
    const locale = await this.resolveLocale(query.locale);
    const settings = await this.database.systemSetting.findMany({ where: { isPublic: true, ...(query.prefix ? { key: { startsWith: query.prefix } } : {}) }, include: { translations: true }, orderBy: { key: "asc" } });
    return { locale: locale.selected.code, defaultLocale: locale.defaultLocale.code, items: settings.map((setting) => this.mapSetting(setting, locale.selected.code, locale.defaultLocale.code)) };
  }

  async getPublicSetting(key: string, requestedLocale?: string) {
    const locale = await this.resolveLocale(requestedLocale);
    const setting = await this.database.systemSetting.findFirst({ where: { key, isPublic: true }, include: { translations: true } });
    if (!setting) throw new NotFoundException("Public setting not found.");
    return { locale: locale.selected.code, defaultLocale: locale.defaultLocale.code, item: this.mapSetting(setting, locale.selected.code, locale.defaultLocale.code) };
  }

  async listAdminSettings() {
    const settings = await this.database.systemSetting.findMany({ include: { translations: true }, orderBy: { key: "asc" } });
    return settings.map((setting) => ({ key: setting.key, valueType: setting.valueType, value: parseStoredJson(setting.valueJson), isPublic: setting.isPublic, translations: setting.translations.map((translation) => ({ localeCode: translation.localeCode, value: parseStoredJson(translation.valueJson) })) }));
  }

  async upsertSetting(input: UpsertPublicSettingDto, actorUserId: string, requestId: string) {
    const translations = input.translations ?? [];
    const localeCodes = [...new Set(translations.map((translation) => translation.localeCode.toLowerCase()))];
    if (localeCodes.length !== translations.length) throw new BadRequestException("Each setting locale may be provided only once.");
    if (localeCodes.length) {
      const existing = await this.database.locale.findMany({ where: { code: { in: localeCodes } }, select: { code: true } });
      if (existing.length !== localeCodes.length) throw new BadRequestException("Every setting translation locale must exist.");
    }
    const valueJson = this.serializeValue(input.value, "value");
    const item = await this.database.systemSetting.upsert({
      where: { key: input.key },
      update: { valueType: input.valueType, valueJson, isPublic: input.isPublic, translations: { deleteMany: {}, create: translations.map((translation) => ({ localeCode: translation.localeCode.toLowerCase(), valueJson: this.serializeValue(translation.value, `translation ${translation.localeCode}`) })) } },
      create: { key: input.key, valueType: input.valueType, valueJson, isPublic: input.isPublic, translations: { create: translations.map((translation) => ({ localeCode: translation.localeCode.toLowerCase(), valueJson: this.serializeValue(translation.value, `translation ${translation.localeCode}`) })) } },
      include: { translations: true },
    });
    await this.auditService.record({ actorUserId, actorType: "ADMIN", action: "PUBLIC_SETTING_UPDATED", resourceType: "SYSTEM_SETTING", resourceId: item.key, outcome: "SUCCESS", requestId, changes: { valueType: input.valueType, isPublic: input.isPublic, translationLocales: localeCodes } });
    return { key: item.key, valueType: item.valueType, value: parseStoredJson(item.valueJson), isPublic: item.isPublic, translations: item.translations.map((translation) => ({ localeCode: translation.localeCode, value: parseStoredJson(translation.valueJson) })) };
  }

  private serializeValue(value: unknown, label: string) {
    try {
      const serialized = JSON.stringify(value);
      if (serialized === undefined) throw new Error("undefined is not JSON serializable");
      return serialized;
    } catch {
      throw new BadRequestException(`${label} must be JSON serializable.`);
    }
  }

  private mapPackageSummary(item: any, selectedLocale: string, originallyRequestedLocale?: string) {
    const translation = chooseTranslation(item.translations, selectedLocale, item.baseLocale);
    return {
      id: item.id,
      slug: item.slug,
      baseLocale: item.baseLocale,
      priceToman: item.priceToman,
      publishedAt: item.publishedAt,
      translation: translation ? { localeCode: translation.localeCode, title: translation.title, summary: translation.summary, description: translation.description, seoTitle: translation.seoTitle, seoDescription: translation.seoDescription } : null,
      courses: item.courses.map(({ course }: any) => ({ id: course.id, slug: course.slug, translation: this.mapCourseTranslation(course.translations, selectedLocale, course.baseLocale) })),
      categories: item.categories.map(({ category }: any) => ({ id: category.id, slug: category.slug, translation: this.mapCategoryTranslation(category.translations, selectedLocale, category.baseLocale) })),
      seo: this.seoForTranslation(translation, item.slug),
      fallbackUsed: originallyRequestedLocale?.trim().toLowerCase() !== selectedLocale.toLowerCase() || translation?.localeCode.toLowerCase() !== selectedLocale.toLowerCase(),
    };
  }

  private mapCourseTranslation(translations: any[], requestedLocale: string, baseLocale: string) {
    const translation = chooseTranslation(translations, requestedLocale, baseLocale);
    return translation ? { localeCode: translation.localeCode, title: translation.title, summary: translation.summary, description: translation.description } : null;
  }

  private mapCategoryTranslation(translations: any[], requestedLocale: string, baseLocale: string) {
    const translation = chooseTranslation(translations, requestedLocale, baseLocale);
    return translation ? { localeCode: translation.localeCode, name: translation.name, description: translation.description } : null;
  }

  private seoForTranslation(translation: any, slug: string) {
    return { title: translation?.seoTitle ?? translation?.title ?? slug, description: translation?.seoDescription ?? translation?.summary ?? translation?.description ?? null, slug };
  }

  private mapSetting(setting: any, requestedLocale: string, defaultLocale: string) {
    const translation = chooseTranslation(setting.translations, requestedLocale, defaultLocale);
    return {
      key: setting.key,
      valueType: setting.valueType,
      value: translation ? parseStoredJson(translation.valueJson) : parseStoredJson(setting.valueJson),
      localeCode: translation?.localeCode ?? defaultLocale,
      isPublic: setting.isPublic,
    };
  }
}
