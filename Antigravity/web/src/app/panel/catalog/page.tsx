"use client";

import { useCallback, useEffect, useState } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { panelApi, type CartPayload, type CatalogPackage } from "@/lib/panel-api";

export default function PanelCatalogPage() {
  const { lang, t, formatToman } = usePanel();
  const [packages, setPackages] = useState<CatalogPackage[]>([]);
  const [cart, setCart] = useState<CartPayload>({ items: [] });
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cat, c] = await Promise.all([
        panelApi.catalogPackages({ locale: lang, search: search.trim() || undefined, sort }),
        panelApi.cart().catch(() => ({ items: [] })),
      ]);
      setPackages(cat.items ?? []);
      setCart(c);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setLoading(false);
    }
  }, [lang, search, sort, t.common.errorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAdd(packageId: string) {
    setBusyId(packageId);
    setNotice(null);
    setError(null);
    try {
      const next = await panelApi.addToCart(packageId);
      setCart(next);
      setNotice(t.catalog.addedToCart);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(packageId: string) {
    try {
      const next = await panelApi.removeFromCart(packageId);
      setCart(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleClear() {
    try {
      await panelApi.clearCart();
      setCart({ items: [], totalToman: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    }
  }

  async function handleCheckout() {
    setCheckingOut(true);
    setError(null);
    setNotice(null);
    try {
      const key = `panel-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const res = await panelApi.checkout(key);
      const redirectUrl = res.payment?.redirectUrl || res.redirectUrl;
      setCart({ items: [], totalToman: 0 });
      if (redirectUrl) {
        if (redirectUrl.includes("/payments/offline/callback")) {
          window.location.href = `/payment/test?callbackUrl=${encodeURIComponent(redirectUrl)}`;
        } else {
          window.location.href = redirectUrl;
        }
        return;
      }
      setNotice(t.catalog.checkoutSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.errorFallback);
    } finally {
      setCheckingOut(false);
    }
  }

  const cartItems = cart.items ?? [];
  const cartTotal =
    cart.totalToman ??
    cart.subtotalToman ??
    cartItems.reduce((sum, item) => sum + Number(item.priceToman ?? item.unitPriceToman ?? item.package?.priceToman ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{t.catalog.title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.catalog.subtitle}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.common.searchPlaceholder}
          className="flex-1 rounded-2xl bg-white/[0.04] border border-white/12 px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#A78BFA]/60"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-2xl bg-[#0C0E16] border border-white/12 px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#A78BFA]/60"
        >
          <option value="newest">{t.catalog.sortNewest}</option>
          <option value="price_asc">{t.catalog.sortPriceAsc}</option>
          <option value="price_desc">{t.catalog.sortPriceDesc}</option>
        </select>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-xs text-red-200">{error}</div>
      )}
      {notice && (
        <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">{notice}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Catalog Grid */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-52 rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-10 text-center space-y-2">
              <h2 className="text-base font-bold text-white">{t.catalog.emptyTitle}</h2>
              <p className="text-xs text-slate-400">{t.catalog.emptyDesc}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {packages.map((pkg) => (
                <article
                  key={pkg.id}
                  className="rounded-3xl border border-white/10 bg-[#0C0E16]/90 p-5 flex flex-col justify-between gap-4 hover:border-[#A78BFA]/35 transition"
                >
                  <div>
                    <h2 className="text-base font-bold text-white">{pkg.title || pkg.name || pkg.slug}</h2>
                    {pkg.summary && (
                      <p className="text-xs text-slate-400 mt-1.5 line-clamp-3 leading-relaxed">{pkg.summary}</p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[#D6C7B2]">{formatToman(pkg.priceToman)}</span>
                    <button
                      type="button"
                      onClick={() => void handleAdd(pkg.id)}
                      disabled={busyId === pkg.id}
                      className="px-4 py-2 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] disabled:opacity-60 transition"
                    >
                      {busyId === pkg.id ? "..." : t.catalog.addToCart}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Cart Summary */}
        <aside className="rounded-3xl border border-white/12 bg-[#0C0E16]/90 p-6 h-fit space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">{t.catalog.cartTitle}</h2>
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={() => void handleClear()}
                className="text-xs text-slate-400 hover:text-red-300 transition"
              >
                {t.common.clear}
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">{t.catalog.cartEmpty}</p>
          ) : (
            <>
              <div className="space-y-2.5">
                {cartItems.map((item) => (
                  <div
                    key={item.packageId}
                    className="rounded-2xl bg-black/30 border border-white/8 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {item.title || item.package?.title || item.packageId}
                      </div>
                      <div className="text-[11px] text-[#D6C7B2]">
                        {formatToman(item.priceToman ?? item.unitPriceToman ?? item.package?.priceToman ?? 0)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRemove(item.packageId)}
                      className="text-[11px] text-slate-400 hover:text-red-300 transition shrink-0"
                    >
                      {t.common.remove}
                    </button>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-sm font-bold">
                <span className="text-slate-300">{t.catalog.total}</span>
                <span className="text-white">{formatToman(cartTotal)}</span>
              </div>
              <button
                type="button"
                onClick={() => void handleCheckout()}
                disabled={checkingOut}
                className="w-full py-3 rounded-full bg-[#D6C7B2] text-[#090B11] text-xs font-semibold hover:bg-[#e5d8c5] disabled:opacity-60 transition btn-glow"
              >
                {checkingOut ? t.catalog.checkingOut : t.catalog.checkout}
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
