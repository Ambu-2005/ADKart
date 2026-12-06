import { useState } from 'react';
import { Eye, Heart, ShoppingCart, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { formatINR, getEstimatedDeliveryLabel, getProductImage, handleProductImageError } from '../../utils/formatters.js';
import { RatingStars } from './RatingStars.jsx';
import { QuickViewModal } from '../product/QuickViewModal.jsx';

export function ProductCard({ product, compact = false }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const saved = isWishlisted(product._id);
  const sellingPrice =
    product.sellingPrice ?? Math.round(product.price * (1 - (product.discountPercent || 0) / 100));
  const outOfStock = (product.stock ?? 0) <= 0;

  return (
    <>
      <article className="group bg-white rounded-xl border border-slate-200/80 hover:border-adkart-orange/50 hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden h-full">
        <div className="relative bg-slate-50 aspect-[4/3] overflow-hidden">
          <Link to={`/product/${product.slug}`} className="block w-full h-full">
            <img
              src={getProductImage(product)}
              alt={product.title}
              loading="lazy"
              onError={(e) => handleProductImageError(e, product)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            {product.discountPercent > 0 && (
              <span className="bg-adkart-orange text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-sm">
                {product.discountPercent}% OFF
              </span>
            )}
            {(product.isBestSeller || product.bestSeller) && !compact && (
              <span className="bg-adkart-navy text-white text-[11px] font-semibold px-2 py-0.5 rounded-md shadow-sm">
                Best Seller
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={saved ? 'Remove from Wishlist' : 'Add to Wishlist'}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm border transition ${
              saved
                ? 'bg-rose-50 border-rose-200 text-rose-500'
                : 'bg-white/95 border-slate-200 text-slate-500 hover:text-rose-500'
            }`}
          >
            <Heart size={16} className={saved ? 'fill-rose-500' : ''} />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-white/95 hover:bg-adkart-navy hover:text-white text-adkart-navy text-[11px] font-bold px-2.5 py-1 shadow-sm border border-slate-200 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition"
          >
            <Eye size={13} /> Quick View
          </button>
        </div>

        <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
          <div>
            <div className="flex items-center justify-between gap-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-adkart-muted truncate">
                {product.brand}
              </p>
              {product.weightGrams > 0 && !compact && (
                <span className="text-[10px] font-bold text-purple-800 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded shrink-0">
                  {product.weightGrams}g
                </span>
              )}
              {product.subcategoryName && !compact && (
                <span className="text-[10px] font-medium text-adkart-navy bg-slate-100 px-1.5 py-0.5 rounded truncate max-w-[110px]">
                  {product.subcategoryName}
                </span>
              )}
            </div>
            <Link
              to={`/product/${product.slug}`}
              className="mt-0.5 block text-sm font-semibold text-adkart-ink hover:text-adkart-orange line-clamp-2 leading-snug"
            >
              {product.title}
            </Link>

            <div className="mt-1.5">
              <RatingStars rating={product.ratingAverage || 4.3} reviewCount={product.reviewCount} />
            </div>
          </div>

          <div className="space-y-2 pt-1 border-t border-slate-100">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-lg font-bold text-adkart-navy">{formatINR(sellingPrice)}</span>
              {product.discountPercent > 0 && (
                <span className="text-xs text-adkart-muted line-through">
                  {formatINR(product.price)}
                </span>
              )}
            </div>

            {!compact && (
              <p className="text-[11px] text-emerald-700 flex items-center gap-1 font-medium">
                <Truck size={13} />
                {outOfStock ? (
                  <span className="text-red-600">Currently out of stock</span>
                ) : (
                  <span>Get it by {getEstimatedDeliveryLabel(2)}</span>
                )}
              </p>
            )}

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addItem(product, 1)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs sm:text-sm font-semibold transition bg-adkart-orange hover:bg-adkart-orange-hover text-white disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
            >
              <ShoppingCart size={15} />
              {outOfStock ? 'Out of Stock' : 'Add to Kart'}
            </button>
          </div>
        </div>
      </article>

      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
}
