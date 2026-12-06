import { Eye, Heart, Scale, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { formatINR } from '../../utils/formatters.js';
import { RatingStars } from '../common/RatingStars.jsx';

const CHOCOLATE_FALLBACK = '/images/chocolates/chocolate-fallback.jpg';

export function ChocolateCard({
  product,
  isSelectedForCompare = false,
  onToggleCompare,
  onQuickView
}) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const saved = isWishlisted(product._id);
  const outOfStock = (product.stock ?? 0) <= 0 || product.isActive === false;
  const sellingPrice =
    product.sellingPrice ?? Math.round(product.price * (1 - (product.discountPercent || 0) / 100));
  const imgUrl = product.images?.[0]?.url || CHOCOLATE_FALLBACK;

  return (
    <article className="group bg-white rounded-2xl border border-[#E7D8C9] hover:border-[#B45309] hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden h-full">
      {/* Studio Image Container (`object-fit: contain`) */}
      <div className="relative bg-[#FFFBF5] aspect-[4/3] p-3 overflow-hidden border-b border-[#F3E8D9]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={imgUrl}
            alt={product.images?.[0]?.alt || `${product.brand} ${product.title}`}
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.fallbackApplied === 'true') return;
              img.dataset.fallbackApplied = 'true';
              img.src = CHOCOLATE_FALLBACK;
            }}
            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {product.discountPercent > 0 && (
            <span className="bg-adkart-orange text-white text-[11px] font-extrabold px-2 py-0.5 rounded-md shadow-sm">
              {product.discountPercent}% OFF
            </span>
          )}
          {product.weightGrams > 0 && (
            <span className="bg-[#3B190C] text-[#FDE68A] text-[11px] font-bold px-2 py-0.5 rounded-md shadow-sm">
              {product.weightGrams}g
            </span>
          )}
        </div>

        {/* Wishlist Icon */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={saved ? 'Remove from Wishlist' : 'Add to Wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow border transition ${
            saved
              ? 'bg-rose-50 border-rose-200 text-rose-500'
              : 'bg-white/95 border-[#E7D8C9] text-[#5C3A21] hover:text-rose-500'
          }`}
        >
          <Heart size={15} className={saved ? 'fill-rose-500' : ''} />
        </button>

        {/* Quick View & Compare */}
        <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(product)}
              className={`inline-flex items-center gap-1 rounded-lg text-[11px] font-bold px-2.5 py-1 shadow-sm border transition ${
                isSelectedForCompare
                  ? 'bg-[#3B190C] text-[#FDE68A] border-[#3B190C]'
                  : 'bg-white/95 text-[#3B190C] border-[#E7D8C9] hover:border-[#B45309]'
              }`}
            >
              <Scale size={12} />
              {isSelectedForCompare ? 'Compared' : 'Compare'}
            </button>
          )}

          <button
            type="button"
            onClick={() => onQuickView?.(product)}
            className="ml-auto inline-flex items-center gap-1 rounded-lg bg-white/95 hover:bg-[#3B190C] hover:text-[#FDE68A] text-[#3B190C] text-[11px] font-bold px-2.5 py-1 shadow-sm border border-[#E7D8C9] opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition"
          >
            <Eye size={13} /> Quick View
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309] truncate">
              {product.brand}
            </span>
            <span
              className={`text-[11px] font-bold shrink-0 ${
                outOfStock ? 'text-red-600' : 'text-emerald-700'
              }`}
            >
              {outOfStock ? 'Out of Stock' : 'In Stock'}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block text-sm sm:text-base font-extrabold text-[#2C150C] hover:text-adkart-orange line-clamp-2 leading-snug"
          >
            {product.title}
          </Link>

          <p className="text-xs text-[#6B4B35] line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          <div className="pt-0.5">
            <RatingStars rating={product.ratingAverage || 4.7} reviewCount={product.reviewCount} />
          </div>
        </div>

        <div className="pt-2.5 border-t border-[#F3E8D9] space-y-2.5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-xl font-black text-[#2C150C]">{formatINR(sellingPrice)}</span>
            {product.price > sellingPrice && (
              <span className="text-xs text-slate-400 line-through">
                {formatINR(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(product, 1)}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold transition bg-gradient-to-r from-[#3B190C] to-[#5C2A14] hover:from-adkart-orange hover:to-adkart-orange-hover text-white disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed shadow-sm"
          >
            <ShoppingCart size={15} />
            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
