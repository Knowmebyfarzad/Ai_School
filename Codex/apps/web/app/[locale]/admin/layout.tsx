export default async function AdminLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  const direction = locale === "fa" || locale === "ar" ? "rtl" : "ltr";
  return <div dir={direction}>{children}</div>;
}
