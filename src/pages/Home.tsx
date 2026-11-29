import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Ruler, Loader2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { ShoeLayoutSwitcher, getShoeGridClassName } from '../components/ShoeLayoutSwitcher';
import { motion } from 'motion/react';
import { SEO } from '../components/SEO';
import { ImageWithSkeleton } from '../components/ImageWithSkeleton';
import { FeaturedPromoCard } from '../components/FeaturedPromoCard';
import { ProductCardSkeleton, TopLoadingBar } from '../components/ProductCardSkeleton';
import { CANONICAL_ORIGIN, buildCanonicalUrl } from '../utils/seoConfig';
import { isPromoActiveNow } from '../utils/promoHelpers';
import { getOrderedFeaturedProducts } from '../utils/productOrder';

export function Home() {
  const { products, homepageSections, siteSettings, promoCampaigns, loading } = useStore();
  const { shoeLayout } = useCart();
  const navigate = useNavigate();
  const [isLoadingViewAll, setIsLoadingViewAll] = useState(false);
  const viewAllTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (viewAllTimerRef.current !== null) {
        window.clearTimeout(viewAllTimerRef.current);
      }
    };
  }, []);

  const handleViewAllClick = (targetPath = '/shop') => {
    if (isLoadingViewAll) return;
    setIsLoadingViewAll(true);
    // Warm up the lazy Shop route chunk and hand off to Jumia-style skeleton grid on Shop
    void import('./Shop');
    viewAllTimerRef.current = window.setTimeout(() => {
      navigate(targetPath, { state: { jumiaTransition: true } });
    }, 180);
  };

  const homePromo = promoCampaigns.find(c => isPromoActiveNow(c) && (c.placement === 'homepage-grid' || c.placement === 'all'));
  const orderedProducts = useMemo(
    () => getOrderedFeaturedProducts(products, siteSettings?.featuredProductIds),
    [products, siteSettings?.featuredProductIds]
  );
  const featuredProducts = orderedProducts.slice(0, 4);

  const activeSections = homepageSections.filter(s => s.active);

  const businessName = siteSettings?.businessName || 'Solemate Kenya';
  const rawPhone = siteSettings?.phoneNumbers?.[0] || siteSettings?.whatsappNumber;
  const hasRealPhone = Boolean(rawPhone && !rawPhone.includes('700 000') && !rawPhone.includes('700000000'));
  const socialLinks = [
    siteSettings?.socialMedia?.instagram,
    siteSettings?.socialMedia?.facebook,
    siteSettings?.socialMedia?.twitter,
    siteSettings?.socialMedia?.tiktok,
  ]
    .filter((v): v is string => Boolean(v && v.trim() && v.startsWith('http')));

  const homeSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: businessName,
    description:
      siteSettings?.seo?.description ||
      'Explore sneakers, running shoes, boots, and casual footwear at Solemate Kenya. Shop online with M-Pesa checkout and Nairobi & countrywide Kenya delivery.',
    url: buildCanonicalUrl('/'),
    logo: `${CANONICAL_ORIGIN}/logo.svg`,
    ...(hasRealPhone && rawPhone ? { telephone: rawPhone } : {}),
    ...(siteSettings?.contactEmail ? { email: siteSettings.contactEmail } : {}),
    ...(siteSettings?.location
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: siteSettings.location,
            addressLocality: 'Nairobi',
            addressCountry: 'KE',
          },
        }
      : {}),
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
  };

  return (
    <div className="flex flex-col min-h-screen">
      <TopLoadingBar active={isLoadingViewAll || loading} />
      <SEO
        rawTitle={siteSettings?.seo?.title || 'Solemate Kenya | Shop Sneakers & Footwear Online'}
        description={
          siteSettings?.seo?.description ||
          'Explore sneakers, running shoes, boots, and casual footwear at Solemate Kenya. Shop online with M-Pesa checkout and Nairobi & countrywide Kenya delivery.'
        }
        canonicalPath="/"
        schemaData={homeSchema}
        promotions={promoCampaigns}
      />

      {activeSections.length > 0 ? (
        activeSections.map((section) => (
          <div key={section.id} style={{ order: section.order }}>
            {section.type === 'hero' && (
              <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden bg-zinc-900">
                <div className="absolute inset-0 z-0">
                  <ImageWithSkeleton
                    src={section.image || 'https://images.unsplash.com/photo-1552346154-21d32810baa3?auto=format&fit=crop&q=80&w=1400'}
                    alt={section.title || 'Solemate Kenya footwear collection'}
                    className="w-full h-full object-cover opacity-30"
                    containerClassName="w-full h-full"
                    loading="eager"
                    fetchPriority="high"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/50 to-transparent" />
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl md:text-7xl font-black text-white tracking-tight mb-6"
                  >
                    {section.title}
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xl md:text-2xl text-zinc-300 mb-10 max-w-2xl mx-auto font-light"
                  >
                    {section.subtitle}
                  </motion.p>
                  {section.link && (
                    <Link
                      to={section.link}
                      className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-orange-500 text-white rounded-full font-bold text-lg hover:bg-orange-600 transition-all hover:scale-105"
                    >
                      {section.config?.buttonText || 'Shop Now'}
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  )}
                </div>
              </section>
            )}

            {section.type === 'featured_products' && (
              <section className="py-24 bg-zinc-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
                    <div>
                      <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">{section.title}</h2>
                      <p className="text-zinc-500 mt-2">{section.subtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
                      <ShoeLayoutSwitcher compact />
                      <button
                        type="button"
                        onClick={() => handleViewAllClick(section.link || '/shop')}
                        disabled={isLoadingViewAll}
                        className="inline-flex items-center gap-2 text-orange-500 font-semibold hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70"
                      >
                        {isLoadingViewAll ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Loading...</span>
                          </>
                        ) : (
                          <>
                            <span>View All</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className={getShoeGridClassName(shoeLayout, 'home')}>
                    {loading && products.length === 0 ? (
                      Array.from({ length: 4 }).map((_, idx) => (
                        <ProductCardSkeleton key={idx} />
                      ))
                    ) : (() => {
                      const prods = (section.config?.category
                        ? orderedProducts.filter(p => p.category === section.config?.category)
                        : orderedProducts).slice(0, homePromo ? 3 : (section.config?.limit || 4));
                      const promoHeightClass = shoeLayout === 'straight' ? 'min-h-[220px] sm:min-h-[240px]' : '';
                      return (
                        <>
                          {prods.map((product, idx) => (
                            <React.Fragment key={product.id}>
                              {idx === 1 && homePromo && (
                                <div className="col-span-1">
                                  <FeaturedPromoCard campaign={homePromo} className={promoHeightClass} />
                                </div>
                              )}
                              <ProductCard product={product} />
                            </React.Fragment>
                          ))}
                          {prods.length <= 1 && homePromo && (
                            <div className="col-span-1">
                              <FeaturedPromoCard campaign={homePromo} className={promoHeightClass} />
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </section>
            )}

            {section.type === 'trust_badges' && (
              <section className="py-12 bg-white border-b border-zinc-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    <div className="flex flex-col items-center">
                      <Truck className="w-8 h-8 text-orange-500 mb-4" />
                      <h3 className="font-bold text-zinc-900 mb-2">Kenya Delivery Zones</h3>
                      <p className="text-zinc-500 text-sm">Free Nairobi CBD delivery &amp; countrywide courier shipping.</p>
                    </div>
                    <div className="flex flex-col items-center">
                      <ShieldCheck className="w-8 h-8 text-orange-500 mb-4" />
                      <h3 className="font-bold text-zinc-900 mb-2">M-Pesa &amp; Card Checkout</h3>
                      <p className="text-zinc-500 text-sm">Instant STK Push and IntaSend checkout in Kenyan Shillings.</p>
                    </div>
                    <div className="flex flex-col items-center">
                      <Ruler className="w-8 h-8 text-orange-500 mb-4" />
                      <h3 className="font-bold text-zinc-900 mb-2">Clear EU / US Sizing</h3>
                      <p className="text-zinc-500 text-sm">Use our size conversion chart before placing your order.</p>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        ))
      ) : (
        <>
          {/* Hero Section */}
          <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden bg-zinc-900">
            <div className="absolute inset-0 z-0">
              <ImageWithSkeleton
                src="https://images.unsplash.com/photo-1552346154-21d32810baa3?auto=format&fit=crop&q=80&w=1400"
                alt="Sneakers and footwear display at Solemate Kenya"
                className="w-full h-full object-cover opacity-30"
                containerClassName="w-full h-full"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/50 to-transparent" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-block mb-4 px-4 py-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 font-medium text-sm tracking-wide uppercase"
              >
                Sneakers &amp; Footwear in Kenya
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-5xl md:text-7xl font-black text-white tracking-tight mb-6"
              >
                Find Your <span className="text-orange-500">Solemate</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl md:text-2xl text-zinc-300 mb-10 max-w-2xl mx-auto font-light"
              >
                Explore sneakers, running shoes, boots, and everyday casual footwear available for delivery across Nairobi and Kenya.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <Link
                  to="/shop"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-orange-500 text-white rounded-full font-bold text-lg hover:bg-orange-600 transition-all hover:scale-105 shadow-lg shadow-orange-500/25"
                >
                  Shop Footwear
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/shop/men"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 text-white backdrop-blur-md rounded-full font-bold text-lg hover:bg-white/20 transition-all"
                >
                  Shop Men
                </Link>
              </motion.div>
            </div>
          </section>

          {/* Features */}
          <section className="py-12 bg-white border-b border-zinc-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mb-4">
                    <Truck className="w-6 h-6" />
                  </div>
                  <h2 className="font-bold text-zinc-900 mb-2 text-base">Transparent Delivery Zones</h2>
                  <p className="text-zinc-500 text-sm">
                    Free Nairobi CBD delivery and KES 200–600 courier shipping across Kenya via Fargo Courier.{' '}
                    <Link to="/delivery-returns" className="text-orange-600 underline hover:text-orange-700">See rates</Link>.
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mb-4">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h2 className="font-bold text-zinc-900 mb-2 text-base">M-Pesa &amp; Card Checkout</h2>
                  <p className="text-zinc-500 text-sm">Pay seamlessly in Kenyan Shillings (KES) via M-Pesa STK Push or card at checkout.</p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mb-4">
                    <Ruler className="w-6 h-6" />
                  </div>
                  <h2 className="font-bold text-zinc-900 mb-2 text-base">EU, US &amp; UK Size Guide</h2>
                  <p className="text-zinc-500 text-sm">
                    Compare US sizes with Kenyan EU sizing and foot centimeters before ordering.{' '}
                    <Link to="/size-guide" className="text-orange-600 underline hover:text-orange-700">Open size chart</Link>.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Featured Products */}
          <section className="py-24 bg-zinc-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
                <div>
                  <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">Featured Footwear</h2>
                  <p className="text-zinc-500 mt-2">Latest sneakers and shoes in stock for delivery across Kenya.</p>
                </div>
                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
                  <ShoeLayoutSwitcher compact />
                  <button
                    type="button"
                    onClick={() => handleViewAllClick('/shop')}
                    disabled={isLoadingViewAll}
                    className="hidden sm:inline-flex items-center gap-2 text-orange-500 font-semibold hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70"
                  >
                    {isLoadingViewAll ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Loading Footwear...</span>
                      </>
                    ) : (
                      <>
                        <span>View All</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className={getShoeGridClassName(shoeLayout, 'home')}>
                {loading && products.length === 0 ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <ProductCardSkeleton key={idx} />
                  ))
                ) : (() => {
                  const displayProducts = featuredProducts.slice(0, homePromo ? 3 : 4);
                  const promoHeightClass = shoeLayout === 'straight' ? 'min-h-[220px] sm:min-h-[240px]' : '';
                  return (
                    <>
                      {displayProducts.map((product, index) => (
                        <React.Fragment key={product.id}>
                          {index === 1 && homePromo && (
                            <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.5, delay: 0.15 }}
                              className="col-span-1"
                            >
                              <FeaturedPromoCard campaign={homePromo} className={promoHeightClass} />
                            </motion.div>
                          )}
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                          >
                            <ProductCard product={product} />
                          </motion.div>
                        </React.Fragment>
                      ))}
                      {displayProducts.length <= 1 && homePromo && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5 }}
                          className="col-span-1"
                        >
                          <FeaturedPromoCard campaign={homePromo} className={promoHeightClass} />
                        </motion.div>
                      )}
                    </>
                  );
                })()}
              </div>

              <div className="mt-12 text-center sm:hidden">
                <button
                  type="button"
                  onClick={() => handleViewAllClick('/shop')}
                  disabled={isLoadingViewAll}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-all shadow-md shadow-orange-500/20 active:scale-95 cursor-pointer disabled:opacity-80"
                >
                  {isLoadingViewAll ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading Footwear...</span>
                    </>
                  ) : (
                    <>
                      <span>View All Footwear</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Collections */}
          <section className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Link to="/shop/men" className="group relative h-96 rounded-3xl overflow-hidden">
                  <ImageWithSkeleton
                    src="https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&q=80&w=1000"
                    alt="Men's sneakers and shoes collection"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    containerClassName="w-full h-full"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 via-zinc-900/20 to-transparent" />
                  <div className="absolute bottom-8 left-8">
                    <h2 className="text-3xl font-bold text-white mb-2">Men&apos;s Collection</h2>
                    <p className="text-zinc-200 font-medium flex items-center gap-2">
                      Shop Men <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </p>
                  </div>
                </Link>

                <Link to="/shop/women" className="group relative h-96 rounded-3xl overflow-hidden">
                  <ImageWithSkeleton
                    src="https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&q=80&w=1000"
                    alt="Women's sneakers and lifestyle footwear collection"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    containerClassName="w-full h-full"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 via-zinc-900/20 to-transparent" />
                  <div className="absolute bottom-8 left-8">
                    <h2 className="text-3xl font-bold text-white mb-2">Women&apos;s Collection</h2>
                    <p className="text-zinc-200 font-medium flex items-center gap-2">
                      Shop Women <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          </section>

          {/* Store Overview & Category Links */}
          <section className="py-20 bg-zinc-50 border-t border-zinc-100">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <h2 className="text-3xl font-bold text-zinc-900 mb-6">Shop Sneakers &amp; Footwear Online in Kenya</h2>
              <div className="space-y-4 text-zinc-600 leading-relaxed mb-8">
                <p>
                  <strong>Solemate Kenya</strong> helps shoppers in Nairobi and across Kenya browse sneakers,{' '}
                  <Link to="/shop/running" className="text-orange-600 underline hover:text-orange-700">running shoes</Link>,{' '}
                  <Link to="/shop/lifestyle" className="text-orange-600 underline hover:text-orange-700">lifestyle trainers</Link>, and{' '}
                  <Link to="/shop/boots" className="text-orange-600 underline hover:text-orange-700">boots</Link>{' '}
                  with clear KES pricing, size selection, and M-Pesa STK Push or card checkout.
                </p>
                <p>
                  Need help choosing between EU, US, or UK shoe sizes or checking delivery rates for your estate or town? Review our{' '}
                  <Link to="/size-guide" className="text-orange-600 underline hover:text-orange-700">Shoe Size Guide</Link>,{' '}
                  <Link to="/delivery-returns" className="text-orange-600 underline hover:text-orange-700">Delivery &amp; Returns Policy</Link>, or{' '}
                  <Link to="/faq" className="text-orange-600 underline hover:text-orange-700">Customer FAQs</Link>.
                </p>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
