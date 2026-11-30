import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { motion } from 'motion/react';
import { Heart, Eye, ShoppingCart, Link as LinkIcon, Check, ArrowRight } from 'lucide-react';
import { ShoeLayoutMode, useCart } from '../context/CartContext';
import { formatPrice } from '../utils';
import { getColorSwatchStyle, hasLightColorSwatch } from '../utils/colorResolver';
import { ImageWithSkeleton } from './ImageWithSkeleton';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  layout?: ShoeLayoutMode;
}

export function ProductCard({ product, onQuickView, layout }: ProductCardProps) {
  const { toggleWishlist, isInWishlist, shoeLayout } = useCart();
  const isWishlisted = isInWishlist(product.id);
  const [copied, setCopied] = React.useState(false);

  const effectiveLayout = layout ?? shoeLayout;
  const isStraight = effectiveLayout === 'straight';

  const handleCopyLink = (e: React.MouseEvent) => {
    e.preventDefault();
    const url = `${window.location.origin}/product/${product.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isStraight) {
    return (
      <motion.article
        whileHover={{ y: -3 }}
        className="group relative flex flex-col sm:flex-row bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-sm hover:shadow-xl transition-all duration-300"
      >
        <div className="relative aspect-[4/3] sm:aspect-square sm:w-56 md:w-64 lg:w-72 shrink-0 overflow-hidden bg-zinc-100">
          <Link to={`/product/${product.id}`} aria-label={`View details for ${product.name}`} className="block h-full">
            <ImageWithSkeleton
              src={product.image}
              alt={`${product.brand} ${product.name}${product.color ? ` in ${product.color}` : ''}`}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
              containerClassName="w-full h-full"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-black/5 group-hover:bg-black/15 transition-colors duration-300" />
          </Link>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.isNew && (
              <div className="bg-orange-500 text-white px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-md">
                New
              </div>
            )}
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="bg-zinc-900 text-white px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-md">
                -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
              </div>
            )}
          </div>

          {/* Mobile Quick Actions on Image */}
          <div className="absolute top-3 right-3 flex sm:hidden flex-col gap-2 z-20">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                toggleWishlist(product);
              }}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              className={`p-2 rounded-full backdrop-blur-md transition-all duration-200 shadow-md cursor-pointer ${
                isWishlisted
                  ? 'bg-red-500 text-white'
                  : 'bg-white/90 text-zinc-500 hover:text-red-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label={`Copy link to share ${product.name}`}
              className={`p-2 bg-white/90 backdrop-blur-md rounded-full transition-all duration-200 shadow-md cursor-pointer ${
                copied ? 'text-green-600' : 'text-zinc-500 hover:text-blue-500'
              }`}
              title="Copy product link"
            >
              {copied ? <Check className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 flex flex-col flex-grow justify-between min-w-0">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest mb-1">
                  <span className="text-orange-500">{product.brand}</span>
                  <span className="text-zinc-300" aria-hidden="true">·</span>
                  <span className="text-zinc-400">{product.category}</span>
                  <span className="text-zinc-300" aria-hidden="true">·</span>
                  <span className="text-zinc-400">{product.gender}</span>
                </div>
                <h3 className="text-base sm:text-xl font-bold text-zinc-900 leading-snug group-hover:text-orange-500 transition-colors">
                  <Link to={`/product/${product.id}`} className="line-clamp-2">
                    {product.name}
                  </Link>
                </h3>
              </div>

              {/* Desktop Wishlist & Share */}
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    toggleWishlist(product);
                  }}
                  aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                  className={`p-2.5 rounded-full border transition-all duration-200 cursor-pointer ${
                    isWishlisted
                      ? 'bg-red-500 text-white border-red-500'
                      : 'bg-zinc-50 text-zinc-500 border-zinc-200 hover:text-red-500 hover:border-red-200'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  aria-label={`Copy link to share ${product.name}`}
                  className={`p-2.5 rounded-full border transition-all duration-200 cursor-pointer ${
                    copied
                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                      : 'bg-zinc-50 text-zinc-500 border-zinc-200 hover:text-zinc-900'
                  }`}
                  title="Copy product link"
                >
                  {copied ? <Check className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {product.description && (
              <p className="text-xs sm:text-sm text-zinc-500 line-clamp-2 mt-2 leading-relaxed max-w-2xl">
                {product.description}
              </p>
            )}

            {product.colors && product.colors.length > 0 ? (
              <div className="flex items-center gap-2 mt-3">
                <div className="flex gap-1.5">
                  {product.colors.slice(0, 5).map((c, i) => (
                    <div
                      key={i}
                      className={`w-3.5 h-3.5 rounded-full shadow-sm ${
                        hasLightColorSwatch(c.name, c.hex) ? 'border border-zinc-300' : 'border border-black/10'
                      }`}
                      style={getColorSwatchStyle(c.name, c.hex)}
                      title={c.name}
                    />
                  ))}
                </div>
                {product.colors.length > 5 && (
                  <span className="text-[11px] text-zinc-400 font-medium">+{product.colors.length - 5} more</span>
                )}
              </div>
            ) : product.color && product.color !== 'Default' ? (
              <div className="flex items-center gap-1.5 mt-3">
                <div
                  className={`w-3.5 h-3.5 rounded-full shadow-sm ${
                    hasLightColorSwatch(product.color) ? 'border border-zinc-300' : 'border border-black/10'
                  }`}
                  style={getColorSwatchStyle(product.color)}
                  title={product.color}
                />
                <span className="text-[11px] text-zinc-500 font-medium">{product.color}</span>
              </div>
            ) : null}
          </div>

          <div className="mt-4 pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-lg sm:text-xl font-black text-zinc-900 tabular-nums">{formatPrice(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs sm:text-sm text-zinc-400 line-through font-medium tabular-nums">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {onQuickView ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onQuickView(product);
                    }}
                    className="px-4 py-2.5 bg-zinc-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-orange-500 transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    Quick Add
                  </button>
                  <Link
                    to={`/product/${product.id}`}
                    className="px-3.5 py-2.5 bg-zinc-100 text-zinc-800 rounded-xl text-xs font-bold hover:bg-zinc-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              ) : (
                <Link
                  to={`/product/${product.id}`}
                  className="px-4 py-2.5 bg-zinc-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-orange-500 transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>View Shoe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      whileHover={{ y: -6 }}
      className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-sm hover:shadow-xl transition-all duration-500 h-full"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-zinc-100">
        <Link to={`/product/${product.id}`} aria-label={`View details for ${product.name}`} className="block h-full">
          <ImageWithSkeleton
            src={product.image}
            alt={`${product.brand} ${product.name}${product.color ? ` in ${product.color}` : ''}`}
            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700 ease-out"
            containerClassName="w-full h-full"
            loading="lazy"
            decoding="async"
          />
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/5 group-hover:bg-black/20 transition-colors duration-300" />
        </Link>
        
        {/* Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1.5 sm:gap-2 z-10">
          {product.isNew && (
            <div className="bg-orange-500 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-lg">
              New
            </div>
          )}
          {product.originalPrice && product.originalPrice > product.price && (
            <div className="bg-zinc-900 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-lg">
              -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
            </div>
          )}
        </div>

        {/* Action Buttons (Floating) */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5 sm:gap-2 z-20">
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product);
            }}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            className={`p-1.5 sm:p-2.5 rounded-full backdrop-blur-md transition-all duration-300 shadow-lg cursor-pointer ${
              isWishlisted 
                ? 'bg-red-500 text-white' 
                : 'bg-white/90 text-zinc-400 hover:text-red-500 hover:scale-110'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
          
          {onQuickView && (
            <button 
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onQuickView(product);
              }}
              aria-label={`Quick view options for ${product.brand} ${product.name}`}
              className="p-1.5 sm:p-2.5 bg-white/90 backdrop-blur-md rounded-full text-zinc-400 hover:text-orange-500 hover:scale-110 transition-all duration-300 shadow-lg sm:opacity-0 sm:group-hover:opacity-100 sm:translate-x-4 sm:group-hover:translate-x-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          )}

          <button 
            type="button"
            onClick={handleCopyLink}
            aria-label={`Copy link to share ${product.name}`}
            className={`p-1.5 sm:p-2.5 bg-white/90 backdrop-blur-md rounded-full transition-all duration-300 shadow-lg sm:opacity-0 sm:group-hover:opacity-100 sm:translate-x-4 sm:group-hover:translate-x-0 cursor-pointer ${
              copied ? 'text-green-500' : 'text-zinc-400 hover:text-blue-500 hover:scale-110'
            }`}
            title="Copy product link"
          >
            {copied ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <LinkIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>
        </div>

        {/* Quick Add to Cart (Bottom) */}
        {onQuickView && (
          <div className="absolute inset-x-3 bottom-3 z-20 translate-y-12 group-hover:translate-y-0 transition-transform duration-300 ease-out hidden sm:block">
            <button 
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onQuickView(product);
              }}
              className="w-full py-2.5 bg-zinc-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-orange-500 transition-colors shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Quick Add
            </button>
          </div>
        )}
      </div>
      
      <div className="p-3 sm:p-4 flex flex-col flex-grow">
        <div className="mb-1.5 sm:mb-2">
          <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-0.5 sm:mb-1 truncate">{product.brand}</p>
          <h3 className="text-xs sm:text-sm font-bold text-zinc-900 leading-tight line-clamp-1 group-hover:text-orange-500 transition-colors">
            <Link to={`/product/${product.id}`}>
              {product.name}
            </Link>
          </h3>
        </div>

        {/* Color Swatches */}
        {product.colors && product.colors.length > 0 ? (
          <div className="flex gap-1.5 mb-2.5 sm:mb-3">
            {product.colors.slice(0, 4).map((c, i) => (
              <div 
                key={i}
                className={`w-3 h-3 rounded-full shadow-sm ${
                  hasLightColorSwatch(c.name, c.hex) ? 'border border-zinc-300' : 'border border-black/10'
                }`}
                style={getColorSwatchStyle(c.name, c.hex)}
                title={c.name}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-[10px] text-zinc-400 font-medium">+{product.colors.length - 4}</span>
            )}
          </div>
        ) : product.color && product.color !== 'Default' ? (
          <div className="flex items-center gap-1.5 mb-2.5 sm:mb-3">
            <div
              className={`w-3 h-3 rounded-full shadow-sm shrink-0 ${
                hasLightColorSwatch(product.color) ? 'border border-zinc-300' : 'border border-black/10'
              }`}
              style={getColorSwatchStyle(product.color)}
              title={product.color}
            />
            <span className="text-[10px] text-zinc-400 font-medium truncate">{product.color}</span>
          </div>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-sm sm:text-base font-black text-zinc-900 tabular-nums">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11px] sm:text-xs text-zinc-400 line-through font-medium tabular-nums">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">{product.gender}</span>
        </div>
      </div>
    </motion.article>
  );
}
