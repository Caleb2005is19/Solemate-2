import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SlidersHorizontal, X, ShoppingBag, Heart, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../context/CartContext';
import { SEO } from '../components/SEO';
import { Product } from '../types';
import { formatPrice } from '../utils';
import { RecentlyViewed } from '../components/RecentlyViewed';
import { ImageZoom } from '../components/ImageZoom';
import { FeaturedPromoCard } from '../components/FeaturedPromoCard';
import { ShoeLayoutSwitcher, getShoeGridClassName } from '../components/ShoeLayoutSwitcher';
import { ProductCardSkeleton, TopLoadingBar } from '../components/ProductCardSkeleton';
import { getColorSwatchStyle, hasLightColorSwatch } from '../utils/colorResolver';
import { isPromoActiveNow } from '../utils/promoHelpers';
import { getOrderedFeaturedProducts } from '../utils/productOrder';
import {
  PRIMARY_COLLECTION_LINKS,
  buildCanonicalUrl,
  getCanonicalShopPath,
  getCollectionMetaBySlug,
  slugifyCategory,
} from '../utils/seoConfig';

export function Shop() {
  const {
    products,
    promoCampaigns,
    siteSettings,
    loading,
    hasMoreProducts,
    loadingMoreProducts,
    loadMoreProducts,
    ensureAllProductsLoaded,
  } = useStore();
  const { collectionSlug } = useParams<{ collectionSlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { searchQuery, setSearchQuery, wishlistItems, addToCart, toggleWishlist, isInWishlist, shoeLayout } = useCart();

  const routeState = location.state as { jumiaTransition?: boolean } | null;
  const [isJumiaShimmeryEnter, setIsJumiaShimmeryEnter] = useState<boolean>(
    Boolean(routeState?.jumiaTransition)
  );

  useEffect(() => {
    if (!routeState?.jumiaTransition) return;
    setIsJumiaShimmeryEnter(true);
    const timer = window.setTimeout(() => {
      setIsJumiaShimmeryEnter(false);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [routeState?.jumiaTransition]);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [quickViewColor, setQuickViewColor] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const genderParam = searchParams.get('gender');
  const categoryParam = searchParams.get('category');
  const queryParam = searchParams.get('q');
  const showWishlist = searchParams.get('wishlist') === 'true';

  const collectionMeta = useMemo(() => {
    if (collectionSlug) return getCollectionMetaBySlug(collectionSlug);
    if (genderParam && genderParam !== 'All') return getCollectionMetaBySlug(genderParam);
    if (categoryParam && categoryParam !== 'All') return getCollectionMetaBySlug(categoryParam);
    return getCollectionMetaBySlug('all');
  }, [collectionSlug, genderParam, categoryParam]);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    collectionMeta.filterType === 'category' ? collectionMeta.filterValue : 'All'
  );
  const [selectedGender, setSelectedGender] = useState<string>(
    collectionMeta.filterType === 'gender' ? collectionMeta.filterValue : 'All'
  );
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(50000);
  const [sortBy, setSortBy] = useState<'Newest' | 'Price: Low to High' | 'Price: High to Low' | 'Discount'>('Newest');
  const [showOnlySale, setShowOnlySale] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  // Sync URL params / collection route with active filters
  useEffect(() => {
    if (collectionMeta.filterType === 'gender') {
      setSelectedGender(collectionMeta.filterValue);
      setSelectedCategory('All');
    } else if (collectionMeta.filterType === 'category') {
      setSelectedCategory(collectionMeta.filterValue);
      setSelectedGender('All');
    } else {
      setSelectedGender('All');
      setSelectedCategory('All');
    }
  }, [collectionMeta]);

  // Support WebSite SearchAction /shop?q=...
  useEffect(() => {
    if (queryParam !== null && queryParam !== searchQuery) {
      setSearchQuery(queryParam);
    }
  }, [queryParam]);

  const hasActiveFilterOrSearch = Boolean(
    searchQuery.trim() ||
    selectedCategory !== 'All' ||
    selectedGender !== 'All' ||
    selectedColor !== 'All' ||
    selectedBrand !== 'All' ||
    showOnlySale ||
    maxPrice < 50000 ||
    sortBy !== 'Newest'
  );

  // Only load remaining pages on demand if user actively searches or applies a filter
  useEffect(() => {
    if (hasActiveFilterOrSearch && hasMoreProducts && !showWishlist) {
      void ensureAllProductsLoaded();
    }
  }, [hasActiveFilterOrSearch, hasMoreProducts, showWishlist, ensureAllProductsLoaded]);

  // Build dynamic crawlable collection links (primary collections + any extra categories from Firestore)
  const collectionLinks = useMemo(() => {
    const knownSlugs = new Set(PRIMARY_COLLECTION_LINKS.map((l) => l.slug));
    const dynamicCategories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)))
      .filter((cat) => !knownSlugs.has(slugifyCategory(cat)))
      .map((cat) => ({
        label: cat,
        to: `/shop/${slugifyCategory(cat)}`,
        slug: slugifyCategory(cat),
      }));
    return [...PRIMARY_COLLECTION_LINKS, ...dynamicCategories];
  }, [products]);

  const genders = ['All', 'Men', 'Women', 'Unisex', 'Kids'];
  const colors = [
    'All',
    ...Array.from(
      new Set(
        products.flatMap(p => [p.color, ...(p.colors?.map(c => c.name) || [])])
      )
    ).filter((c): c is string => Boolean(c && c !== 'Default')),
  ];
  const brands = ['All', ...Array.from(new Set(products.map(p => p.brand))).filter(Boolean)];

  const orderedProducts = useMemo(
    () => getOrderedFeaturedProducts(products, siteSettings?.featuredProductIds),
    [products, siteSettings?.featuredProductIds]
  );

  let filteredProducts = showWishlist ? wishlistItems : orderedProducts;

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filteredProducts = filteredProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    );
  }

  if (selectedCategory !== 'All') {
    filteredProducts = filteredProducts.filter(
      (p) => slugifyCategory(p.category || '') === slugifyCategory(selectedCategory)
    );
  }

  if (selectedGender !== 'All') {
    filteredProducts = filteredProducts.filter(
      (p) => p.gender === selectedGender || (selectedGender !== 'Kids' && p.gender === 'Unisex')
    );
  }

  if (selectedColor !== 'All') {
    filteredProducts = filteredProducts.filter(
      (p) => p.color === selectedColor || p.colors?.some(c => c.name === selectedColor)
    );
  }

  if (selectedBrand !== 'All') {
    filteredProducts = filteredProducts.filter((p) => p.brand === selectedBrand);
  }

  if (showOnlySale) {
    filteredProducts = filteredProducts.filter((p) => p.originalPrice && p.originalPrice > p.price);
  }

  filteredProducts = filteredProducts.filter((p) => p.price <= maxPrice);

  filteredProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'Price: Low to High':
        return a.price - b.price;
      case 'Price: High to Low':
        return b.price - a.price;
      case 'Discount': {
        const discA = a.originalPrice ? (a.originalPrice - a.price) / a.originalPrice : 0;
        const discB = b.originalPrice ? (b.originalPrice - b.price) / b.originalPrice : 0;
        return discB - discA;
      }
      default:
        return 0;
    }
  });

  const canonicalShopPath = getCanonicalShopPath({
    collectionSlug,
    gender: genderParam,
    category: categoryParam,
  });
  const canonicalShopUrl = buildCanonicalUrl(canonicalShopPath);

  const hasFacetOrSearchNoise =
    showWishlist ||
    Boolean(searchQuery.trim()) ||
    Boolean(queryParam) ||
    selectedColor !== 'All' ||
    selectedBrand !== 'All' ||
    maxPrice < 50000 ||
    showOnlySale ||
    sortBy !== 'Newest';

  const pageTitle = showWishlist ? 'My Wishlist' : collectionMeta.title;
  const pageDescription = showWishlist
    ? 'View your saved footwear wishlist on Solemate Kenya.'
    : collectionMeta.description;

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: buildCanonicalUrl('/') },
    { '@type': 'ListItem', position: 2, name: 'Shop', item: buildCanonicalUrl('/shop') },
    ...(collectionMeta.slug
      ? [{ '@type': 'ListItem', position: 3, name: collectionMeta.label, item: canonicalShopUrl }]
      : []),
  ];

  const shopSchemas = showWishlist
    ? []
    : [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: collectionMeta.h1,
          description: collectionMeta.description,
          url: canonicalShopUrl,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: filteredProducts.slice(0, 12).map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: buildCanonicalUrl(`/product/${p.id}`),
              name: p.name,
            })),
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems,
        },
      ];

  return (
    <div className="min-h-screen bg-zinc-50 pt-8 pb-24">
      <SEO
        title={pageTitle}
        description={pageDescription}
        canonicalPath={canonicalShopPath}
        noindex={hasFacetOrSearchNoise}
        schemaData={shopSchemas}
        promotions={promoCampaigns}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Visible Breadcrumbs */}
        {!showWishlist && (
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium text-zinc-500 mb-4">
            <Link to="/" className="hover:text-orange-500 transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4 text-zinc-300" />
            {collectionMeta.slug ? (
              <>
                <Link to="/shop" className="hover:text-orange-500 transition-colors">Shop</Link>
                <ChevronRight className="w-4 h-4 text-zinc-300" />
                <span className="text-zinc-900">{collectionMeta.label}</span>
              </>
            ) : (
              <span className="text-zinc-900">Shop</span>
            )}
          </nav>
        )}

        {/* Header & Category Intro */}
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight mb-3">
            {showWishlist ? 'My Wishlist' : collectionMeta.h1}
          </h1>
          {!showWishlist && (
            <p className="text-zinc-600 max-w-3xl text-sm sm:text-base leading-relaxed">
              {collectionMeta.intro}
            </p>
          )}
          {searchQuery && (
            <div className="flex items-center gap-2 mt-4">
              <span className="text-zinc-600">
                Showing results for: <strong>&quot;{searchQuery}&quot;</strong>
              </span>
              <button
                onClick={() => {
                  setSearchQuery('');
                  if (queryParam !== null) {
                    const next = new URLSearchParams(searchParams);
                    next.delete('q');
                    setSearchParams(next);
                  }
                }}
                aria-label="Clear search query"
                className="p-1 bg-zinc-200 rounded-full hover:bg-zinc-300"
              >
                <X className="w-4 h-4 text-zinc-600" />
              </button>
            </div>
          )}
        </div>

        {/* Crawlable Collection Links */}
        {!showWishlist && (
          <nav aria-label="Footwear collections" className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 hide-scrollbar">
            {collectionLinks.map((col) => {
              const isActive = (collectionMeta.slug || '') === col.slug;
              return (
                <Link
                  key={col.to}
                  to={col.to}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200'
                  }`}
                >
                  {col.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Interactive Filters */}
        {!showWishlist && (
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8 pb-6 border-b border-zinc-200">
            <div className="flex flex-col gap-4 w-full lg:w-auto">
              {/* Gender Filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider mr-2">Gender:</span>
                {genders.map((gender) => (
                  <button
                    key={gender}
                    onClick={() => {
                      setSelectedGender(gender);
                      if (gender === 'All') {
                        navigate('/shop');
                      } else {
                        navigate(`/shop/${slugifyCategory(gender)}`);
                      }
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      selectedGender === gender
                        ? 'bg-zinc-900 text-white'
                        : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
                    }`}
                  >
                    {gender}
                  </button>
                ))}
              </div>

              {/* Color Filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider mr-2">Color:</span>
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      selectedColor === color
                        ? 'bg-zinc-900 text-white'
                        : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
                    }`}
                  >
                    {color !== 'All' && (
                      <span
                        className={`w-3.5 h-3.5 rounded-full shrink-0 ${
                          selectedColor === color
                            ? 'ring-1 ring-white/50'
                            : hasLightColorSwatch(color)
                            ? 'border border-zinc-300'
                            : 'border border-black/10'
                        }`}
                        style={getColorSwatchStyle(color)}
                      />
                    )}
                    <span>{color}</span>
                  </button>
                ))}
              </div>

              {/* Brand Filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider mr-2">Brand:</span>
                {brands.map((brand) => (
                  <button
                    key={brand}
                    onClick={() => setSelectedBrand(brand)}
                    className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      selectedBrand === brand
                        ? 'bg-zinc-900 text-white'
                        : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>

              {/* Price Filter */}
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Max Price:</span>
                  <input
                    type="range"
                    min="1000"
                    max="50000"
                    step="1000"
                    aria-label="Filter maximum price in Kenyan Shillings"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-32 accent-zinc-900"
                  />
                  <span className="text-sm font-medium text-zinc-700">KSh {maxPrice.toLocaleString()}</span>
                </div>

                <button
                  onClick={() => setShowOnlySale(!showOnlySale)}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all border ${
                    showOnlySale
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:border-orange-500'
                  }`}
                >
                  Sale Items
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end relative">
              <span className="text-sm text-zinc-500 font-medium tabular-nums">{filteredProducts.length} Results</span>
              <ShoeLayoutSwitcher compact />
              <div className="relative">
                <button
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white border border-zinc-200 rounded-2xl text-sm font-bold text-zinc-900 hover:bg-zinc-50 transition-all shadow-sm cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {sortBy}
                </button>

                {isSortOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsSortOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-zinc-100 py-2 z-20 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      {(['Newest', 'Price: Low to High', 'Price: High to Low', 'Discount'] as const).map((option) => (
                        <button
                          key={option}
                          onClick={() => {
                            setSortBy(option);
                            setIsSortOpen(false);
                          }}
                          className={`w-full text-left px-6 py-3 text-sm font-bold transition-colors ${
                            sortBy === option ? 'bg-orange-50 text-orange-600' : 'text-zinc-600 hover:bg-zinc-50'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {showWishlist && (
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-zinc-200">
            <span className="text-sm text-zinc-500 font-medium tabular-nums">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Saved Shoe' : 'Saved Shoes'}
            </span>
            <ShoeLayoutSwitcher compact />
          </div>
        )}

        <TopLoadingBar active={isJumiaShimmeryEnter || loading || loadingMoreProducts} />

        {/* Product Grid */}
        {isJumiaShimmeryEnter || (loading && products.length === 0) ? (
          <div
            role="status"
            aria-label="Loading footwear catalog"
            className={getShoeGridClassName(shoeLayout, 'shop')}
          >
            {Array.from({ length: shoeLayout === 'straight' ? 4 : 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : (() => {
          const activeShopPromos = promoCampaigns.filter((p) => {
            if (!isPromoActiveNow(p)) return false;
            if (p.placement !== 'all' && p.placement !== 'shop-grid') return false;
            return true;
          });

          const promoHeightClass = shoeLayout === 'straight' ? 'min-h-[220px] sm:min-h-[240px]' : '';

          return (
            <>
              <div className={getShoeGridClassName(shoeLayout, 'shop')}>
                {filteredProducts.map((product, index) => (
                  <React.Fragment key={product.id}>
                    {index === 2 && activeShopPromos[0] && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="col-span-1"
                      >
                        <FeaturedPromoCard campaign={activeShopPromos[0]} className={promoHeightClass} />
                      </motion.div>
                    )}

                    {index === 6 && activeShopPromos[1] && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="col-span-1"
                      >
                        <FeaturedPromoCard campaign={activeShopPromos[1]} className={promoHeightClass} />
                      </motion.div>
                    )}

                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: Math.min(index, 10) * 0.03 }}
                    >
                      <ProductCard
                        product={product}
                        onQuickView={(p) => {
                          setQuickViewProduct(p);
                          setSelectedSize(null);
                          setQuickViewColor(p.color || null);
                          setActiveImageIndex(0);
                        }}
                      />
                    </motion.div>
                  </React.Fragment>
                ))}

                {loadingMoreProducts &&
                  Array.from({ length: shoeLayout === 'straight' ? 2 : 4 }).map((_, idx) => (
                    <ProductCardSkeleton key={`more-skeleton-${idx}`} />
                  ))}
              </div>

              {!showWishlist && hasMoreProducts && (
                <div className="mt-12 flex flex-col items-center gap-3">
                  <p className="text-xs font-medium text-zinc-500 tabular-nums">
                    Showing {filteredProducts.length} shoes loaded from catalog
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadMoreProducts()}
                    disabled={loadingMoreProducts}
                    className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-zinc-900 hover:bg-orange-500 text-white text-sm font-bold transition-all shadow-md active:scale-95 disabled:opacity-60 cursor-pointer"
                  >
                    {loadingMoreProducts ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Loading Next Batch...</span>
                      </>
                    ) : (
                      <span>Load More Footwear</span>
                    )}
                  </button>
                </div>
              )}
            </>
          );
        })()}

        {!isJumiaShimmeryEnter && !loading && !loadingMoreProducts && filteredProducts.length === 0 && (
          <div className="text-center py-24 bg-white rounded-3xl border border-zinc-100 mt-8">
            <h2 className="text-xl font-bold text-zinc-900 mb-2">No products found</h2>
            <p className="text-zinc-500">Try adjusting your filters or search query.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedGender('All');
                setSelectedCategory('All');
                setSelectedColor('All');
                setSelectedBrand('All');
                setMaxPrice(50000);
                setShowOnlySale(false);
                navigate('/shop');
              }}
              className="mt-6 px-6 py-2 bg-orange-500 text-white rounded-full font-medium hover:bg-orange-600 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Quick View Modal */}
        <AnimatePresence>
          {quickViewProduct && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setQuickViewProduct(null)}
                className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
              >
                <button
                  onClick={() => setQuickViewProduct(null)}
                  aria-label="Close quick view"
                  className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-md rounded-full text-zinc-400 hover:text-zinc-900 z-10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Left: Image Gallery */}
                <div className="w-full md:w-1/2 bg-zinc-100 relative group/gallery">
                  <ImageZoom
                    src={(quickViewProduct.colors?.find(c => c.name === quickViewColor)?.images || quickViewProduct.images || [quickViewProduct.image])[activeImageIndex]}
                    alt={`${quickViewProduct.brand} ${quickViewProduct.name}`}
                    className="w-full h-full"
                  />

                  {(quickViewProduct.images?.length || 0) > 1 && (
                    <>
                      <button
                        onClick={() => setActiveImageIndex(prev => (prev === 0 ? (quickViewProduct.images?.length || 1) - 1 : prev - 1))}
                        aria-label="Previous image"
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full opacity-0 group-hover/gallery:opacity-100 transition-opacity"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setActiveImageIndex(prev => (prev === (quickViewProduct.images?.length || 1) - 1 ? 0 : prev + 1))}
                        aria-label="Next image"
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full opacity-0 group-hover/gallery:opacity-100 transition-opacity"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Right: Product Info */}
                <div className="w-full md:w-1/2 p-6 sm:p-8 overflow-y-auto">
                  <div className="mb-6">
                    <p className="text-xs font-black text-orange-500 uppercase tracking-widest mb-1">{quickViewProduct.brand}</p>
                    <h2 className="text-2xl font-black text-zinc-900 leading-tight mb-2">{quickViewProduct.name}</h2>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-black text-zinc-900">{formatPrice(quickViewProduct.price)}</span>
                      {quickViewProduct.originalPrice && (
                        <span className="text-lg text-zinc-400 line-through font-medium">{formatPrice(quickViewProduct.originalPrice)}</span>
                      )}
                    </div>
                  </div>

                  {quickViewProduct.colors && quickViewProduct.colors.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-3">
                        Color: <span className="text-zinc-900">{quickViewColor}</span>
                      </h4>
                      <div className="flex gap-2">
                        {quickViewProduct.colors.map((c, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setQuickViewColor(c.name);
                              setActiveImageIndex(0);
                            }}
                            className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer ${
                              quickViewColor === c.name
                                ? 'border-zinc-900 scale-110 ring-2 ring-zinc-900/20'
                                : hasLightColorSwatch(c.name, c.hex)
                                ? 'border-zinc-300 hover:border-zinc-500'
                                : 'border-transparent hover:border-zinc-300'
                            }`}
                            style={getColorSwatchStyle(c.name, c.hex)}
                            title={c.name}
                            aria-label={`Select color ${c.name}`}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mb-8">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Select Size (US)</h4>
                      <Link to="/size-guide" onClick={() => setQuickViewProduct(null)} className="text-xs font-semibold text-zinc-500 underline hover:text-zinc-900">
                        Size Guide
                      </Link>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[7, 8, 9, 10, 11, 12].map(size => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                            selectedSize === size
                              ? 'bg-zinc-900 text-white border-zinc-900 shadow-lg'
                              : 'bg-white text-zinc-900 border-zinc-200 hover:border-zinc-900'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        const sizeToUse = selectedSize || 9;
                        addToCart(quickViewProduct, sizeToUse, quickViewColor || undefined);
                        setQuickViewProduct(null);
                      }}
                      className="flex-1 py-4 bg-zinc-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-orange-500 transition-colors shadow-xl flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Cart
                    </button>
                    <button
                      onClick={() => toggleWishlist(quickViewProduct)}
                      aria-label="Toggle wishlist"
                      className={`p-4 rounded-2xl border transition-all ${
                        isInWishlist(quickViewProduct.id)
                          ? 'bg-red-50 text-red-500 border-red-100'
                          : 'bg-zinc-50 text-zinc-400 border-zinc-100 hover:text-red-500'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${isInWishlist(quickViewProduct.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <Link
                    to={`/product/${quickViewProduct.id}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="block w-full mt-4 text-center text-xs font-bold text-zinc-500 hover:text-zinc-900 uppercase tracking-widest transition-colors"
                  >
                    View Full Details
                  </Link>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-16">
        <RecentlyViewed />
      </div>
    </div>
  );
}
