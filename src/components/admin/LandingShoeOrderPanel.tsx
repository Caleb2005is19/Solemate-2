import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronsUp,
  ListOrdered,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';
import { formatPrice } from '../../utils';
import {
  appendFeaturedProduct,
  getOrderedFeaturedProducts,
  moveFeaturedProduct,
  pinProductFirst,
  removeFeaturedProduct,
  sanitizeFeaturedIds,
} from '../../utils/productOrder';
import { isPromoActiveNow } from '../../utils/promoHelpers';

interface LandingShoeOrderPanelProps {
  compact?: boolean;
}

export function LandingShoeOrderPanel({ compact = false }: LandingShoeOrderPanelProps) {
  const {
    products,
    siteSettings,
    updateSiteSettings,
    promoCampaigns,
    hasMoreProducts,
    ensureAllProductsLoaded,
  } = useStore();

  useEffect(() => {
    if (hasMoreProducts) {
      void ensureAllProductsLoaded();
    }
  }, [hasMoreProducts, ensureAllProductsLoaded]);
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogFilter, setCatalogFilter] = useState<'all' | 'unpinned'>('unpinned');
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const pinnedIds = useMemo(
    () => sanitizeFeaturedIds(products, siteSettings?.featuredProductIds),
    [products, siteSettings?.featuredProductIds]
  );

  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of products) {
      map.set(product.id, product);
    }
    return map;
  }, [products]);

  const pinnedProducts = useMemo(
    () => pinnedIds.map(id => productMap.get(id)).filter((p): p is Product => Boolean(p)),
    [pinnedIds, productMap]
  );

  const hasActiveHomePromo = useMemo(
    () =>
      promoCampaigns.some(
        c => isPromoActiveNow(c) && (c.placement === 'homepage-grid' || c.placement === 'all')
      ),
    [promoCampaigns]
  );

  const landingPreviewProducts = useMemo(
    () => getOrderedFeaturedProducts(products, pinnedIds).slice(0, hasActiveHomePromo ? 3 : 4),
    [products, pinnedIds, hasActiveHomePromo]
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter(product => {
      if (catalogFilter === 'unpinned' && pinnedSet.has(product.id)) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.color.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, catalogFilter, pinnedSet]);

  const persistOrder = async (nextIds: string[], message: string) => {
    setIsSaving(true);
    setErrorNotice(null);
    try {
      await updateSiteSettings({ featuredProductIds: nextIds });
      setSavedNotice(message);
      window.setTimeout(() => {
        setSavedNotice(prev => (prev === message ? null : prev));
      }, 2500);
    } catch (err: any) {
      setErrorNotice(err?.message || 'Could not save landing page shoe order. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-[2rem] border border-zinc-200/80 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 md:p-7 border-b border-zinc-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-zinc-50 via-white to-orange-50/40">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-orange-500/20">
            <ListOrdered className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-black text-zinc-900 tracking-tight">
                Landing Page Shoe Priority
              </h2>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                  <Check className="w-3.5 h-3.5" />
                  {savedNotice}
                </span>
              )}
              {isSaving && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700">
                  <span className="w-3 h-3 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                  Saving...
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-500 mt-1">
              Choose which shoes appear first in the Featured Footwear row on the landing page. Any remaining shoes follow automatically.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto">
          {pinnedIds.length > 0 && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => persistOrder([], 'Reset to default catalog order')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Default
            </button>
          )}
        </div>
      </div>

      {errorNotice && (
        <div className="mx-6 mt-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
          {errorNotice}
        </div>
      )}

      {/* Live First-Row Preview Strip */}
      {!compact && (
        <div className="px-6 pt-5 pb-4 bg-zinc-50/70 border-b border-zinc-100">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-500">
              Currently Showing First on Landing Page ({landingPreviewProducts.length} slots)
            </span>
            {hasActiveHomePromo && (
              <span className="text-[11px] font-semibold text-orange-600">
                1 slot reserved for active promo card
              </span>
            )}
          </div>
          {landingPreviewProducts.length === 0 ? (
            <p className="text-sm text-zinc-500 py-2">No products in catalog yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {landingPreviewProducts.map((shoe, idx) => (
                <div
                  key={shoe.id}
                  className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs"
                >
                  <span className="w-6 h-6 rounded-lg bg-zinc-900 text-white text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <img
                    src={shoe.image}
                    alt={shoe.name}
                    className="w-10 h-10 rounded-xl object-cover bg-zinc-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-900 truncate">{shoe.name}</p>
                    <p className="text-[11px] text-zinc-500 truncate">{shoe.brand}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Prioritized Queue */}
        <div className="xl:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-zinc-700">
              Prioritized Shoes ({pinnedProducts.length})
            </h3>
            <span className="text-xs text-zinc-400 font-medium">
              #1 appears first on the homepage
            </span>
          </div>

          {pinnedProducts.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50/70 p-8 text-center">
              <Sparkles className="w-8 h-8 text-orange-400 mx-auto mb-2.5" />
              <p className="text-sm font-bold text-zinc-700">Using default catalog order</p>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
                Pick any shoes from the catalog list to pin them to positions #1, #2, #3, #4 on the landing page.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {pinnedProducts.map((shoe, idx) => (
                <div
                  key={shoe.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-2xl border transition-colors ${
                    idx === 0
                      ? 'border-orange-300 bg-orange-50/50'
                      : idx < 4
                      ? 'border-zinc-200 bg-white'
                      : 'border-zinc-100 bg-zinc-50/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center shrink-0 tabular-nums ${
                        idx === 0
                          ? 'bg-orange-500 text-white'
                          : idx < 4
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-200 text-zinc-700'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <img
                      src={shoe.image}
                      alt={shoe.name}
                      className="w-12 h-12 rounded-xl object-cover bg-zinc-100 shrink-0 border border-zinc-200/60"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-zinc-900 truncate">{shoe.name}</p>
                      <p className="text-xs text-zinc-500 truncate">
                        {shoe.brand} · {formatPrice(shoe.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {idx > 0 && (
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          persistOrder(
                            pinProductFirst(pinnedIds, shoe.id),
                            `Moved "${shoe.name}" to #1`
                          )
                        }
                        title="Move to #1 (First)"
                        className="p-2 rounded-xl text-orange-600 hover:bg-orange-100 transition-colors disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronsUp className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isSaving || idx === 0}
                      onClick={() =>
                        persistOrder(
                          moveFeaturedProduct(pinnedIds, shoe.id, 'up'),
                          `Moved "${shoe.name}" up`
                        )
                      }
                      title="Move up"
                      className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors disabled:opacity-25 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isSaving || idx === pinnedProducts.length - 1}
                      onClick={() =>
                        persistOrder(
                          moveFeaturedProduct(pinnedIds, shoe.id, 'down'),
                          `Moved "${shoe.name}" down`
                        )
                      }
                      title="Move down"
                      className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors disabled:opacity-25 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        persistOrder(
                          removeFeaturedProduct(pinnedIds, shoe.id),
                          `Removed "${shoe.name}" from priority list`
                        )
                      }
                      title="Remove from priority list"
                      className="p-2 rounded-xl text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Catalog Picker */}
        <div className="xl:col-span-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-black uppercase tracking-wider text-zinc-700">
              Select Shoes to Feature First
            </h3>
            <div className="inline-flex rounded-xl bg-zinc-100 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setCatalogFilter('unpinned')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  catalogFilter === 'unpinned'
                    ? 'bg-white text-zinc-900 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                Unpinned
              </button>
              <button
                type="button"
                onClick={() => setCatalogFilter('all')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  catalogFilter === 'all'
                    ? 'bg-white text-zinc-900 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                All ({products.length})
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search shoes by name, brand, category..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none text-sm font-medium"
            />
          </div>

          <div className="space-y-2 max-h-[365px] overflow-y-auto pr-1">
            {filteredCatalog.length === 0 ? (
              <div className="py-10 text-center text-sm text-zinc-400 font-medium bg-zinc-50 rounded-2xl border border-zinc-100">
                {products.length === 0
                  ? 'No shoes in your store yet.'
                  : catalogFilter === 'unpinned' && !searchQuery
                  ? 'All catalog shoes are already in your priority list.'
                  : 'No matching shoes found.'}
              </div>
            ) : (
              filteredCatalog.map(shoe => {
                const pinnedIdx = pinnedIds.indexOf(shoe.id);
                const isPinned = pinnedIdx !== -1;

                return (
                  <div
                    key={shoe.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl border border-zinc-100 hover:border-zinc-200 bg-white transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={shoe.image}
                        alt={shoe.name}
                        className="w-11 h-11 rounded-xl object-cover bg-zinc-100 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-zinc-900 truncate">{shoe.name}</p>
                          {isPinned && (
                            <span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-700 text-[10px] font-black tabular-nums shrink-0">
                              #{pinnedIdx + 1}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-500 truncate">
                          {shoe.brand} · {shoe.category} · {formatPrice(shoe.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {pinnedIdx !== 0 && (
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() =>
                            persistOrder(
                              pinProductFirst(pinnedIds, shoe.id),
                              `"${shoe.name}" set to #1 first on landing page`
                            )
                          }
                          className="px-2.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          Put #1
                        </button>
                      )}
                      {!isPinned && (
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() =>
                            persistOrder(
                              appendFeaturedProduct(pinnedIds, shoe.id),
                              `Added "${shoe.name}" to priority order`
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-bold transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
